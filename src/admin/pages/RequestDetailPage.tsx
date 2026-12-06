import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusBadge, statusTone } from '../components/ui/StatusBadge';
import { Modal } from '../components/ui/Modal';
import { RejectionDialog } from '../components/ui/RejectionDialog';
import { FormField } from '../components/ui/FormField';
import { TextField, TextArea } from '../components/ui/Inputs';
import { Select } from '../components/ui/Select';
import { useToast } from '../components/ui/Toast';
import { useAdminStore, newId } from '../store/AdminStore';
import { useAdminAuth } from '../auth/AdminAuth';
import { can, canViewVerificationDocuments } from '../rbac';
import type { RequestStatus } from '../types';
import { formatDate, formatDateTime, titleCase } from '../utils/helpers';

const rejectionReasons = ['Incomplete Information', 'Invalid Product Information', 'Unsupported Destination', 'Insufficient Details', 'Product Unavailable', 'Other'];

export default function RequestDetailPage() {
  const { requestId } = useParams();
  const store = useAdminStore();
  const { session } = useAdminAuth();
  const { toast } = useToast();
  const req = store.requests.find((r) => r.id === requestId);
  const [note, setNote] = useState('');
  const [assignOpen, setAssignOpen] = useState(false);
  const [assignTo, setAssignTo] = useState('');
  const [rejectOpen, setRejectOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [nextStatus, setNextStatus] = useState<RequestStatus>('pending');

  if (!req) {
    return <div><PageHeader title="Request Not Found" breadcrumbs={[{ label: 'Admin', to: '/admin' }, { label: 'Requests', to: '/admin/requests' }, { label: 'Not Found' }]} /><Link to="/admin/requests" className="btn-secondary">Back</Link></div>;
  }

  const user = store.users.find((u) => u.id === req.userId);
  const product = store.products.find((p) => p.id === req.productId);
  const company = store.companies.find((c) => c.id === req.companyId);
  const verification = store.verifications.find((v) => v.userId === req.userId);
  const canApprove = session && can(session.roleId, 'requests', 'approve');
  const canEdit = session && can(session.roleId, 'requests', 'edit');
  const showDocs = session && canViewVerificationDocuments(session.roleId);

  const changeStatus = (status: RequestStatus, reason?: string) => {
    store.updateRequestStatus(req.id, status, session!.adminId, reason);
    store.addLog({ adminId: session!.adminId, action: status === 'approved' ? 'approve' : status === 'rejected' ? 'reject' : 'update', module: 'requests', targetType: 'request', targetId: req.id, targetLabel: req.id, result: 'success', before: { status: req.status }, after: { status } });
    toast(`Request ${titleCase(status).toLowerCase()}. Backend notification not connected (mock).`, 'success');
  };

  const addNote = () => {
    if (!note.trim()) return;
    store.setRequests((prev) => prev.map((r) => (r.id === req.id ? { ...r, internalNotes: [...r.internalNotes, { id: newId('tn'), adminId: session!.adminId, text: note.trim(), createdAt: new Date().toISOString() }] } : r)));
    setNote('');
    toast('Internal note added.', 'success');
  };

  return (
    <div>
      <PageHeader
        title={`Request ${req.id}`}
        description={`Submitted ${formatDate(req.submittedAt)}`}
        breadcrumbs={[{ label: 'Admin', to: '/admin' }, { label: 'Requests', to: '/admin/requests' }, { label: req.id }]}
        actions={<StatusBadge tone={statusTone(req.status)}>{titleCase(req.status)}</StatusBadge>}
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Section title="User">
            <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
              <Field label="Name" value={user?.fullName} />
              <Field label="Email" value={user?.email} />
              <Field label="Phone" value={user?.phone} />
              <Field label="Country" value={user?.country} />
              <Field label="Company" value={user?.companyName} />
              <Field label="Account" value={user ? <StatusBadge tone={statusTone(user.accountStatus)}>{user.accountStatus}</StatusBadge> : undefined} />
              <Field label="Verification" value={user ? <StatusBadge tone={statusTone(user.verificationStatus)}>{titleCase(user.verificationStatus)}</StatusBadge> : undefined} />
            </div>
            {user && <Link to={`/admin/users/${user.id}`} className="mt-2 inline-block text-xs font-semibold text-navy-mid hover:text-navy-deep">View user profile →</Link>}
          </Section>

          <Section title="Verification">
            {verification ? (
              <div className="space-y-2 text-sm">
                <Field label="Status" value={<StatusBadge tone={statusTone(verification.status)}>{titleCase(verification.status)}</StatusBadge>} />
                {verification.decisionNote && <Field label="Review Summary" value={verification.decisionNote} />}
                {showDocs ? (
                  <div>
                    <p className="mb-1 text-[10px] uppercase tracking-wider text-navy-sub">Documents</p>
                    <ul className="space-y-1">
                      {verification.documents.map((d) => (
                        <li key={d.id} className="flex items-center gap-2 rounded-button border border-border-blue bg-navy-light/20 px-2 py-1 text-xs text-navy-deep">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /></svg>
                          {d.label} · {d.fileName}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <p className="rounded-button border border-border-blue bg-pale-blue-gray px-3 py-2 text-xs text-slate-gray">Document previews are hidden for your role.</p>
                )}
                <Link to={`/admin/verifications/${verification.id}`} className="inline-block text-xs font-semibold text-navy-mid hover:text-navy-deep">Open verification review →</Link>
              </div>
            ) : <p className="text-sm text-slate-gray">No verification on file.</p>}
          </Section>

          <Section title="Product">
            {product ? (
              <div className="flex items-center gap-3">
                <img src={product.heroImage} alt={product.name} className="h-16 w-16 rounded-card border border-border-blue object-cover" />
                <div>
                  <Link to={`/admin/products/${product.id}`} className="text-sm font-medium text-navy-deep hover:text-navy-mid">{product.name}</Link>
                  <p className="text-xs text-slate-gray">{product.productCode} {req.variantName ? `· ${req.variantName}` : ''}</p>
                </div>
              </div>
            ) : <p className="text-sm text-slate-gray">{req.productId}</p>}
          </Section>

          <Section title="Request Form">
            <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
              <Field label="Quantity" value={`${req.quantity} ${req.unit}`} />
              <Field label="Destination" value={req.destinationCountry} />
              <Field label="Port" value={req.destinationPort} />
              <Field label="Shipping" value={req.shippingMethod} />
              <Field label="Packaging" value={req.packagingRequirements} />
              <Field label="Timeframe" value={req.desiredTimeframe} />
            </div>
            {req.additionalRequirements && <Field label="Additional Requirements" value={req.additionalRequirements} />}
            {req.userMessage && <Field label="User Message" value={req.userMessage} />}
            {req.attachments && req.attachments.length > 0 && (
              <div className="mt-2">
                <p className="mb-1 text-[10px] uppercase tracking-wider text-navy-sub">Attachments</p>
                {req.attachments.map((a, i) => <p key={i} className="text-xs text-navy-deep">{a.name}</p>)}
              </div>
            )}
          </Section>

          <Section title="Status History">
            <ol className="space-y-2">
              {req.statusHistory.map((h) => (
                <li key={h.id} className="flex items-start gap-2 border-l-2 border-border-blue pl-3 text-sm">
                  <div>
                    <p className="font-medium text-navy-deep">{titleCase(h.status)} <span className="text-xs font-normal text-slate-gray">by {h.adminId === 'system' ? 'System' : store.admins.find((a) => a.id === h.adminId)?.fullName ?? h.adminId}</span></p>
                    <p className="text-[11px] text-slate-gray">{formatDateTime(h.createdAt)}{h.note ? ` · ${h.note}` : ''}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Section>
        </div>

        <div className="space-y-4">
          <div className="card p-4">
            <h3 className="mb-3 font-serif text-lg text-navy-deep">Admin Actions</h3>
            <div className="space-y-2">
              <Field label="Assigned Admin" value={store.admins.find((a) => a.id === req.assignedAdminId)?.fullName ?? 'Unassigned'} />
              {canEdit && <button onClick={() => { setAssignTo(req.assignedAdminId ?? ''); setAssignOpen(true); }} className="btn-secondary w-full text-xs">Assign / Reassign</button>}
              {canApprove && req.status !== 'approved' && <button onClick={() => changeStatus('approved')} className="btn-primary w-full text-xs">Approve</button>}
              {canApprove && req.status !== 'rejected' && <button onClick={() => setRejectOpen(true)} className="w-full rounded-button bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700">Reject</button>}
              {canEdit && req.status !== 'under_review' && <button onClick={() => changeStatus('under_review')} className="btn-secondary w-full text-xs">Request More Info</button>}
              {canEdit && <button onClick={() => { setNextStatus(req.status); setStatusOpen(true); }} className="btn-secondary w-full text-xs">Change Status</button>}
            </div>
          </div>

          <div className="card p-4">
            <h3 className="mb-2 font-serif text-lg text-navy-deep">Internal Notes</h3>
            <ul className="mb-2 space-y-2">
              {req.internalNotes.length === 0 && <li className="text-xs text-slate-gray">No notes yet.</li>}
              {req.internalNotes.map((n) => (
                <li key={n.id} className="rounded-button border border-amber-200 bg-amber-50/60 p-2 text-xs">
                  <p className="text-navy-deep">{n.text}</p>
                  <p className="mt-0.5 text-[10px] text-slate-gray">{store.admins.find((a) => a.id === n.adminId)?.fullName} · {formatDateTime(n.createdAt)}</p>
                </li>
              ))}
            </ul>
            {canEdit && (
              <div className="space-y-2">
                <TextArea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add internal note (admin-only)" />
                <button onClick={addNote} className="btn-secondary w-full text-xs">Add Note</button>
              </div>
            )}
          </div>
        </div>
      </div>

      <Modal open={assignOpen} onClose={() => setAssignOpen(false)} title="Assign Request" size="sm" footer={<><button onClick={() => setAssignOpen(false)} className="btn-secondary">Cancel</button><button onClick={() => { store.setRequests((prev) => prev.map((r) => (r.id === req.id ? { ...r, assignedAdminId: assignTo || undefined } : r))); store.addLog({ adminId: session!.adminId, action: 'update', module: 'requests', targetType: 'request', targetId: req.id, targetLabel: req.id, result: 'success' }); toast('Request assigned.', 'success'); setAssignOpen(false); }} className="btn-primary">Assign</button></>}>
        <FormField label="Admin"><Select value={assignTo} onChange={setAssignTo} options={store.admins.map((a) => ({ value: a.id, label: a.fullName }))} placeholder="Unassigned" /></FormField>
      </Modal>

      <Modal open={statusOpen} onClose={() => setStatusOpen(false)} title="Change Status" size="sm" footer={<><button onClick={() => setStatusOpen(false)} className="btn-secondary">Cancel</button><button onClick={() => { changeStatus(nextStatus); setStatusOpen(false); }} className="btn-primary">Update</button></>}>
        <FormField label="Status"><Select value={nextStatus} onChange={(v) => setNextStatus(v as RequestStatus)} options={(['new', 'pending', 'under_review', 'approved', 'rejected', 'completed'] as RequestStatus[]).map((s) => ({ value: s, label: titleCase(s) }))} /></FormField>
      </Modal>

      <RejectionDialog open={rejectOpen} title="Reject Request" reasons={rejectionReasons} onClose={() => setRejectOpen(false)} onConfirm={(reason, details) => { changeStatus('rejected', `${reason}${details ? `: ${details}` : ''}`); setRejectOpen(false); }} />
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return <div className="card p-4"><h3 className="mb-3 font-serif text-lg text-navy-deep">{title}</h3>{children}</div>;
}

function Field({ label, value }: { label: string; value: React.ReactNode }) {
  return <div><p className="text-[10px] uppercase tracking-wider text-navy-sub">{label}</p><div className="text-sm text-navy-deep">{value ?? '—'}</div></div>;
}