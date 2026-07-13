import React from 'react';
import { cn } from '@/lib/utils';

/**
 * PageHeader — consistent title block used at the top of every dashboard
 * child route. Mirrors the layout language of the original monolithic
 * Dashboard header (h1 + slate caption) so the visual rhythm is preserved.
 */
const PageHeader = ({ title, description, className, children }) => {
  return (
    <header className={cn('flex flex-col gap-1', className)}>
      <h1 className="text-[26px] md:text-[28px] font-semibold text-midnight-ink leading-tight tracking-tight">
        {title}
      </h1>
      {description && (
        <p className="text-[13.5px] text-slate-caption">{description}</p>
      )}
      {children}
    </header>
  );
};

export default PageHeader;