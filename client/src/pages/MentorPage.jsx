import React, { useState, useEffect, useRef } from 'react';
import {
  MessageSquare,
  Send,
  User
} from 'lucide-react';
import { api } from '../api.js';
import BrandMark from '../components/BrandMark.jsx';
import AiDisclaimerNote from '../components/AiDisclaimerNote.jsx';

const QUICK_PROMPTS = [
  'What should I learn next based on my gaps?',
  'Why am I missing these skills?',
  'Suggest a project for my current level.',
  'Help me prepare for technical interviews.',
  'I fell behind on my schedule. Help me adjust.'
];

function FormattedText({ text }) {
  const lines = String(text || '').split('\n');
  return (
    <div className="space-y-1.5">
      {lines.map((rawLine, i) => {
        if (!rawLine.trim()) return <div key={i} className="h-1" />;
        const bulletMatch = rawLine.match(/^\s*[-*•]\s+(.*)$/);
        const line = bulletMatch ? bulletMatch[1] : rawLine;
        const parts = line.split(/(\*\*[^*]+\*\*|\*(?!\s)[^*]+\*)/g);
        return (
          <p key={i} className={`leading-relaxed ${bulletMatch ? 'pl-3 flex items-start gap-2' : ''}`}>
            {bulletMatch && <span className="text-blue-600 font-bold shrink-0">•</span>}
            <span>
              {parts.map((part, pIdx) => {
                if (part.startsWith('**') && part.endsWith('**')) {
                  return (
                    <strong key={pIdx} className="font-semibold">
                      {part.slice(2, -2)}
                    </strong>
                  );
                }
                if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
                  return (
                    <em key={pIdx} className="italic">
                      {part.slice(1, -1)}
                    </em>
                  );
                }
                return <span key={pIdx}>{part}</span>;
              })}
            </span>
          </p>
        );
      })}
    </div>
  );
}

