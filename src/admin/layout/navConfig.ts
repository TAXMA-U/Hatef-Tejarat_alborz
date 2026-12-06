import type { PermissionModule } from '../types';

export type NavItem = {
  label: string;
  to: string;
  module: PermissionModule;
  icon: string;
};

export type NavGroup = {
  title: string;
  items: NavItem[];
};

export const navGroups: NavGroup[] = [
  {
    title: 'Overview',
    items: [{ label: 'Dashboard', to: '/admin', module: 'dashboard', icon: 'grid' }],
  },
  {
    title: 'Catalog',
    items: [
      { label: 'Products', to: '/admin/products', module: 'products', icon: 'box' },
      { label: 'Categories', to: '/admin/categories', module: 'categories', icon: 'tree' },
      { label: 'Labels', to: '/admin/labels', module: 'labels', icon: 'tag' },
      { label: 'Companies', to: '/admin/companies', module: 'companies', icon: 'building' },
    ],
  },
  {
    title: 'Sales & Support',
    items: [
      { label: 'Quote Requests', to: '/admin/requests', module: 'requests', icon: 'file' },
      { label: 'Support Tickets', to: '/admin/tickets', module: 'tickets', icon: 'life' },
    ],
  },
  {
    title: 'People',
    items: [
      { label: 'Users', to: '/admin/users', module: 'users', icon: 'users' },
      { label: 'Verifications', to: '/admin/verifications', module: 'verification', icon: 'shield' },
    ],
  },
  {
    title: 'Administration',
    items: [
      { label: 'Admin Accounts', to: '/admin/admins', module: 'admins', icon: 'user' },
      { label: 'Roles & Permissions', to: '/admin/roles', module: 'roles', icon: 'lock' },
      { label: 'Activity Logs', to: '/admin/activity-logs', module: 'activity_logs', icon: 'list' },
    ],
  },
  {
    title: 'Website',
    items: [
      { label: 'Landing Page', to: '/admin/website/landing-page', module: 'website', icon: 'layout' },
      { label: 'Media Library', to: '/admin/media', module: 'media', icon: 'image' },
      { label: 'Notifications', to: '/admin/notifications', module: 'dashboard', icon: 'bell' },
    ],
  },
  {
    title: 'Insights',
    items: [
      { label: 'Analytics', to: '/admin/analytics', module: 'dashboard', icon: 'chart' },
      { label: 'Reports', to: '/admin/reports', module: 'dashboard', icon: 'report' },
    ],
  },
  {
    title: 'System',
    items: [
      { label: 'Settings', to: '/admin/settings', module: 'settings', icon: 'cog' },
      { label: 'System Health', to: '/admin/system-health', module: 'settings', icon: 'pulse' },
    ],
  },
];

export function navIcon(name: string): string {
  const paths: Record<string, string> = {
    grid: 'M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z',
    box: 'M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z',
    tree: 'M12 2v6M6 14v-2a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v2M9 22v-2a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2',
    tag: 'M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82zM7 7h.01',
    building: 'M3 21h18M5 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M15 21V9h4a2 2 0 0 1 2 2v10',
    file: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6',
    life: 'M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zM12 8a4 4 0 1 0 4 4 4 4 0 0 0-4-4z',
    users: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',
    shield: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
    user: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
    lock: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4',
    list: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',
    layout: 'M3 3h18v18H3zM3 9h18M9 21V9',
    image: 'M3 3h18v18H3zM8.5 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM21 15l-5-5L5 21',
    bell: 'M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0',
    chart: 'M3 3v18h18M7 14l4-4 3 3 5-6',
    report: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M9 13h6M9 17h6',
    cog: 'M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z',
    pulse: 'M22 12h-4l-3 9L9 3l-3 9H2',
  };
  return paths[name] ?? paths.grid;
}