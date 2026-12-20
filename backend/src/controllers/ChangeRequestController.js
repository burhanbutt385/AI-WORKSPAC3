import { ChangeRequestModel } from '../models/ChangeRequestModel.js';
import { ProjectModel } from '../models/ProjectModel.js';
import { ClientModel } from '../models/ClientModel.js';
import { ActivityLogModel } from '../models/ActivityLogModel.js';
import { NotificationService } from '../services/NotificationService.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { parsePagination } from '../utils/pagination.js';
import { ROLES } from '../constants/roles.js';
import { NOTIFICATION_EVENTS } from '../constants/statuses.js';
import { AppError } from '../utils/AppError.js';

export const ChangeRequestController = {
  async list(req, res) {
    const { page, limit, from, to } = parsePagination(req.query);
    const result = await ChangeRequestModel.listChangeRequests(req.user, {
      projectId: req.query.projectId,
      clientId: req.query.clientId,
      status: req.query.status,
      search: req.query.search,
      page,
      limit,
      from,
      to,
    });

    return sendSuccess(res, {
      message: 'Change requests retrieved',
      data: result.items,
      meta: result.meta,
    });
  },

  async getById(req, res) {
    const item = await ChangeRequestModel.findByIdOrThrow(req.params.id, {
      companyId: req.user.company_id,
      select: '*, project:projects(id, name, status), client:clients(id, client_name, company_name)',
    });

    if (req.user.role === ROLES.CLIENT && item.client_id !== req.user.client_id) {
      throw new AppError('You may only view your own change requests', 403, 'FORBIDDEN');
    }

    return sendSuccess(res, { message: 'Change request retrieved', data: item });
  },

  async create(req, res) {
    const project = await ProjectModel.assertUserCanAccessProject(req.user, req.body.projectId);
    const clientId = req.user.role === ROLES.CLIENT ? req.user.client_id : req.body.clientId || project.client_id;

    if (!clientId) {
      throw new AppError('Client ID is required', 400, 'CLIENT_REQUIRED');
    }

    const created = await ChangeRequestModel.create({
      company_id: req.user.company_id,
      project_id: project.id,
      client_id: clientId,
      submitted_by: req.user.id,
      title: req.body.title,
      description: req.body.description,
      reason: req.body.reason,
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
      eventType: NOTIFICATION_EVENTS.CHANGE_REQUEST_SUBMITTED,
      title: `Change Request: ${created.title}`,
      message: `${req.user.full_name} submitted a change request for "${project.name}".`,
      entityType: 'change_request',
      entityId: created.id,
    });

    await ActivityLogModel.record({
      companyId: req.user.company_id,
      actorId: req.user.id,
      action: 'CHANGE_REQUEST_SUBMITTED',
      entityType: 'change_request',
      entityId: created.id,
    });

    return sendSuccess(res, { statusCode: 201, message: 'Change request submitted', data: created });
  },

  async updateStatus(req, res) {
    const existing = await ChangeRequestModel.findByIdOrThrow(req.params.id, { companyId: req.user.company_id });

    const history = [
      ...(Array.isArray(existing.history) ? existing.history : []),
      {
        status: req.body.status,
        actorId: req.user.id,
        actorName: req.user.full_name,
        notes: req.body.managerNotes || '',
        timestamp: new Date().toISOString(),
      },
    ];

    const updated = await ChangeRequestModel.updateById(
      existing.id,
      {
        status: req.body.status,
        manager_notes: req.body.managerNotes,
        reviewed_by: req.user.id,
        history,
      },
      { companyId: req.user.company_id }
    );

    const client = await ClientModel.findById(existing.client_id, { companyId: req.user.company_id });
    if (client?.user_id) {
      await NotificationService.notifyUsers({
        companyId: req.user.company_id,
        userIds: [client.user_id],
        eventType: NOTIFICATION_EVENTS.PROJECT_STATUS_CHANGED,
        title: `Change Request ${updated.status}`,
        message: `Your change request "${updated.title}" was marked ${updated.status}.`,
        entityType: 'change_request',
        entityId: updated.id,
      });
    }

    await ActivityLogModel.record({
      companyId: req.user.company_id,
      actorId: req.user.id,
      action: 'CHANGE_REQUEST_REVIEWED',
      entityType: 'change_request',
      entityId: updated.id,
      details: { status: updated.status },
    });

    return sendSuccess(res, { message: 'Change request updated', data: updated });
  },
};
