import { Router } from 'express';
import { ReportController } from '../controllers/ReportController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ALL_ROLES, MANAGEMENT_ROLES } from '../constants/roles.js';

const router = Router();
router.use(authenticate);

router.get('/dashboard', authorizeRoles(...ALL_ROLES), asyncHandler(ReportController.dashboard));
router.get('/export', authorizeRoles(...ALL_ROLES), asyncHandler(ReportController.exportCsv));
router.get('/activity-logs', authorizeRoles(...MANAGEMENT_ROLES), asyncHandler(ReportController.activityLogs));

export default router;
