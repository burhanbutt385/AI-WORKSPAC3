import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { MessageSquare, Send, Upload } from 'lucide-react';
import { ticketService } from '../../services/ticketService.js';
import { Badge } from '../../components/common/Badge.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { ROLES } from '../../utils/permissions.js';
import { extractErrorMessage, formatDate, formatDateTime } from '../../utils/formatters.js';
import { Toast } from '../../components/common/Toast.jsx';

export function TicketDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [ticket, setTicket] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState('');
  const [isInternal, setIsInternal] = useState(true);
  const [submissionNotes, setSubmissionNotes] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadTicket = useCallback(async () => {
    setLoading(true);
    try {
      const [tData, cData] = await Promise.all([
        ticketService.getById(id),
        ticketService.listComments(id),
      ]);
      setTicket(tData);
      setComments(cData || []);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadTicket();
  }, [loadTicket]);

  const handleStatusChange = async (status) => {
    setError('');
    try {
      await ticketService.update(id, { status });
      setMessage(`Ticket status updated to ${status}.`);
      loadTicket();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    try {
      await ticketService.addComment({
        ticketId: id,
        content: commentText.trim(),
        isInternal: user?.role === ROLES.CLIENT ? false : isInternal,
      });
      setCommentText('');
      loadTicket();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await ticketService.submitForReview({ ticketId: id, submissionNotes });
      setSubmissionNotes('');
      setMessage('Submitted for Team Head review.');
      loadTicket();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const handleUploadEvidence = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    try {
      await ticketService.uploadAttachment(id, file, 'EVIDENCE');
      setMessage(`Uploaded evidence: ${file.name}`);
      loadTicket();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  if (loading) return <p className="text-sm text-slate-500">Loading ticket details...</p>;
  if (!ticket) return <div role="alert" className="alert alert-error p-4">{error || 'Ticket not found'}</div>;

  const isDevAssignee = user?.role === ROLES.DEVELOPER && ticket.assigned_to === user.id;
  const canLead = [ROLES.ADMIN, ROLES.PROJECT_MANAGER, ROLES.TEAM_HEAD].includes(user?.role);

  return (
    <div className="space-y-6">
      {message && <Toast type="success">{message}</Toast>}
      {error && <Toast type="error">{error}</Toast>}

      <div className="card p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-slate-900">{ticket.title}</h1>
            <p className="mt-1 text-sm text-slate-600">{ticket.description || 'No description provided.'}</p>
            <p className="mt-2 text-xs text-slate-500">
              Project: <strong>{ticket.project?.name}</strong> | Team: <strong>{ticket.team?.name || 'Unassigned'}</strong> | Assignee:{' '}
              <strong>{ticket.assignee?.full_name || 'Unassigned'}</strong> | Deadline: <strong>{formatDate(ticket.deadline)}</strong>
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge value={ticket.priority} />
            <Badge value={ticket.status} />
          </div>
        </div>

        {(isDevAssignee || canLead) && (
          <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
            <span className="text-xs font-medium text-slate-500">Quick Status:</span>
            {['TODO', 'IN_PROGRESS', 'BLOCKED'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => handleStatusChange(st)}
                className="btn-secondary px-3 py-1 text-xs"
              >
                {st.replace(/_/g, ' ')}
              </button>
            ))}
            {canLead && (
              <button type="button" onClick={() => handleStatusChange('DONE')} className="btn-primary px-3 py-1 text-xs">
                Mark DONE
              </button>
            )}
            <label className="btn-secondary cursor-pointer px-3 py-1 text-xs">
              <Upload className="h-3.5 w-3.5" />
              Upload Evidence
              <input type="file" className="hidden" onChange={handleUploadEvidence} />
            </label>
          </div>
        )}
      </div>

      {(isDevAssignee || canLead) && ticket.status !== 'DONE' && (
        <form onSubmit={handleSubmitReview} className="card space-y-3 p-5">
          <h3 className="text-sm font-semibold text-slate-900">Submit Completed Work for Review</h3>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              className="input-field flex-1"
              placeholder="Summary of completed work, PR link, or verification notes..."
              value={submissionNotes}
              onChange={(e) => setSubmissionNotes(e.target.value)}
            />
            <button type="submit" className="btn-primary">
              <Send className="h-4 w-4" />
              Submit for Review
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card p-5">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <MessageSquare className="h-4 w-4" />
            Comments ({comments.length})
          </h3>
          <div className="mt-3 max-h-72 space-y-3 overflow-y-auto">
            {comments.map((c) => (
              <div key={c.id} className="rounded-lg border border-slate-100 bg-slate-50 p-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-800">
                    {c.author?.full_name} ({c.author?.role})
                  </span>
                  <span className="text-slate-400">{formatDateTime(c.created_at)}</span>
                </div>
                <p className="mt-1 text-slate-700">{c.content}</p>
              </div>
            ))}
          </div>

          <form onSubmit={handleAddComment} className="mt-4 space-y-2">
            <textarea
              rows={2}
              className="input-field"
              placeholder="Add a comment..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
            />
            <div className="flex items-center justify-between">
              {user?.role !== ROLES.CLIENT ? (
                <label className="flex items-center gap-2 text-xs text-slate-600">
                  <input type="checkbox" checked={isInternal} onChange={(e) => setIsInternal(e.target.checked)} />
                  Internal team comment (hidden from client)
                </label>
              ) : (
                <span />
              )}
              <button type="submit" className="btn-primary px-3 py-1.5 text-xs">
                Post Comment
              </button>
            </div>
          </form>
        </div>

        <div className="card p-5">
          <h3 className="text-sm font-semibold text-slate-900">Ticket Activity &amp; Attachments</h3>
          <div className="mt-3 space-y-2">
            {(ticket.attachments || []).map((att) => (
              <div key={att.id} className="flex items-center justify-between rounded bg-slate-50 px-3 py-2 text-xs">
                <span>{att.file_name}</span>
                <Badge value={att.attachment_kind} />
              </div>
            ))}
          </div>
          <div className="mt-4 max-h-60 divide-y divide-slate-100 overflow-y-auto">
            {(ticket.activity_logs || []).map((act) => (
              <div key={act.id} className="py-2 text-xs">
                <p className="font-medium text-slate-800">
                  {act.actor?.full_name || 'System'} — {act.action.replace(/_/g, ' ')}
                </p>
                <p className="text-[11px] text-slate-400">{formatDateTime(act.created_at)}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
