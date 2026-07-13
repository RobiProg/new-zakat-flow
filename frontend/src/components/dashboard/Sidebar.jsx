import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LogOut, User, Sliders, CheckSquare, Scale, Heart, Gift } from 'lucide-react';

import { useAuth } from '@/context/AuthContext';
import { cn } from '@/lib/utils';
import { DASHBOARD_NAV_ITEMS, EXTERNAL_NAV_ITEMS } from '@/components/dashboard/navItems';

/**
 * Sidebar — persistent desktop navigation. Renders the brand mark,
 * primary dashboard nav, secondary external links, and the user info /
 * logout block at the bottom. Hidden on mobile (parent decides visibility).
 *
 * Props:
 *   onNavigate()  optional. Called when a nav link is clicked — used by the
 *                  mobile Sheet wrapper to auto-close the drawer on navigation.
 */
const Sidebar = ({ onNavigate }) => {
  const { user, logout, isAdmin, isFieldOfficer, isDonor } = useAuth();
  const navigate = useNavigate();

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

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <aside className="hidden md:flex w-64 shrink-0 flex-col h-full bg-sidebar text-sidebar-foreground border-r border-sidebar-border">
      {/* Brand */}
      <div className="flex items-center gap-3 h-16 px-5 border-b border-sidebar-border">
        <div className="w-8 h-8 rounded-lg bg-royal-signal flex items-center justify-center text-white font-semibold text-lg select-none shadow-sm-3">
          Z
        </div>
        <span className="font-sans font-semibold text-[17px] tracking-tight text-midnight-ink">
          ZakatFlow
          <span className="text-[11px] font-medium text-ash-helper uppercase tracking-widest ml-1 bg-lavender-wash px-1.5 py-0.5 rounded-full">
            flow
          </span>
        </span>
      </div>

      {/* Primary nav */}
      <nav className="flex-1 overflow-y-auto px-3 py-5 flex flex-col gap-6">
        <NavGroup label="Workspace" items={filteredNavItems} onNavigate={onNavigate} />
        {isAdmin && (
          <NavGroup
            label="Administration"
            items={[
              { to: '/admin/dashboard', label: 'Price Settings', icon: Sliders },
              { to: '/admin/settings/eligibility', label: 'Eligibility Weights', icon: Scale },
              { to: '/donor/donations', label: 'All Donations', icon: Gift },
              { to: '/admin/verifications', label: 'Verifications', icon: CheckSquare }
            ]}
            onNavigate={onNavigate}
          />
        )}
        <NavGroup label="Tools" items={EXTERNAL_NAV_ITEMS} onNavigate={onNavigate} />
      </nav>

      {/* User block */}
      <div className="border-t border-sidebar-border p-4 flex flex-col gap-3">
        <div className="flex items-center gap-3">
          <div className="size-9 rounded-full bg-lavender-wash text-royal-signal flex items-center justify-center shrink-0">
            <User className="size-4" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-medium text-graphite-body truncate">
              {user?.name || 'Account'}
            </p>
            <p className="text-[11px] text-ash-helper truncate">{user?.email}</p>
          </div>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-caption bg-lavender-wash px-2 py-1 rounded-full capitalize">
            {user?.role || 'user'}
          </span>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 text-[12px] font-medium text-slate-caption hover:text-coral-lost transition-colors rounded-lg px-2 py-1 hover:bg-coral-lost/5"
          >
            <LogOut className="size-3.5" />
            Log out
          </button>
        </div>
      </div>
    </aside>
  );
};

function NavGroup({ label, items, onNavigate }) {
  return (
    <div className="flex flex-col gap-1.5">
      <p className="px-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-ash-helper">
        {label}
      </p>
      {items.map((item) => (
        <SidebarLink key={item.to} item={item} onNavigate={onNavigate} />
      ))}
    </div>
  );
}

function SidebarLink({ item, onNavigate }) {
  const Icon = item.icon;
  return (
    <NavLink
      to={item.to}
      end={item.end}
      onClick={onNavigate}
      className={({ isActive }) =>
        cn(
          'group flex items-center gap-3 rounded-lg px-3 py-2 text-[13.5px] font-medium transition-colors',
          isActive
            ? 'bg-sidebar-accent text-sidebar-accent-foreground'
            : 'text-sidebar-foreground/80 hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground'
        )
      }
    >
      {({ isActive }) => (
        <>
          <Icon
            className={cn(
              'size-4 shrink-0 transition-colors',
              isActive ? 'text-sidebar-primary' : 'text-sidebar-foreground/60 group-hover:text-sidebar-accent-foreground'
            )}
          />
          <span className="flex-1 truncate">{item.label}</span>
          {isActive && <span className="size-1.5 rounded-full bg-sidebar-primary" />}
        </>
      )}
    </NavLink>
  );
}

export default Sidebar;