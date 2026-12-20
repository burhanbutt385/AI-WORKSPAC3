import { Router } from 'express';
import { isGeminiConfigured, isSupabaseConfigured, env } from '../config/env.js';
import authRoutes from './authRoutes.js';
import userRoutes from './userRoutes.js';
import companyRoutes from './companyRoutes.js';
import clientRoutes from './clientRoutes.js';
import teamRoutes from './teamRoutes.js';
import projectRoutes from './projectRoutes.js';
import requirementRoutes from './requirementRoutes.js';
import milestoneRoutes from './milestoneRoutes.js';
import ticketRoutes from './ticketRoutes.js';
import commentRoutes from './commentRoutes.js';
import reviewRoutes from './reviewRoutes.js';
import progressRoutes from './progressRoutes.js';
import changeRequestRoutes from './changeRequestRoutes.js';
import notificationRoutes from './notificationRoutes.js';
import reportRoutes from './reportRoutes.js';
import geminiRoutes from './geminiRoutes.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'AI Workspace API is healthy',
    data: {
      environment: env.nodeEnv,
      geminiModel: env.geminiModel,
      supabaseConfigured: isSupabaseConfigured(),
      geminiConfigured: isGeminiConfigured(),
      timestamp: new Date().toISOString(),
    },
  });
});

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/companies', companyRoutes);
router.use('/clients', clientRoutes);
router.use('/teams', teamRoutes);
router.use('/projects', projectRoutes);
router.use('/requirements', requirementRoutes);
router.use('/milestones', milestoneRoutes);
router.use('/tickets', ticketRoutes);
router.use('/comments', commentRoutes);
router.use('/reviews', reviewRoutes);
router.use('/progress', progressRoutes);
router.use('/change-requests', changeRequestRoutes);
router.use('/notifications', notificationRoutes);
router.use('/reports', reportRoutes);
router.use('/ai', geminiRoutes);

export default router;
