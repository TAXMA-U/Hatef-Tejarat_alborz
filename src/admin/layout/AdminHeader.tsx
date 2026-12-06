import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAdminAuth } from '../auth/AdminAuth';
import { useAdminStore } from '../store/AdminStore';
import { getRole, adminRoles } from '../rbac';
import type { AdminRoleId } from '../types';
import { cn, relativeTime } from '../utils/helpers';
import GlobalSearch from './GlobalSearch';

type HeaderProps = {
  onMenuClick: () => void;
};

export function AdminHeader({ onMenuClick }: HeaderProps) {
  const { session, signOut, switchRole } = useAdminAuth();
  const store = useAdminStore();
  const navigate = useNavigate();
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false);
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  if (!session) return null;
  const role = getRole(session.roleId);
  const unread = store.notifications.filter((n) => !n.read).length;

  const doSignOut = () => {
    signOut();
    navigate('/admin/login');
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border-blue bg-white/90 px-4 backdrop-blur-md">
      <button
        onClick={onMenuClick}
        aria-label="Toggle navigation"
        className="flex h-9 w-9 items-center justify-center rounded-button text-navy-deep transition-colors hover:bg-navy-light lg:hidden"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="3" y1="12" x2="21" y2="12" />
          <line x1="3" y1="6" x2="21" y2="6" />
          <line x1="3" y1="18" x2="21" y2="18" />
        </svg>
      </button>

      <div className="flex-1">
        <GlobalSearch />
      </div>

      <div className="relative" ref={notifRef}>
        <button
          onClick={() => setNotifOpen((o) => !o)}
          aria-label={`Notifications, ${unread} unread`}
          className="relative flex h-9 w-9 items-center justify-center rounded-button text-navy-deep transition-colors hover:bg-navy-light"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0" />
          </svg>
          {unread > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
              {unread}
            </span>
          )}
        </button>
        {notifOpen && (
          <div className="absolute right-0 z-50 mt-1 w-80 rounded-card border border-border-blue bg-white shadow-card">
            <div className="flex items-center justify-between border-b border-border-blue px-4 py-2">
              <span className="text-sm font-semibold text-navy-deep">Notifications</span>
              <button
                onClick={() => store.markAllNotificationsRead()}
                className="text-xs font-semibold text-navy-mid hover:text-navy-deep"
              >
                Mark all read
              </button>
            </div>
            <ul className="max-h-80 divide-y divide-border-blue/60 overflow-y-auto">
              {store.notifications.slice(0, 6).map((n) => (
                <li key={n.id}>
                  <Link
                    to={n.linkTo ?? '/admin/notifications'}
                    onClick={() => {
                      store.markNotificationRead(n.id);
                      setNotifOpen(false);
                    }}
                    className={cn('block px-4 py-2.5 transition-colors hover:bg-navy-light/30', !n.read && 'bg-navy-light/20')}
                  >
                    <p className="text-xs font-semibold text-navy-deep">{n.title}</p>
                    <p className="text-[11px] text-slate-gray">{n.body}</p>
                    <p className="mt-0.5 text-[10px] text-navy-sub">{relativeTime(n.createdAt)}</p>
                  </Link>
                </li>
              ))}
            </ul>
            <Link to="/admin/notifications" onClick={() => setNotifOpen(false)} className="block border-t border-border-blue px-4 py-2 text-center text-xs font-semibold text-navy-mid hover:text-navy-deep">
              View all notifications
            </Link>
          </div>
        )}
      </div>

      <div className="relative" ref={profileRef}>
        <button
          onClick={() => setProfileOpen((o) => !o)}
          className="flex items-center gap-2 rounded-button px-1.5 py-1 transition-colors hover:bg-navy-light"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-navy-deep text-xs font-bold text-white">
            {session.fullName.split(' ').map((p) => p[0]).slice(0, 2).join('')}
          </span>
          <span className="hidden text-left sm:block">
            <span className="block text-xs font-semibold leading-tight text-navy-deep">{session.fullName}</span>
            <span className="block text-[10px] leading-tight text-navy-sub">{role.name}</span>
          </span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-navy-sub">
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </button>
        {profileOpen && (
          <div className="absolute right-0 z-50 mt-1 w-64 rounded-card border border-border-blue bg-white shadow-card">
            <div className="border-b border-border-blue px-4 py-2">
              <p className="text-xs font-semibold text-navy-deep">{session.email}</p>
              <p className="text-[10px] text-slate-gray">Frontend demo session</p>
            </div>
            <div className="border-b border-border-blue px-4 py-2">
              <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-navy-sub">
                Switch demo role
              </label>
              <select
                value={session.roleId}
                onChange={(e) => switchRole(e.target.value as AdminRoleId)}
                className="input-field text-xs"
              >
                {adminRoles.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>
            <button
              onClick={doSignOut}
              className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
              </svg>
              Sign out
            </button>
          </div>
        )}
      </div>
    </header>
  );
}

export default AdminHeader;