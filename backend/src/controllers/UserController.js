import { UserModel } from '../models/UserModel.js';
import { ActivityLogModel } from '../models/ActivityLogModel.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { parsePagination } from '../utils/pagination.js';
import { AppError } from '../utils/AppError.js';
import { ROLES } from '../constants/roles.js';

export const UserController = {
  async list(req, res) {
    const { page, limit, from, to } = parsePagination(req.query);
    const { role, status, search } = req.query;
    const result = await UserModel.listUsers(req.user.company_id, {
      role,
      status,
      search,
      page,
      limit,
      from,
      to,
    });

    return sendSuccess(res, {
      message: 'Users retrieved',
      data: result.items,
      meta: result.meta,
    });
  },

  async getDevelopersWorkload(req, res) {
    const developers = await UserModel.getDevelopersWithWorkload(req.user.company_id);
    return sendSuccess(res, {
      message: 'Developer profiles and workload retrieved',
      data: developers,
    });
  },

  async getById(req, res) {
    const user = await UserModel.findByIdOrThrow(req.params.id, { companyId: req.user.company_id });
    return sendSuccess(res, { message: 'User retrieved', data: user });
  },

  async create(req, res) {
    const created = await UserModel.createAuthUserAndProfile({
      companyId: req.user.company_id,
      email: req.body.email,
      password: req.body.password,
      fullName: req.body.fullName,
      role: req.body.role,
      skills: req.body.skills,
      experienceSummary: req.body.experienceSummary,
    });

    await ActivityLogModel.record({
      companyId: req.user.company_id,
      actorId: req.user.id,
      action: 'USER_CREATED',
      entityType: 'profile',
      entityId: created.id,
      details: { email: created.email, role: created.role },
    });

    return sendSuccess(res, {
      statusCode: 201,
      message: 'User registered successfully',
      data: created,
    });
  },

  async update(req, res) {
    const targetId = req.params.id;
    const isSelf = req.user.id === targetId;
    if (!isSelf && req.user.role !== ROLES.ADMIN) {
      throw new AppError('Only admins can update other users', 403, 'FORBIDDEN');
    }

    const updates = {};
    if (req.body.fullName !== undefined) updates.full_name = req.body.fullName;
    if (req.body.skills !== undefined) updates.skills = req.body.skills;
    if (req.body.experienceSummary !== undefined) updates.experience_summary = req.body.experienceSummary;
    if (req.body.avatarUrl !== undefined) updates.avatar_url = req.body.avatarUrl;

    if (req.user.role === ROLES.ADMIN) {
      if (req.body.role !== undefined) updates.role = req.body.role;
      if (req.body.status !== undefined) updates.status = req.body.status;
    }

    const updated = await UserModel.updateById(targetId, updates, { companyId: req.user.company_id });

    await ActivityLogModel.record({
      companyId: req.user.company_id,
      actorId: req.user.id,
      action: 'USER_UPDATED',
      entityType: 'profile',
      entityId: updated.id,
      details: updates,
    });

    return sendSuccess(res, { message: 'User updated', data: updated });
  },

  async deactivate(req, res) {
    if (req.params.id === req.user.id) {
      throw new AppError('You cannot deactivate your own admin account', 400, 'SELF_DEACTIVATE_BLOCKED');
    }

    const updated = await UserModel.updateById(
      req.params.id,
      { status: 'INACTIVE' },
      { companyId: req.user.company_id }
    );

    await ActivityLogModel.record({
      companyId: req.user.company_id,
      actorId: req.user.id,
      action: 'USER_DEACTIVATED',
      entityType: 'profile',
      entityId: updated.id,
    });

    return sendSuccess(res, { message: 'User deactivated', data: updated });
  },
};
