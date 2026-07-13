import React from 'react';
import { cn } from '@/lib/utils';

/**
 * PriorityBadge — reusable component for presenting priority levels uniformly.
 *
 * @param {string} level - 'low' | 'medium' | 'high'
 * @param {string} className - optional additional styles
 */
const PriorityBadge = ({ level = 'low', className }) => {
  const lvl = (level || '').toLowerCase().trim();
  let badgeClass = 'bg-slate-400/10 text-slate-500 border border-slate-400/20';

  if (lvl === 'high') {
    badgeClass = 'bg-coral-lost/10 text-coral-lost border border-coral-lost/20';
  } else if (lvl === 'medium') {
    badgeClass = 'bg-amber-500/10 text-amber-600 border border-amber-500/20';
  }

  return (
    <span
      className={cn(
        "text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full border text-center capitalize inline-block",
        badgeClass,
        className
      )}
    >
      {lvl}
    </span>
  );
};

export default PriorityBadge;
