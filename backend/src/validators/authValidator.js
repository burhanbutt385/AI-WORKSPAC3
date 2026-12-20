import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Valid email is required').trim().toLowerCase(),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const refreshSessionSchema = z.object({
  refreshToken: z.string().min(10, 'Refresh token is required'),
});
