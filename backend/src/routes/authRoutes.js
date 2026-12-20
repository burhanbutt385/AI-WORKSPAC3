import { Router } from 'express';
import { AuthController } from '../controllers/AuthController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { authRateLimiter } from '../middleware/rateLimitMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { loginSchema, refreshSessionSchema } from '../validators/authValidator.js';

const router = Router();

router.post('/login', authRateLimiter, validateRequest({ body: loginSchema }), asyncHandler(AuthController.login));
router.post('/refresh', authRateLimiter, validateRequest({ body: refreshSessionSchema }), asyncHandler(AuthController.refresh));
router.get('/me', authenticate, asyncHandler(AuthController.me));
router.post('/logout', authenticate, asyncHandler(AuthController.logout));

export default router;
