import path from 'node:path';
import crypto from 'node:crypto';
import { getSupabaseAdmin } from '../config/supabase.js';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
  'text/markdown',
  'text/csv',
  'application/json',
  'image/png',
  'image/jpeg',
  'image/webp',
  'application/zip',
]);

class StorageServiceClass {
  validateFile(file) {
    if (!file) {
      throw new AppError('No file provided', 400, 'FILE_REQUIRED');
    }
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      throw new AppError(`Unsupported file type: ${file.mimetype}`, 400, 'UNSUPPORTED_FILE_TYPE');
    }
    if (file.size > 10 * 1024 * 1024) {
      throw new AppError('File exceeds 10MB limit', 400, 'FILE_TOO_LARGE');
    }
  }

  async uploadWorkspaceFile({ companyId, folder, entityId, file }) {
    this.validateFile(file);
    const supabase = getSupabaseAdmin();
    const ext = path.extname(file.originalname || '').replace(/[^a-zA-Z0-9.]/g, '').slice(0, 12);
    const safeName = `${Date.now()}-${crypto.randomUUID()}${ext}`;
    const objectPath = `${companyId}/${folder}/${entityId}/${safeName}`;

    const { error } = await supabase.storage
      .from(env.supabaseStorageBucket)
      .upload(objectPath, file.buffer, {
        contentType: file.mimetype,
        upsert: false,
      });

    if (error) {
      throw new AppError(`File upload failed: ${error.message}`, 500, 'STORAGE_UPLOAD_FAILED');
    }

    return {
      fileName: file.originalname,
      filePath: objectPath,
      mimeType: file.mimetype,
      fileSize: file.size,
    };
  }

  async createSignedUrl(filePath, expiresInSeconds = 3600) {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase.storage
      .from(env.supabaseStorageBucket)
      .createSignedUrl(filePath, expiresInSeconds);

    if (error) {
      throw new AppError(`Failed to generate download link: ${error.message}`, 500, 'STORAGE_URL_FAILED');
    }
    return data?.signedUrl || null;
  }
}

export const StorageService = new StorageServiceClass();
