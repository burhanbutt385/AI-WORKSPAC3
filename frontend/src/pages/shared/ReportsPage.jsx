import { useEffect, useState } from 'react';
import { Download, FileSpreadsheet, Sparkles, Loader2 } from 'lucide-react';
import { reportService } from '../../services/reportService.js';
import { aiService } from '../../services/aiService.js';
import {
  ProjectProgressChart,
  TeamPerformanceChart,
  TicketStatusChart,
} from '../../components/charts/DashboardCharts.jsx';
import { downloadBlob, exportSummaryToPdf } from '../../utils/csvExport.js';
import { extractErrorMessage } from '../../utils/formatters.js';
import { Toast } from '../../components/common/Toast.jsx';

export function ReportsPage() {
  const [data, setData] = useState(null);
  const [aiSummary, setAiSummary] = useState('');
  const [loadingAi, setLoadingAi] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    reportService
      .getDashboard()
      .then(setData)
      .catch((err) => setError(extractErrorMessage(err)));
  }, []);

  const handleExportCsv = async (type) => {
    try {
      const blob = await reportService.exportCsv(type);
      downloadBlob(blob, `ai-workspace-${type}-report.csv`);
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const handleExportPdf = () => {
    if (!data) return;
    exportSummaryToPdf('AI Workspace Analytics Report', data.summary, data.charts?.projectProgress || []);
  };

  const handleAiSummary = async () => {
    setLoadingAi(true);
    setError('');
    try {
      const res = await aiService.summarizeReport('overview');
      setAiSummary(res.summary);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoadingAi(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-xl font-bold text-slate-900">Analytics &amp; Exportable Reports</h1>
          <p className="text-sm text-slate-500">Live PostgreSQL metrics with CSV/PDF export and Gemini executive summaries</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => handleExportCsv('projects')} className="btn-secondary">
            <FileSpreadsheet className="h-4 w-4" />
            Export Projects CSV
          </button>
          <button type="button" onClick={() => handleExportCsv('teams')} className="btn-secondary">
            <FileSpreadsheet className="h-4 w-4" />
            Export Teams CSV
          </button>
          <button type="button" onClick={handleExportPdf} className="btn-secondary">
            <Download className="h-4 w-4" />
            Export PDF
          </button>
          <button type="button" onClick={handleAiSummary} disabled={loadingAi} className="btn-primary">
            {loadingAi ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            {loadingAi ? 'Summarizing...' : 'AI Report Summary'}
          </button>
        </div>
      </div>

      {error && <Toast type="error">{error}</Toast>}

      {aiSummary && (
        <div className="card border-brand-100 bg-indigo-50/40 p-4 sm:p-5">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-brand-900">
            <Sparkles className="h-4 w-4 text-brand-600" />
            Gemini Executive Summary
          </h3>
          <p className="mt-3 max-w-none whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-700">{aiSummary}</p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <ProjectProgressChart data={data?.charts?.projectProgress} />
        <TeamPerformanceChart data={data?.charts?.teamPerformance} />
        <TicketStatusChart data={data?.charts?.ticketStatusDistribution} />
      </div>
    </div>
  );
}
