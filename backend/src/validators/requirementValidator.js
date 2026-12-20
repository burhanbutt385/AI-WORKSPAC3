import { z } from 'zod';
import { PRIORITIES, REQUIREMENT_STATUSES } from '../constants/statuses.js';
import { paginationQuerySchema, uuidSchema } from './commonValidator.js';

export const listRequirementsQuerySchema = paginationQuerySchema.extend({
  status: z.enum(Object.values(REQUIREMENT_STATUSES)).optional(),
  priority: z.enum(PRIORITIES).optional(),
  projectId: uuidSchema.optional(),
  clientId: uuidSchema.optional(),
});

export const createRequirementSchema = z.object({
  projectId: uuidSchema.nullable().optional(),
  clientId: uuidSchema.optional(),
  title: z.string().trim().min(3).max(180),
  description: z.string().trim().min(10).max(8000),
  businessObjectives: z.string().trim().max(3000).optional().default(''),
  requiredFeatures: z.array(z.string().trim().min(1)).optional().default([]),
  expectedDeliverables: z.string().trim().max(3000).optional().default(''),
  preferredTechnology: z.string().trim().max(300).optional().default(''),
  deadline: z.string().date().nullable().optional(),
  priority: z.enum(PRIORITIES).optional().default('MEDIUM'),
});

export const reviewRequirementSchema = z.object({
  status: z.enum(Object.values(REQUIREMENT_STATUSES)),
  internalNotes: z.string().trim().max(4000).optional(),
  clarificationRequest: z.string().trim().max(2000).optional(),
  projectId: uuidSchema.nullable().optional(),
});

export const approveAiTaskPlanSchema = z.object({
  projectId: uuidSchema,
  tasks: z
    .array(
      z.object({
        title: z.string().trim().min(2).max(180),
        description: z.string().trim().max(4000).optional().default(''),
        priority: z.enum(PRIORITIES).optional().default('MEDIUM'),
        ticketType: z
          .enum(['FEATURE', 'BUG', 'IMPROVEMENT', 'DOCUMENTATION', 'TESTING', 'RESEARCH'])
          .optional()
          .default('FEATURE'),
        estimatedHours: z.coerce.number().min(0).max(1000).optional().default(4),
        teamId: uuidSchema.nullable().optional(),
        assignedTo: uuidSchema.nullable().optional(),
        milestoneId: uuidSchema.nullable().optional(),
        deadline: z.string().date().nullable().optional(),
      })
    )
    .min(1, 'At least one task must be approved'),
});
