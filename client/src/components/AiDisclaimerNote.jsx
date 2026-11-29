import React from 'react';
import { Info } from 'lucide-react';

export default function AiDisclaimerNote({ onNavigatePath, contextLabel = 'AI-generated career guidance' }) {
  const handleClick = (e) => {
    e.preventDefault();
    if (onNavigatePath) {
      onNavigatePath('/ai-disclaimer');
    } else {
      window.dispatchEvent(new CustomEvent('pathora:navigate', { detail: { path: '/ai-disclaimer' } }));
    }
  };

  return (
    <div className="mt-6 pt-4 border-t border-stone-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-stone-500">
      <div className="inline-flex items-center gap-1.5">
        <Info className="w-3.5 h-3.5 text-stone-400 shrink-0" />
        <span>
          Note: {contextLabel} is advisory and generated dynamically. Always validate hiring expectations and prerequisites against live job listings.
        </span>
      </div>
      <a
        href="/ai-disclaimer"
        onClick={handleClick}
        className="font-medium text-blue-600 hover:text-blue-700 shrink-0 underline underline-offset-2"
      >
        AI Disclaimer
      </a>
    </div>
  );
}
