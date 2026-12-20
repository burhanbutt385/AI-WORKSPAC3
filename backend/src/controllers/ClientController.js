import { ClientModel } from '../models/ClientModel.js';
import { UserModel } from '../models/UserModel.js';
import { ActivityLogModel } from '../models/ActivityLogModel.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { parsePagination } from '../utils/pagination.js';
import { ROLES } from '../constants/roles.js';
import { AppError } from '../utils/AppError.js';

export const ClientController = {
  async list(req, res) {
    if (req.user.role === ROLES.CLIENT) {
      const ownClient = req.user.client_id
        ? await ClientModel.findById(req.user.client_id, { companyId: req.user.company_id })
        : null;
      return sendSuccess(res, {
        message: 'Client profile retrieved',
        data: ownClient ? [ownClient] : [],
      });
    }

    const { page, limit, from, to } = parsePagination(req.query);
    const result = await ClientModel.listClients(req.user.company_id, {
      status: req.query.status,
      search: req.query.search,
      page,
      limit,
      from,
      to,
    });

    return sendSuccess(res, {
      message: 'Clients retrieved',
      data: result.items,
      meta: result.meta,
    });
  },

  async getById(req, res) {
    if (req.user.role === ROLES.CLIENT && req.user.client_id !== req.params.id) {
      throw new AppError('Clients may only view their own profile', 403, 'FORBIDDEN');
    }
    const client = await ClientModel.findByIdOrThrow(req.params.id, { companyId: req.user.company_id });
    return sendSuccess(res, { message: 'Client retrieved', data: client });
  },

  async create(req, res) {
    let linkedUserId = req.body.userId || null;

    if (!linkedUserId && req.body.password) {
      const clientUser = await UserModel.createAuthUserAndProfile({
        companyId: req.user.company_id,
        email: req.body.email,
        password: req.body.password,
        fullName: req.body.clientName,
        role: ROLES.CLIENT,
        experienceSummary: req.body.companyDetails,
      });
      linkedUserId = clientUser.id;
    }

    const created = await ClientModel.create({
      company_id: req.user.company_id,
      user_id: linkedUserId,
      client_name: req.body.clientName,
      company_name: req.body.companyName,
      email: req.body.email,
      contact_number: req.body.contactNumber,
      company_details: req.body.companyDetails,
      status: 'ACTIVE',
    });

    await ActivityLogModel.record({
      companyId: req.user.company_id,
      actorId: req.user.id,
      action: 'CLIENT_CREATED',
      entityType: 'client',
      entityId: created.id,
      details: { company_name: created.company_name },
    });

    return sendSuccess(res, { statusCode: 201, message: 'Client created', data: created });
  },

  async update(req, res) {
    const updates = {};
    if (req.body.clientName !== undefined) updates.client_name = req.body.clientName;
    if (req.body.companyName !== undefined) updates.company_name = req.body.companyName;
    if (req.body.email !== undefined) updates.email = req.body.email;
    if (req.body.contactNumber !== undefined) updates.contact_number = req.body.contactNumber;
    if (req.body.companyDetails !== undefined) updates.company_details = req.body.companyDetails;
    if (req.body.status !== undefined) updates.status = req.body.status;

    const updated = await ClientModel.updateById(req.params.id, updates, { companyId: req.user.company_id });

    await ActivityLogModel.record({
      companyId: req.user.company_id,
      actorId: req.user.id,
      action: 'CLIENT_UPDATED',
      entityType: 'client',
      entityId: updated.id,
    });

    return sendSuccess(res, { message: 'Client updated', data: updated });
  },
};
