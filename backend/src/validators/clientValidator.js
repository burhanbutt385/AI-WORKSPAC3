import { z } from 'zod';
import { ACCOUNT_STATUSES } from '../constants/statuses.js';
import { paginationQuerySchema, uuidSchema } from './commonValidator.js';

export const listClientsQuerySchema = paginationQuerySchema.extend({
  status: z.enum(ACCOUNT_STATUSES).optional(),
});

export const createClientSchema = z.object({
  clientName: z.string().trim().min(2).max(120),
  companyName: z.string().trim().min(2).max(160),
  email: z.string().email().trim().toLowerCase(),
  contactNumber: z.string().trim().max(40).optional().default(''),
  companyDetails: z.string().trim().max(2000).optional().default(''),
  userId: uuidSchema.nullable().optional(),
  password: z.string().min(8).max(128).optional(),
});

export const updateClientSchema = z.object({
  clientName: z.string().trim().min(2).max(120).optional(),
  companyName: z.string().trim().min(2).max(160).optional(),
  email: z.string().email().trim().toLowerCase().optional(),
  contactNumber: z.string().trim().max(40).optional(),
  companyDetails: z.string().trim().max(2000).optional(),
  status: z.enum(ACCOUNT_STATUSES).optional(),
});
