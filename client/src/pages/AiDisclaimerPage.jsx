import React from 'react';
import { Sparkles, Cpu, AlertCircle } from 'lucide-react';
import PublicPageLayout from '../components/PublicPageLayout.jsx';

export default function AiDisclaimerPage({ user, onOpenAuth, onNavigate, onNavigatePath }) {
  return (
    <PublicPageLayout
      user={user}
      onOpenAuth={onOpenAuth}
      onNavigate={onNavigate}
      onNavigatePath={onNavigatePath}
      eyebrow="AI Transparency"
      metaBadge="Google Gemini + Adaptive Fallback"
      title="AI Transparency & Disclaimer"
      subtitle="Clear disclosure of how Pathora combines deterministic career rubrics with generative language models — and where human verification remains essential."
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold text-blue-600">
              <Sparkles className="w-4 h-4" />
              <span>Live Generative Mode (Optional)</span>
            </div>
            <h2 className="text-base font-bold text-slate-900">Google Gemini 2.0 Flash</h2>
            <p className="text-xs text-stone-600 leading-relaxed">
              When configured with a server-side <code className="font-mono">GEMINI_API_KEY</code>, Pathora uses
              Google Gemini 2.0 Flash to synthesize context-aware mentor advice, custom roadmaps, and tailored career
              explanations over HTTPS with a strict 15-second request timeout.
            </p>
          </div>

          <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold text-slate-700">
              <Cpu className="w-4 h-4" />
              <span>Resilient Fallback Mode</span>
            </div>
            <h2 className="text-base font-bold text-slate-900">Adaptive Career Engine</h2>
            <p className="text-xs text-stone-600 leading-relaxed">
              If no external Gemini key is supplied or if the upstream LLM request times out or reaches quota limits,
              Pathora automatically falls back to its local deterministic Adaptive Engine built around structured rubrics
              for 10 core technology tracks.
            </p>
          </div>
        </div>

        <div className="bg-white border border-stone-200 rounded-xl p-6 sm:p-8 space-y-6 text-sm text-stone-700 leading-relaxed">
          <div className="flex items-start gap-3 p-4 rounded-lg bg-[#FAF9F6] border border-stone-200">
            <AlertCircle className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm text-stone-700 space-y-1">
              <strong className="text-slate-900 block">Please verify high-stakes career decisions independently</strong>
              <p className="text-stone-600">
                Generative language models can occasionally produce outdated framework recommendations, miss regional job
                market nuances, or oversimplify prerequisite knowledge. Always validate role specifications against live
                job descriptions, official documentation, and academic advisors.
              </p>
            </div>
          </div>

          <section className="space-y-2">
            <h3 className="text-base font-bold text-slate-900">1. What Readiness &amp; Match Percentages Mean</h3>
            <p className="text-xs sm:text-sm text-stone-600">
              Pathora&apos;s Readiness Scores and Career Match percentages are computed from your self-declared skill
              list and educational interests mapped against our curated curriculum rubric for each track. They are
              internal planning benchmarks — not standardized industry certifications or employer hiring scores.
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="text-base font-bold text-slate-900">2. Genuine Activity vs. Estimates</h3>
            <p className="text-xs sm:text-sm text-stone-600">
              Progress Analytics metrics (hours logged, completed task counts, consecutive streaks) reflect{' '}
              <strong>actual user actions recorded inside Pathora</strong> (checking off roadmap steps, completing daily
              missions, and marking saved projects completed). Estimated weekly timelines assume consistent self-paced
              study and may vary per individual.
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="text-base font-bold text-slate-900">3. Safe Prompt Hygiene</h3>
            <p className="text-xs sm:text-sm text-stone-600">
              Do not enter sensitive credentials, private proprietary source code, payment numbers, or personally
              identifying government IDs into the AI Mentor chat box.
            </p>
          </section>
        </div>
      </div>
    </PublicPageLayout>
  );
}
