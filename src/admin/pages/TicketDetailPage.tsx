import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusBadge, statusTone } from '../components/ui/StatusBadge';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { FormField } from '../components/ui/FormField';
import { TextArea } from '../components/ui/Inputs';
import { Select } from '../components/ui/Select';
import { FileUpload, type UploadedFile } from '../components/ui/FileUpload';
import { useToast } from '../components/ui/Toast';
import { useAdminStore, newId } from '../store/AdminStore';
import { useAdminAuth } from '../auth/AdminAuth';
import { can } from '../rbac';
import type { TicketMessage, TicketPriority, TicketStatus } from '../types';
import { cn, formatDateTime, titleCase } from '../utils/helpers';

const priorities: TicketPriority[] = ['low', 'normal', 'high', 'urgent'];
const statuses: TicketStatus[] = ['open', 'in_progress', 'waiting_user', 'resolved', 'closed'];

export default function TicketDetailPage() {
  const { ticketId } = useParams();
  const store = useAdminStore();
  const { session } = useAdminAuth();
  const { toast } = useToast();
  const ticket = store.tickets.find((t) => t.id === ticketId);
  const [body, setBody] = useState('');
  const [isInternal, setIsInternal] = useState(false);
  const [attachments, setAttachments] = useState<UploadedFile[]>([]);
  const [assignOpen, setAssignOpen] = useState(false);
  const [assignTo, setAssignTo] = useState('');
  const [priorityOpen, setPriorityOpen] = useState(false);
  const [nextPriority, setNextPriority] = useState<TicketPriority>('normal');
  const [statusOpen, setStatusOpen] = useState(false);
  const [nextStatus, setNextStatus] = useState<TicketStatus>('open');
  const [closeConfirm, setCloseConfirm] = useState(false);

  if (!ticket) {
    return <div><PageHeader title="Ticket Not Found" breadcrumbs={[{ label: 'Admin', to: '/admin' }, { label: 'Tickets', to: '/admin/tickets' }, { label: 'Not Found' }]} /><Link to="/admin/tickets" className="btn-secondary">Back</Link></div>;
  }

  const user = store.users.find((u) => u.id === ticket.userId);
  const canEdit = session && can(session.roleId, 'tickets', 'edit');

  const pushMessage = (authorType: TicketMessage['authorType'], text: string, atts: UploadedFile[]) => {
    const msg: TicketMessage = {
      id: newId('msg'),
      authorType,
      authorId: authorType === 'user' ? ticket.userId : session!.adminId,
      body: text,
      createdAt: new Date().toISOString(),
      attachments: atts.length ? atts.map((a) => ({ name: a.name, url: a.previewUrl ?? 'mock://file' })) : undefined,
    };
    store.setTickets((prev) => prev.map((t) => (t.id === ticket.id ? { ...t, messages: [...t.messages, msg], updatedAt: new Date().toISOString(), status: authorType === 'admin' && t.status === 'open' ? 'in_progress' : t.status } : t)));
  };

  const send = () => {
    if (!body.trim() && attachments.length === 0) return toast('Write a message or add an attachment.', 'error');
    pushMessage(isInternal ? 'internal' : 'admin', body.trim() || '(attachment)', attachments);
    store.addLog({ adminId: session!.adminId, action: 'reply', module: 'tickets', targetType: 'ticket', targetId: ticket.id, targetLabel: ticket.subject, result: 'success' });
    toast(isInternal ? 'Internal note added.' : 'Reply sent (mock).', 'success');
    setBody('');
    setAttachments([]);
  };

  const setStatus = (s: TicketStatus) => {
    store.updateTicketStatus(ticket.id, s);
    store.addLog({ adminId: session!.adminId, action: 'update', module: 'tickets', targetType: 'ticket', targetId: ticket.id, targetLabel: ticket.subject, result: 'success', after: { status: s } });
    toast(`Ticket ${titleCase(s).toLowerCase()}.`, 'success');
    setStatusOpen(false);
    setCloseConfirm(false);
  };

  return (
    <div>
      <PageHeader
        title={ticket.subject}
        description={`${ticket.id} · opened ${formatDateTime(ticket.createdAt)}`}
        breadcrumbs={[{ label: 'Admin', to: '/admin' }, { label: 'Tickets', to: '/admin/tickets' }, { label: ticket.id }]}
        actions={<StatusBadge tone={statusTone(ticket.status)}>{titleCase(ticket.status)}</StatusBadge>}
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <div className="card p-4">
            <h3 className="mb-3 font-serif text-lg text-navy-deep">Conversation</h3>
            <ul className="space-y-3">
              {ticket.messages.map((m) => {
                const internal = m.authorType === 'internal';
                const fromUser = m.authorType === 'user';
                return (
                  <li key={m.id} className={cn('rounded-card border p-3', internal ? 'border-amber-300 bg-amber-50/70' : fromUser ? 'border-border-blue bg-navy-light/20' : 'border-border-blue bg-white')}>
                    <div className="mb-1 flex items-center justify-between gap-2">
                      <span className={cn('text-[11px] font-semibold uppercase tracking-wider', internal ? 'text-amber-700' : 'text-navy-deep')}>
                        {internal ? 'Internal Note' : fromUser ? user?.fullName ?? 'User' : store.admins.find((a) => a.id === m.authorId)?.fullName ?? 'Admin'}
                      </span>
                      <span className="text-[10px] text-slate-gray">{formatDateTime(m.createdAt)}</span>
                    </div>
                    <p className="whitespace-pre-wrap text-sm text-navy-deep">{m.body}</p>
                    {m.attachments && m.attachments.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {m.attachments.map((a, i) => <span key={i} className="rounded bg-white px-2 py-0.5 text-[10px] text-navy-sub border border-border-blue">{a.name}</span>)}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>

          {canEdit && (
            <div className="card p-4">
              <div className="mb-2 flex items-center justify-between">
                <h3 className="font-serif text-lg text-navy-deep">Reply</h3>
                <label className="flex items-center gap-2 text-xs text-navy-sub">
                  <input type="checkbox" checked={isInternal} onChange={(e) => setIsInternal(e.target.checked)} className="h-4 w-4 rounded border-border-blue text-navy-deep" />
                  Internal note (admin-only)
                </label>
              </div>
              <div className="space-y-2">
                <TextArea value={body} onChange={(e) => setBody(e.target.value)} placeholder={isInternal ? 'Write an internal note...' : 'Write a reply to the user...'} />
                <FileUpload accept="image/*,application/pdf" maxSizeMB={5} files={attachments} onChange={setAttachments} onError={(m) => toast(m, 'error')} />
                <button onClick={send} className="btn-primary text-sm">{isInternal ? 'Add Note' : 'Send Reply'}</button>
              </div>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="card p-4">
            <h3 className="mb-3 font-serif text-lg text-navy-deep">Details</h3>
            <div className="space-y-2 text-sm">
              <Row label="User" value={user ? <Link to={`/admin/users/${user.id}`} className="text-navy-mid hover:text-navy-deep">{user.fullName}</Link> : ticket.userId} />
              <Row label="Email" value={user?.email ?? '—'} />
              <Row label="Verification" value={user ? <StatusBadge tone={statusTone(user.verificationStatus)}>{titleCase(user.verificationStatus)}</StatusBadge> : '—'} />
              <Row label="Product" value={ticket.productId ? <Link to={`/admin/products/${ticket.productId}`} className="text-navy-mid hover:text-navy-deep">{store.products.find((p) => p.id === ticket.productId)?.name}</Link> : '—'} />
              <Row label="Topic" value={store.topics.find((tp) => tp.id === ticket.topicId)?.name ?? '—'} />
              <Row label="Priority" value={<StatusBadge tone={statusTone(ticket.sensitivitySnapshot ?? ticket.priority)}>{titleCase(ticket.sensitivitySnapshot ?? ticket.priority)}</StatusBadge>} />
              {ticket.sensitivitySnapshot && ticket.sensitivitySnapshot !== ticket.priority && <Row label="Topic Sensitivity" value={<StatusBadge tone={statusTone(ticket.sensitivitySnapshot)}>{titleCase(ticket.sensitivitySnapshot)}</StatusBadge>} />}
              <Row label="Assigned" value={store.admins.find((a) => a.id === ticket.assignedAdminId)?.fullName ?? 'Unassigned'} />
            </div>
            {canEdit && (
              <div className="mt-3 space-y-2">
                <button onClick={() => { setAssignTo(ticket.assignedAdminId ?? ''); setAssignOpen(true); }} className="btn-secondary w-full text-xs">Assign / Reassign</button>
                <button onClick={() => { setNextPriority(ticket.priority); setPriorityOpen(true); }} className="btn-secondary w-full text-xs">Change Priority</button>
                <button onClick={() => { setNextStatus(ticket.status); setStatusOpen(true); }} className="btn-secondary w-full text-xs">Change Status</button>
                {ticket.status !== 'resolved' && <button onClick={() => setStatus('resolved')} className="btn-primary w-full text-xs">Resolve</button>}
                {ticket.status !== 'closed' && <button onClick={() => setCloseConfirm(true)} className="w-full rounded-button border border-border-blue bg-white px-4 py-2 text-xs font-semibold text-navy-deep hover:bg-navy-light">Close</button>}
                {(ticket.status === 'closed' || ticket.status === 'resolved') && <button onClick={() => setStatus('open')} className="btn-secondary w-full text-xs">Reopen</button>}
              </div>
            )}
          </div>

          {user && (
            <div className="card p-4">
              <h3 className="mb-2 font-serif text-lg text-navy-deep">Previous Tickets</h3>
              <ul className="space-y-1">
                {store.tickets.filter((t) => t.userId === user.id && t.id !== ticket.id).length === 0 && <li className="text-xs text-slate-gray">No other tickets.</li>}
                {store.tickets.filter((t) => t.userId === user.id && t.id !== ticket.id).map((t) => (
                  <li key={t.id}><Link to={`/admin/tickets/${t.id}`} className="text-xs text-navy-mid hover:text-navy-deep">{t.id} · {t.subject}</Link></li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      <Modal open={assignOpen} onClose={() => setAssignOpen(false)} title="Assign Ticket" size="sm" footer={<><button onClick={() => setAssignOpen(false)} className="btn-secondary">Cancel</button><button onClick={() => { store.setTickets((prev) => prev.map((t) => (t.id === ticket.id ? { ...t, assignedAdminId: assignTo || undefined, updatedAt: new Date().toISOString() } : t))); toast('Ticket assigned.', 'success'); setAssignOpen(false); }} className="btn-primary">Assign</button></>}>
        <FormField label="Admin"><Select value={assignTo} onChange={setAssignTo} options={store.admins.map((a) => ({ value: a.id, label: a.fullName }))} placeholder="Unassigned" /></FormField>
      </Modal>

      <Modal open={priorityOpen} onClose={() => setPriorityOpen(false)} title="Change Priority" size="sm" footer={<><button onClick={() => setPriorityOpen(false)} className="btn-secondary">Cancel</button><button onClick={() => { store.setTickets((prev) => prev.map((t) => (t.id === ticket.id ? { ...t, priority: nextPriority, updatedAt: new Date().toISOString() } : t))); toast('Priority updated.', 'success'); setPriorityOpen(false); }} className="btn-primary">Update</button></>}>
        <FormField label="Priority"><Select value={nextPriority} onChange={(v) => setNextPriority(v as TicketPriority)} options={priorities.map((p) => ({ value: p, label: titleCase(p) }))} /></FormField>
      </Modal>

      <Modal open={statusOpen} onClose={() => setStatusOpen(false)} title="Change Status" size="sm" footer={<><button onClick={() => setStatusOpen(false)} className="btn-secondary">Cancel</button><button onClick={() => setStatus(nextStatus)} className="btn-primary">Update</button></>}>
        <FormField label="Status"><Select value={nextStatus} onChange={(v) => setNextStatus(v as TicketStatus)} options={statuses.map((s) => ({ value: s, label: titleCase(s) }))} /></FormField>
      </Modal>

      <ConfirmDialog open={closeConfirm} title="Close Ticket" confirmLabel="Close Ticket" message="Close this ticket? The user will not be able to reply further in this demo." onConfirm={() => setStatus('closed')} onCancel={() => setCloseConfirm(false)} />
    </div>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return <div className="flex items-center justify-between gap-2"><span className="text-xs text-navy-sub">{label}</span><span className="text-right text-sm text-navy-deep">{value ?? '—'}</span></div>;
}