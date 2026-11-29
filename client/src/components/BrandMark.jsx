import React from 'react';

export default function BrandMark({ size = 'md', showSub = false, dark = false }) {
  const iconSize = size === 'sm' ? 24 : size === 'lg' ? 32 : 28;
  const textClass =
    size === 'sm'
      ? 'text-base'
      : size === 'lg'
      ? 'text-xl'
      : 'text-lg';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="1"
          y="1"
          width="26"
          height="26"
          rx="6"
          fill={dark ? '#1E293B' : '#FFFFFF'}
          stroke={dark ? '#334155' : '#E2E8F0'}
          strokeWidth="1.25"
        />
        {/* Secondary branch path converging into clarity */}
        <path
          d="M7 20C7 15.5 10.5 14 14 14"
          stroke={dark ? '#64748B' : '#94A3B8'}
          strokeWidth="1.75"
          strokeLinecap="round"
        />
        {/* Primary rising trajectory */}
        <path
          d="M7 20L14 14L20.5 7.5"
          stroke="#2563EB"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Directional arrowhead */}
        <path
          d="M15.5 7.5H20.5V12.5"
          stroke="#2563EB"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Convergence waypoint */}
        <circle cx="14" cy="14" r="2.25" fill="#0F172A" stroke="#FFFFFF" strokeWidth="1.2" />
      </svg>

      <div className="flex flex-col leading-none">
        <div className="flex items-center gap-1.5">
          <span
            className={`${textClass} font-bold tracking-[-0.03em] ${
              dark ? 'text-white' : 'text-slate-900'
            }`}
          >
            PATHORA
          </span>
          <span className="text-[10px] font-mono font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200/80">
            Beta
          </span>
        </div>
        {showSub && (
          <span className={`text-[10px] font-medium tracking-wide mt-0.5 ${dark ? 'text-slate-400' : 'text-stone-500'}`}>
            AI Career Navigator
          </span>
        )}
      </div>
    </div>
  );
}
