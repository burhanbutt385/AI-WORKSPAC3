import { Router } from 'express';
import { z } from 'zod';
import { CommentController } from '../controllers/CommentController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { idParamSchema, uuidSchema } from '../validators/commonValidator.js';
import { createCommentSchema } from '../validators/ticketValidator.js';

const router = Router();
router.use(authenticate);

router.get('/ticket/:ticketId', validateRequest({ params: z.object({ ticketId: uuidSchema }) }), asyncHandler(CommentController.listByTicket));
router.post('/', validateRequest({ body: createCommentSchema }), asyncHandler(CommentController.create));
router.delete('/:id', validateRequest({ params: idParamSchema }), asyncHandler(CommentController.remove));

export default router;
