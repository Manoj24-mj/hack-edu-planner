import React, { useState } from 'react';
import { ArrowRight, LogIn, Menu, X } from 'lucide-react';
import BrandMark from './BrandMark.jsx';

export default function Navbar({ user, onOpenAuth, onNavigate, onNavigatePath }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLink = (e, path, anchorId) => {
    e.preventDefault();
    setMobileOpen(false);
    if (onNavigatePath) {
      onNavigatePath(path, anchorId);
    } else if (path === '/' && onNavigate) {
      onNavigate('landing');
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-stone-200/90 bg-[#F8F7F4]/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <a
          href="/"
          onClick={(e) => handleLink(e, '/')}
          className="text-left focus:outline-none shrink-0"
        >
          <BrandMark size="md" showSub={false} />
        </a>

        <nav className="hidden lg:flex items-center gap-6 xl:gap-7 text-sm font-medium text-stone-600">
          <a
            href="/#how-it-works"
            onClick={(e) => handleLink(e, '/', 'how-it-works')}
            className="hover:text-slate-900 transition-colors"
          >
            How it works
          </a>
          <a
            href="/#features"
            onClick={(e) => handleLink(e, '/', 'features')}
            className="hover:text-slate-900 transition-colors"
          >
            Capabilities
          </a>
          <a
            href="/#careers"
            onClick={(e) => handleLink(e, '/', 'careers')}
            className="hover:text-slate-900 transition-colors"
          >
            Career tracks
          </a>
          <a
            href="/about"
            onClick={(e) => handleLink(e, '/about')}
            className="hover:text-slate-900 transition-colors"
          >
            About
          </a>
          <a
            href="/faq"
            onClick={(e) => handleLink(e, '/faq')}
            className="hover:text-slate-900 transition-colors"
          >
            FAQ
          </a>
          <a
            href="/contact"
            onClick={(e) => handleLink(e, '/contact')}
            className="hover:text-slate-900 transition-colors"
          >
            Contact
          </a>
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          {user ? (
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-lg bg-slate-900 hover:bg-blue-600 text-white text-xs sm:text-sm font-semibold transition-colors"
            >
              <span>Open Workspace</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => onOpenAuth('login')}
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-stone-700 hover:text-slate-900 transition-colors"
              >
                <LogIn className="w-4 h-4 text-stone-500" />
                <span>Sign in</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenAuth('register')}
                className="inline-flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-4 py-2 rounded-lg bg-slate-900 hover:bg-blue-600 text-white text-xs sm:text-sm font-semibold transition-colors"
              >
                <span>Start free</span>
                <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
            </>
          )}

          {/* Mobile & Tablet Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden p-2 rounded-lg text-slate-700 hover:bg-stone-200/60 transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile & Tablet Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-stone-200 bg-white px-4 py-4 space-y-2 shadow-sm">
          <div className="grid grid-cols-2 gap-1 text-sm font-medium text-stone-700">
            <a
              href="/#how-it-works"
              onClick={(e) => handleLink(e, '/', 'how-it-works')}
              className="px-3 py-2 rounded-lg hover:bg-stone-100"
            >
              How it works
            </a>
            <a
              href="/#features"
              onClick={(e) => handleLink(e, '/', 'features')}
              className="px-3 py-2 rounded-lg hover:bg-stone-100"
            >
              Capabilities
            </a>
            <a
              href="/#careers"
              onClick={(e) => handleLink(e, '/', 'careers')}
              className="px-3 py-2 rounded-lg hover:bg-stone-100"
            >
              Career tracks
            </a>
            <a
              href="/about"
              onClick={(e) => handleLink(e, '/about')}
              className="px-3 py-2 rounded-lg hover:bg-stone-100"
            >
              About Pathora
            </a>
            <a
              href="/faq"
              onClick={(e) => handleLink(e, '/faq')}
              className="px-3 py-2 rounded-lg hover:bg-stone-100"
            >
              FAQ
            </a>
            <a
              href="/contact"
              onClick={(e) => handleLink(e, '/contact')}
              className="px-3 py-2 rounded-lg hover:bg-stone-100"
            >
              Contact
            </a>
          </div>
          {!user && (
            <div className="pt-2 border-t border-stone-100 flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenAuth('login');
                }}
                className="flex-1 py-2 rounded-lg border border-stone-200 text-xs font-semibold text-slate-800 hover:bg-stone-50"
              >
                Sign in / Demo
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenAuth('register');
                }}
                className="flex-1 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold"
              >
                Start free
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
