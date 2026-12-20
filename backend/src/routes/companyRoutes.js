import { Router } from 'express';
import { z } from 'zod';
import { CompanyController } from '../controllers/CompanyController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ROLES } from '../constants/roles.js';

const router = Router();
router.use(authenticate);

const updateCompanySchema = z.object({
  name: z.string().trim().min(2).max(160).optional(),
  industry: z.string().trim().max(120).optional(),
  website: z.string().trim().max(255).optional(),
  settings: z.record(z.unknown()).optional(),
});

router.get('/me', asyncHandler(CompanyController.getMyCompany));
router.patch('/me', authorizeRoles(ROLES.ADMIN), validateRequest({ body: updateCompanySchema }), asyncHandler(CompanyController.updateMyCompany));
router.get('/activity-logs', authorizeRoles(ROLES.ADMIN, ROLES.PROJECT_MANAGER), asyncHandler(CompanyController.getActivityLogs));

export default router;
