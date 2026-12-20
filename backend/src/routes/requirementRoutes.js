import { Router } from 'express';
import multer from 'multer';
import { RequirementController } from '../controllers/RequirementController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ALL_ROLES, MANAGEMENT_ROLES, ROLES } from '../constants/roles.js';
import { idParamSchema } from '../validators/commonValidator.js';
import {
  approveAiTaskPlanSchema,
  createRequirementSchema,
  listRequirementsQuerySchema,
  reviewRequirementSchema,
} from '../validators/requirementValidator.js';

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

router.use(authenticate);

router.get('/', authorizeRoles(...ALL_ROLES), validateRequest({ query: listRequirementsQuerySchema }), asyncHandler(RequirementController.list));
router.get('/:id', authorizeRoles(...ALL_ROLES), validateRequest({ params: idParamSchema }), asyncHandler(RequirementController.getById));
router.post('/', authorizeRoles(ROLES.ADMIN, ROLES.PROJECT_MANAGER, ROLES.CLIENT), validateRequest({ body: createRequirementSchema }), asyncHandler(RequirementController.create));
router.patch('/:id/review', authorizeRoles(...MANAGEMENT_ROLES), validateRequest({ params: idParamSchema, body: reviewRequirementSchema }), asyncHandler(RequirementController.review));
router.post('/:id/attachments', authorizeRoles(ROLES.ADMIN, ROLES.PROJECT_MANAGER, ROLES.CLIENT), validateRequest({ params: idParamSchema }), upload.single('file'), asyncHandler(RequirementController.uploadAttachment));
router.post('/:id/approve-plan', authorizeRoles(...MANAGEMENT_ROLES), validateRequest({ params: idParamSchema, body: approveAiTaskPlanSchema }), asyncHandler(RequirementController.approveAiTaskPlan));

export default router;
