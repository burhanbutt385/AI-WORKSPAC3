import { useEffect, useState } from 'react';
import { projectService } from '../../services/projectService.js';
import { AiAssistantPanel } from '../../components/ai/AiAssistantPanel.jsx';

export function AiAssistantPage() {
  const [projects, setProjects] = useState([]);

  useEffect(() => {
    projectService
      .list({ limit: 50 })
      .then((res) => setProjects(res.data || []))
      .catch(() => setProjects([]));
  }, []);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Gemini AI Assistant</h1>
        <p className="text-sm text-slate-500">
          Context-aware engineering, requirement breakdown, progress, and debugging assistant
        </p>
      </div>
      <AiAssistantPanel projects={projects} />
    </div>
  );
}
