import React from 'react';
import { Compass, Target, Map, Zap, FolderGit2, ShieldCheck, ArrowRight } from 'lucide-react';
import PublicPageLayout from '../components/PublicPageLayout.jsx';

export default function AboutPage({ user, onOpenAuth, onNavigate, onNavigatePath }) {
  const pillars = [
    {
      icon: Compass,
      title: 'Career Match Modeling',
      desc: 'Compares student backgrounds across 10 specialized technology tracks and explains why a role fits your declared strengths rather than hiding criteria behind opaque scores.'
    },
    {
      icon: Target,
      title: 'Rubric-Grounded Skill Diagnostics',
      desc: 'Evaluates your current skill levels against role requirements into Strong, Developing, and Missing tiers so you know which gaps carry highest priority.'
    },
    {
      icon: Map,
      title: 'Time-Calibrated Learning Roadmaps',
      desc: 'Structures weekly study phases around your realistic weekly hours and target timeline, automatically tracking task completion across milestones.'
    },
    {
      icon: Zap,
      title: 'Actionable Daily Missions & Projects',
      desc: 'Turns multi-month roadmaps into manageable daily execution blocks alongside real portfolio projects you can move from Planned to Completed.'
    }
  ];

  return (
    <PublicPageLayout
      user={user}
      onOpenAuth={onOpenAuth}
      onNavigate={onNavigate}
      onNavigatePath={onNavigatePath}
      eyebrow="About Pathora"
      metaBadge="Open-Source Educational Platform"
      title="Turning student career confusion into measurable daily progress."
      subtitle="PATHORA AI bridges the gap between generic university curricula and specific engineering expectations across ten core technology career paths."
    >
      <div className="space-y-10">
        {/* Problem & Philosophy */}
        <div className="bg-white border border-stone-200 rounded-xl p-6 sm:p-8 space-y-4">
          <h2 className="text-xl font-bold text-slate-900">Why we built Pathora</h2>
          <p className="text-sm text-stone-600 leading-relaxed">
            Most university students and self-taught developers do not struggle from lack of motivation — they struggle
            from information overload. Generic multi-year playlists fail to account for what a learner already knows, how
            many hours per week they actually have alongside coursework, or which portfolio proof matters to reviewers.
          </p>
          <p className="text-sm text-stone-600 leading-relaxed">
            Pathora approaches career planning as an engineering workflow: benchmark your current profile first, inspect
            objective skill gaps, schedule a realistic pace, execute daily missions cleanly, and record real logged
            activity with zero fabricated metrics.
          </p>
        </div>

        {/* Core Capabilities */}
        <div>
          <h2 className="text-lg font-bold text-slate-900 mb-4">Core Architecture & Capabilities</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pillars.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="bg-white border border-stone-200 rounded-xl p-5 flex items-start gap-4"
                >
                  <div className="w-9 h-9 rounded-lg bg-[#FAF9F6] border border-stone-200 flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
                    <p className="text-xs text-stone-600 leading-relaxed mt-1">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Transparent Engineering */}
        <div className="bg-white border border-stone-200 rounded-xl p-6 sm:p-8 grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold uppercase tracking-wider text-blue-600">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Resilient Hybrid AI Design</span>
            </div>
            <h2 className="text-lg font-bold text-slate-900">Built for reliability with or without live LLM keys</h2>
            <p className="text-xs text-stone-600 leading-relaxed">
              When connected to Google Gemini 2.0 Flash via a server-side API key, Pathora synthesizes dynamic mentor
              advice and customized plans. When offline or evaluated in demo mode without an external LLM key, every flow
              falls back seamlessly to our structured Adaptive Career Engine backed by real rubric matrices.
            </p>
          </div>
          <div className="bg-[#FAF9F6] border border-stone-200 rounded-lg p-5 space-y-2.5 text-xs font-mono text-stone-700">
            <div className="flex justify-between py-1 border-b border-stone-200">
              <span>Supported Tracks</span>
              <span className="font-semibold text-slate-900">10 Tech Specializations</span>
            </div>
            <div className="flex justify-between py-1 border-b border-stone-200">
              <span>Frontend Stack</span>
              <span className="font-semibold text-slate-900">React 18 + Tailwind + Lucide</span>
            </div>
            <div className="flex justify-between py-1 border-b border-stone-200">
              <span>Backend Runtime</span>
              <span className="font-semibold text-slate-900">Node.js + Express + JWT</span>
            </div>
            <div className="flex justify-between py-1">
              <span>Persistence</span>
              <span className="font-semibold text-slate-900">MongoDB Atlas / FileStore</span>
            </div>
          </div>
        </div>

        {/* CTA Banner */}
        <div className="bg-slate-900 text-white rounded-xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-lg font-bold">Ready to test your skill readiness score?</h2>
            <p className="text-xs text-slate-300">
              Launch an isolated workspace in seconds — zero fake numbers, structured weekly execution.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => (user ? onNavigate('dashboard') : onOpenAuth('register'))}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors"
            >
              <span>{user ? 'Open Workspace' : 'Start Free Workspace'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </PublicPageLayout>
  );
}
