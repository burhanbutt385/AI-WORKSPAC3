import { MilestoneModel } from '../models/MilestoneModel.js';
import { ProjectModel } from '../models/ProjectModel.js';
import { ActivityLogModel } from '../models/ActivityLogModel.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { parsePagination } from '../utils/pagination.js';

export const MilestoneController = {
  async list(req, res) {
    await ProjectModel.assertUserCanAccessProject(req.user, req.query.projectId);
    const { page, limit, from, to } = parsePagination(req.query);
    const result = await MilestoneModel.listByProject(req.user.company_id, req.query.projectId, {
      page,
      limit,
      from,
      to,
    });

    return sendSuccess(res, {
      message: 'Milestones retrieved',
      data: result.items,
      meta: result.meta,
    });
  },

  async create(req, res) {
    await ProjectModel.findByIdOrThrow(req.body.projectId, { companyId: req.user.company_id });
    const created = await MilestoneModel.create({
      company_id: req.user.company_id,
      project_id: req.body.projectId,
      title: req.body.title,
      description: req.body.description,
      due_date: req.body.dueDate || null,
      status: 'PENDING',
    });

    await ActivityLogModel.record({
      companyId: req.user.company_id,
      actorId: req.user.id,
      action: 'MILESTONE_CREATED',
      entityType: 'milestone',
      entityId: created.id,
    });

    return sendSuccess(res, { statusCode: 201, message: 'Milestone created', data: created });
  },

  async update(req, res) {
    const existing = await MilestoneModel.findByIdOrThrow(req.params.id, { companyId: req.user.company_id });
    const updates = {};
    if (req.body.title !== undefined) updates.title = req.body.title;
    if (req.body.description !== undefined) updates.description = req.body.description;
    if (req.body.dueDate !== undefined) updates.due_date = req.body.dueDate;
    if (req.body.status !== undefined) {
      updates.status = req.body.status;
      if (req.body.status === 'APPROVED') {
        updates.approved_by = req.user.id;
        updates.approved_at = new Date().toISOString();
      }
    }

    const updated = await MilestoneModel.updateById(existing.id, updates, { companyId: req.user.company_id });
    return sendSuccess(res, { message: 'Milestone updated', data: updated });
  },

  async approve(req, res) {
    const updated = await MilestoneModel.updateById(
      req.params.id,
      {
        status: 'APPROVED',
        approved_by: req.user.id,
        approved_at: new Date().toISOString(),
      },
      { companyId: req.user.company_id }
    );

    await ActivityLogModel.record({
      companyId: req.user.company_id,
      actorId: req.user.id,
      action: 'MILESTONE_APPROVED',
      entityType: 'milestone',
      entityId: updated.id,
    });

    return sendSuccess(res, { message: 'Milestone approved', data: updated });
  },
};
