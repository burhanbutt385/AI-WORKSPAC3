import { z } from 'zod';
import { PRIORITIES, TICKET_STATUSES, TICKET_TYPES } from '../constants/statuses.js';
import { paginationQuerySchema, uuidSchema } from './commonValidator.js';

export const listTicketsQuerySchema = paginationQuerySchema.extend({
  projectId: uuidSchema.optional(),
  teamId: uuidSchema.optional(),
  assignedTo: uuidSchema.optional(),
  status: z.enum(Object.values(TICKET_STATUSES)).optional(),
  priority: z.enum(PRIORITIES).optional(),
  ticketType: z.enum(TICKET_TYPES).optional(),
  overdueOnly: z.coerce.boolean().optional(),
});

export const createTicketSchema = z.object({
  projectId: uuidSchema,
  teamId: uuidSchema.nullable().optional(),
  milestoneId: uuidSchema.nullable().optional(),
  assignedTo: uuidSchema.nullable().optional(),
  title: z.string().trim().min(2).max(180),
  description: z.string().trim().max(6000).optional().default(''),
  ticketType: z.enum(TICKET_TYPES).optional().default('FEATURE'),
  priority: z.enum(PRIORITIES).optional().default('MEDIUM'),
  status: z.enum(Object.values(TICKET_STATUSES)).optional().default('BACKLOG'),
  startDate: z.string().date().nullable().optional(),
  deadline: z.string().date().nullable().optional(),
  estimatedHours: z.coerce.number().min(0).max(1000).optional().default(0),
});

export const updateTicketSchema = z.object({
  teamId: uuidSchema.nullable().optional(),
  milestoneId: uuidSchema.nullable().optional(),
  assignedTo: uuidSchema.nullable().optional(),
  title: z.string().trim().min(2).max(180).optional(),
  description: z.string().trim().max(6000).optional(),
  ticketType: z.enum(TICKET_TYPES).optional(),
  priority: z.enum(PRIORITIES).optional(),
  status: z.enum(Object.values(TICKET_STATUSES)).optional(),
  startDate: z.string().date().nullable().optional(),
  deadline: z.string().date().nullable().optional(),
  estimatedHours: z.coerce.number().min(0).max(1000).optional(),
  actualHours: z.coerce.number().min(0).max(2000).optional(),
});

export const createCommentSchema = z.object({
  ticketId: uuidSchema,
  content: z.string().trim().min(1).max(4000),
  isInternal: z.boolean().optional().default(true),
});
