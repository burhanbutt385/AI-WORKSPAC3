import { Router } from 'express';
import { ChangeRequestController } from '../controllers/ChangeRequestController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ALL_ROLES, MANAGEMENT_ROLES, ROLES } from '../constants/roles.js';
import { idParamSchema } from '../validators/commonValidator.js';
import {
  createChangeRequestSchema,
  listChangeRequestsQuerySchema,
  updateChangeRequestStatusSchema,
} from '../validators/changeRequestValidator.js';

const router = Router();
router.use(authenticate);

router.get('/', authorizeRoles(...ALL_ROLES), validateRequest({ query: listChangeRequestsQuerySchema }), asyncHandler(ChangeRequestController.list));
router.get('/:id', authorizeRoles(...ALL_ROLES), validateRequest({ params: idParamSchema }), asyncHandler(ChangeRequestController.getById));
router.post('/', authorizeRoles(ROLES.ADMIN, ROLES.PROJECT_MANAGER, ROLES.CLIENT), validateRequest({ body: createChangeRequestSchema }), asyncHandler(ChangeRequestController.create));
router.patch('/:id/status', authorizeRoles(...MANAGEMENT_ROLES), validateRequest({ params: idParamSchema, body: updateChangeRequestStatusSchema }), asyncHandler(ChangeRequestController.updateStatus));

export default router;
