import { NavLink } from 'react-router-dom';
import { navGroups } from './navConfig';
import { useAdminAuth } from '../auth/AdminAuth';
import { can } from '../rbac';
import { cn } from '../utils/helpers';
import NavIcon from '../components/ui/NavIcon';

type SidebarProps = {
  collapsed: boolean;
  mobileOpen: boolean;
  onNavigate: () => void;
};

export function AdminSidebar({ collapsed, mobileOpen, onNavigate }: SidebarProps) {
  const { session } = useAdminAuth();
  if (!session) return null;

  return (
    <>
      {mobileOpen && (
        <div className="fixed inset-0 z-40 bg-navy-darkest/50 backdrop-blur-sm lg:hidden" onClick={onNavigate} />
      )}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex flex-col border-r border-border-blue bg-white transition-all duration-300',
          collapsed ? 'w-16' : 'w-64',
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        <div className="flex h-16 items-center gap-2 border-b border-border-blue px-4">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-button bg-navy-deep text-white">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 21h18M5 21V7l7-4 7 4v14M9 9h.01M9 13h.01M9 17h.01M15 9h.01M15 13h.01M15 17h.01" />
            </svg>
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <p className="truncate font-serif text-sm font-semibold text-navy-deep">Hatef Admin</p>
              <p className="truncate text-[10px] uppercase tracking-wider text-navy-sub">Dashboard</p>
            </div>
          )}
        </div>

        <nav className="flex-1 space-y-4 overflow-y-auto px-2 py-4" aria-label="Admin navigation">
          {navGroups.map((group) => {
            const visibleItems = group.items.filter((item) => can(session.roleId, item.module, 'view'));
            if (visibleItems.length === 0) return null;
            return (
              <div key={group.title}>
                {!collapsed && (
                  <p className="mb-1 px-2 text-[10px] font-semibold uppercase tracking-wider text-navy-sub/70">
                    {group.title}
                  </p>
                )}
                <ul className="space-y-0.5">
                  {visibleItems.map((item) => (
                    <li key={item.to}>
                      <NavLink
                        to={item.to}
                        end={item.to === '/admin'}
                        onClick={onNavigate}
                        title={collapsed ? item.label : undefined}
                        className={({ isActive }) =>
                          cn(
                            'flex items-center gap-2.5 rounded-button px-2.5 py-2 text-sm font-medium transition-colors',
                            isActive
                              ? 'bg-navy-deep text-white'
                              : 'text-navy-sub hover:bg-navy-light/50 hover:text-navy-deep',
                            collapsed && 'justify-center'
                          )
                        }
                      >
                        <NavIcon name={item.icon} />
                        {!collapsed && <span className="truncate">{item.label}</span>}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </nav>
      </aside>
    </>
  );
}

export default AdminSidebar;