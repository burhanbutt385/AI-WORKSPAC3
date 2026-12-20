import { TeamModel } from '../models/TeamModel.js';
import { UserModel } from '../models/UserModel.js';
import { ActivityLogModel } from '../models/ActivityLogModel.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { parsePagination } from '../utils/pagination.js';
import { AppError } from '../utils/AppError.js';
import { ROLES } from '../constants/roles.js';

export const TeamController = {
  async list(req, res) {
    const { page, limit, from, to } = parsePagination(req.query);
    const result = await TeamModel.listTeams(req.user.company_id, {
      status: req.query.status,
      search: req.query.search,
      page,
      limit,
      from,
      to,
    });

    return sendSuccess(res, {
      message: 'Teams retrieved',
      data: result.items,
      meta: result.meta,
    });
  },

  async getById(req, res) {
    const team = await TeamModel.getTeamDetails(req.params.id, req.user.company_id);
    return sendSuccess(res, { message: 'Team details retrieved', data: team });
  },

  async create(req, res) {
    if (req.body.teamHeadId) {
      await UserModel.findByIdOrThrow(req.body.teamHeadId, { companyId: req.user.company_id });
    }

    const created = await TeamModel.create({
      company_id: req.user.company_id,
      name: req.body.name,
      description: req.body.description,
      specialization: req.body.specialization,
      team_head_id: req.body.teamHeadId || null,
      status: 'ACTIVE',
    });

    await ActivityLogModel.record({
      companyId: req.user.company_id,
      actorId: req.user.id,
      action: 'TEAM_CREATED',
      entityType: 'team',
      entityId: created.id,
      details: { name: created.name },
    });

    return sendSuccess(res, { statusCode: 201, message: 'Team created', data: created });
  },

  async update(req, res) {
    if (req.body.teamHeadId) {
      await UserModel.findByIdOrThrow(req.body.teamHeadId, { companyId: req.user.company_id });
    }

    const updates = {};
    if (req.body.name !== undefined) updates.name = req.body.name;
    if (req.body.description !== undefined) updates.description = req.body.description;
    if (req.body.specialization !== undefined) updates.specialization = req.body.specialization;
    if (req.body.teamHeadId !== undefined) updates.team_head_id = req.body.teamHeadId;
    if (req.body.status !== undefined) updates.status = req.body.status;

    const updated = await TeamModel.updateById(req.params.id, updates, { companyId: req.user.company_id });

    await ActivityLogModel.record({
      companyId: req.user.company_id,
      actorId: req.user.id,
      action: 'TEAM_UPDATED',
      entityType: 'team',
      entityId: updated.id,
    });

    return sendSuccess(res, { message: 'Team updated', data: updated });
  },

  async addMember(req, res) {
    const team = await TeamModel.findByIdOrThrow(req.params.id, { companyId: req.user.company_id });
    if (req.user.role === ROLES.TEAM_HEAD && team.team_head_id !== req.user.id) {
      throw new AppError('Team Heads can only manage members of their own team', 403, 'FORBIDDEN');
    }

    const dev = await UserModel.findByIdOrThrow(req.body.developerId, { companyId: req.user.company_id });
    if (![ROLES.DEVELOPER, ROLES.TEAM_HEAD].includes(dev.role)) {
      throw new AppError('Only developers or team heads can be added to a team', 400, 'INVALID_MEMBER_ROLE');
    }

    const membership = await TeamModel.addMember(req.user.company_id, team.id, dev.id);

    await ActivityLogModel.record({
      companyId: req.user.company_id,
      actorId: req.user.id,
      action: 'TEAM_MEMBER_ADDED',
      entityType: 'team',
      entityId: team.id,
      details: { developerId: dev.id },
    });

    return sendSuccess(res, { statusCode: 201, message: 'Developer added to team', data: membership });
  },

  async removeMember(req, res) {
    const team = await TeamModel.findByIdOrThrow(req.params.id, { companyId: req.user.company_id });
    if (req.user.role === ROLES.TEAM_HEAD && team.team_head_id !== req.user.id) {
      throw new AppError('Team Heads can only manage members of their own team', 403, 'FORBIDDEN');
    }

    await TeamModel.removeMember(req.user.company_id, team.id, req.params.developerId);

    await ActivityLogModel.record({
      companyId: req.user.company_id,
      actorId: req.user.id,
      action: 'TEAM_MEMBER_REMOVED',
      entityType: 'team',
      entityId: team.id,
      details: { developerId: req.params.developerId },
    });

    return sendSuccess(res, { message: 'Developer removed from team' });
  },
};
