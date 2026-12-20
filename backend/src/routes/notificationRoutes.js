import { Router } from 'express';
import { NotificationController } from '../controllers/NotificationController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { idParamSchema } from '../validators/commonValidator.js';

const router = Router();
router.use(authenticate);

router.get('/', asyncHandler(NotificationController.list));
router.get('/unread-count', asyncHandler(NotificationController.unreadCount));
router.patch('/read-all', asyncHandler(NotificationController.markAllRead));
router.patch('/:id/read', validateRequest({ params: idParamSchema }), asyncHandler(NotificationController.markRead));

export default router;
