import React from 'react';
import BrandMark from './BrandMark.jsx';

export default function Footer({ onNavigatePath }) {
  const linkClick = (e, path, anchorId) => {
    e.preventDefault();
    if (onNavigatePath) {
      onNavigatePath(path, anchorId);
    }
  };

  return (
    <footer className="bg-[#FAF9F6] border-t border-stone-200 text-stone-600">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-10">
          {/* Brand summary */}
          <div className="md:col-span-5 space-y-3">
            <a
              href="/"
              onClick={(e) => linkClick(e, '/')}
              className="inline-block focus:outline-none"
            >
              <BrandMark size="sm" />
            </a>
            <p className="text-sm text-stone-600 leading-relaxed max-w-sm">
              Your potential. A clearer path. Structured skill-gap diagnostics, adaptive learning roadmaps,
              and context-aware AI career mentorship built for students navigating tech careers.
            </p>
            <div className="pt-1 flex flex-wrap items-center gap-2 text-[11px] font-mono text-stone-500">
              <span className="px-2 py-0.5 bg-white border border-stone-200 rounded">React + Express</span>
              <span className="px-2 py-0.5 bg-white border border-stone-200 rounded">MongoDB / FileStore</span>
              <span className="px-2 py-0.5 bg-white border border-stone-200 rounded">Gemini 2.0 + Adaptive Fallback</span>
            </div>
          </div>

          {/* Product */}
          <div className="md:col-span-2 space-y-3">
            <h3 className="text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-900">
              Product
            </h3>
            <ul className="space-y-2 text-xs">
              <li>
                <a
                  href="/app/discovery"
                  onClick={(e) => linkClick(e, '/app/discovery')}
                  className="hover:text-blue-600 transition-colors"
                >
                  Career Discovery
                </a>
              </li>
              <li>
                <a
                  href="/app/roadmap"
                  onClick={(e) => linkClick(e, '/app/roadmap')}
                  className="hover:text-blue-600 transition-colors"
                >
                  Learning Roadmaps
                </a>
              </li>
              <li>
                <a
                  href="/app/learning-hub"
                  onClick={(e) => linkClick(e, '/app/learning-hub')}
                  className="hover:text-blue-600 transition-colors"
                >
                  Learning Hub
                </a>
              </li>
              <li>
                <a
                  href="/app/mission"
                  onClick={(e) => linkClick(e, '/app/mission')}
                  className="hover:text-blue-600 transition-colors"
                >
                  Today&apos;s AI Mission
                </a>
              </li>
              <li>
                <a
                  href="/app/mentor"
                  onClick={(e) => linkClick(e, '/app/mentor')}
                  className="hover:text-blue-600 transition-colors"
                >
                  AI Career Mentor
                </a>
              </li>
              <li>
                <a
                  href="/faq"
                  onClick={(e) => linkClick(e, '/faq')}
                  className="hover:text-blue-600 transition-colors"
                >
                  FAQ
                </a>
              </li>
            </ul>
          </div>

          {/* Company / Project */}
          <div className="md:col-span-2 space-y-3">
            <h3 className="text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-900">
              Project
            </h3>
            <ul className="space-y-2 text-xs">
              <li>
                <a
                  href="/about"
                  onClick={(e) => linkClick(e, '/about')}
                  className="hover:text-blue-600 transition-colors"
                >
                  About Pathora
                </a>
              </li>
              <li>
                <a
                  href="/#how-it-works"
                  onClick={(e) => linkClick(e, '/', 'how-it-works')}
                  className="hover:text-blue-600 transition-colors"
                >
                  How It Works
                </a>
              </li>
              <li>
                <a
                  href="/#careers"
                  onClick={(e) => linkClick(e, '/', 'careers')}
                  className="hover:text-blue-600 transition-colors"
                >
                  Career Tracks
                </a>
              </li>
              <li>
                <a
                  href="/contact"
                  onClick={(e) => linkClick(e, '/contact')}
                  className="hover:text-blue-600 transition-colors"
                >
                  Contact &amp; Feedback
                </a>
              </li>
            </ul>
          </div>

          {/* Legal & Trust */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-900">
              Legal &amp; AI Trust
            </h3>
            <ul className="space-y-2 text-xs">
              <li>
                <a
                  href="/privacy"
                  onClick={(e) => linkClick(e, '/privacy')}
                  className="hover:text-blue-600 transition-colors"
                >
                  Privacy Policy
                </a>
              </li>
              <li>
                <a
                  href="/terms"
                  onClick={(e) => linkClick(e, '/terms')}
                  className="hover:text-blue-600 transition-colors"
                >
                  Terms &amp; Conditions
                </a>
              </li>
              <li>
                <a
                  href="/ai-disclaimer"
                  onClick={(e) => linkClick(e, '/ai-disclaimer')}
                  className="hover:text-blue-600 transition-colors"
                >
                  AI Transparency &amp; Disclaimer
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="mt-10 pt-6 border-t border-stone-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[11px] text-stone-500">
          <p>
            PATHORA — AI Career Navigator • Educational guidance platform (verify outputs independently).
          </p>
          <a
            href="/ai-disclaimer"
            onClick={(e) => linkClick(e, '/ai-disclaimer')}
            className="text-stone-500 hover:text-blue-600 underline underline-offset-2 transition-colors"
          >
            Read AI output &amp; privacy disclosures
          </a>
        </div>
      </div>
    </footer>
  );
}
