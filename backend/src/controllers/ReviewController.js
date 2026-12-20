import { ReviewModel } from '../models/ReviewModel.js';
import { TicketModel } from '../models/TicketModel.js';
import { ProjectModel } from '../models/ProjectModel.js';
import { TeamModel } from '../models/TeamModel.js';
import { ActivityLogModel } from '../models/ActivityLogModel.js';
import { NotificationService } from '../services/NotificationService.js';
import { ProgressService } from '../services/ProgressService.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { parsePagination } from '../utils/pagination.js';
import { ROLES } from '../constants/roles.js';
import { NOTIFICATION_EVENTS, REVIEW_DECISIONS, TICKET_STATUSES } from '../constants/statuses.js';
import { AppError } from '../utils/AppError.js';

export const ReviewController = {
  async list(req, res) {
    const { page, limit, from, to } = parsePagination(req.query);
    const result = await ReviewModel.listReviews(req.user.company_id, {
      ticketId: req.query.ticketId,
      decision: req.query.decision,
      reviewLevel: req.query.reviewLevel,
      teamId: req.query.teamId,
      page,
      limit,
      from,
      to,
    });

    return sendSuccess(res, {
      message: 'Reviews retrieved',
      data: result.items,
      meta: result.meta,
    });
  },

  async submitForReview(req, res) {
    const ticket = await TicketModel.findByIdOrThrow(req.body.ticketId, { companyId: req.user.company_id });
    await ProjectModel.assertUserCanAccessProject(req.user, ticket.project_id);

    if (req.user.role === ROLES.DEVELOPER && ticket.assigned_to !== req.user.id) {
      throw new AppError('You can only submit your own assigned tickets for review', 403, 'FORBIDDEN');
    }

    const review = await ReviewModel.create({
      company_id: req.user.company_id,
      ticket_id: ticket.id,
      submitted_by: req.user.id,
      review_level: 1,
      decision: 'PENDING',
      submission_notes: req.body.submissionNotes,
    });

    await TicketModel.updateById(
      ticket.id,
      { status: TICKET_STATUSES.IN_REVIEW, completed_at: null },
      { companyId: req.user.company_id }
    );

    await TicketModel.logActivity({
      companyId: req.user.company_id,
      ticketId: ticket.id,
      actorId: req.user.id,
      action: 'SUBMITTED_FOR_REVIEW',
      metadata: { reviewId: review.id, level: 1 },
    });

    let reviewerTargets = [];
    if (ticket.team_id) {
      const team = await TeamModel.findById(ticket.team_id, { companyId: req.user.company_id });
      if (team?.team_head_id) reviewerTargets.push(team.team_head_id);
    }

    if (reviewerTargets.length === 0) {
      await NotificationService.notifyCompanyManagers({
        companyId: req.user.company_id,
        eventType: NOTIFICATION_EVENTS.WORK_SUBMITTED,
        title: `Work Submitted for Review: ${ticket.title}`,
        message: `${req.user.full_name} submitted "${ticket.title}" for review.`,
        entityType: 'ticket',
        entityId: ticket.id,
      });
    } else {
      await NotificationService.notifyUsers({
        companyId: req.user.company_id,
        userIds: reviewerTargets,
        eventType: NOTIFICATION_EVENTS.WORK_SUBMITTED,
        title: `Level 1 Review Requested: ${ticket.title}`,
        message: `${req.user.full_name} submitted "${ticket.title}" for Team Head review.`,
        entityType: 'ticket',
        entityId: ticket.id,
      });
    }

    return sendSuccess(res, { statusCode: 201, message: 'Ticket submitted for review', data: review });
  },

  async decide(req, res) {
    const review = await ReviewModel.findByIdOrThrow(req.params.id, { companyId: req.user.company_id });
    const ticket = await TicketModel.findByIdOrThrow(review.ticket_id, { companyId: req.user.company_id });

    if (review.review_level === 2 && ![ROLES.ADMIN, ROLES.PROJECT_MANAGER].includes(req.user.role)) {
      throw new AppError('Level 2 reviews require a Project Manager or Admin', 403, 'FORBIDDEN');
    }

    if (review.review_level === 1 && req.user.role === ROLES.TEAM_HEAD && ticket.team_id) {
      const myTeamIds = await TeamModel.getTeamIdsForUser(req.user.id, req.user.company_id);
      if (!myTeamIds.includes(ticket.team_id)) {
        throw new AppError('Team Head can only review tickets for their own team', 403, 'FORBIDDEN');
      }
    }

    const updatedReview = await ReviewModel.updateById(
      review.id,
      {
        reviewer_id: req.user.id,
        decision: req.body.decision,
        comments: req.body.comments,
        reviewed_at: new Date().toISOString(),
      },
      { companyId: req.user.company_id }
    );

    let nextTicketStatus = TICKET_STATUSES.IN_REVIEW;
    let escalatedReview = null;

    if (req.body.decision === REVIEW_DECISIONS.APPROVED) {
      if (review.review_level === 1 && req.body.requireManagerApproval) {
        // Escalate to Level 2 Project Manager review
        const project = await ProjectModel.findById(ticket.project_id, { companyId: req.user.company_id });
        escalatedReview = await ReviewModel.create({
          company_id: req.user.company_id,
          ticket_id: ticket.id,
          submitted_by: review.submitted_by,
          review_level: 2,
          decision: 'PENDING',
          submission_notes: `Approved at Level 1 by ${req.user.full_name}. Pending final PM acceptance.`,
        });
        if (project?.manager_id) {
          await NotificationService.notifyUsers({
            companyId: req.user.company_id,
            userIds: [project.manager_id],
            eventType: NOTIFICATION_EVENTS.REVIEW_REQUESTED,
            title: `Level 2 Acceptance Needed: ${ticket.title}`,
            message: `Ticket "${ticket.title}" passed Team Head review and awaits Project Manager sign-off.`,
            entityType: 'ticket',
            entityId: ticket.id,
          });
        }
      } else {
        nextTicketStatus = TICKET_STATUSES.DONE;
      }
    } else {
      nextTicketStatus = TICKET_STATUSES.REVISION_REQUIRED;
    }

    await TicketModel.updateById(
      ticket.id,
      {
        status: nextTicketStatus,
        completed_at: nextTicketStatus === TICKET_STATUSES.DONE ? new Date().toISOString() : null,
      },
      { companyId: req.user.company_id }
    );

    await ProgressService.recalculateProjectProgress(req.user.company_id, ticket.project_id);

    await TicketModel.logActivity({
      companyId: req.user.company_id,
      ticketId: ticket.id,
      actorId: req.user.id,
      action: `REVIEW_${req.body.decision}`,
      metadata: { level: review.review_level, comments: req.body.comments },
    });

    await NotificationService.notifyUsers({
      companyId: req.user.company_id,
      userIds: [review.submitted_by, ticket.assigned_to],
      eventType:
        req.body.decision === REVIEW_DECISIONS.APPROVED
          ? NOTIFICATION_EVENTS.TICKET_APPROVED
          : NOTIFICATION_EVENTS.REVIEW_REJECTED,
      title: `Review ${req.body.decision}: ${ticket.title}`,
      message: req.body.comments || `Your submission for "${ticket.title}" was marked ${req.body.decision}.`,
      entityType: 'ticket',
      entityId: ticket.id,
    });

    await ActivityLogModel.record({
      companyId: req.user.company_id,
      actorId: req.user.id,
      action: 'TICKET_REVIEW_DECISION',
      entityType: 'review',
      entityId: updatedReview.id,
      details: { decision: req.body.decision, ticketId: ticket.id },
    });

    return sendSuccess(res, {
      message: 'Review decision recorded',
      data: { review: updatedReview, escalatedReview, ticketStatus: nextTicketStatus },
    });
  },
};
