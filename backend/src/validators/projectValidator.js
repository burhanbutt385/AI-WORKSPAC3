import { z } from 'zod';
import { PRIORITIES, PROJECT_STATUSES } from '../constants/statuses.js';
import { paginationQuerySchema, uuidSchema } from './commonValidator.js';

export const listProjectsQuerySchema = paginationQuerySchema.extend({
  status: z.enum(Object.values(PROJECT_STATUSES)).optional(),
  priority: z.enum(PRIORITIES).optional(),
  clientId: uuidSchema.optional(),
});

export const createProjectSchema = z.object({
  name: z.string().trim().min(2).max(160),
  clientId: uuidSchema,
  managerId: uuidSchema.nullable().optional(),
  description: z.string().trim().max(4000).optional().default(''),
  startDate: z.string().date().nullable().optional(),
  deadline: z.string().date().nullable().optional(),
  priority: z.enum(PRIORITIES).optional().default('MEDIUM'),
  status: z.enum(Object.values(PROJECT_STATUSES)).optional().default('PLANNING'),
  teamIds: z.array(uuidSchema).optional().default([]),
});

export const updateProjectSchema = z.object({
  name: z.string().trim().min(2).max(160).optional(),
  managerId: uuidSchema.nullable().optional(),
  description: z.string().trim().max(4000).optional(),
  startDate: z.string().date().nullable().optional(),
  deadline: z.string().date().nullable().optional(),
  priority: z.enum(PRIORITIES).optional(),
  status: z.enum(Object.values(PROJECT_STATUSES)).optional(),
});

export const assignProjectTeamsSchema = z.object({
  teamIds: z.array(uuidSchema),
});
