import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load backend/.env if present, falling back to root .env
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

function toInt(value, fallback) {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function toFloat(value, fallback) {
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export const env = Object.freeze({
  nodeEnv: process.env.NODE_ENV || 'development',
  port: toInt(process.env.PORT, 5000),
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  rateLimitWindowMs: toInt(process.env.RATE_LIMIT_WINDOW_MS, 15 * 60 * 1000),
  rateLimitMax: toInt(process.env.RATE_LIMIT_MAX, 200),
  aiRateLimitMax: toInt(process.env.AI_RATE_LIMIT_MAX, 30),

  supabaseUrl: process.env.SUPABASE_URL || '',
  supabaseAnonKey: process.env.SUPABASE_ANON_KEY || '',
  supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || '',
  supabaseStorageBucket: process.env.SUPABASE_STORAGE_BUCKET || 'workspace-files',

  geminiApiKey: process.env.GEMINI_API_KEY || '',
  geminiModel: process.env.GEMINI_MODEL || 'gemini-3.8-flash',
  geminiMaxOutputTokens: toInt(process.env.GEMINI_MAX_OUTPUT_TOKENS, 4096),
  geminiTemperature: toFloat(process.env.GEMINI_TEMPERATURE, 0.3),
});

export function isSupabaseConfigured() {
  return Boolean(
    env.supabaseUrl &&
      !env.supabaseUrl.includes('your-project-ref') &&
      env.supabaseServiceRoleKey &&
      !env.supabaseServiceRoleKey.includes('your-supabase')
  );
}

export function isGeminiConfigured() {
  return Boolean(env.geminiApiKey && !env.geminiApiKey.includes('your-gemini'));
}
