import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';

function createLimiter({ windowMs, max, message, code }) {
  return rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    skip: () => env.nodeEnv === 'test',
    handler: (_req, res) => {
      res.status(429).json({
        success: false,
        message,
        error: { code },
      });
    },
  });
}

export const apiRateLimiter = createLimiter({
  windowMs: env.rateLimitWindowMs,
  max: env.rateLimitMax,
  message: 'Too many requests, please try again later.',
  code: 'RATE_LIMIT_EXCEEDED',
});

export const aiRateLimiter = createLimiter({
  windowMs: env.rateLimitWindowMs,
  max: env.aiRateLimitMax,
  message: 'AI assistant rate limit reached. Please wait before sending more prompts.',
  code: 'AI_RATE_LIMIT_EXCEEDED',
});

export const authRateLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: 'Too many authentication attempts. Please try again later.',
  code: 'AUTH_RATE_LIMIT_EXCEEDED',
});
