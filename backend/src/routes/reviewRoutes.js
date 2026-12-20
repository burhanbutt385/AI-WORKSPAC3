import { Router } from 'express';
import { ReviewController } from '../controllers/ReviewController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { INTERNAL_ROLES, ROLES } from '../constants/roles.js';
import { idParamSchema } from '../validators/commonValidator.js';
import { listReviewsQuerySchema, reviewDecisionSchema, submitForReviewSchema } from '../validators/reviewValidator.js';

const router = Router();
router.use(authenticate);

router.get('/', authorizeRoles(...INTERNAL_ROLES), validateRequest({ query: listReviewsQuerySchema }), asyncHandler(ReviewController.list));
router.post('/submit', authorizeRoles(...INTERNAL_ROLES), validateRequest({ body: submitForReviewSchema }), asyncHandler(ReviewController.submitForReview));
router.patch('/:id/decide', authorizeRoles(ROLES.ADMIN, ROLES.PROJECT_MANAGER, ROLES.TEAM_HEAD), validateRequest({ params: idParamSchema, body: reviewDecisionSchema }), asyncHandler(ReviewController.decide));

export default router;