export default function MentorPage({ user, isLiveAI = false }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState(null);
  const [summary, setSummary] = useState(null);
  const [skillGap, setSkillGap] = useState(null);
  const [initialLoading, setInitialLoading] = useState(true);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        setInitialLoading(true);
        const [historyRes, profRes, sumRes] = await Promise.all([
          api.getChatHistory(),
          api.getProfile(),
          api.getProgressSummary()
        ]);

        const prof = profRes?.profile || {};
        setProfile(prof);
        setSummary(sumRes);

        const effectiveCareer =
          prof.targetCareer && prof.targetCareer !== "I'm not sure yet"
            ? prof.targetCareer
            : 'Full Stack Developer';

        const gapRes = await api.getSkillGap(effectiveCareer, prof.skills || []);
        setSkillGap(gapRes);

        if (historyRes?.messages?.length > 0) {
          setMessages(historyRes.messages);
        } else {
          setMessages([
            {
              role: 'assistant',
              isDemoMode: !isLiveAI,
              content: `Hi ${user?.name || 'there'}. I have your live workspace loaded:
• **Target Career:** ${prof.targetCareer || 'Exploring options'}
• **Readiness:** ${gapRes?.readinessScore || 0}%
• **Roadmap Progress:** ${sumRes?.roadmapProgress || 0}% (${sumRes?.completedTasksCount || 0}/${sumRes?.totalTasksCount || 0} tasks)

Ask what to learn next, how to close a missing skill gap, or how to adapt your schedule.`,
              createdAt: new Date().toISOString()
            }
          ]);
        }
      } catch (err) {
        console.error('Error loading mentor chat:', err);
      } finally {
        setInitialLoading(false);
      }
    };
    loadData();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSendMessage = async (textToSend) => {
    const text = (textToSend || input).trim();
    if (!text || loading) return;

    setInput('');
    setMessages((prev) => [
      ...prev,
      { role: 'user', content: text, createdAt: new Date().toISOString() }
    ]);
    setLoading(true);

    try {
      const res = await api.sendChatMessage(text);
      if (res?.assistantMessage) {
        setMessages((prev) => [...prev, res.assistantMessage]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: 'Unable to reach mentor service right now. Please try again.',
          createdAt: new Date().toISOString()
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto flex flex-col h-[calc(100vh-1rem)]">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between pb-4 border-b border-stone-200 gap-3 shrink-0">
        <div>
          <div className="flex items-center gap-2 text-blue-600 text-[11px] font-mono font-semibold uppercase tracking-widest">
            <MessageSquare className="w-3.5 h-3.5" />
            <span>AI Career Mentor</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 mt-1">
            Personal Career Advisor
          </h1>
        </div>

        <span className="text-[11px] font-mono px-2.5 py-1 rounded bg-white border border-stone-200 text-stone-600">
          {isLiveAI ? 'Live: Gemini 2.0 Flash' : 'Demo Mode • Context-Aware Mentor'}
        </span>
      </div>

      {/* Split Layout: Context Sidebar + Conversation */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-6 pt-5">
        {/* Left Context Panel (4 cols) */}
        <aside className="hidden lg:flex lg:col-span-4 flex-col gap-4 overflow-y-auto pr-1">
          <div className="bg-white rounded-xl border border-stone-200 p-5 space-y-3">
            <span className="text-[10px] font-mono uppercase tracking-wider text-stone-500 block">
              Context Shared With Mentor
            </span>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-stone-500">Target Role</span>
                <span className="font-semibold text-slate-900">{profile?.targetCareer || 'Exploring'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Readiness</span>
                <span className="font-mono font-bold text-blue-600 tabular-nums">
                  {skillGap?.readinessScore || 0}%
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Weekly Pace</span>
                <span className="font-mono text-slate-800 tabular-nums">{profile?.weeklyHours || 10}h/wk</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Top Missing Skill</span>
                <span className="font-semibold text-red-700 truncate max-w-[150px]">
                  {skillGap?.missingSkills?.[0]?.name || 'None'}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-stone-200 p-5 space-y-2.5">
            <span className="text-[10px] font-mono uppercase tracking-wider text-stone-500 block">
              Suggested Prompts
            </span>
            <div className="space-y-1.5">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => handleSendMessage(q)}
                  className="w-full text-left px-3 py-2 rounded-lg bg-[#FAF9F6] hover:bg-blue-50/70 border border-stone-200 hover:border-blue-300 text-xs font-medium text-slate-800 transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Right Conversation Panel (8 cols) */}
        <section className="lg:col-span-8 bg-white rounded-xl border border-stone-200 flex flex-col min-h-0 overflow-hidden">
          {/* Mobile Quick Prompt Strip */}
          <div className="lg:hidden px-4 py-2.5 border-b border-stone-100 flex items-center gap-2 overflow-x-auto no-scrollbar shrink-0">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => handleSendMessage(q)}
                className="px-2.5 py-1 rounded-md bg-[#FAF9F6] border border-stone-200 text-[11px] font-medium text-slate-700 shrink-0"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Messages Feed */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {initialLoading ? (
              <div className="space-y-4 animate-pulse">
                <div className="h-20 bg-stone-100 rounded-lg w-3/4" />
                <div className="h-14 bg-stone-100 rounded-lg w-1/2 ml-auto" />
              </div>
            ) : (
              messages.map((msg, idx) => {
                const isUser = msg.role === 'user';
                return (
                  <div
                    key={idx}
                    className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : ''}`}
                  >
                    <div
                      className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 text-xs font-bold ${
                        isUser
                          ? 'bg-slate-900 text-white'
                          : 'bg-blue-50 border border-blue-200 text-blue-700'
                      }`}
                    >
                      {isUser ? <User className="w-3.5 h-3.5" /> : 'P'}
                    </div>

                    <div
                      className={`max-w-[85%] p-3.5 rounded-xl text-xs sm:text-[13px] ${
                        isUser
                          ? 'bg-slate-900 text-white'
                          : 'bg-[#FAF9F6] border border-stone-200 text-slate-800'
                      }`}
                    >
                      <FormattedText text={msg.content} />
                      <div className={`mt-2 text-[10px] font-mono ${isUser ? 'text-slate-400 text-right' : 'text-stone-400'}`}>
                        {new Date(msg.createdAt || Date.now()).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                        {!isUser && msg.isDemoMode ? ' • Demo Mode' : ''}
                      </div>
                    </div>
                  </div>
                );
              })
            )}

            {loading && (
              <div className="flex items-start gap-3">
                <div className="w-7 h-7 rounded-lg bg-blue-50 border border-blue-200 text-blue-700 flex items-center justify-center text-xs font-bold shrink-0">
                  P
                </div>
                <div className="px-4 py-3 rounded-xl bg-[#FAF9F6] border border-stone-200 text-xs text-stone-500">
                  Reviewing your roadmap and gaps...
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="p-3.5 border-t border-stone-200 bg-[#FAF9F6] shrink-0"
          >
            <div className="relative flex items-center">
              <input
                type="text"
                placeholder="Ask about next skills, interview prep, projects, or schedule adjustments..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={loading}
                className="w-full pl-4 pr-12 py-2.5 text-sm bg-white border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              />
              <button
                type="submit"
                disabled={!input.trim() || loading}
                aria-label="Send message"
                className="absolute right-2 p-1.5 bg-slate-900 hover:bg-blue-600 text-white rounded-md disabled:opacity-40 transition-colors"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </form>
        </section>
      </div>
      <AiDisclaimerNote contextLabel="AI Career Mentor replies" />
    </div>
  );
}
