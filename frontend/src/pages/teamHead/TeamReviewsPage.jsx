import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { ticketService } from '../../services/ticketService.js';
import { DataTable } from '../../components/common/DataTable.jsx';
import { Badge } from '../../components/common/Badge.jsx';
import { Modal } from '../../components/common/Modal.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { usePagination } from '../../hooks/usePagination.js';
import { ROLES } from '../../utils/permissions.js';
import { extractErrorMessage, formatDateTime } from '../../utils/formatters.js';
import { Toast } from '../../components/common/Toast.jsx';

export function TeamReviewsPage() {
  const { user } = useAuth();
  const isManager = [ROLES.ADMIN, ROLES.PROJECT_MANAGER].includes(user?.role);

  const [reviews, setReviews] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [decisionFilter, setDecisionFilter] = useState('PENDING');
  const [target, setTarget] = useState(null);
  const [comments, setComments] = useState('');
  const [requireManagerApproval, setRequireManagerApproval] = useState(false);
  const [error, setError] = useState('');

  const { page, limit, setPage } = usePagination();

  const fetchReviews = useCallback(async () => {
    setLoading(true);
    try {
      const res = await ticketService.listReviews({
        page,
        limit,
        decision: decisionFilter || undefined,
      });
      setReviews(res.data || []);
      setMeta(res.meta || null);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [page, limit, decisionFilter]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const handleDecision = async (decision) => {
    if (!target) return;
    setError('');
    try {
      await ticketService.decideReview(target.id, {
        decision,
        comments,
        requireManagerApproval,
      });
      setTarget(null);
      setComments('');
      setRequireManagerApproval(false);
      fetchReviews();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const columns = [
    { key: 'ticket', label: 'Ticket', render: (r) => r.ticket?.title || '—' },
    { key: 'submitter', label: 'Developer', render: (r) => r.submitter?.full_name || '—' },
    { key: 'review_level', label: 'Level', render: (r) => `Level ${r.review_level}` },
    { key: 'decision', label: 'Decision', render: (r) => <Badge value={r.decision} /> },
    { key: 'created_at', label: 'Submitted', render: (r) => formatDateTime(r.created_at) },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => {
        const canDecide = r.decision === 'PENDING' && (r.review_level === 1 || isManager);
        return canDecide ? (
          <button
            type="button"
            onClick={() => setTarget(r)}
            className="text-xs font-medium text-brand-600 hover:underline"
          >
            Review Submission
          </button>
        ) : (
          <span className="text-xs text-slate-400">{r.comments || 'Completed'}</span>
        );
      },
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Work Review &amp; Approval Queue</h1>
          <p className="text-sm text-slate-500">Two-level verification: Level 1 (Team Head) and Level 2 (Project Manager)</p>
        </div>
        <select
          value={decisionFilter}
          onChange={(e) => {
            setPage(1);
            setDecisionFilter(e.target.value);
          }}
          className="input-field w-auto"
        >
          <option value="">All Decisions</option>
          <option value="PENDING">Pending</option>
          <option value="APPROVED">Approved</option>
          <option value="REVISION_REQUIRED">Revision Required</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </div>

      {error && <Toast type="error">{error}</Toast>}

      <DataTable columns={columns} rows={reviews} loading={loading} meta={meta} onPageChange={setPage} />

      <Modal isOpen={Boolean(target)} onClose={() => setTarget(null)} title={`Review: ${target?.ticket?.title || ''}`}>
        <div className="space-y-4">
          <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-700">
            <p><strong>Submitted by:</strong> {target?.submitter?.full_name}</p>
            <p className="mt-1"><strong>Developer Notes:</strong> {target?.submission_notes || 'None provided'}</p>
          </div>

          <div>
            <label className="text-xs font-medium text-slate-700">Review Comments / Feedback</label>
            <textarea
              rows={3}
              className="input-field mt-1"
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              placeholder="Provide feedback or revision instructions..."
            />
          </div>

          {target?.review_level === 1 && (
            <label className="flex items-center gap-2 text-xs text-slate-700">
              <input
                type="checkbox"
                checked={requireManagerApproval}
                onChange={(e) => setRequireManagerApproval(e.target.checked)}
              />
              Escalate to Level 2 (Project Manager final sign-off) after approval
            </label>
          )}

          <div className="flex flex-wrap justify-end gap-2">
            <button
              type="button"
              onClick={() => handleDecision('REJECTED')}
              className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
            >
              <XCircle className="h-4 w-4" />
              Reject
            </button>
            <button
              type="button"
              onClick={() => handleDecision('REVISION_REQUIRED')}
              className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-100"
            >
              <RotateCcw className="h-4 w-4" />
              Request Revision
            </button>
            <button type="button" onClick={() => handleDecision('APPROVED')} className="btn-primary text-xs">
              <CheckCircle2 className="h-4 w-4" />
              Approve
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
