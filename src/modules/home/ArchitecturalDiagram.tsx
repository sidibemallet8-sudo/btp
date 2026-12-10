import React from 'react';

export const ArchitecturalDiagram: React.FC = () => {
  return (
    <div className="w-full h-full min-h-[200px] bg-slate-50 border border-slate-200 rounded-lg architectural-grid flex items-center justify-center p-4 overflow-hidden">
      <svg
        viewBox="0 0 360 220"
        className="w-full max-w-[340px] h-auto"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="Schéma architectural filaire de bâtiment"
      >
        {/* Ground datum lines */}
        <line x1="20" y1="184" x2="340" y2="184" stroke="#94A3B8" strokeWidth="1" strokeDasharray="4 4" />
        <line x1="56" y1="196" x2="304" y2="196" stroke="#CBD5E1" strokeWidth="1" />

        {/* Axonometric base slab */}
        <polygon
          points="70,152 180,188 290,152 180,116"
          fill="#FFFFFF"
          stroke="#0F172A"
          strokeWidth="1.5"
        />

        {/* Lower structural volume */}
        <polygon
          points="84,148 180,180 180,118 84,86"
          fill="#F8FAFC"
          stroke="#0F172A"
          strokeWidth="1.5"
        />
        <polygon
          points="180,180 276,148 276,86 180,118"
          fill="#F1F5F9"
          stroke="#0F172A"
          strokeWidth="1.5"
        />
        <polygon
          points="84,86 180,118 276,86 180,54"
          fill="#FFFFFF"
          stroke="#0F172A"
          strokeWidth="1.5"
        />

        {/* Upper architectural setback volume */}
        <polygon
          points="120,82 180,102 180,58 120,38"
          fill="#EFF6FF"
          stroke="#1D4ED8"
          strokeWidth="1.5"
        />
        <polygon
          points="180,102 240,82 240,38 180,58"
          fill="#DBEAFE"
          stroke="#1D4ED8"
          strokeWidth="1.5"
        />
        <polygon
          points="120,38 180,58 240,38 180,18"
          fill="#FFFFFF"
          stroke="#1D4ED8"
          strokeWidth="1.5"
        />

        {/* Architectural structural grid / window mullions */}
        <line x1="116" y1="97" x2="116" y2="159" stroke="#94A3B8" strokeWidth="1" />
        <line x1="148" y1="107" x2="148" y2="169" stroke="#94A3B8" strokeWidth="1" />
        <line x1="212" y1="107" x2="212" y2="169" stroke="#94A3B8" strokeWidth="1" />
        <line x1="244" y1="97" x2="244" y2="159" stroke="#94A3B8" strokeWidth="1" />

        {/* Extension axis ticks */}
        <line x1="180" y1="10" x2="180" y2="18" stroke="#1D4ED8" strokeWidth="1" />
        <line x1="56" y1="152" x2="70" y2="152" stroke="#64748B" strokeWidth="1" />
        <line x1="290" y1="152" x2="304" y2="152" stroke="#64748B" strokeWidth="1" />
      </svg>
    </div>
  );
};
