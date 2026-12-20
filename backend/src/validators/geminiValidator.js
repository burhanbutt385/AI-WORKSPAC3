import { z } from 'zod';
import { uuidSchema } from './commonValidator.js';

export const analyzeRequirementAiSchema = z.object({
  requirementId: uuidSchema,
});

export const recommendTeamsAiSchema = z.object({
  projectId: uuidSchema,
  tasks: z
    .array(
      z.object({
        title: z.string().min(2),
        description: z.string().optional().default(''),
        requiredSkills: z.array(z.string()).optional().default([]),
        estimatedHours: z.coerce.number().min(0).optional().default(4),
      })
    )
    .min(1),
});

export const analyzeChangeImpactSchema = z.object({
  changeRequestId: uuidSchema,
});

export const createConversationSchema = z.object({
  title: z.string().trim().min(1).max(120).optional().default('AI Workspace Assistant'),
  projectId: uuidSchema.nullable().optional(),
  contextType: z.string().trim().max(40).optional().default('GENERAL'),
});

export const aiChatSchema = z.object({
  conversationId: uuidSchema.optional(),
  projectId: uuidSchema.nullable().optional(),
  message: z.string().trim().min(1).max(4000),
});

export const summarizeReportSchema = z.object({
  reportType: z.enum(['overview', 'teams', 'deadlines']).default('overview'),
});
