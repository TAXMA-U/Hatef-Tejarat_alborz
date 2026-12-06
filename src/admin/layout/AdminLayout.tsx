import { useEffect, useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { AdminSidebar } from './AdminSidebar';
import { AdminHeader } from './AdminHeader';
import { useAdminAuth } from '../auth/AdminAuth';
import { can } from '../rbac';
import type { PermissionModule } from '../types';

const COLLAPSE_KEY = 'hatef-admin-sidebar-collapsed';

const routeModules: { match: RegExp; module: PermissionModule }[] = [
  { match: /^\/admin\/products/, module: 'products' },
  { match: /^\/admin\/categories/, module: 'categories' },
  { match: /^\/admin\/labels/, module: 'labels' },
  { match: /^\/admin\/companies/, module: 'companies' },
  { match: /^\/admin\/requests/, module: 'requests' },
  { match: /^\/admin\/tickets/, module: 'tickets' },
  { match: /^\/admin\/users/, module: 'users' },
  { match: /^\/admin\/verifications/, module: 'verification' },
  { match: /^\/admin\/admins/, module: 'admins' },
  { match: /^\/admin\/roles/, module: 'roles' },
  { match: /^\/admin\/activity-logs/, module: 'activity_logs' },
  { match: /^\/admin\/website/, module: 'website' },
  { match: /^\/admin\/media/, module: 'media' },
  { match: /^\/admin\/settings/, module: 'settings' },
  { match: /^\/admin\/system-health/, module: 'settings' },
  { match: /^\/admin\/analytics/, module: 'dashboard' },
  { match: /^\/admin\/reports/, module: 'dashboard' },
];

export default function AdminLayout() {
  const { session } = useAdminAuth();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(COLLAPSE_KEY) === '1');
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem(COLLAPSE_KEY, collapsed ? '1' : '0');
  }, [collapsed]);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  if (!session) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  }

  const rule = routeModules.find((r) => r.match.test(location.pathname));
  if (rule && !can(session.roleId, rule.module, 'view')) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg-main p-6">
        <div className="card max-w-md p-8 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
          </div>
          <h1 className="font-serif text-xl text-navy-deep">Access Restricted</h1>
          <p className="mt-2 text-sm text-slate-gray">
            Your current role does not have permission to view this page. Switch demo role from the profile menu to test other roles.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg-main" dir="ltr">
      <AdminSidebar collapsed={collapsed} mobileOpen={mobileOpen} onNavigate={() => setMobileOpen(false)} />
      <div className={collapsed ? 'pl-16' : 'pl-0 lg:pl-64'}>
        <AdminHeader onMenuClick={() => setMobileOpen((o) => !o)} />
        <main className="mx-auto w-full max-w-[1400px] px-4 py-6 md:px-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}