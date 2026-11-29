import React, { useState, useEffect, useRef } from 'react';
import {
  MessageSquare,
  Send,
  User,
  Bookmark,
  ExternalLink,
  Plus,
  Globe,
  Sparkles
} from 'lucide-react';
import { api } from '../api.js';
import AiDisclaimerNote from '../components/AiDisclaimerNote.jsx';

const MENTOR_MODES = [
  { id: 'Career Guidance', label: 'Career Guidance' },
  { id: 'Learning Assistant', label: 'Learning Assistant' },
  { id: 'Project Assistant', label: 'Project Assistant' },
  { id: 'Interview Preparation', label: 'Interview Prep' }
];

const SUPPORTED_LANGUAGES = [
  { id: 'English', label: 'English', flag: '🇬🇧' },
  { id: 'Hinglish', label: 'Hinglish', flag: '🇮🇳' },
  { id: 'Hindi', label: 'हिंदी', flag: '🇮🇳' },
  { id: 'Telugu', label: 'తెలుగు', flag: '🇮🇳' },
  { id: 'Tamil', label: 'தமிழ்', flag: '🇮🇳' },
  { id: 'Spanish', label: 'Español', flag: '🇪🇸' },
  { id: 'French', label: 'Français', flag: '🇫🇷' },
  { id: 'German', label: 'Deutsch', flag: '🇩🇪' }
];

const QUICK_PROMPTS = [
  'What should I learn next based on my gaps?',
  'Analyze my current skill gaps and why they matter.',
  'Create a focused study plan for this week.',
  'Recommend a project for my current level.',
  'Help me prepare for an internship interview.',
  'Explain this core concept simply step by step.'
];

