import React from 'react';
import { ArrowLeft } from 'lucide-react';
import Navbar from './Navbar.jsx';
import Footer from './Footer.jsx';

export default function PublicPageLayout({
  user,
  onOpenAuth,
  onNavigate,
  onNavigatePath,
  eyebrow,
  title,
  subtitle,
  metaBadge,
  children
}) {
  return (
    <div className="min-h-screen bg-[#F8F7F4] text-slate-900 flex flex-col">
      <Navbar
        user={user}
        onOpenAuth={onOpenAuth}
        onNavigate={onNavigate}
        onNavigatePath={onNavigatePath}
      />

      <main className="flex-1">
        {/* Editorial Page Header */}
        <section className="border-b border-stone-200 bg-[#FAF9F6]">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigatePath('/');
              }}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-500 hover:text-slate-900 mb-6 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Home</span>
            </a>

            {eyebrow && (
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-mono font-semibold uppercase tracking-widest text-blue-600">
                  {eyebrow}
                </span>
                {metaBadge && (
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-white border border-stone-200 text-stone-500">
                    {metaBadge}
                  </span>
                )}
              </div>
            )}

            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 leading-tight">
              {title}
            </h1>

            {subtitle && (
              <p className="mt-3 text-base text-stone-600 leading-relaxed max-w-2xl">
                {subtitle}
              </p>
            )}
          </div>
        </section>

        {/* Page Body */}
        <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-12">
          {children}
        </section>
      </main>

      <Footer onNavigatePath={onNavigatePath} />
    </div>
  );
}
