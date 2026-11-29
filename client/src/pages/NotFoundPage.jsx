import React from 'react';
import { Compass, Home, ArrowRight } from 'lucide-react';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';

export default function NotFoundPage({ user, onOpenAuth, onNavigate, onNavigatePath }) {
  return (
    <div className="min-h-screen bg-[#F8F7F4] text-slate-900 flex flex-col">
      <Navbar
        user={user}
        onOpenAuth={onOpenAuth}
        onNavigate={onNavigate}
        onNavigatePath={onNavigatePath}
      />

      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="max-w-lg w-full bg-white border border-stone-200 rounded-xl p-8 sm:p-10 text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FAF9F6] border border-stone-200 text-xs font-mono font-semibold text-blue-600">
            <Compass className="w-3.5 h-3.5" />
            <span>404 • Route Not Found</span>
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              This route is off the career map.
            </h1>
            <p className="text-sm text-stone-600 leading-relaxed">
              The page you requested doesn&apos;t exist or may have moved. Head back to the main navigator or open your personalized workspace.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigatePath('/');
              }}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-slate-900 hover:bg-blue-600 text-white text-sm font-semibold transition-colors"
            >
              <Home className="w-4 h-4" />
              <span>Return Home</span>
            </a>

            {user ? (
              <button
                type="button"
                onClick={() => onNavigatePath('/app/dashboard')}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#FAF9F6] hover:bg-stone-100 text-slate-900 border border-stone-200 text-sm font-semibold transition-colors"
              >
                <span>Open Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <a
                href="/faq"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigatePath('/faq');
                }}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#FAF9F6] hover:bg-stone-100 text-slate-900 border border-stone-200 text-sm font-semibold transition-colors"
              >
                <span>Read FAQ</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            )}
          </div>
        </div>
      </main>

      <Footer onNavigatePath={onNavigatePath} />
    </div>
  );
}