function FormattedText({ text }) {
  const content = String(text || '');
  const blocks = content.split(/(```[\s\S]*?```)/g);

  return (
    <div className="space-y-2 text-xs md:text-sm text-slate-800">
      {blocks.map((block, bIdx) => {
        if (block.startsWith('```') && block.endsWith('```')) {
          const rawLines = block.slice(3, -3).trim().split('\n');
          const lang = rawLines[0].match(/^[a-z0-9_-]+$/i) ? rawLines[0] : '';
          const code = lang ? rawLines.slice(1).join('\n') : rawLines.join('\n');
          return (
            <div
              key={bIdx}
              className="my-2 rounded-lg bg-slate-900 text-slate-100 p-3 font-mono text-[11px] overflow-x-auto border border-slate-800"
            >
              {lang && (
                <div className="text-[10px] text-slate-400 uppercase tracking-wider mb-1 font-sans font-semibold">
                  {lang}
                </div>
              )}
              <pre className="whitespace-pre font-mono leading-relaxed">{code}</pre>
            </div>
          );
        }

        const lines = block.split('\n');
        return (
          <div key={bIdx} className="space-y-1.5">
            {lines.map((rawLine, i) => {
              if (!rawLine.trim()) return <div key={i} className="h-1" />;

              const bulletMatch = rawLine.match(/^\s*[-*•]\s+(.*)$/);
              const numMatch = rawLine.match(/^\s*(\d+\.)\s+(.*)$/);
              const isItem = Boolean(bulletMatch || numMatch);
              const line = bulletMatch ? bulletMatch[1] : numMatch ? numMatch[2] : rawLine;

              const parts = line.split(/(`[^`]+`|\*\*[^*]+\*\*|\*(?!\s)[^*]+\*)/g);
              return (
                <p key={i} className={`leading-relaxed ${isItem ? 'pl-3 flex items-start gap-2' : ''}`}>
                  {bulletMatch && <span className="text-blue-600 font-bold shrink-0">•</span>}
                  {numMatch && (
                    <span className="text-blue-600 font-semibold shrink-0 font-mono text-[11px]">
                      {numMatch[1]}
                    </span>
                  )}
                  <span>
                    {parts.map((part, pIdx) => {
                      if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
                        return (
                          <code
                            key={pIdx}
                            className="px-1.5 py-0.5 rounded bg-stone-100 text-blue-700 font-mono text-[11px] border border-stone-200"
                          >
                            {part.slice(1, -1)}
                          </code>
                        );
                      }
                      if (part.startsWith('**') && part.endsWith('**')) {
                        return (
                          <strong key={pIdx} className="font-semibold text-slate-900">
                            {part.slice(2, -2)}
                          </strong>
                        );
                      }
                      if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
                        return (
                          <em key={pIdx} className="italic text-slate-700">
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
      })}
    </div>
  );
}

export default function MentorPage({ user, isLiveAI = false }) {
  const [messages, setMessages] = useState([]);
  const [mode, setMode] = useState('Career Guidance');
  const [language, setLanguage] = useState(() => localStorage.getItem('pathora_mentor_lang') || 'English');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState(null);
  const [skillGap, setSkillGap] = useState(null);
  const [initialLoading, setInitialLoading] = useState(true);
  const [actionMsg, setActionMsg] = useState('');
  const messagesEndRef = useRef(null);

  const notify = (msg) => {
    setActionMsg(msg);
    setTimeout(() => setActionMsg(''), 3000);
  };

  const handleLanguageChange = (newLang) => {
    setLanguage(newLang);
    localStorage.setItem('pathora_mentor_lang', newLang);
    notify(`Mentor language set to ${newLang}`);
  };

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
              mode: 'Career Guidance',
              language,
              isDemoMode: !isLiveAI,
              content: `Hey ${user?.name || 'there'}! 👋 I'm your AI career mentor.

I've got your workspace loaded:
• **Target Career:** ${prof.targetCareer || 'Exploring options'}
• **Current Readiness:** ${gapRes?.readinessScore || 0}%
• **Roadmap:** ${sumRes?.roadmapProgress || 0}% completed (${sumRes?.completedTasksCount || 0}/${sumRes?.totalTasksCount || 0} tasks)

What's on your mind today? Whether you want to know what to study next, need architecture advice on a project, or want to practice for technical interviews, I'm here to help!`,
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
      { role: 'user', mode, language, content: text, createdAt: new Date().toISOString() }
    ]);
    setLoading(true);

    try {
      const res = await api.sendChatMessage(text, mode, language);
      if (res?.assistantMessage) {
        setMessages((prev) => [...prev, res.assistantMessage]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          mode,
          language,
          isDemoMode: true,
          content: 'Unable to reach mentor service right now. Please try again.',
          createdAt: new Date().toISOString()
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSuggestion = async (resItem) => {
    try {
      await api.saveLearningResource(resItem);
      notify(`Saved "${resItem.title}" to Learning Hub.`);
    } catch (err) {
      notify(err.message || 'Could not save resource.');
    }
  };

  const handleAddSuggestionToRoadmap = async (resItem) => {
    try {
      const out = await api.addLearningResourceToRoadmap(resItem);
      notify(out?.message || 'Added to your active Roadmap.');
    } catch (err) {
      notify(err.message || 'Generate a roadmap first to attach resources.');
    }
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto flex flex-col h-[calc(100vh-1rem)]">
      {actionMsg && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-medium shadow-lg animate-fadeIn">
          {actionMsg}
        </div>
      )}

      {/* Header + Mode Bar */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between pb-4 border-b border-stone-200 gap-3 shrink-0">
        <div>
          <div className="flex items-center gap-2 text-blue-600 type-meta">
            <MessageSquare className="w-3.5 h-3.5" />
            <span>AI Career Mentor</span>
          </div>
          <h1 className="type-h1 text-slate-900 mt-1">Personal Career Advisor</h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Mode Selector */}
          <div className="flex flex-wrap items-center gap-1 bg-[#EAE7DF] p-1 rounded-lg">
            {MENTOR_MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                  mode === m.id
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-stone-600 hover:text-slate-900'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {/* Language Selector */}
          <div className="flex items-center gap-1.5 bg-white border border-stone-200 px-2.5 py-1 rounded-lg shadow-2xs">
            <Globe className="w-3.5 h-3.5 text-blue-600 shrink-0" />
            <select
              value={language}
              onChange={(e) => handleLanguageChange(e.target.value)}
              className="bg-transparent text-[11px] font-semibold text-slate-800 focus:outline-none cursor-pointer"
              title="Select Mentor Language Preference"
              aria-label="Select Mentor Language Preference"
            >
              {SUPPORTED_LANGUAGES.map((lang) => (
                <option key={lang.id} value={lang.id}>
                  {lang.flag} {lang.label}
                </option>
              ))}
            </select>
          </div>

          <span className="text-[11px] font-mono px-2.5 py-1.5 rounded bg-white border border-stone-200 text-stone-600">
            {isLiveAI ? 'Live: Gemini AI' : 'Adaptive Engine'}
          </span>
        </div>
      </div>

      {/* Split Layout: Context Sidebar + Conversation */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-6 pt-5">
        {/* Left Context Panel (4 cols) */}
        <aside className="hidden lg:flex lg:col-span-4 flex-col gap-4 overflow-y-auto pr-1">
          <div className="bg-white rounded-xl border border-stone-200 p-5 space-y-3">
            <span className="type-meta text-stone-500 block">Context Shared With Mentor</span>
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
            <span className="type-meta text-stone-500 block">Suggested Prompts ({mode})</span>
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

                    <div className={`max-w-[85%] space-y-2`}>
                      <div
                        className={`p-3.5 rounded-xl text-xs sm:text-[13px] ${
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
                          {msg.mode ? ` • ${msg.mode}` : ''}
                          {!isUser && (msg.isDemoMode ? ' • Adaptive Demo Mode' : ' • Gemini 2.0 Live')}
                        </div>
                      </div>

                      {!isUser && Array.isArray(msg.suggestedResources) && msg.suggestedResources.length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {msg.suggestedResources.map((sr) => (
                            <div
                              key={sr.id}
                              className="p-2.5 rounded-lg bg-white border border-stone-200 text-xs space-y-1.5"
                            >
                              <div className="font-semibold text-slate-900 truncate">{sr.title}</div>
                              <div className="flex flex-wrap items-center gap-1.5">
                                <a
                                  href={sr.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 hover:underline"
                                >
                                  <span>Open</span>
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                                <span className="text-stone-300">•</span>
                                <button
                                  type="button"
                                  onClick={() => handleSaveSuggestion(sr)}
                                  className="inline-flex items-center gap-1 text-[11px] text-stone-700 hover:text-slate-900 font-medium"
                                >
                                  <Bookmark className="w-3 h-3" />
                                  <span>Save</span>
                                </button>
                                <span className="text-stone-300">•</span>
                                <button
                                  type="button"
                                  onClick={() => handleAddSuggestionToRoadmap(sr)}
                                  className="inline-flex items-center gap-1 text-[11px] text-stone-700 hover:text-slate-900 font-medium"
                                >
                                  <Plus className="w-3 h-3" />
                                  <span>Roadmap</span>
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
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
                  Reviewing your roadmap, gaps &amp; learning resources...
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
                placeholder={`Ask in ${mode} mode...`}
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
