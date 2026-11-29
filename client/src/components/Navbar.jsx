import React from 'react';
import { ArrowRight, LogIn } from 'lucide-react';
import BrandMark from './BrandMark.jsx';

export default function Navbar({ user, onOpenAuth, onNavigate }) {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-stone-200/90 bg-[#F8F7F4]/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <button
          type="button"
          onClick={() => onNavigate('landing')}
          className="text-left focus:outline-none"
        >
          <BrandMark size="md" showSub={false} />
        </button>

        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-stone-600">
          <a href="#how-it-works" className="hover:text-slate-900 transition-colors">
            How it works
          </a>
          <a href="#features" className="hover:text-slate-900 transition-colors">
            Capabilities
          </a>
          <a href="#careers" className="hover:text-slate-900 transition-colors">
            Career tracks
          </a>
        </nav>

        <div className="flex items-center gap-3">
          {user ? (
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 hover:bg-blue-600 text-white text-sm font-semibold transition-colors"
            >
              <span>Open Workspace</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => onOpenAuth('login')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-stone-700 hover:text-slate-900 transition-colors"
              >
                <LogIn className="w-4 h-4 text-stone-500" />
                <span>Sign in</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenAuth('register')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 hover:bg-blue-600 text-white text-sm font-semibold transition-colors"
              >
                <span>Start free</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
