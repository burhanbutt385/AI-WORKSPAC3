import { z } from 'zod';
import { ALL_ROLES } from '../constants/roles.js';
import { ACCOUNT_STATUSES } from '../constants/statuses.js';
import { paginationQuerySchema } from './commonValidator.js';

export const listUsersQuerySchema = paginationQuerySchema.extend({
  role: z.enum(ALL_ROLES).optional(),
  status: z.enum(ACCOUNT_STATUSES).optional(),
});

export const createUserSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().email().trim().toLowerCase(),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
  role: z.enum(ALL_ROLES),
  skills: z.array(z.string().trim().min(1).max(60)).optional().default([]),
  experienceSummary: z.string().trim().max(1000).optional().default(''),
});

export const updateUserSchema = z.object({
  fullName: z.string().trim().min(2).max(120).optional(),
  role: z.enum(ALL_ROLES).optional(),
  skills: z.array(z.string().trim().min(1).max(60)).optional(),
  experienceSummary: z.string().trim().max(1000).optional(),
  status: z.enum(ACCOUNT_STATUSES).optional(),
  avatarUrl: z.string().url().nullable().optional(),
});
