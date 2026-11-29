import React from 'react';
import PublicPageLayout from '../components/PublicPageLayout.jsx';

export default function PrivacyPage({ user, onOpenAuth, onNavigate, onNavigatePath }) {
  return (
    <PublicPageLayout
      user={user}
      onOpenAuth={onOpenAuth}
      onNavigate={onNavigate}
      onNavigatePath={onNavigatePath}
      eyebrow="Legal & Data Governance"
      metaBadge="Template • Update Operator Details Before Commercial Release"
      title="Privacy Policy"
      subtitle="Transparent disclosure of what data PATHORA collects, how it is stored, and how your educational career profile is handled."
    >
      <div className="bg-white border border-stone-200 rounded-xl p-6 sm:p-8 space-y-8 text-sm text-stone-700 leading-relaxed">
        <div className="p-4 rounded-lg bg-amber-50/70 border border-amber-200 text-xs text-amber-900">
          <strong>Operator Customization Notice:</strong> Placeholders marked in brackets (such as{' '}
          <code className="font-mono">[Operator / Organization Name]</code>) indicate deployment-specific fields to be
          completed by the entity operating a hosted instance prior to commercial release. Effective Date:{' '}
          <code className="font-mono">[Insert Deployment Launch Date]</code>.
        </div>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">1. Data Controller &amp; Scope</h2>
          <p className="text-xs sm:text-sm text-stone-600">
            This Privacy Policy describes how <strong>[Operator / Organization Name]</strong> processes personal
            information submitted through the <strong>PATHORA — AI Career Navigator</strong> web application. Pathora is
            an educational career planning platform built to help students analyze skills, plan learning roadmaps, and
            track study progress.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">2. Information We Collect Directly From You</h2>
          <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm text-stone-600">
            <li>
              <strong>Account Credentials:</strong> Your name, email address, and a cryptographic password hash
              (computed using <code className="font-mono">bcryptjs</code>; plaintext passwords are never persisted).
            </li>
            <li>
              <strong>Academic &amp; Career Profile:</strong> Education level, degree, academic branch, current semester,
              technology interests, self-reported skill proficiencies, target career track, experience tier, and weekly
              study availability.
            </li>
            <li>
              <strong>Workspace Artifacts:</strong> Generated learning roadmaps, task completion states, daily learning
              missions, saved portfolio project trackers, genuine activity timestamps/minutes, and AI Mentor chat messages.
            </li>
            <li>
              <strong>Contact Inquiries:</strong> If you submit the public Contact form, your name, email address, selected
              topic, and message text are persisted in our backend storage.
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">3. Client-Side Storage &amp; No Tracking Cookies</h2>
          <p className="text-xs sm:text-sm text-stone-600">
            Pathora does <strong>not</strong> load third-party advertising networks, cross-site tracking pixels, or
            behavioral ad cookies. Authentication state relies solely on browser <code className="font-mono">localStorage</code> keys (<code className="font-mono">pathora_token</code> and{' '}
            <code className="font-mono">pathora_user</code>) using signed <code className="font-mono">HS256</code> JSON Web Tokens (7-day expiry) required strictly to authenticate API calls you initiate.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">4. AI Model Processing &amp; External Ecosystem Integrations</h2>
          <p className="text-xs sm:text-sm text-stone-600">
            When the hosting operator configures a server-side <code className="font-mono">GEMINI_API_KEY</code>,
            strictly non-PII educational context (academic level, target role, skill list, roadmap progress, saved projects/resources, and your prompt — never passwords, emails, or tokens) is transmitted server-to-server over HTTPS to Google&apos;s Gemini API.
            Similarly, Learning Hub search queries send only technology/role keywords server-side to configured providers (GitHub Search API, Remotive Remote Jobs API, optional YouTube Data API v3, and optional Tavily Search API). External links open in third-party websites governed by their own privacy policies.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">5. Data Persistence, Isolation &amp; Security Controls</h2>
          <p className="text-xs sm:text-sm text-stone-600">
            Depending on deployment configuration, data resides across 10 collections in MongoDB Atlas (production) or a local JSON FileStore (development/demo mode), including your saved and recently viewed Learning Hub resources. All endpoints enforce strict HS256 JWT authentication and userId scoping, HTTP security headers, rate limiting, outbound HTTP/HTTPS URL verification, and explicit field whitelisting.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">6. Alignment with India&apos;s DPDP Act, 2023</h2>
          <p className="text-xs sm:text-sm text-stone-600">
            Pathora&apos;s engineering emphasizes data minimization, explicit purpose limitation for educational career
            guidance, and per-user data isolation aligned with principles reflected in India&apos;s Digital Personal Data
            Protection (DPDP) Act, 2023. <em>Note:</em> This codebase does not claim third-party privacy certification
            or completed legal audit; any commercial operator deploying this platform remains responsible for regulatory
            compliance, grievance officer appointments, and localized retention policies in their jurisdiction.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">7. Your Choices, Corrections &amp; Deletion Requests</h2>
          <p className="text-xs sm:text-sm text-stone-600">
            You can update or overwrite your onboarding profile, skills, interests, and saved portfolio projects directly
            inside the authenticated workspace at any time. To request account deletion or data export on a hosted
            instance, please contact the instance administrator at{' '}
            <code className="font-mono">[privacy-contact@example.com]</code> or submit a{' '}
            <a
              href="/contact"
              onClick={(e) => {
                e.preventDefault();
                onNavigatePath('/contact');
              }}
              className="text-blue-600 hover:underline font-medium"
            >
              Privacy &amp; Data Request
            </a>{' '}
            via our Contact page.
          </p>
        </section>
      </div>
    </PublicPageLayout>
  );
}
