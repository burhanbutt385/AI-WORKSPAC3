import { z } from 'zod';
import { paginationQuerySchema, uuidSchema } from './commonValidator.js';

export const listProgressQuerySchema = paginationQuerySchema.extend({
  ticketId: uuidSchema.optional(),
  developerId: uuidSchema.optional(),
});

export const createProgressUpdateSchema = z.object({
  ticketId: uuidSchema,
  summary: z.string().trim().min(3).max(3000),
  percentComplete: z.coerce.number().int().min(0).max(100),
  hoursLogged: z.coerce.number().min(0).max(24),
  blockers: z.string().trim().max(1000).optional().default(''),
  updateDate: z.string().date().optional(),
});
