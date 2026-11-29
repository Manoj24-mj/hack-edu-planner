import React from 'react';
import PublicPageLayout from '../components/PublicPageLayout.jsx';

export default function TermsPage({ user, onOpenAuth, onNavigate, onNavigatePath }) {
  return (
    <PublicPageLayout
      user={user}
      onOpenAuth={onOpenAuth}
      onNavigate={onNavigate}
      onNavigatePath={onNavigatePath}
      eyebrow="Legal Terms"
      metaBadge="Template • Customize Governing Law Prior to Commercial Launch"
      title="Terms & Conditions"
      subtitle="Terms governing access to and educational use of the PATHORA AI Career Navigator platform."
    >
      <div className="bg-white border border-stone-200 rounded-xl p-6 sm:p-8 space-y-8 text-sm text-stone-700 leading-relaxed">
        <div className="p-4 rounded-lg bg-amber-50/70 border border-amber-200 text-xs text-amber-900">
          <strong>Operator Customization Notice:</strong> Replace bracketed placeholders such as{' '}
          <code className="font-mono">[Operator / Organization Name]</code> and{' '}
          <code className="font-mono">[Governing Jurisdiction]</code> prior to operating a public commercial service.
        </div>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">1. Acceptance of Terms</h2>
          <p className="text-xs sm:text-sm text-stone-600">
            By accessing or creating an account on <strong>PATHORA — AI Career Navigator</strong> (operated by{' '}
            <strong>[Operator / Organization Name]</strong>), you agree to comply with these Terms &amp; Conditions and
            our accompanying{' '}
            <a
              href="/privacy"
              onClick={(e) => {
                e.preventDefault();
                onNavigatePath('/privacy');
              }}
              className="text-blue-600 hover:underline font-medium"
            >
              Privacy Policy
            </a>{' '}
            and{' '}
            <a
              href="/ai-disclaimer"
              onClick={(e) => {
                e.preventDefault();
                onNavigatePath('/ai-disclaimer');
              }}
              className="text-blue-600 hover:underline font-medium"
            >
              AI Disclaimer
            </a>
            .
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">2. Educational Purpose — No Employment Guarantee</h2>
          <p className="text-xs sm:text-sm text-stone-600">
            Pathora is provided strictly as an informational study planner and structured career exploration tool. Skill
            readiness scores, weekly roadmaps, project briefs, and mentor answers do not constitute formal academic
            advising, legal advice, recruitment endorsement, or any guarantee of internship placement, job offers, or
            compensation outcomes.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">3. User Responsibilities &amp; Acceptable Use</h2>
          <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm text-stone-600">
            <li>Provide accurate profile information rather than automated spam or abusive payloads.</li>
            <li>Keep your login credentials confidential and use a strong password (minimum 8 characters enforced).</li>
            <li>
              Do not attempt unauthorized access to other user workspaces, scrape endpoints beyond documented rate limits,
              or submit sensitive financial, medical, or confidential employer secrets into AI Mentor chats.
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">4. Intellectual Property &amp; Software License</h2>
          <p className="text-xs sm:text-sm text-stone-600">
            Unless stated otherwise in the repository&apos;s <code className="font-mono">LICENSE</code> file, the
            Pathora source code is made available under the MIT License. You retain ownership of the project notes,
            prompts, and personal profile content you enter into your workspace.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">5. Service Availability &amp; Demo Instances</h2>
          <p className="text-xs sm:text-sm text-stone-600">
            The service is provided on an &ldquo;AS IS&rdquo; and &ldquo;AS AVAILABLE&rdquo; basis without warranties of
            uninterrupted uptime. In shared demo or development environments running without MongoDB persistence, demo
            records may be periodically reset or ephemeral.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">6. Limitation of Liability &amp; Governing Law</h2>
          <p className="text-xs sm:text-sm text-stone-600">
            To the fullest extent permitted by applicable law in <strong>[Governing Jurisdiction]</strong>,{' '}
            <strong>[Operator / Organization Name]</strong> and contributors shall not be liable for any indirect,
            incidental, or consequential damages arising from reliance on AI-generated educational guidance or service
            interruptions. Inquiries may be directed to <code className="font-mono">[legal-contact@example.com]</code>.
          </p>
        </section>
      </div>
    </PublicPageLayout>
  );
}
