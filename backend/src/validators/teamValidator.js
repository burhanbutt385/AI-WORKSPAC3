import { z } from 'zod';
import { paginationQuerySchema, uuidSchema } from './commonValidator.js';

export const listTeamsQuerySchema = paginationQuerySchema.extend({
  status: z.enum(['ACTIVE', 'INACTIVE']).optional(),
});

export const createTeamSchema = z.object({
  name: z.string().trim().min(2).max(100),
  description: z.string().trim().max(1000).optional().default(''),
  specialization: z.string().trim().min(2).max(120).optional().default('General Engineering'),
  teamHeadId: uuidSchema.nullable().optional(),
});

export const updateTeamSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  description: z.string().trim().max(1000).optional(),
  specialization: z.string().trim().min(2).max(120).optional(),
  teamHeadId: uuidSchema.nullable().optional(),
  status: z.enum(['ACTIVE', 'INACTIVE']).optional(),
});

export const teamMemberBodySchema = z.object({
  developerId: uuidSchema,
});
