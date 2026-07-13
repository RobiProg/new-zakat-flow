import React from 'react';
import MobileSidebarTrigger from '@/components/dashboard/MobileSidebarTrigger';
import LogDistributionDialog from '@/components/dashboard/LogDistributionDialog';

/**
 * Topbar — sticky shell header rendered above the <Outlet />.
 *
 * Layout: [hamburger (mobile)] [flex spacer] [Log Distribution]
 *
 * Props:
 *   onMenuClick()  called by the hamburger to open the mobile Sheet.
 *   history        passed through to LogDistributionDialog for the
 *                   "Linked Audit Reference" picker.
 *   onLogged()     called after a successful distribution log so the shell
 *                   can refetch audit data.
 *   rightSlot      optional element rendered to the right of the Log button
 *                   (e.g. a per-page action).
 */
const Topbar = ({ onMenuClick, history, onLogged, rightSlot }) => {
  return (
    <div className="sticky top-0 z-30 h-16 bg-snow-canvas/85 backdrop-blur-md border-b border-stone-divider px-4 md:px-8 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <MobileSidebarTrigger onClick={onMenuClick} />
      </div>
      <div className="flex items-center gap-3">
        {rightSlot}
        <LogDistributionDialog history={history} onSuccess={onLogged} />
      </div>
    </div>
  );
};

export default Topbar;