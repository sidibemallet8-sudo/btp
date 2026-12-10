import React from 'react';

interface NiyaLogoProps {
  compact?: boolean;
}

export const NiyaLogo: React.FC<NiyaLogoProps> = ({ compact = false }) => {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <svg
        width="28"
        height="28"
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect x="2" y="2" width="24" height="24" rx="4" stroke="#0F172A" strokeWidth="1.75" />
        <path
          d="M8 20V8L20 20V8"
          stroke="#1E40AF"
          strokeWidth="2"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
        <line x1="2" y1="14" x2="6" y2="14" stroke="#0F172A" strokeWidth="1.5" />
        <line x1="22" y1="14" x2="26" y2="14" stroke="#0F172A" strokeWidth="1.5" />
      </svg>

      {!compact && (
        <span className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap">
          NIYA
        </span>
      )}
    </div>
  );
};
