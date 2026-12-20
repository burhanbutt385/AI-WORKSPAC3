import { GeminiService } from '../services/GeminiService.js';
import { ReportService } from '../services/ReportService.js';
import { RequirementModel } from '../models/RequirementModel.js';
import { ProjectModel } from '../models/ProjectModel.js';
import { TeamModel } from '../models/TeamModel.js';
import { UserModel } from '../models/UserModel.js';
import { ChangeRequestModel } from '../models/ChangeRequestModel.js';
import { AiConversationModel } from '../models/AiConversationModel.js';
import { ActivityLogModel } from '../models/ActivityLogModel.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { parsePagination } from '../utils/pagination.js';

export const GeminiController = {
  async analyzeRequirement(req, res) {
    const requirement = await RequirementModel.findByIdOrThrow(req.body.requirementId, {
      companyId: req.user.company_id,
    });

    const teamsResult = await TeamModel.listTeams(req.user.company_id, {
      status: 'ACTIVE',
      page: 1,
      limit: 50,
      from: 0,
      to: 49,
    });

    const analysis = await GeminiService.analyzeRequirement(requirement, teamsResult.items);

    const updated = await RequirementModel.updateById(
      requirement.id,
      { ai_analysis: analysis },
      { companyId: req.user.company_id }
    );

    await ActivityLogModel.record({
      companyId: req.user.company_id,
      actorId: req.user.id,
      action: 'AI_REQUIREMENT_ANALYZED',
      entityType: 'requirement',
      entityId: updated.id,
    });

    return sendSuccess(res, {
      message: 'Gemini requirement analysis generated (awaiting manager approval)',
      data: { requirementId: updated.id, analysis },
    });
  },

  async recommendTeams(req, res) {
    const project = await ProjectModel.assertUserCanAccessProject(req.user, req.body.projectId);
    const [teamsResult, developers] = await Promise.all([
      TeamModel.listTeams(req.user.company_id, { status: 'ACTIVE', page: 1, limit: 50, from: 0, to: 49 }),
      UserModel.getDevelopersWithWorkload(req.user.company_id),
    ]);

    const recommendations = await GeminiService.recommendTaskDistribution({
      projectName: project.name,
      tasks: req.body.tasks,
      teams: teamsResult.items,
      developers,
    });

    return sendSuccess(res, {
      message: 'AI team and developer recommendations generated',
      data: recommendations,
    });
  },

  async analyzeChangeImpact(req, res) {
    const changeRequest = await ChangeRequestModel.findByIdOrThrow(req.body.changeRequestId, {
      companyId: req.user.company_id,
    });
    const projectDetails = await ProjectModel.getProjectDetails(req.user, changeRequest.project_id);

    const impact = await GeminiService.analyzeChangeRequestImpact({
      changeRequest,
      project: projectDetails,
      tickets: projectDetails.tickets || [],
      teams: projectDetails.teams || [],
    });

    await ChangeRequestModel.updateById(
      changeRequest.id,
      { ai_impact_analysis: impact },
      { companyId: req.user.company_id }
    );

    return sendSuccess(res, {
      message: 'AI change-request impact analysis generated',
      data: impact,
    });
  },

  async summarizeReport(req, res) {
    const reportData = await ReportService.getDashboardStats(req.user);
    const summary = await GeminiService.summarizeReportData(req.user, req.body.reportType, reportData.summary);
    return sendSuccess(res, {
      message: 'AI report summary generated',
      data: { reportType: req.body.reportType, summary },
    });
  },

  async listConversations(req, res) {
    const { page, limit, from, to } = parsePagination(req.query);
    const result = await AiConversationModel.listUserConversations(req.user.id, req.user.company_id, {
      projectId: req.query.projectId,
      page,
      limit,
      from,
      to,
    });
    return sendSuccess(res, { message: 'AI conversations retrieved', data: result.items, meta: result.meta });
  },

  async createConversation(req, res) {
    if (req.body.projectId) {
      await ProjectModel.assertUserCanAccessProject(req.user, req.body.projectId);
    }

    const conversation = await AiConversationModel.create({
      company_id: req.user.company_id,
      user_id: req.user.id,
      project_id: req.body.projectId || null,
      title: req.body.title,
      context_type: req.body.contextType,
    });

    return sendSuccess(res, { statusCode: 201, message: 'AI conversation created', data: conversation });
  },

  async getConversation(req, res) {
    const conversation = await AiConversationModel.getConversationWithMessages(
      req.params.id,
      req.user.id,
      req.user.company_id
    );
    return sendSuccess(res, { message: 'AI conversation retrieved', data: conversation });
  },

  async clearConversation(req, res) {
    await AiConversationModel.clearMessages(req.params.id, req.user.id, req.user.company_id);
    return sendSuccess(res, { message: 'AI conversation history cleared' });
  },

  async chat(req, res) {
    let conversationId = req.body.conversationId;
    let history = [];

    if (req.body.projectId) {
      await ProjectModel.assertUserCanAccessProject(req.user, req.body.projectId);
    }

    if (conversationId) {
      const existing = await AiConversationModel.getConversationWithMessages(
        conversationId,
        req.user.id,
        req.user.company_id
      );
      history = existing.messages || [];
    } else {
      const createdConv = await AiConversationModel.create({
        company_id: req.user.company_id,
        user_id: req.user.id,
        project_id: req.body.projectId || null,
        title: req.body.message.slice(0, 60),
        context_type: req.body.projectId ? 'PROJECT' : 'GENERAL',
      });
      conversationId = createdConv.id;
    }

    await AiConversationModel.addMessage({
      companyId: req.user.company_id,
      conversationId,
      role: 'user',
      content: req.body.message,
    });

    const aiResult = await GeminiService.chatWithAssistant({
      user: req.user,
      message: req.body.message,
      projectId: req.body.projectId || null,
      history,
    });

    const assistantMsg = await AiConversationModel.addMessage({
      companyId: req.user.company_id,
      conversationId,
      role: 'assistant',
      content: aiResult.reply,
      toolCalls: aiResult.toolCalls.length > 0 ? aiResult.toolCalls : null,
    });

    return sendSuccess(res, {
      message: 'AI assistant response generated',
      data: {
        conversationId,
        reply: aiResult.reply,
        toolCalls: aiResult.toolCalls,
        messageRecord: assistantMsg,
      },
    });
  },
};
