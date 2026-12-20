import { ProjectModel } from '../models/ProjectModel.js';
import { ClientModel } from '../models/ClientModel.js';
import { ActivityLogModel } from '../models/ActivityLogModel.js';
import { NotificationService } from '../services/NotificationService.js';
import { ProgressService } from '../services/ProgressService.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { parsePagination } from '../utils/pagination.js';
import { NOTIFICATION_EVENTS } from '../constants/statuses.js';

export const ProjectController = {
  async list(req, res) {
    const { page, limit, from, to } = parsePagination(req.query);
    const result = await ProjectModel.listProjects(req.user, {
      status: req.query.status,
      priority: req.query.priority,
      clientId: req.query.clientId,
      search: req.query.search,
      page,
      limit,
      from,
      to,
    });

    return sendSuccess(res, {
      message: 'Projects retrieved',
      data: result.items,
      meta: result.meta,
    });
  },

  async getById(req, res) {
    const project = await ProjectModel.getProjectDetails(req.user, req.params.id);
    return sendSuccess(res, { message: 'Project details retrieved', data: project });
  },

  async create(req, res) {
    await ClientModel.findByIdOrThrow(req.body.clientId, { companyId: req.user.company_id });

    const historyEntry = {
      action: 'CREATED',
      actorId: req.user.id,
      actorName: req.user.full_name,
      timestamp: new Date().toISOString(),
    };

    const project = await ProjectModel.create({
      company_id: req.user.company_id,
      client_id: req.body.clientId,
      manager_id: req.body.managerId || req.user.id,
      name: req.body.name,
      description: req.body.description,
      start_date: req.body.startDate || null,
      deadline: req.body.deadline || null,
      priority: req.body.priority,
      status: req.body.status,
      progress_percentage: 0,
      history: [historyEntry],
    });

    if (req.body.teamIds?.length > 0) {
      await ProjectModel.syncTeams(req.user.company_id, project.id, req.body.teamIds);
    }

    await ActivityLogModel.record({
      companyId: req.user.company_id,
      actorId: req.user.id,
      action: 'PROJECT_CREATED',
      entityType: 'project',
      entityId: project.id,
      details: { name: project.name },
    });

    return sendSuccess(res, { statusCode: 201, message: 'Project created', data: project });
  },

  async update(req, res) {
    const existing = await ProjectModel.findByIdOrThrow(req.params.id, { companyId: req.user.company_id });

    const updates = {};
    if (req.body.name !== undefined) updates.name = req.body.name;
    if (req.body.managerId !== undefined) updates.manager_id = req.body.managerId;
    if (req.body.description !== undefined) updates.description = req.body.description;
    if (req.body.startDate !== undefined) updates.start_date = req.body.startDate;
    if (req.body.deadline !== undefined) updates.deadline = req.body.deadline;
    if (req.body.priority !== undefined) updates.priority = req.body.priority;
    if (req.body.status !== undefined) updates.status = req.body.status;

    const nextHistory = [
      ...(Array.isArray(existing.history) ? existing.history : []),
      {
        action: 'UPDATED',
        actorId: req.user.id,
        actorName: req.user.full_name,
        changes: Object.keys(updates),
        timestamp: new Date().toISOString(),
      },
    ];
    updates.history = nextHistory;

    const updated = await ProjectModel.updateById(existing.id, updates, { companyId: req.user.company_id });

    if (req.body.status && req.body.status !== existing.status) {
      const client = await ClientModel.findById(existing.client_id, { companyId: req.user.company_id });
      const notifyTargets = [existing.manager_id, client?.user_id].filter(Boolean);
      await NotificationService.notifyUsers({
        companyId: req.user.company_id,
        userIds: notifyTargets,
        eventType:
          req.body.status === 'COMPLETED'
            ? NOTIFICATION_EVENTS.PROJECT_APPROVED
            : NOTIFICATION_EVENTS.PROJECT_STATUS_CHANGED,
        title: `Project Status Updated: ${updated.name}`,
        message: `Project "${updated.name}" status changed from ${existing.status} to ${updated.status}.`,
        entityType: 'project',
        entityId: updated.id,
      });
    }

    await ActivityLogModel.record({
      companyId: req.user.company_id,
      actorId: req.user.id,
      action: 'PROJECT_UPDATED',
      entityType: 'project',
      entityId: updated.id,
      details: updates,
    });

    return sendSuccess(res, { message: 'Project updated', data: updated });
  },

  async assignTeams(req, res) {
    const project = await ProjectModel.findByIdOrThrow(req.params.id, { companyId: req.user.company_id });
    const links = await ProjectModel.syncTeams(req.user.company_id, project.id, req.body.teamIds);

    // Notify assigned team heads
    const { data: teams } = await ProjectModel.db
      .from('teams')
      .select('id, name, team_head_id')
      .eq('company_id', req.user.company_id)
      .in('id', req.body.teamIds);

    await NotificationService.notifyUsers({
      companyId: req.user.company_id,
      userIds: (teams || []).map((t) => t.team_head_id).filter(Boolean),
      eventType: NOTIFICATION_EVENTS.PROJECT_ASSIGNED,
      title: `New Project Assigned: ${project.name}`,
      message: `Your team has been assigned to project "${project.name}".`,
      entityType: 'project',
      entityId: project.id,
    });

    await ActivityLogModel.record({
      companyId: req.user.company_id,
      actorId: req.user.id,
      action: 'PROJECT_TEAMS_ASSIGNED',
      entityType: 'project',
      entityId: project.id,
      details: { teamIds: req.body.teamIds },
    });

    return sendSuccess(res, { message: 'Project teams updated', data: links });
  },

  async getTimeline(req, res) {
    const project = await ProjectModel.getProjectDetails(req.user, req.params.id);
    const progressStats = await ProgressService.recalculateProjectProgress(req.user.company_id, project.id);

    return sendSuccess(res, {
      message: 'Project timeline and progress retrieved',
      data: {
        project,
        progress: progressStats,
        milestones: project.milestones,
        history: project.history || [],
      },
    });
  },
};
