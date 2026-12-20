import { Router } from 'express';
import { ProgressController } from '../controllers/ProgressController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { INTERNAL_ROLES } from '../constants/roles.js';
import { createProgressUpdateSchema, listProgressQuerySchema } from '../validators/progressValidator.js';

const router = Router();
router.use(authenticate);

router.get('/', authorizeRoles(...INTERNAL_ROLES), validateRequest({ query: listProgressQuerySchema }), asyncHandler(ProgressController.list));
router.post('/', authorizeRoles(...INTERNAL_ROLES), validateRequest({ body: createProgressUpdateSchema }), asyncHandler(ProgressController.create));

export default router;
