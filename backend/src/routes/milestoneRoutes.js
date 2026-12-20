import { Router } from 'express';
import { MilestoneController } from '../controllers/MilestoneController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ALL_ROLES, MANAGEMENT_ROLES } from '../constants/roles.js';
import { idParamSchema } from '../validators/commonValidator.js';
import { createMilestoneSchema, listMilestonesQuerySchema, updateMilestoneSchema } from '../validators/milestoneValidator.js';

const router = Router();
router.use(authenticate);

router.get('/', authorizeRoles(...ALL_ROLES), validateRequest({ query: listMilestonesQuerySchema }), asyncHandler(MilestoneController.list));
router.post('/', authorizeRoles(...MANAGEMENT_ROLES), validateRequest({ body: createMilestoneSchema }), asyncHandler(MilestoneController.create));
router.patch('/:id', authorizeRoles(...MANAGEMENT_ROLES), validateRequest({ params: idParamSchema, body: updateMilestoneSchema }), asyncHandler(MilestoneController.update));
router.post('/:id/approve', authorizeRoles(...MANAGEMENT_ROLES), validateRequest({ params: idParamSchema }), asyncHandler(MilestoneController.approve));

export default router;
