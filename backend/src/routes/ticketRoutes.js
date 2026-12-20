import { Router } from 'express';
import multer from 'multer';
import { TicketController } from '../controllers/TicketController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ALL_ROLES, INTERNAL_ROLES, ROLES } from '../constants/roles.js';
import { idParamSchema } from '../validators/commonValidator.js';
import { createTicketSchema, listTicketsQuerySchema, updateTicketSchema } from '../validators/ticketValidator.js';

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

router.use(authenticate);

router.get('/', authorizeRoles(...ALL_ROLES), validateRequest({ query: listTicketsQuerySchema }), asyncHandler(TicketController.list));
router.get('/:id', authorizeRoles(...ALL_ROLES), validateRequest({ params: idParamSchema }), asyncHandler(TicketController.getById));
router.post('/', authorizeRoles(ROLES.ADMIN, ROLES.PROJECT_MANAGER, ROLES.TEAM_HEAD), validateRequest({ body: createTicketSchema }), asyncHandler(TicketController.create));
router.patch('/:id', authorizeRoles(...INTERNAL_ROLES), validateRequest({ params: idParamSchema, body: updateTicketSchema }), asyncHandler(TicketController.update));
router.post('/:id/attachments', authorizeRoles(...INTERNAL_ROLES), validateRequest({ params: idParamSchema }), upload.single('file'), asyncHandler(TicketController.uploadAttachment));

export default router;
