import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusBadge, statusTone } from '../components/ui/StatusBadge';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { Modal } from '../components/ui/Modal';
import { FormField } from '../components/ui/FormField';
import { TextArea } from '../components/ui/Inputs';
import { Select } from '../components/ui/Select';
import { useToast } from '../components/ui/Toast';
import { useAdminStore, newId } from '../store/AdminStore';
import { useAdminAuth } from '../auth/AdminAuth';
import { can } from '../rbac';
import type { AccountStatus } from '../types';
import { formatDate, formatDateTime, titleCase } from '../utils/helpers';

export default function UserDetailPage() {
  const { userId } = useParams();
  const store = useAdminStore();
  const { session } = useAdminAuth();
  const { toast } = useToast();
  const user = store.users.find((u) => u.id === userId);
  const [note, setNote] = useState('');
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [nextStatus, setNextStatus] = useState<AccountStatus>('active');

  if (!user) {
    return <div><PageHeader title="User Not Found" breadcrumbs={[{ label: 'Admin', to: '/admin' }, { label: 'Users', to: '/admin/users' }, { label: 'Not Found' }]} /><Link to="/admin/users" className="btn-secondary">Back</Link></div>;
  }

  const canEdit = session && can(session.roleId, 'users', 'edit');
  const canDelete = session && can(session.roleId, 'users', 'delete');
  const requests = store.requests.filter((r) => r.userId === user.id);
  const tickets = store.tickets.filter((t) => t.userId === user.id);
  const verification = store.verifications.find((v) => v.userId === user.id);

  const addNote = () => {
    if (!note.trim()) return;
    store.setUsers((prev) => prev.map((u) => (u.id === user.id ? { ...u, internalNotes: [...u.internalNotes, { id: newId('n'), adminId: session!.adminId, text: note.trim(), createdAt: new Date().toISOString() }] } : u)));
    setNote('');
    toast('Internal note added.', 'success');
  };

  const changeStatus = (s: AccountStatus) => {
    store.setUsers((prev) => prev.map((u) => (u.id === user.id ? { ...u, accountStatus: s } : u)));
    store.addLog({ adminId: session!.adminId, action: 'update', module: 'users', targetType: 'user', targetId: user.id, targetLabel: user.fullName, result: 'success', after: { accountStatus: s } });
    toast(`Account ${s}.`, 'success');
    setStatusOpen(false);
  };

  return (
    <div>
      <PageHeader
        title={user.fullName}
        description={user.email}
        breadcrumbs={[{ label: 'Admin', to: '/admin' }, { label: 'Users', to: '/admin/users' }, { label: user.fullName }]}
        actions={<StatusBadge tone={statusTone(user.accountStatus)}>{user.accountStatus}</StatusBadge>}
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <div className="card p-4">
            <h3 className="mb-3 font-serif text-lg text-navy-deep">Personal & Contact Information</h3>
            <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
              <Field label="Full Name" value={user.fullName} />
              <Field label="Email" value={user.email} />
              <Field label="Business Role" value={user.businessRole === 'broker' ? 'Broker' : user.businessRole === 'principal_buyer' ? 'Principal Buyer' : 'Not set'} />
              <Field label="Phone" value={user.phone} />
              <Field label="Country" value={user.country} />
              <Field label="Company" value={user.companyName} />
              <Field label="Registered" value={formatDate(user.registeredAt)} />
              <Field label="Last Login" value={user.lastLogin ? formatDateTime(user.lastLogin) : 'Never'} />
            </div>
          </div>

          <div className="card p-4">
            <h3 className="mb-3 font-serif text-lg text-navy-deep">Verification Summary</h3>
            <div className="flex items-center gap-3 text-sm">
              <StatusBadge tone={statusTone(user.verificationStatus)}>{titleCase(user.verificationStatus)}</StatusBadge>
              {verification && <Link to={`/admin/verifications/${verification.id}`} className="text-xs font-semibold text-navy-mid hover:text-navy-deep">Open review →</Link>}
            </div>
          </div>

          <div className="card p-4">
            <h3 className="mb-2 font-serif text-lg text-navy-deep">Quote Requests ({requests.length})</h3>
            {requests.length === 0 ? <p className="text-xs text-slate-gray">No quote requests.</p> : (
              <ul className="space-y-1">{requests.map((r) => <li key={r.id}><Link to={`/admin/requests/${r.id}`} className="text-xs text-navy-mid hover:text-navy-deep">{r.id} · {titleCase(r.status)}</Link></li>)}</ul>
            )}
          </div>

          <div className="card p-4">
            <h3 className="mb-2 font-serif text-lg text-navy-deep">Ticket History ({tickets.length})</h3>
            {tickets.length === 0 ? <p className="text-xs text-slate-gray">No tickets.</p> : (
              <ul className="space-y-1">{tickets.map((t) => <li key={t.id}><Link to={`/admin/tickets/${t.id}`} className="text-xs text-navy-mid hover:text-navy-deep">{t.id} · {t.subject}</Link></li>)}</ul>
            )}
          </div>

          <div className="card p-4">
            <h3 className="mb-2 font-serif text-lg text-navy-deep">Admin Internal Notes</h3>
            <ul className="mb-2 space-y-2">
              {user.internalNotes.length === 0 && <li className="text-xs text-slate-gray">No notes.</li>}
              {user.internalNotes.map((n) => (
                <li key={n.id} className="rounded-button border border-amber-200 bg-amber-50/60 p-2 text-xs">
                  <p className="text-navy-deep">{n.text}</p>
                  <p className="mt-0.5 text-[10px] text-slate-gray">{store.admins.find((a) => a.id === n.adminId)?.fullName} · {formatDateTime(n.createdAt)}</p>
                </li>
              ))}
            </ul>
            {canEdit && <div className="space-y-2"><TextArea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add internal note (admin-only)" /><button onClick={addNote} className="btn-secondary text-xs">Add Note</button></div>}
          </div>
        </div>

        <div className="space-y-4">
          <div className="card p-4">
            <h3 className="mb-3 font-serif text-lg text-navy-deep">Account Actions</h3>
            <div className="space-y-2 text-sm">
              <Field label="Account Status" value={<StatusBadge tone={statusTone(user.accountStatus)}>{user.accountStatus}</StatusBadge>} />
              {canEdit && (
                <>
                  <button onClick={() => { setNextStatus(user.accountStatus); setStatusOpen(true); }} className="btn-secondary w-full text-xs">Change Status</button>
                  <button onClick={() => toast('Password reset is a secure backend flow. No password is shown or set here.', 'info')} className="btn-secondary w-full text-xs">Request Password Reset</button>
                </>
              )}
              {canDelete && <button onClick={() => setDeleteOpen(true)} className="w-full rounded-button bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700">Delete User</button>}
            </div>
          </div>
          <div className="card p-4">
            <h3 className="mb-2 font-serif text-lg text-navy-deep">Account Activity</h3>
            <ul className="space-y-1 text-xs text-slate-gray">
              <li>Registered {formatDate(user.registeredAt)}</li>
              <li>Last login {user.lastLogin ? formatDateTime(user.lastLogin) : 'never'}</li>
              <li>{requests.length} quote request(s)</li>
              <li>{tickets.length} support ticket(s)</li>
            </ul>
          </div>
        </div>
      </div>

      <StatusChangeModal open={statusOpen} current={user.accountStatus} next={nextStatus} setNext={setNextStatus} onClose={() => setStatusOpen(false)} onConfirm={() => changeStatus(nextStatus)} />

      <ConfirmDialog
        open={deleteOpen}
        title="Delete User"
        destructive
        confirmLabel="Delete User"
        requireText="DELETE"
        message={<p>Permanently delete <strong>{user.fullName}</strong> from the mock dataset? This removes their requests, tickets, and notes. This cannot be undone.</p>}
        onConfirm={() => {
          store.setUsers((prev) => prev.filter((u) => u.id !== user.id));
          store.setRequests((prev) => prev.filter((r) => r.userId !== user.id));
          store.setTickets((prev) => prev.filter((t) => t.userId !== user.id));
          store.addLog({ adminId: session!.adminId, action: 'delete', module: 'users', targetType: 'user', targetId: user.id, targetLabel: user.fullName, result: 'success' });
          toast('User deleted.', 'success');
          setDeleteOpen(false);
        }}
        onCancel={() => setDeleteOpen(false)}
      />
    </div>
  );
}

function StatusChangeModal({ open, current, next, setNext, onClose, onConfirm }: { open: boolean; current: AccountStatus; next: AccountStatus; setNext: (s: AccountStatus) => void; onClose: () => void; onConfirm: () => void }) {
  return (
    <Modal open={open} onClose={onClose} title="Change Account Status" size="sm" footer={<><button onClick={onClose} className="btn-secondary">Cancel</button><button onClick={onConfirm} className="btn-primary">Update</button></>}>
      <FormField label={`Status (current: ${current})`}><Select value={next} onChange={(v) => setNext(v as AccountStatus)} options={['active', 'suspended', 'blocked'].map((s) => ({ value: s, label: titleCase(s) }))} /></FormField>
    </Modal>
  );
}

function Field({ label, value }: { label: string; value: React.ReactNode }) {
  return <div><p className="text-[10px] uppercase tracking-wider text-navy-sub">{label}</p><div className="text-sm text-navy-deep">{value ?? '—'}</div></div>;
}