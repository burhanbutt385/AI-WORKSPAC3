import { Router } from 'express';
import { ClientController } from '../controllers/ClientController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ALL_ROLES, MANAGEMENT_ROLES } from '../constants/roles.js';
import { idParamSchema } from '../validators/commonValidator.js';
import { createClientSchema, listClientsQuerySchema, updateClientSchema } from '../validators/clientValidator.js';

const router = Router();
router.use(authenticate);

router.get('/', authorizeRoles(...ALL_ROLES), validateRequest({ query: listClientsQuerySchema }), asyncHandler(ClientController.list));
router.get('/:id', authorizeRoles(...ALL_ROLES), validateRequest({ params: idParamSchema }), asyncHandler(ClientController.getById));
router.post('/', authorizeRoles(...MANAGEMENT_ROLES), validateRequest({ body: createClientSchema }), asyncHandler(ClientController.create));
router.patch('/:id', authorizeRoles(...MANAGEMENT_ROLES), validateRequest({ params: idParamSchema, body: updateClientSchema }), asyncHandler(ClientController.update));

export default router;
