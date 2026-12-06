import { useMemo, useState } from 'react';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusBadge, statusTone } from '../components/ui/StatusBadge';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { useToast } from '../components/ui/Toast';
import { useAdminStore, newId } from '../store/AdminStore';
import { useAdminAuth } from '../auth/AdminAuth';
import { can } from '../rbac';
import type { TicketPriority, TicketTopic } from '../types';
import { titleCase, formatDate } from '../utils/helpers';

const priorities: TicketPriority[] = ['low', 'normal', 'high', 'urgent'];

type Draft = { id?: string; name: string; description: string; sensitivity: TicketPriority; isActive: boolean };

const emptyDraft: Draft = { name: '', description: '', sensitivity: 'normal', isActive: true };

export default function TicketTopicsPage() {
  const store = useAdminStore();
  const { session } = useAdminAuth();
  const { toast } = useToast();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [error, setError] = useState('');
  const [toggleTarget, setToggleTarget] = useState<TicketTopic | null>(null);

  const canEdit = session && can(session.roleId, 'tickets', 'edit');

  const usage = useMemo(() => {
    const map: Record<string, number> = {};
    store.tickets.forEach((t) => {
      if (t.topicId) map[t.topicId] = (map[t.topicId] ?? 0) + 1;
    });
    return map;
  }, [store.tickets]);

  const openCreate = () => { setError(''); setDraft({ ...emptyDraft }); };
  const openEdit = (t: TicketTopic) => { setError(''); setDraft({ id: t.id, name: t.name, description: t.description ?? '', sensitivity: t.sensitivity, isActive: t.isActive }); };

  const save = () => {
    if (!draft) return;
    setError('');
    if (!draft.name.trim()) return setError('Display name is required.');
    const now = new Date().toISOString();
    if (draft.id) {
      store.setTopics((prev) => prev.map((t) => (t.id === draft.id ? { ...t, name: draft.name.trim(), description: draft.description.trim() || undefined, sensitivity: draft.sensitivity, isActive: draft.isActive, updatedAt: now } : t)));
      store.addLog({ adminId: session!.adminId, action: 'update', module: 'tickets', targetType: 'ticket_topic', targetId: draft.id, targetLabel: draft.name, result: 'success' });
      toast('Topic updated. Historical tickets keep their sensitivity snapshot.', 'success');
    } else {
      const topic: TicketTopic = { id: newId('top'), name: draft.name.trim(), description: draft.description.trim() || undefined, sensitivity: draft.sensitivity, isActive: draft.isActive, createdAt: now, updatedAt: now };
      store.setTopics((prev) => [topic, ...prev]);
      store.addLog({ adminId: session!.adminId, action: 'create', module: 'tickets', targetType: 'ticket_topic', targetId: topic.id, targetLabel: topic.name, result: 'success' });
      toast('Topic created.', 'success');
    }
    setDraft(null);
  };

  const toggle = () => {
    if (!toggleTarget) return;
    store.setTopics((prev) => prev.map((t) => (t.id === toggleTarget.id ? { ...t, isActive: !t.isActive, updatedAt: new Date().toISOString() } : t)));
    store.addLog({ adminId: session!.adminId, action: 'update', module: 'tickets', targetType: 'ticket_topic', targetId: toggleTarget.id, targetLabel: toggleTarget.name, result: 'success', after: { isActive: !toggleTarget.isActive } });
    toast(toggleTarget.isActive ? 'Topic disabled.' : 'Topic enabled.', 'success');
    setToggleTarget(null);
  };

  return (
    <div>
      <PageHeader
        title="Ticket Topics"
        description="Configure support topics and the sensitivity automatically assigned to new tickets."
        breadcrumbs={[{ label: 'Admin', to: '/admin' }, { label: 'Tickets', to: '/admin/tickets' }, { label: 'Topics' }]}
        actions={canEdit ? <button onClick={openCreate} className="btn-primary text-sm">New Topic</button> : undefined}
      />

      <div className="card overflow-x-auto p-0">
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="border-b border-border-blue text-left text-xs uppercase tracking-wider text-slate-gray">
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Description</th>
              <th className="px-4 py-3">Sensitivity</th>
              <th className="px-4 py-3">Usage</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Updated</th>
              {canEdit && <th className="px-4 py-3 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {store.topics.map((t) => (
              <tr key={t.id} className="border-b border-border-blue/60 last:border-0">
                <td className="px-4 py-3 font-medium text-navy-deep">{t.name}</td>
                <td className="px-4 py-3 text-slate-gray">{t.description ?? '—'}</td>
                <td className="px-4 py-3"><StatusBadge tone={statusTone(t.sensitivity)}>{titleCase(t.sensitivity)}</StatusBadge></td>
                <td className="px-4 py-3 text-slate-gray">{usage[t.id] ?? 0}</td>
                <td className="px-4 py-3"><StatusBadge tone={t.isActive ? 'success' : 'neutral'}>{t.isActive ? 'Active' : 'Disabled'}</StatusBadge></td>
                <td className="px-4 py-3 text-slate-gray">{formatDate(t.updatedAt)}</td>
                {canEdit && (
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => openEdit(t)} className="rounded-button border border-border-blue bg-white px-2.5 py-1 text-xs font-semibold text-navy-deep hover:bg-navy-light">Edit</button>
                      <button onClick={() => setToggleTarget(t)} className="rounded-button border border-border-blue bg-white px-2.5 py-1 text-xs font-semibold text-navy-deep hover:bg-navy-light">{t.isActive ? 'Disable' : 'Enable'}</button>
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="mt-2 text-[11px] text-slate-gray">Sensitivity is snapshotted onto each ticket at creation. Editing a topic does not rewrite historical tickets.</p>

      <Modal
        open={draft !== null}
        onClose={() => setDraft(null)}
        title={draft?.id ? 'Edit Topic' : 'New Topic'}
        footer={<><button onClick={() => setDraft(null)} className="btn-secondary">Cancel</button><button onClick={save} className="btn-primary">Save</button></>}
      >
        {draft && (
          <div className="space-y-3">
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-navy-deep">Display Name</span>
              <input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} className="input-field" />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-navy-deep">Description</span>
              <textarea value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} className="input-field min-h-[70px]" />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-navy-deep">Sensitivity</span>
              <select value={draft.sensitivity} onChange={(e) => setDraft({ ...draft, sensitivity: e.target.value as TicketPriority })} className="input-field">
                {priorities.map((p) => <option key={p} value={p}>{titleCase(p)}</option>)}
              </select>
            </label>
            <label className="flex items-center gap-2 text-sm text-navy-sub">
              <input type="checkbox" checked={draft.isActive} onChange={(e) => setDraft({ ...draft, isActive: e.target.checked })} className="h-4 w-4 rounded border-border-blue text-navy-deep" />
              Active (selectable for new tickets)
            </label>
            {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={toggleTarget !== null}
        title={toggleTarget?.isActive ? 'Disable Topic' : 'Enable Topic'}
        confirmLabel={toggleTarget?.isActive ? 'Disable' : 'Enable'}
        message={toggleTarget?.isActive ? 'Disabled topics cannot be selected for new tickets. Historical tickets remain readable.' : 'Enable this topic for new tickets?'}
        onConfirm={toggle}
        onCancel={() => setToggleTarget(null)}
      />
    </div>
  );
}