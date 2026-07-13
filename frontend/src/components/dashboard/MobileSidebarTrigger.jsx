import React from 'react';
import { Menu } from 'lucide-react';

/**
 * MobileSidebarTrigger — hamburger button shown only on mobile (md:hidden).
 * Clicking opens the Sheet drawer that hosts the same nav as the desktop Sidebar.
 *
 * Rendered inside DashboardLayout's topbar.
 */
const MobileSidebarTrigger = ({ onClick }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Open navigation menu"
      className="md:hidden inline-flex items-center justify-center size-9 rounded-lg border border-stone-divider bg-white text-graphite-body hover:bg-lavender-wash hover:text-royal-signal transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-azure-focus"
    >
      <Menu className="size-4" />
    </button>
  );
};

export default MobileSidebarTrigger;