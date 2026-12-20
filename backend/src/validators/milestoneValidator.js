import { z } from 'zod';
import { MILESTONE_STATUSES } from '../constants/statuses.js';
import { paginationQuerySchema, uuidSchema } from './commonValidator.js';

export const listMilestonesQuerySchema = paginationQuerySchema.extend({
  projectId: uuidSchema,
});

export const createMilestoneSchema = z.object({
  projectId: uuidSchema,
  title: z.string().trim().min(2).max(160),
  description: z.string().trim().max(2000).optional().default(''),
  dueDate: z.string().date().nullable().optional(),
});

export const updateMilestoneSchema = z.object({
  title: z.string().trim().min(2).max(160).optional(),
  description: z.string().trim().max(2000).optional(),
  dueDate: z.string().date().nullable().optional(),
  status: z.enum(Object.values(MILESTONE_STATUSES)).optional(),
});
