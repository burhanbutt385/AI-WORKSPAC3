import { CompanyModel } from '../models/CompanyModel.js';
import { ActivityLogModel } from '../models/ActivityLogModel.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { parsePagination } from '../utils/pagination.js';

export const CompanyController = {
  async getMyCompany(req, res) {
    const company = await CompanyModel.getById(req.user.company_id);
    return sendSuccess(res, { message: 'Company retrieved', data: company });
  },

  async updateMyCompany(req, res) {
    const { name, industry, website, settings } = req.body;
    const updates = {};
    if (name !== undefined) updates.name = name;
    if (industry !== undefined) updates.industry = industry;
    if (website !== undefined) updates.website = website;
    if (settings !== undefined) updates.settings = settings;

    const updated = await CompanyModel.updateSettings(req.user.company_id, updates);

    await ActivityLogModel.record({
      companyId: req.user.company_id,
      actorId: req.user.id,
      action: 'COMPANY_SETTINGS_UPDATED',
      entityType: 'company',
      entityId: updated.id,
    });

    return sendSuccess(res, { message: 'Company settings updated', data: updated });
  },

  async getActivityLogs(req, res) {
    const { page, limit, from, to } = parsePagination(req.query);
    const result = await ActivityLogModel.listByCompany(req.user.company_id, {
      page,
      limit,
      from,
      to,
      entityType: req.query.entityType,
      actorId: req.query.actorId,
    });

    return sendSuccess(res, {
      message: 'Activity logs retrieved',
      data: result.items,
      meta: result.meta,
    });
  },
};
