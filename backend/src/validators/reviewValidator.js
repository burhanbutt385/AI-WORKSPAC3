import { z } from 'zod';
import { REVIEW_DECISIONS } from '../constants/statuses.js';
import { paginationQuerySchema, uuidSchema } from './commonValidator.js';

export const listReviewsQuerySchema = paginationQuerySchema.extend({
  ticketId: uuidSchema.optional(),
  decision: z.enum(['PENDING', ...Object.values(REVIEW_DECISIONS)]).optional(),
  reviewLevel: z.coerce.number().int().min(1).max(2).optional(),
  teamId: uuidSchema.optional(),
});

export const submitForReviewSchema = z.object({
  ticketId: uuidSchema,
  submissionNotes: z.string().trim().max(2000).optional().default(''),
});

export const reviewDecisionSchema = z.object({
  decision: z.enum(Object.values(REVIEW_DECISIONS)),
  comments: z.string().trim().max(3000).optional().default(''),
  requireManagerApproval: z.boolean().optional().default(false),
});
