import { useEffect, useRef, useState } from 'react';
import { Bot, Send, Trash2, Plus, Wrench, User, Loader2, MessageSquare } from 'lucide-react';
import { aiService } from '../../services/aiService.js';
import { extractErrorMessage, formatDateTime } from '../../utils/formatters.js';
import { Toast } from '../common/Toast.jsx';

// Display-only: generic stored titles are shown with their creation time instead.
const GENERIC_TITLE = /^\s*(new\s+(assistant\s+)?(conversation|session|chat)|untitled.*)\s*$/i;
function displayTitle(conv) {
  if (conv.title && !GENERIC_TITLE.test(conv.title)) return conv.title;
  return conv.created_at ? `Chat · ${formatDateTime(conv.created_at)}` : conv.title || 'Conversation';
}

export function AiAssistantPanel({ projects = [] }) {
  const [conversations, setConversations] = useState([]);
  const [activeConvId, setActiveConvId] = useState('');
  const [messages, setMessages] = useState([]);
  const [projectId, setProjectId] = useState('');
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, sending]);

  const loadConversations = async () => {
    try {
      const res = await aiService.listConversations({ limit: 20 });
      const items = res.data || [];
      setConversations(items);
      if (items.length > 0 && !activeConvId) {
        setActiveConvId(items[0].id);
      }
    } catch {
      // Ignore initial load failure
    }
  };

  useEffect(() => {
    loadConversations();
  }, []);

  useEffect(() => {
    if (!activeConvId) {
      setMessages([]);
      return;
    }
    aiService
      .getConversation(activeConvId)
      .then((conv) => setMessages(conv.messages || []))
      .catch(() => setMessages([]));
  }, [activeConvId]);

  const handleNewConversation = async () => {
    setError('');
    try {
      const conv = await aiService.createConversation({
        title: 'New Assistant Session',
        projectId: projectId || null,
      });
      setConversations((prev) => [conv, ...prev]);
      setActiveConvId(conv.id);
      setMessages([]);
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const handleClear = async () => {
    if (!activeConvId) return;
    try {
      await aiService.clearConversation(activeConvId);
      setMessages([]);
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || sending) return;

    const userText = input.trim();
    setInput('');
    setSending(true);
    setError('');
    setMessages((prev) => [...prev, { id: `tmp-${Date.now()}`, role: 'user', content: userText }]);

    try {
      const res = await aiService.chat({
        conversationId: activeConvId || undefined,
        projectId: projectId || null,
        message: userText,
      });
      if (!activeConvId && res.conversationId) {
        setActiveConvId(res.conversationId);
        loadConversations();
      }
      setMessages((prev) => [
        ...prev,
        {
          id: res.messageRecord?.id || `ai-${Date.now()}`,
          role: 'assistant',
          content: res.reply,
          tool_calls: res.toolCalls,
        },
      ]);
    } catch (err) {
      setError(extractErrorMessage(err, 'Gemini AI request failed'));
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      <div className="card flex max-h-[320px] min-w-0 flex-col p-4 lg:col-span-3 lg:max-h-[640px]">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-slate-900">Conversations</h3>
          <button type="button" onClick={handleNewConversation} className="btn-secondary px-2.5 py-1 text-xs">
            <Plus className="h-3.5 w-3.5" />
            New
          </button>
        </div>

        <div className="mt-3">
          <label className="block text-xs font-medium text-slate-500">Project Context</label>
          <select
            value={projectId}
            onChange={(e) => setProjectId(e.target.value)}
            className="input-field mt-1 text-xs"
          >
            <option value="">All Authorized Projects</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-4 min-h-0 flex-1 space-y-1 overflow-y-auto pr-0.5">
          {conversations.length === 0 && (
            <p className="px-1 py-4 text-center text-xs text-slate-400">No conversations yet.</p>
          )}
          {conversations.map((conv) => (
            <button
              key={conv.id}
              type="button"
              onClick={() => setActiveConvId(conv.id)}
              title={displayTitle(conv)}
              className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors ${
                activeConvId === conv.id
                  ? 'bg-brand-50 text-brand-700 shadow-[inset_3px_0_0_0_theme(colors.brand.500)]'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <MessageSquare className="h-3.5 w-3.5 shrink-0 opacity-70" />
              <span className="truncate">{displayTitle(conv)}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="card flex h-[70vh] min-h-[480px] min-w-0 flex-col lg:col-span-9 lg:h-[640px]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
              <Bot className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h3 className="truncate text-sm font-semibold text-slate-900">Gemini AI Workspace Assistant</h3>
              <p className="text-xs text-slate-500">Role-scoped, database-aware software engineering assistant</p>
            </div>
          </div>
          {activeConvId && (
            <button type="button" onClick={handleClear} className="btn-secondary px-2.5 py-1.5 text-xs">
              <Trash2 className="h-3.5 w-3.5" />
              Clear Chat
            </button>
          )}
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto bg-slate-50/50 p-4 sm:p-5">
          {messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-2 py-12 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-50 text-brand-600">
                <Bot className="h-6 w-6" />
              </div>
              <p className="max-w-md text-sm text-slate-500">
                Ask about project progress, overdue tickets, team workload, debugging approaches, or test cases.
              </p>
            </div>
          ) : (
            messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div key={msg.id} className={`flex items-start gap-2.5 ${isUser ? 'flex-row-reverse' : ''}`}>
                  <div
                    className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                      isUser ? 'bg-brand-600 text-white' : 'bg-white text-brand-600 ring-1 ring-slate-200'
                    }`}
                  >
                    {isUser ? <User className="h-3.5 w-3.5" /> : <Bot className="h-3.5 w-3.5" />}
                  </div>
                  <div
                    className={`min-w-0 max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-sm ${
                      isUser
                        ? 'rounded-tr-sm bg-brand-600 text-white'
                        : 'rounded-tl-sm border border-slate-200 bg-white text-slate-800'
                    }`}
                  >
                    <p className="whitespace-pre-wrap break-words">{msg.content}</p>
                    {Array.isArray(msg.tool_calls) && msg.tool_calls.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5 border-t border-slate-200 pt-2">
                        {msg.tool_calls.map((tc, i) => (
                          <span
                            key={i}
                            className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600"
                          >
                            <Wrench className="h-3 w-3" />
                            {tc.name}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
          {sending && (
            <div className="flex items-start gap-2.5" role="status" aria-live="polite">
              <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white text-brand-600 ring-1 ring-slate-200">
                <Bot className="h-3.5 w-3.5" />
              </div>
              <div className="inline-flex items-center gap-2 rounded-2xl rounded-tl-sm border border-slate-200 bg-white px-4 py-3 text-xs text-slate-500 shadow-sm">
                <span className="flex items-center gap-1">
                  <span className="typing-dot" />
                  <span className="typing-dot" style={{ animationDelay: '0.15s' }} />
                  <span className="typing-dot" style={{ animationDelay: '0.3s' }} />
                </span>
                Gemini is thinking...
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {error && <Toast type="error">{error}</Toast>}

        <form onSubmit={handleSend} className="flex items-center gap-2 border-t border-slate-200 bg-white p-3 sm:p-4">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask Gemini about your authorized projects, tickets, or code..."
            className="input-field min-w-0 flex-1"
            disabled={sending}
          />
          <button type="submit" disabled={sending || !input.trim()} aria-label="Send message" className="btn-primary shrink-0">
            {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      </div>
    </div>
  );
}
