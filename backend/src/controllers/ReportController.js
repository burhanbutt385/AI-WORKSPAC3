import { ReportService } from '../services/ReportService.js';
import { ActivityLogModel } from '../models/ActivityLogModel.js';
import { buildCsv } from '../utils/csvBuilder.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { parsePagination } from '../utils/pagination.js';

export const ReportController = {
  async dashboard(req, res) {
    const stats = await ReportService.getDashboardStats(req.user);
    return sendSuccess(res, {
      message: 'Dashboard analytics retrieved',
      data: stats,
    });
  },

  async exportCsv(req, res) {
    const reportType = req.query.type || 'projects';
    const rows = await ReportService.getExportRows(req.user, reportType);
    const csv = buildCsv(rows);

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="ai-workspace-${reportType}-report.csv"`);
    return res.status(200).send(csv);
  },

  async activityLogs(req, res) {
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
