import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { PageHeader } from '../components/ui/PageHeader';
import { FormField, FormSection } from '../components/ui/FormField';
import { TextField } from '../components/ui/Inputs';
import { Select } from '../components/ui/Select';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useToast } from '../components/ui/Toast';
import { useAdminStore, newId } from '../store/AdminStore';
import { useAdminAuth } from '../auth/AdminAuth';
import { adminRoles, getRole, can } from '../rbac';
import type { AdminAccount, AdminAccountStatus, AdminRoleId } from '../types';
import { titleCase } from '../utils/helpers';

export default function AdminEditorPage() {
  const { adminId } = useParams();
  const isNew = !adminId || adminId === 'new';
  const store = useAdminStore();
  const { session } = useAdminAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const existing = useMemo(() => store.admins.find((a) => a.id === adminId), [store.admins, adminId]);

  const [fullName, setFullName] = useState(existing?.fullName ?? '');
  const [email, setEmail] = useState(existing?.email ?? '');
  const [roleId, setRoleId] = useState<AdminRoleId>(existing?.roleId ?? 'analyst');
  const [status, setStatus] = useState<AdminAccountStatus>(existing?.status ?? 'invited');
  const [error, setError] = useState('');

  const canEdit = session && can(session.roleId, 'admins', isNew ? 'create' : 'edit');

  if (!canEdit) {
    return <div><PageHeader title="Access Restricted" breadcrumbs={[{ label: 'Admin', to: '/admin' }, { label: 'Admins', to: '/admin/admins' }]} /><p className="text-sm text-slate-gray">Your role cannot manage admin accounts.</p></div>;
  }

  const role = getRole(roleId);
  const permModules = Object.entries(role.permissions).filter(([, actions]) => actions.length > 0);

  const save = (invite: boolean) => {
    if (!fullName.trim()) return setError('Full name is required.');
    if (!email.trim() || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return setError('A valid email is required.');
    if (store.admins.some((a) => a.email.toLowerCase() === email.toLowerCase() && a.id !== adminId)) return setError('Email already in use.');
    const record: AdminAccount = {
      id: existing?.id ?? newId('adm'),
      fullName: fullName.trim(),
      email: email.trim(),
      roleId,
      status: invite ? 'invited' : status,
      lastLogin: existing?.lastLogin ?? null,
      createdAt: existing?.createdAt ?? new Date().toISOString(),
    };
    store.setAdmins((prev) => (existing ? prev.map((a) => (a.id === existing.id ? record : a)) : [record, ...prev]));
    store.addLog({ adminId: session!.adminId, action: existing ? 'update' : 'create', module: 'admins', targetType: 'admin', targetId: record.id, targetLabel: record.fullName, result: 'success' });
    toast(invite ? 'Invitation staged (mock). No email is sent.' : 'Admin saved.', 'success');
    navigate('/admin/admins');
  };

  return (
    <div>
      <PageHeader
        title={isNew ? 'Create Admin' : 'Edit Admin'}
        description={isNew ? 'Add a new administrator account.' : `Editing ${existing?.fullName}`}
        breadcrumbs={[{ label: 'Admin', to: '/admin' }, { label: 'Admins', to: '/admin/admins' }, { label: isNew ? 'New' : existing?.fullName ?? 'Edit' }]}
        actions={<><button onClick={() => save(false)} className="btn-secondary">Save</button>{isNew && <button onClick={() => save(true)} className="btn-primary">Create & Invite</button>}</>}
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <FormSection title="Account Details">
            <FormField label="Full Name" required><TextField value={fullName} onChange={(e) => setFullName(e.target.value)} /></FormField>
            <FormField label="Email" required><TextField type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></FormField>
            <FormField label="Role" required>
              <Select value={roleId} onChange={(v) => setRoleId(v as AdminRoleId)} options={adminRoles.map((r) => ({ value: r.id, label: r.name }))} />
            </FormField>
            <FormField label="Account Status">
              <Select value={status} onChange={(v) => setStatus(v as AdminAccountStatus)} options={['active', 'suspended', 'invited'].map((s) => ({ value: s, label: titleCase(s) }))} />
            </FormField>
            {error && <p className="text-xs font-medium text-red-600">{error}</p>}
          </FormSection>
          <div className="rounded-button border border-border-blue bg-navy-light/20 p-3 text-xs text-navy-sub">
            Invitation / setup is a placeholder. No password is shown or stored in the UI or source. Production authentication requires backend.
          </div>
        </div>

        <div className="card p-4">
          <h3 className="mb-1 font-serif text-lg text-navy-deep">Permission Summary</h3>
          <p className="mb-3 text-xs text-slate-gray">{role.name} — {role.description}</p>
          <div className="space-y-2">
            {permModules.length === 0 && <p className="text-xs text-slate-gray">No permissions.</p>}
            {permModules.map(([mod, actions]) => (
              <div key={mod} className="rounded-button border border-border-blue p-2">
                <p className="text-xs font-semibold capitalize text-navy-deep">{mod.replace(/_/g, ' ')}</p>
                <div className="mt-1 flex flex-wrap gap-1">
                  {actions.map((a) => <StatusBadge key={a} tone="info">{a.replace(/_/g, ' ')}</StatusBadge>)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}