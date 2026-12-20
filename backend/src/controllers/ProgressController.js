import { ProgressModel } from '../models/ProgressModel.js';
import { TicketModel } from '../models/TicketModel.js';
import { ProjectModel } from '../models/ProjectModel.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { parsePagination } from '../utils/pagination.js';
import { ROLES } from '../constants/roles.js';
import { AppError } from '../utils/AppError.js';

export const ProgressController = {
  async list(req, res) {
    const { page, limit, from, to } = parsePagination(req.query);
    const result = await ProgressModel.listUpdates(req.user.company_id, {
      ticketId: req.query.ticketId,
      developerId: req.user.role === ROLES.DEVELOPER ? req.user.id : req.query.developerId,
      page,
      limit,
      from,
      to,
    });

    return sendSuccess(res, {
      message: 'Progress updates retrieved',
      data: result.items,
      meta: result.meta,
    });
  },

  async create(req, res) {
    const ticket = await TicketModel.findByIdOrThrow(req.body.ticketId, { companyId: req.user.company_id });
    await ProjectModel.assertUserCanAccessProject(req.user, ticket.project_id);

    if (req.user.role === ROLES.DEVELOPER && ticket.assigned_to !== req.user.id) {
      throw new AppError('Developers can only log progress on assigned tickets', 403, 'FORBIDDEN');
    }

    const created = await ProgressModel.create({
      company_id: req.user.company_id,
      ticket_id: ticket.id,
      developer_id: req.user.id,
      summary: req.body.summary,
      percent_complete: req.body.percentComplete,
      hours_logged: req.body.hoursLogged,
      blockers: req.body.blockers,
      update_date: req.body.updateDate || new Date().toISOString().slice(0, 10),
    });

    const nextActualHours = Number(ticket.actual_hours || 0) + Number(req.body.hoursLogged || 0);
    await TicketModel.updateById(
      ticket.id,
      { actual_hours: Number(nextActualHours.toFixed(2)) },
      { companyId: req.user.company_id }
    );

    await TicketModel.logActivity({
      companyId: req.user.company_id,
      ticketId: ticket.id,
      actorId: req.user.id,
      action: 'PROGRESS_LOGGED',
      metadata: { percentComplete: req.body.percentComplete, hoursLogged: req.body.hoursLogged },
    });

    return sendSuccess(res, { statusCode: 201, message: 'Progress update recorded', data: created });
  },
};
