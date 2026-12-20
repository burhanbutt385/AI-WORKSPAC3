import { Router } from 'express';
import { GeminiController } from '../controllers/GeminiController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { aiRateLimiter } from '../middleware/rateLimitMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ALL_ROLES, MANAGEMENT_ROLES, ROLES } from '../constants/roles.js';
import { idParamSchema } from '../validators/commonValidator.js';
import {
  aiChatSchema,
  analyzeChangeImpactSchema,
  analyzeRequirementAiSchema,
  createConversationSchema,
  recommendTeamsAiSchema,
  summarizeReportSchema,
} from '../validators/geminiValidator.js';

const router = Router();

router.use(authenticate);
router.use(aiRateLimiter);

router.post('/analyze-requirement', authorizeRoles(...MANAGEMENT_ROLES), validateRequest({ body: analyzeRequirementAiSchema }), asyncHandler(GeminiController.analyzeRequirement));
router.post('/recommend-teams', authorizeRoles(ROLES.ADMIN, ROLES.PROJECT_MANAGER, ROLES.TEAM_HEAD), validateRequest({ body: recommendTeamsAiSchema }), asyncHandler(GeminiController.recommendTeams));
router.post('/analyze-change-impact', authorizeRoles(...MANAGEMENT_ROLES), validateRequest({ body: analyzeChangeImpactSchema }), asyncHandler(GeminiController.analyzeChangeImpact));
router.post('/summarize-report', authorizeRoles(...ALL_ROLES), validateRequest({ body: summarizeReportSchema }), asyncHandler(GeminiController.summarizeReport));

router.get('/conversations', authorizeRoles(...ALL_ROLES), asyncHandler(GeminiController.listConversations));
router.post('/conversations', authorizeRoles(...ALL_ROLES), validateRequest({ body: createConversationSchema }), asyncHandler(GeminiController.createConversation));
router.get('/conversations/:id', authorizeRoles(...ALL_ROLES), validateRequest({ params: idParamSchema }), asyncHandler(GeminiController.getConversation));
router.delete('/conversations/:id/messages', authorizeRoles(...ALL_ROLES), validateRequest({ params: idParamSchema }), asyncHandler(GeminiController.clearConversation));
router.post('/chat', authorizeRoles(...ALL_ROLES), validateRequest({ body: aiChatSchema }), asyncHandler(GeminiController.chat));

export default router;
