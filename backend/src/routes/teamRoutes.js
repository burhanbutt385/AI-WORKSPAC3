import { Router } from 'express';
import { z } from 'zod';
import { TeamController } from '../controllers/TeamController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { INTERNAL_ROLES, ROLES } from '../constants/roles.js';
import { idParamSchema, uuidSchema } from '../validators/commonValidator.js';
import { createTeamSchema, listTeamsQuerySchema, teamMemberBodySchema, updateTeamSchema } from '../validators/teamValidator.js';

const router = Router();
router.use(authenticate);

const removeMemberParamsSchema = z.object({
  id: uuidSchema,
  developerId: uuidSchema,
});

router.get('/', authorizeRoles(...INTERNAL_ROLES), validateRequest({ query: listTeamsQuerySchema }), asyncHandler(TeamController.list));
router.get('/:id', authorizeRoles(...INTERNAL_ROLES), validateRequest({ params: idParamSchema }), asyncHandler(TeamController.getById));
router.post('/', authorizeRoles(ROLES.ADMIN), validateRequest({ body: createTeamSchema }), asyncHandler(TeamController.create));
router.patch('/:id', authorizeRoles(ROLES.ADMIN), validateRequest({ params: idParamSchema, body: updateTeamSchema }), asyncHandler(TeamController.update));
router.post('/:id/members', authorizeRoles(ROLES.ADMIN, ROLES.TEAM_HEAD), validateRequest({ params: idParamSchema, body: teamMemberBodySchema }), asyncHandler(TeamController.addMember));
router.delete('/:id/members/:developerId', authorizeRoles(ROLES.ADMIN, ROLES.TEAM_HEAD), validateRequest({ params: removeMemberParamsSchema }), asyncHandler(TeamController.removeMember));

export default router;
