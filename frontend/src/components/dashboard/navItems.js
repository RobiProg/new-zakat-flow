// Shared nav definitions used by the desktop Sidebar, the mobile Sheet
// drawer, and any future dashboard navigation surface. Keeping these in
// their own module lets Sidebar.jsx stay a pure component export (avoids
// react-refresh's "file must only export components" warning).
import { LayoutDashboard, History, Landmark, Calculator, Users } from 'lucide-react';

export const DASHBOARD_NAV_ITEMS = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/dashboard/history', label: 'History', icon: History },
  { to: '/dashboard/distributions', label: 'Distributions', icon: Landmark },
  { to: '/dashboard/beneficiaries', label: 'Beneficiaries', icon: Users },
];

// External nav (leaves the dashboard shell).
export const EXTERNAL_NAV_ITEMS = [
  { to: '/', label: 'Calculator', icon: Calculator },
];