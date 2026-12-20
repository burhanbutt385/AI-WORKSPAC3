import { RequirementModel } from '../models/RequirementModel.js';
import { TicketModel } from '../models/TicketModel.js';
import { ProjectModel } from '../models/ProjectModel.js';
import { ActivityLogModel } from '../models/ActivityLogModel.js';
import { NotificationService } from '../services/NotificationService.js';
import { ProgressService } from '../services/ProgressService.js';
import { StorageService } from '../services/StorageService.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { parsePagination } from '../utils/pagination.js';
import { ROLES } from '../constants/roles.js';
import { NOTIFICATION_EVENTS } from '../constants/statuses.js';
import { AppError } from '../utils/AppError.js';

export const RequirementController = {
  async list(req, res) {
    const { page, limit, from, to } = parsePagination(req.query);
    const result = await RequirementModel.listRequirements(req.user, {
      status: req.query.status,
      priority: req.query.priority,
      projectId: req.query.projectId,
      clientId: req.query.clientId,
      search: req.query.search,
      page,
      limit,
      from,
      to,
    });

    return sendSuccess(res, {
      message: 'Requirements retrieved',
      data: result.items,
      meta: result.meta,
    });
  },

  async getById(req, res) {
    const requirement = await RequirementModel.getWithAttachments(req.params.id, req.user.company_id);
    if (req.user.role === ROLES.CLIENT && requirement.client_id !== req.user.client_id) {
      throw new AppError('You may only view your own requirements', 403, 'FORBIDDEN');
    }
    return sendSuccess(res, { message: 'Requirement retrieved', data: requirement });
  },

  async create(req, res) {
    const clientId = req.user.role === ROLES.CLIENT ? req.user.client_id : req.body.clientId;
    if (!clientId) {
      throw new AppError('Client ID is required', 400, 'CLIENT_REQUIRED');
    }

    if (req.body.projectId) {
      await ProjectModel.assertUserCanAccessProject(req.user, req.body.projectId);
    }

    const created = await RequirementModel.create({
      company_id: req.user.company_id,
      project_id: req.body.projectId || null,
      client_id: clientId,
      submitted_by: req.user.id,
      title: req.body.title,
      description: req.body.description,
      business_objectives: req.body.businessObjectives,
      required_features: req.body.requiredFeatures,
      expected_deliverables: req.body.expectedDeliverables,
      preferred_technology: req.body.preferredTechnology,
      deadline: req.body.deadline || null,
      priority: req.body.priority,
      status: 'SUBMITTED',
      history: [
        {
          status: 'SUBMITTED',
          actorId: req.user.id,
          actorName: req.user.full_name,
          timestamp: new Date().toISOString(),
        },
      ],
    });

    await NotificationService.notifyCompanyManagers({
      companyId: req.user.company_id,
      eventType: NOTIFICATION_EVENTS.REQUIREMENT_SUBMITTED,
      title: 'New Client Requirement Submitted',
      message: `${req.user.full_name} submitted requirement "${created.title}".`,
      entityType: 'requirement',
      entityId: created.id,
    });

    await ActivityLogModel.record({
      companyId: req.user.company_id,
      actorId: req.user.id,
      action: 'REQUIREMENT_SUBMITTED',
      entityType: 'requirement',
      entityId: created.id,
    });

    return sendSuccess(res, { statusCode: 201, message: 'Requirement submitted', data: created });
  },

  async review(req, res) {
    const existing = await RequirementModel.findByIdOrThrow(req.params.id, { companyId: req.user.company_id });

    const history = [
      ...(Array.isArray(existing.history) ? existing.history : []),
      {
        status: req.body.status,
        actorId: req.user.id,
        actorName: req.user.full_name,
        notes: req.body.clarificationRequest || req.body.internalNotes || '',
        timestamp: new Date().toISOString(),
      },
    ];

    const updates = {
      status: req.body.status,
      reviewed_by: req.user.id,
      history,
    };
    if (req.body.internalNotes !== undefined) updates.internal_notes = req.body.internalNotes;
    if (req.body.clarificationRequest !== undefined) updates.clarification_request = req.body.clarificationRequest;
    if (req.body.projectId !== undefined) updates.project_id = req.body.projectId;

    const updated = await RequirementModel.updateById(existing.id, updates, { companyId: req.user.company_id });

    await ActivityLogModel.record({
      companyId: req.user.company_id,
      actorId: req.user.id,
      action: 'REQUIREMENT_REVIEWED',
      entityType: 'requirement',
      entityId: updated.id,
      details: { status: updated.status },
    });

    return sendSuccess(res, { message: 'Requirement review updated', data: updated });
  },

  async uploadAttachment(req, res) {
    const requirement = await RequirementModel.findByIdOrThrow(req.params.id, { companyId: req.user.company_id });
    if (req.user.role === ROLES.CLIENT && requirement.client_id !== req.user.client_id) {
      throw new AppError('Unauthorized requirement attachment upload', 403, 'FORBIDDEN');
    }

    const uploaded = await StorageService.uploadWorkspaceFile({
      companyId: req.user.company_id,
      folder: 'requirements',
      entityId: requirement.id,
      file: req.file,
    });

    const record = await RequirementModel.addAttachment({
      company_id: req.user.company_id,
      requirement_id: requirement.id,
      uploaded_by: req.user.id,
      file_name: uploaded.fileName,
      file_path: uploaded.filePath,
      mime_type: uploaded.mimeType,
      file_size: uploaded.fileSize,
    });

    return sendSuccess(res, { statusCode: 201, message: 'Attachment uploaded', data: record });
  },

  async approveAiTaskPlan(req, res) {
    const requirement = await RequirementModel.findByIdOrThrow(req.params.id, { companyId: req.user.company_id });
    await ProjectModel.findByIdOrThrow(req.body.projectId, { companyId: req.user.company_id });

    const ticketsPayload = req.body.tasks.map((task) => ({
      company_id: req.user.company_id,
      project_id: req.body.projectId,
      team_id: task.teamId || null,
      milestone_id: task.milestoneId || null,
      assigned_to: task.assignedTo || null,
      created_by: req.user.id,
      title: task.title,
      description: task.description,
      ticket_type: task.ticketType,
      priority: task.priority,
      status: task.assignedTo ? 'TODO' : 'BACKLOG',
      deadline: task.deadline || null,
      estimated_hours: task.estimatedHours,
    }));

    const createdTickets = await TicketModel.createMany(ticketsPayload);

    await RequirementModel.updateById(
      requirement.id,
      {
        project_id: req.body.projectId,
        status: 'APPROVED',
        reviewed_by: req.user.id,
        approved_task_plan: req.body.tasks,
      },
      { companyId: req.user.company_id }
    );

    await ProgressService.recalculateProjectProgress(req.user.company_id, req.body.projectId);

    await ActivityLogModel.record({
      companyId: req.user.company_id,
      actorId: req.user.id,
      action: 'AI_TASK_PLAN_APPROVED',
      entityType: 'requirement',
      entityId: requirement.id,
      details: { projectId: req.body.projectId, ticketCount: createdTickets.length },
    });

    return sendSuccess(res, {
      statusCode: 201,
      message: `Approved and created ${createdTickets.length} tickets from task plan`,
      data: createdTickets,
    });
  },
};
