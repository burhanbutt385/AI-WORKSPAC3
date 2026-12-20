import { CommentModel } from '../models/CommentModel.js';
import { TicketModel } from '../models/TicketModel.js';
import { ProjectModel } from '../models/ProjectModel.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { ROLES } from '../constants/roles.js';
import { AppError } from '../utils/AppError.js';

export const CommentController = {
  async listByTicket(req, res) {
    const ticket = await TicketModel.findByIdOrThrow(req.params.ticketId, { companyId: req.user.company_id });
    await ProjectModel.assertUserCanAccessProject(req.user, ticket.project_id);

    const comments = await CommentModel.listByTicket(req.user.company_id, ticket.id, req.user.role);
    return sendSuccess(res, { message: 'Comments retrieved', data: comments });
  },

  async create(req, res) {
    const ticket = await TicketModel.findByIdOrThrow(req.body.ticketId, { companyId: req.user.company_id });
    await ProjectModel.assertUserCanAccessProject(req.user, ticket.project_id);

    const isInternal = req.user.role === ROLES.CLIENT ? false : Boolean(req.body.isInternal);

    const created = await CommentModel.create({
      company_id: req.user.company_id,
      ticket_id: ticket.id,
      author_id: req.user.id,
      content: req.body.content,
      is_internal: isInternal,
    });

    await TicketModel.logActivity({
      companyId: req.user.company_id,
      ticketId: ticket.id,
      actorId: req.user.id,
      action: 'COMMENT_ADDED',
      metadata: { isInternal },
    });

    return sendSuccess(res, { statusCode: 201, message: 'Comment added', data: created });
  },

  async remove(req, res) {
    const existing = await CommentModel.findByIdOrThrow(req.params.id, { companyId: req.user.company_id });
    if (existing.author_id !== req.user.id && req.user.role !== ROLES.ADMIN) {
      throw new AppError('Only the author or admin can delete a comment', 403, 'FORBIDDEN');
    }
    await CommentModel.deleteById(existing.id, { companyId: req.user.company_id });
    return sendSuccess(res, { message: 'Comment deleted' });
  },
};
