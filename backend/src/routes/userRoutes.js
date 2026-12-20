import { Router } from 'express';
import { UserController } from '../controllers/UserController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ROLES, INTERNAL_ROLES } from '../constants/roles.js';
import { idParamSchema } from '../validators/commonValidator.js';
import { createUserSchema, listUsersQuerySchema, updateUserSchema } from '../validators/userValidator.js';

const router = Router();
router.use(authenticate);

router.get('/', authorizeRoles(...INTERNAL_ROLES), validateRequest({ query: listUsersQuerySchema }), asyncHandler(UserController.list));
router.get('/developers/workload', authorizeRoles(ROLES.ADMIN, ROLES.PROJECT_MANAGER, ROLES.TEAM_HEAD), asyncHandler(UserController.getDevelopersWorkload));
router.get('/:id', authorizeRoles(...INTERNAL_ROLES), validateRequest({ params: idParamSchema }), asyncHandler(UserController.getById));
router.post('/', authorizeRoles(ROLES.ADMIN), validateRequest({ body: createUserSchema }), asyncHandler(UserController.create));
router.patch('/:id', validateRequest({ params: idParamSchema, body: updateUserSchema }), asyncHandler(UserController.update));
router.delete('/:id', authorizeRoles(ROLES.ADMIN), validateRequest({ params: idParamSchema }), asyncHandler(UserController.deactivate));

export default router;
