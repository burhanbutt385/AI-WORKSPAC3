import { useEffect, useState } from 'react';
import { Sparkles, CheckCircle2, Users, Loader2, Target, AlertTriangle } from 'lucide-react';
import { Modal } from '../common/Modal.jsx';
import { aiService } from '../../services/aiService.js';
import { requirementService } from '../../services/requirementService.js';
import { extractErrorMessage } from '../../utils/formatters.js';
import { Toast } from '../common/Toast.jsx';

export function RequirementAnalysisModal({
  isOpen,
  onClose,
  requirement,
  projects = [],
  teams = [],
  onApproved,
}) {
  const [analysis, setAnalysis] = useState(null);
  const [editableTasks, setEditableTasks] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [loadingAi, setLoadingAi] = useState(false);
  const [loadingRecommend, setLoadingRecommend] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!requirement) return;
    setSelectedProjectId(requirement.project_id || projects[0]?.id || '');
    const existing = requirement.ai_analysis;
    setAnalysis(existing || null);
    if (existing?.modules) {
      const flattened = existing.modules.flatMap((mod) =>
        (mod.tasks || []).map((task) => {
          const matchedTeam = teams.find(
            (t) => t.name.toLowerCase() === String(task.suggestedTeam || '').toLowerCase()
          );
          return {
            title: task.title,
            description: `[${mod.moduleName}] ${task.description || ''}`,
            priority: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].includes(task.priority) ? task.priority : 'MEDIUM',
            ticketType: ['FEATURE', 'BUG', 'IMPROVEMENT', 'DOCUMENTATION', 'TESTING', 'RESEARCH'].includes(
              task.ticketType
            )
              ? task.ticketType
              : 'FEATURE',
            estimatedHours: Number(task.estimatedHours || 4),
            teamId: matchedTeam?.id || '',
            assignedTo: '',
          };
        })
      );
      setEditableTasks(flattened);
    } else {
      setEditableTasks([]);
    }
    setError('');
  }, [requirement, projects, teams]);

  const handleRunAnalysis = async () => {
    if (!requirement) return;
    setLoadingAi(true);
    setError('');
    try {
      const result = await aiService.analyzeRequirement(requirement.id);
      setAnalysis(result.analysis);
      const flattened = (result.analysis?.modules || []).flatMap((mod) =>
        (mod.tasks || []).map((task) => {
          const matchedTeam = teams.find(
            (t) => t.name.toLowerCase() === String(task.suggestedTeam || '').toLowerCase()
          );
          return {
            title: task.title,
            description: `[${mod.moduleName}] ${task.description || ''}`,
            priority: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].includes(task.priority) ? task.priority : 'MEDIUM',
            ticketType: 'FEATURE',
            estimatedHours: Number(task.estimatedHours || 4),
            teamId: matchedTeam?.id || '',
            assignedTo: '',
          };
        })
      );
      setEditableTasks(flattened);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to analyze requirement with Gemini'));
    } finally {
      setLoadingAi(false);
    }
  };

  const handleRecommendTeams = async () => {
    if (!selectedProjectId || editableTasks.length === 0) return;
    setLoadingRecommend(true);
    setError('');
    try {
      const rec = await aiService.recommendTeams(
        selectedProjectId,
        editableTasks.map((t) => ({
          title: t.title,
          description: t.description,
          estimatedHours: t.estimatedHours,
        }))
      );
      const recs = rec.recommendations || [];
      setEditableTasks((prev) =>
        prev.map((task, idx) => {
          const r = recs[idx];
          if (!r) return task;
          return {
            ...task,
            teamId: r.recommendedTeamId || task.teamId,
            assignedTo: r.recommendedDeveloperId || task.assignedTo,
          };
        })
      );
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to generate AI team recommendations'));
    } finally {
      setLoadingRecommend(false);
    }
  };

  const handleApprovePlan = async () => {
    if (!selectedProjectId || editableTasks.length === 0) {
      setError('Select a target project and ensure at least one task is listed.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await requirementService.approveTaskPlan(requirement.id, {
        projectId: selectedProjectId,
        tasks: editableTasks.map((t) => ({
          ...t,
          teamId: t.teamId || null,
          assignedTo: t.assignedTo || null,
        })),
      });
      onApproved?.();
      onClose();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to approve task plan'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Gemini Requirement Analysis — ${requirement?.title || ''}`} maxWidth="max-w-4xl">
      <div className="space-y-4">
        {error && <Toast type="error">{error}</Toast>}

        <div className="flex flex-wrap items-end justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3 sm:p-4">
          <div className="min-w-[200px] flex-1">
            <label className="block text-xs font-medium text-slate-600">Target Project for Approved Tickets</label>
            <select
              value={selectedProjectId}
              onChange={(e) => setSelectedProjectId(e.target.value)}
              className="input-field mt-1"
            >
              <option value="">Select project...</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={handleRunAnalysis} disabled={loadingAi} className="btn-primary">
              {loadingAi ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              {loadingAi ? 'Analyzing...' : analysis ? 'Re-Analyze with Gemini' : 'Analyze with Gemini'}
            </button>
            {editableTasks.length > 0 && (
              <button type="button" onClick={handleRecommendTeams} disabled={loadingRecommend} className="btn-secondary">
                {loadingRecommend ? <Loader2 className="h-4 w-4 animate-spin" /> : <Users className="h-4 w-4" />}
                {loadingRecommend ? 'Recommending...' : 'AI Team Match'}
              </button>
            )}
          </div>
        </div>

        {analysis && (
          <div className="grid grid-cols-1 gap-4 rounded-lg border border-indigo-100 bg-indigo-50/40 p-4 text-xs md:grid-cols-2">
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 text-sm font-semibold text-slate-800">
                <Target className="h-4 w-4 text-brand-600" />
                Project Objectives
              </p>
              <ul className="mt-2 list-disc space-y-1 break-words pl-5 leading-relaxed text-slate-600">
                {(analysis.projectObjectives || []).map((o, i) => (
                  <li key={i}>{o}</li>
                ))}
              </ul>
            </div>
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 text-sm font-semibold text-slate-800">
                <AlertTriangle className="h-4 w-4 text-amber-500" />
                Potential Risks &amp; Complexity ({analysis.technicalComplexity})
              </p>
              <ul className="mt-2 list-disc space-y-1 break-words pl-5 leading-relaxed text-slate-600">
                {(analysis.potentialRisks || []).map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {editableTasks.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Editable Task Plan ({editableTasks.length} tasks — requires Manager Approval)
            </p>
            <div className="max-h-[50vh] space-y-3 overflow-y-auto pr-1">
              {editableTasks.map((task, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 gap-x-3 gap-y-2 rounded-lg border border-slate-200 bg-white p-3 shadow-sm md:grid-cols-12"
                >
                  <div className="min-w-0 md:col-span-5">
                    <label className="mb-1 block text-[11px] font-medium text-slate-500">Task {idx + 1}</label>
                    <input
                      className="input-field"
                      value={task.title}
                      onChange={(e) =>
                        setEditableTasks((prev) => prev.map((row, i) => (i === idx ? { ...row, title: e.target.value } : row)))
                      }
                    />
                  </div>
                  <div className="min-w-0 md:col-span-2">
                    <label className="mb-1 block text-[11px] font-medium text-slate-500">Priority</label>
                    <select
                      className="input-field"
                      value={task.priority}
                      onChange={(e) =>
                        setEditableTasks((prev) => prev.map((row, i) => (i === idx ? { ...row, priority: e.target.value } : row)))
                      }
                    >
                      <option value="LOW">LOW</option>
                      <option value="MEDIUM">MEDIUM</option>
                      <option value="HIGH">HIGH</option>
                      <option value="CRITICAL">CRITICAL</option>
                    </select>
                  </div>
                  <div className="min-w-0 md:col-span-3">
                    <label className="mb-1 block text-[11px] font-medium text-slate-500">Team</label>
                    <select
                      className="input-field"
                      value={task.teamId}
                      onChange={(e) =>
                        setEditableTasks((prev) => prev.map((row, i) => (i === idx ? { ...row, teamId: e.target.value } : row)))
                      }
                    >
                      <option value="">Unassigned Team</option>
                      {teams.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="min-w-0 md:col-span-2">
                    <label className="mb-1 block text-[11px] font-medium text-slate-500">Hours</label>
                    <input
                      type="number"
                      min="0"
                      className="input-field"
                      value={task.estimatedHours}
                      onChange={(e) =>
                        setEditableTasks((prev) =>
                          prev.map((row, i) => (i === idx ? { ...row, estimatedHours: Number(e.target.value) } : row))
                        )
                      }
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
              <button type="button" onClick={onClose} className="btn-secondary">
                Cancel
              </button>
              <button type="button" onClick={handleApprovePlan} disabled={saving} className="btn-primary">
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
                {saving ? 'Creating Tickets...' : 'Approve Plan & Create Tickets'}
              </button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
