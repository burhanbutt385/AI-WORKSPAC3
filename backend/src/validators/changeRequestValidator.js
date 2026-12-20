import { z } from 'zod';
import { CHANGE_REQUEST_STATUSES } from '../constants/statuses.js';
import { paginationQuerySchema, uuidSchema } from './commonValidator.js';

export const listChangeRequestsQuerySchema = paginationQuerySchema.extend({
  projectId: uuidSchema.optional(),
  clientId: uuidSchema.optional(),
  status: z.enum(Object.values(CHANGE_REQUEST_STATUSES)).optional(),
});

export const createChangeRequestSchema = z.object({
  projectId: uuidSchema,
  clientId: uuidSchema.optional(),
  title: z.string().trim().min(3).max(180),
  description: z.string().trim().min(10).max(5000),
  reason: z.string().trim().max(2000).optional().default(''),
});

export const updateChangeRequestStatusSchema = z.object({
  status: z.enum(Object.values(CHANGE_REQUEST_STATUSES)),
  managerNotes: z.string().trim().max(3000).optional().default(''),
});
