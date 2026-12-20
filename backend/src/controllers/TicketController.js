import { TicketModel } from '../models/TicketModel.js';
import { ProjectModel } from '../models/ProjectModel.js';
import { TeamModel } from '../models/TeamModel.js';
import { ActivityLogModel } from '../models/ActivityLogModel.js';
import { NotificationService } from '../services/NotificationService.js';
import { ProgressService } from '../services/ProgressService.js';
import { StorageService } from '../services/StorageService.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { parsePagination } from '../utils/pagination.js';
import { ROLES } from '../constants/roles.js';
import { ALLOWED_TICKET_TRANSITIONS_BY_ROLE } from '../constants/permissions.js';
import { NOTIFICATION_EVENTS, TICKET_STATUSES } from '../constants/statuses.js';
import { AppError } from '../utils/AppError.js';

export const TicketController = {
  async list(req, res) {
    const { page, limit, from, to } = parsePagination(req.query);
    const result = await TicketModel.listTickets(req.user, {
      projectId: req.query.projectId,
      teamId: req.query.teamId,
      assignedTo: req.query.assignedTo,
      status: req.query.status,
      priority: req.query.priority,
      ticketType: req.query.ticketType,
      overdueOnly: req.query.overdueOnly,
      search: req.query.search,
      page,
      limit,
      from,
      to,
    });

    return sendSuccess(res, {
      message: 'Tickets retrieved',
      data: result.items,
      meta: result.meta,
    });
  },

  async getById(req, res) {
    const ticket = await TicketModel.getTicketDetails(req.params.id, req.user.company_id);
    await ProjectModel.assertUserCanAccessProject(req.user, ticket.project_id);
    return sendSuccess(res, { message: 'Ticket retrieved', data: ticket });
  },

  async create(req, res) {
    await ProjectModel.assertUserCanAccessProject(req.user, req.body.projectId);

    const created = await TicketModel.create({
      company_id: req.user.company_id,
      project_id: req.body.projectId,
      team_id: req.body.teamId || null,
      milestone_id: req.body.milestoneId || null,
      assigned_to: req.body.assignedTo || null,
      created_by: req.user.id,
      title: req.body.title,
      description: req.body.description,
      ticket_type: req.body.ticketType,
      priority: req.body.priority,
      status: req.body.status,
      start_date: req.body.startDate || null,
      deadline: req.body.deadline || null,
      estimated_hours: req.body.estimatedHours,
    });

    await TicketModel.logActivity({
      companyId: req.user.company_id,
      ticketId: created.id,
      actorId: req.user.id,
      action: 'TICKET_CREATED',
      metadata: { title: created.title, priority: created.priority },
    });

    if (created.assigned_to) {
      await NotificationService.notifyUsers({
        companyId: req.user.company_id,
        userIds: [created.assigned_to],
        eventType: NOTIFICATION_EVENTS.TICKET_ASSIGNED,
        title: `New Ticket Assigned: ${created.title}`,
        message: `You have been assigned ticket "${created.title}".`,
        entityType: 'ticket',
        entityId: created.id,
      });
    }

    await ProgressService.recalculateProjectProgress(req.user.company_id, created.project_id);

    return sendSuccess(res, { statusCode: 201, message: 'Ticket created', data: created });
  },

  async update(req, res) {
    const existing = await TicketModel.findByIdOrThrow(req.params.id, { companyId: req.user.company_id });
    await ProjectModel.assertUserCanAccessProject(req.user, existing.project_id);

    if (req.user.role === ROLES.DEVELOPER) {
      if (existing.assigned_to !== req.user.id) {
        throw new AppError('Developers can only update tickets assigned to them', 403, 'FORBIDDEN');
      }
      if (
        req.body.assignedTo !== undefined ||
        req.body.teamId !== undefined ||
        req.body.title !== undefined ||
        req.body.priority !== undefined
      ) {
        throw new AppError('Developers cannot reassign or alter ticket metadata', 403, 'FORBIDDEN');
      }
    }

    if (req.user.role === ROLES.TEAM_HEAD && existing.team_id) {
      const teamIds = await TeamModel.getTeamIdsForUser(req.user.id, req.user.company_id);
      if (!teamIds.includes(existing.team_id)) {
        throw new AppError('Team Head can only manage tickets belonging to their team', 403, 'FORBIDDEN');
      }
    }

    if (req.body.status && req.body.status !== existing.status) {
      const allowed = ALLOWED_TICKET_TRANSITIONS_BY_ROLE[req.user.role] || [];
      if (!allowed.includes(req.body.status)) {
        throw new AppError(
          `Role ${req.user.role} cannot transition ticket status to ${req.body.status}`,
          403,
          'STATUS_TRANSITION_DENIED'
        );
      }
    }

    const updates = {};
    if (req.body.teamId !== undefined) updates.team_id = req.body.teamId;
    if (req.body.milestoneId !== undefined) updates.milestone_id = req.body.milestoneId;
    if (req.body.assignedTo !== undefined) updates.assigned_to = req.body.assignedTo;
    if (req.body.title !== undefined) updates.title = req.body.title;
    if (req.body.description !== undefined) updates.description = req.body.description;
    if (req.body.ticketType !== undefined) updates.ticket_type = req.body.ticketType;
    if (req.body.priority !== undefined) updates.priority = req.body.priority;
    if (req.body.startDate !== undefined) updates.start_date = req.body.startDate;
    if (req.body.deadline !== undefined) updates.deadline = req.body.deadline;
    if (req.body.estimatedHours !== undefined) updates.estimated_hours = req.body.estimatedHours;
    if (req.body.actualHours !== undefined) updates.actual_hours = req.body.actualHours;

    if (req.body.status !== undefined) {
      updates.status = req.body.status;
      updates.completed_at = req.body.status === TICKET_STATUSES.DONE ? new Date().toISOString() : null;
    }

    const updated = await TicketModel.updateById(existing.id, updates, { companyId: req.user.company_id });

    await TicketModel.logActivity({
      companyId: req.user.company_id,
      ticketId: updated.id,
      actorId: req.user.id,
      action: 'TICKET_UPDATED',
      metadata: updates,
    });

    if (req.body.assignedTo && req.body.assignedTo !== existing.assigned_to) {
      await NotificationService.notifyUsers({
        companyId: req.user.company_id,
        userIds: [req.body.assignedTo],
        eventType: NOTIFICATION_EVENTS.TICKET_ASSIGNED,
        title: `Ticket Assigned: ${updated.title}`,
        message: `You were assigned to ticket "${updated.title}".`,
        entityType: 'ticket',
        entityId: updated.id,
      });
    }

    if (req.body.status && req.body.status !== existing.status) {
      await ProgressService.recalculateProjectProgress(req.user.company_id, existing.project_id);
    }

    await ActivityLogModel.record({
      companyId: req.user.company_id,
      actorId: req.user.id,
      action: 'TICKET_UPDATED',
      entityType: 'ticket',
      entityId: updated.id,
      details: { status: updated.status },
    });

    return sendSuccess(res, { message: 'Ticket updated', data: updated });
  },

  async uploadAttachment(req, res) {
    const ticket = await TicketModel.findByIdOrThrow(req.params.id, { companyId: req.user.company_id });
    await ProjectModel.assertUserCanAccessProject(req.user, ticket.project_id);

    const uploaded = await StorageService.uploadWorkspaceFile({
      companyId: req.user.company_id,
      folder: 'tickets',
      entityId: ticket.id,
      file: req.file,
    });

    const attachmentKind = req.body?.attachmentKind === 'EVIDENCE' ? 'EVIDENCE' : 'GENERAL';
    const record = await TicketModel.addAttachment({
      company_id: req.user.company_id,
      ticket_id: ticket.id,
      uploaded_by: req.user.id,
      file_name: uploaded.fileName,
      file_path: uploaded.filePath,
      mime_type: uploaded.mimeType,
      file_size: uploaded.fileSize,
      attachment_kind: attachmentKind,
    });

    await TicketModel.logActivity({
      companyId: req.user.company_id,
      ticketId: ticket.id,
      actorId: req.user.id,
      action: 'ATTACHMENT_UPLOADED',
      metadata: { fileName: uploaded.fileName, kind: attachmentKind },
    });

    return sendSuccess(res, { statusCode: 201, message: 'Ticket attachment uploaded', data: record });
  },
};
