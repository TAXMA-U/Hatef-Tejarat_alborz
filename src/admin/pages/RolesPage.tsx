import { useState } from 'react';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useAdminAuth } from '../auth/AdminAuth';
import { adminRoles, permissionActions, permissionModules } from '../rbac';
import { cn, titleCase } from '../utils/helpers';

export default function RolesPage() {
  const { session } = useAdminAuth();
  const [activeRole, setActiveRole] = useState(adminRoles[0].id);
  const role = adminRoles.find((r) => r.id === activeRole)!;

  return (
    <div>
      <PageHeader
        title="Roles & Permissions"
        description="Role-based access control with granular permissions (frontend mock)."
        breadcrumbs={[{ label: 'Admin', to: '/admin' }, { label: 'Roles & Permissions' }]}
      />

      <div className="mb-4 rounded-button border border-amber-300/60 bg-amber-50 px-3 py-2 text-xs text-amber-800">
        Permission checks are centralized in <code>rbac.ts</code> and enforced in the UI. Real authorization must also be enforced by the future backend. Editing roles is view-only in this demo.
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-4">
        <div className="space-y-1 lg:col-span-1">
          {adminRoles.map((r) => (
            <button
              key={r.id}
              onClick={() => setActiveRole(r.id)}
              className={cn(
                'flex w-full items-center justify-between rounded-button px-3 py-2 text-left text-sm transition-colors',
                activeRole === r.id ? 'bg-navy-deep text-white' : 'text-navy-sub hover:bg-navy-light/50'
              )}
            >
              <span className="font-medium">{r.name}</span>
              {r.id === session?.roleId && <span className={cn('text-[10px] uppercase', activeRole === r.id ? 'text-white/70' : 'text-navy-sub')}>current</span>}
            </button>
          ))}
        </div>

        <div className="card overflow-x-auto p-4 lg:col-span-3">
          <div className="mb-3">
            <h3 className="font-serif text-lg text-navy-deep">{role.name}</h3>
            <p className="text-xs text-slate-gray">{role.description}</p>
          </div>
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead>
              <tr className="border-b border-border-blue">
                <th className="py-2 pr-3 text-[11px] font-semibold uppercase tracking-wider text-navy-sub">Module</th>
                {permissionActions.map((a) => (
                  <th key={a} className="px-2 py-2 text-center text-[10px] font-semibold uppercase tracking-wider text-navy-sub">{a === 'manage_permissions' ? 'Perm' : a.slice(0, 4)}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border-blue/60">
              {permissionModules.map((m) => (
                <tr key={m}>
                  <td className="py-2 pr-3 text-xs font-medium capitalize text-navy-deep">{m.replace(/_/g, ' ')}</td>
                  {permissionActions.map((a) => {
                    const has = role.permissions[m]?.includes(a) ?? false;
                    return (
                      <td key={a} className="px-2 py-2 text-center">
                        {has ? (
                          <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-green-bg text-green-600">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
                          </span>
                        ) : (
                          <span className="text-slate-gray">—</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-slate-gray">
            <StatusBadge tone="info">Owner: full access</StatusBadge>
            <span>Only Owner sees the all-admin activity panel and full audit log by default.</span>
          </div>
        </div>
      </div>
    </div>
  );
}