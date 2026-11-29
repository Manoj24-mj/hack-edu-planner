import React, { useState } from 'react';
import { ChevronDown, ArrowRight } from 'lucide-react';
import PublicPageLayout from '../components/PublicPageLayout.jsx';

const FAQ_GROUPS = [
  {
    category: 'Product & Workflow',
    items: [
      {
        q: 'What if I am not sure which tech career suits me yet?',
        a: 'During Step 4 of Onboarding, select "I am not sure yet". Pathora will keep your target career unset, unlock Career Discovery with side-by-side track comparisons matched to your interests and skills, and only generate a roadmap once you select a direction.'
      },
      {
        q: 'How does Pathora calculate my Career Readiness Score?',
        a: 'Every career track includes a curated rubric of required skills ranked by importance and target proficiency (Beginner, Intermediate, Advanced). Your readiness percentage weights your existing skills against the track rubric and classifies each competency into Strong, Developing, or Missing.'
      },
      {
        q: 'Can I customize my weekly study hours or change tracks later?',
        a: 'Yes. Inside your Learning Roadmap or Onboarding settings you can change weekly hours, adjust target timeline (1, 3, or 6 months), or switch to any of the 10 supported career tracks and regenerate a synchronized plan cleanly.'
      },
      {
        q: 'Are dashboard metrics real or simulated?',
        a: 'All dashboard metrics are calculated strictly from real actions you perform in the application: logged task completions in your Roadmap and Today’s AI Mission, completed Saved Portfolio Projects, and your actual streak dates. A fresh account starts cleanly at zero.'
      }
    ]
  },
  {
    category: 'AI Engine & Accuracy',
    items: [
      {
        q: 'Which AI model powers Pathora Mentor and roadmaps?',
        a: 'Pathora supports Google Gemini 2.0 Flash through a secure backend integration whenever GEMINI_API_KEY is configured by the server administrator. When running offline or without an external key, the Adaptive Career Engine provides structured recommendations, diagnostic gaps, and mentor responses locally.'
      },
      {
        q: 'Does Pathora share my API key or user data in the browser?',
        a: 'No. Gemini API requests execute exclusively on the Express backend using HTTP request headers (x-goog-api-key). No model keys ever reach client JavaScript bundles.'
      }
    ]
  },
  {
    category: 'Security, Storage & Self-Hosting',
    items: [
      {
        q: 'Where is my profile and roadmap progress stored?',
        a: 'In production deployments, data persists to MongoDB Atlas via the official MongoDB Node.js driver with unique user-scoped indexes. In local development or explicit ephemeral evaluation mode, data writes safely to a local JSON FileStore.'
      },
      {
        q: 'How is user data isolated between accounts?',
        a: 'Every protected API endpoint requires a valid HS256 JWT bearer token and scopes database queries to the authenticated token user ID. Other users cannot inspect, mutate, or toggle your roadmap tasks or saved portfolio projects.'
      }
    ]
  }
];

export default function FaqPage({ user, onOpenAuth, onNavigate, onNavigatePath }) {
  const [openKey, setOpenKey] = useState('0-0');

  const toggle = (key) => {
    setOpenKey((prev) => (prev === key ? null : key));
  };

  return (
    <PublicPageLayout
      user={user}
      onOpenAuth={onOpenAuth}
      onNavigate={onNavigate}
      onNavigatePath={onNavigatePath}
      eyebrow="Help Center"
      metaBadge="Frequently Asked Questions"
      title="Answers to common questions about Pathora."
      subtitle="Learn how Career Matching, Skill Gap rubrics, Gemini fallback architecture, and progress analytics work under the hood."
    >
      <div className="space-y-8">
        {FAQ_GROUPS.map((group, gIdx) => (
          <div key={group.category} className="space-y-3">
            <h2 className="text-xs font-mono font-semibold uppercase tracking-widest text-blue-600">
              {group.category}
            </h2>
            <div className="bg-white border border-stone-200 rounded-xl divide-y divide-stone-200 overflow-hidden">
              {group.items.map((item, iIdx) => {
                const key = `${gIdx}-${iIdx}`;
                const isOpen = openKey === key;
                return (
                  <div key={key}>
                    <button
                      type="button"
                      onClick={() => toggle(key)}
                      aria-expanded={isOpen}
                      className="w-full px-5 sm:px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-[#FAF9F6] transition-colors"
                    >
                      <span className="text-sm font-semibold text-slate-900">{item.q}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-stone-400 shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-blue-600' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-5 sm:px-6 pb-5 pt-1 text-xs sm:text-sm text-stone-600 leading-relaxed">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}

        <div className="bg-white border border-stone-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Still have questions or spotted an issue?</h3>
            <p className="text-xs text-stone-600 mt-0.5">
              Reach out through the contact form and your inquiry will be recorded directly to our backend database.
            </p>
          </div>
          <a
            href="/contact"
            onClick={(e) => {
              e.preventDefault();
              onNavigatePath('/contact');
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 hover:bg-blue-600 text-white text-xs font-semibold transition-colors shrink-0"
          >
            <span>Go to Contact Form</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </PublicPageLayout>
  );
}
