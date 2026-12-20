import { Router } from 'express';
import { ProjectController } from '../controllers/ProjectController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ALL_ROLES, MANAGEMENT_ROLES } from '../constants/roles.js';
import { idParamSchema } from '../validators/commonValidator.js';
import { assignProjectTeamsSchema, createProjectSchema, listProjectsQuerySchema, updateProjectSchema } from '../validators/projectValidator.js';

const router = Router();
router.use(authenticate);

router.get('/', authorizeRoles(...ALL_ROLES), validateRequest({ query: listProjectsQuerySchema }), asyncHandler(ProjectController.list));
router.get('/:id', authorizeRoles(...ALL_ROLES), validateRequest({ params: idParamSchema }), asyncHandler(ProjectController.getById));
router.get('/:id/timeline', authorizeRoles(...ALL_ROLES), validateRequest({ params: idParamSchema }), asyncHandler(ProjectController.getTimeline));
router.post('/', authorizeRoles(...MANAGEMENT_ROLES), validateRequest({ body: createProjectSchema }), asyncHandler(ProjectController.create));
router.patch('/:id', authorizeRoles(...MANAGEMENT_ROLES), validateRequest({ params: idParamSchema, body: updateProjectSchema }), asyncHandler(ProjectController.update));
router.put('/:id/teams', authorizeRoles(...MANAGEMENT_ROLES), validateRequest({ params: idParamSchema, body: assignProjectTeamsSchema }), asyncHandler(ProjectController.assignTeams));

export default router;
