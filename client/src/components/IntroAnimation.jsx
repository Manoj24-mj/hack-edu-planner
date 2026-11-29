import React, { useEffect, useState, useCallback } from 'react';
import { SkipForward } from 'lucide-react';

const INTRO_SESSION_KEY = 'pathora_intro_seen';

export function shouldShowIntroOnLanding() {
  try {
    if (typeof window === 'undefined') return false;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return false;
    }
    return window.sessionStorage.getItem(INTRO_SESSION_KEY) !== '1';
  } catch {
    return false;
  }
}

export default function IntroAnimation({ onComplete }) {
  const [exiting, setExiting] = useState(false);

  const finish = useCallback(() => {
    try {
      window.sessionStorage.setItem(INTRO_SESSION_KEY, '1');
    } catch {}
    setExiting(true);
    setTimeout(() => {
      if (onComplete) onComplete();
    }, 320);
  }, [onComplete]);

  useEffect(() => {
    const autoTimer = setTimeout(() => {
      finish();
    }, 1850);

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        finish();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      clearTimeout(autoTimer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [finish]);

  return (
    <div
      role="dialog"
      aria-label="PATHORA brand introduction"
      aria-modal="true"
      className={`fixed inset-0 z-50 bg-[#F8F7F4] text-slate-900 flex flex-col items-center justify-center px-6 select-none ${
        exiting ? 'intro-exiting' : ''
      }`}
    >
      {/* Top Skip Control */}
      <button
        type="button"
        onClick={finish}
        className="absolute top-5 right-5 sm:top-7 sm:right-7 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white hover:bg-stone-50 border border-stone-200 text-xs font-semibold text-stone-700 hover:text-slate-900 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-600/30"
      >
        <span>Skip Intro</span>
        <SkipForward className="w-3.5 h-3.5 text-blue-600" />
      </button>

      {/* Center Stage: Scenes 1 -> 4 */}
      <div className="max-w-md w-full flex flex-col items-center text-center space-y-6">
        {/* Scene 1 & 2 -> Scene 3 Geometric Pathora Mark Morph */}
        <div className="relative flex items-center justify-center">
          <svg
            width="104"
            height="104"
            viewBox="0 0 84 84"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="overflow-visible"
          >
            <defs>
              <filter id="pathora-glow" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="2.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Framed Minimal Surface */}
            <rect
              x="6"
              y="6"
              width="72"
              height="72"
              rx="16"
              fill="#FFFFFF"
              stroke="#E2E8F0"
              strokeWidth="2"
            />

            {/* Scene 1: Scattered Career Possibility Nodes */}
            <circle cx="23" cy="58" r="2.6" fill="#94A3B8" className="intro-dot-1" />
            <circle cx="30" cy="30" r="2.2" fill="#CBD5E1" className="intro-dot-2" />
            <circle cx="56" cy="54" r="2.2" fill="#CBD5E1" className="intro-dot-3" />
            <circle cx="60" cy="24" r="2.8" fill="#2563EB" className="intro-dot-4" />

            {/* Scene 2: Converging Secondary Curve & Luminous Directional Trajectory */}
            <path
              d="M23 58C23 45.5 32.5 42 42 42"
              stroke="#94A3B8"
              strokeWidth="3.8"
              strokeLinecap="round"
              className="intro-branch-draw"
            />
            <path
              d="M23 58L42 42L60 24"
              stroke="#2563EB"
              strokeWidth="4.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              filter="url(#pathora-glow)"
              className="intro-primary-draw"
            />
            <path
              d="M46 24H60V38"
              stroke="#2563EB"
              strokeWidth="4.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="intro-primary-draw"
            />

            {/* Convergence Waypoint Locking BrandMark Center */}
            <circle
              cx="42"
              cy="42"
              r="5.5"
              fill="#0F172A"
              stroke="#FFFFFF"
              strokeWidth="2.5"
              className="intro-dot-3"
            />
          </svg>
        </div>

        {/* Scene 3: Brand Wordmark + Subtitle */}
        <div className="space-y-1.5 intro-wordmark">
          <div className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-slate-900">
            PATHORA
          </div>
          <div className="text-[11px] font-mono font-semibold uppercase tracking-[0.2em] text-blue-600">
            AI CAREER NAVIGATOR
          </div>
        </div>

        {/* Scene 4: Editorial Tagline */}
        <p className="font-editorial italic text-2xl sm:text-[28px] text-slate-700 leading-snug intro-tagline">
          Your potential. A clearer path.
        </p>
      </div>
    </div>
  );
}
