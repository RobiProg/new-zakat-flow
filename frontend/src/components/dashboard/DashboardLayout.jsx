import React, { useState, useEffect } from 'react';
import { Outlet, useLocation, NavLink } from 'react-router-dom';

import { useAuditData } from '@/hooks/useAuditData';
import { useAuth } from '@/context/AuthContext';
import { Sliders, CheckSquare, Scale, Heart, Gift } from 'lucide-react';
import Sidebar from '@/components/dashboard/Sidebar';
import { DASHBOARD_NAV_ITEMS, EXTERNAL_NAV_ITEMS } from '@/components/dashboard/navItems';
import Topbar from '@/components/dashboard/Topbar';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetBody,
} from '@/components/ui/sheet';
import { cn } from '@/lib/utils';

/**
 * DashboardLayout — the sidebar shell for /dashboard/* routes.
 *
 * Layout strategy:
 *   - Outer wrapper is `h-screen overflow-hidden` so the document itself
 *     does not scroll; the right column becomes the only scrollable region.
 *   - The Sidebar sits at full viewport height and stays put while the
 *     main column scrolls independently.
 *
 * Responsibilities:
 *   - Persistent desktop <Sidebar /> on the left.
 *   - Sticky <Topbar /> with the "Log Distribution" action and a mobile
 *     hamburger that opens the Sheet drawer.
 *   - Sheet drawer containing the same nav (used on mobile).
 *   - Owns the single useAuditData() fetch shared by all child pages.
 */
const DashboardLayout = () => {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const location = useLocation();
  const { history, refetch } = useAuditData();
  const { isAdmin, isFieldOfficer, isDonor } = useAuth();

  const filteredNavItems = DASHBOARD_NAV_ITEMS.filter((item) => {
    if (item.to === '/dashboard/beneficiaries') {
      return isAdmin || isFieldOfficer;
    }
    return true;
  });

  if (isFieldOfficer) {
    filteredNavItems.push({
      to: '/dashboard/my-beneficiaries',
      label: 'My Submissions',
      icon: CheckSquare,
    });
  }

  if (isDonor) {
    filteredNavItems.push(
      { to: '/donor/donate', label: 'Donate Now', icon: Heart },
      { to: '/donor/donations', label: 'My Donations', icon: Gift }
    );
  }

  // Auto-close the mobile drawer on route change.
  useEffect(() => {
    setMobileNavOpen(false);
  }, [location.pathname]);

  return (
    <div className="flex h-screen overflow-hidden bg-snow-canvas font-sans">
      <Sidebar />

      {/* Main column — the only scrollable region */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Topbar onMenuClick={() => setMobileNavOpen(true)} history={history} onLogged={refetch} />

        <main className="flex-1 overflow-y-auto px-4 md:px-8 py-6 md:py-8">
          <div className="mx-auto max-w-[1200px] flex flex-col gap-6 md:gap-8">
            <Outlet context={{ history, refetch }} />
          </div>
        </main>
      </div>

      {/* Mobile drawer */}
      <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
        <SheetContent
          side="left"
          className="bg-sidebar text-sidebar-foreground w-72 max-w-[85vw]"
        >
          <SheetHeader>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-royal-signal flex items-center justify-center text-white font-semibold text-lg select-none">
                Z
              </div>
              <SheetTitle className="text-midnight-ink">
                ZakatFlow
                <span className="text-[11px] font-medium text-ash-helper uppercase tracking-widest ml-1 bg-lavender-wash px-1.5 py-0.5 rounded-full">
                  flow
                </span>
              </SheetTitle>
            </div>
            <SheetDescription>Navigate your workspace</SheetDescription>
          </SheetHeader>

          <SheetBody className="flex flex-col gap-6">
            <NavGroupMobile label="Workspace" items={filteredNavItems} />
            {isAdmin && (
              <NavGroupMobile
                label="Administration"
                items={[
                  { to: '/admin/dashboard', label: 'Price Settings', icon: Sliders },
                  { to: '/admin/settings/eligibility', label: 'Eligibility Weights', icon: Scale },
                  { to: '/donor/donations', label: 'All Donations', icon: Gift },
                  { to: '/admin/verifications', label: 'Verifications', icon: CheckSquare }
                ]}
              />
            )}
            <NavGroupMobile label="Tools" items={EXTERNAL_NAV_ITEMS} />
          </SheetBody>
        </SheetContent>
      </Sheet>
    </div>
  );
};

// Mobile-only nav link — visually similar to Sidebar's SidebarLink but
// rendered inside the Sheet drawer.
function NavGroupMobile({ label, items }) {
  return (
    <div className="flex flex-col gap-1.5">
      <p className="px-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-ash-helper">
        {label}
      </p>
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              cn(
                'group flex items-center gap-3 rounded-lg px-3 py-2.5 text-[14px] font-medium transition-colors',
                isActive
                  ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                  : 'text-sidebar-foreground/80 hover:bg-sidebar-accent/60'
              )
            }
          >
            {({ isActive }) => (
              <>
                <Icon
                  className={cn(
                    'size-4 shrink-0',
                    isActive ? 'text-sidebar-primary' : 'text-sidebar-foreground/60'
                  )}
                />
                <span className="flex-1">{item.label}</span>
              </>
            )}
          </NavLink>
        );
      })}
    </div>
  );
}

export default DashboardLayout;