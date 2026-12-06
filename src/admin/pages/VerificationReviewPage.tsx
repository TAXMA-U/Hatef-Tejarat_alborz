import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusBadge, statusTone } from '../components/ui/StatusBadge';
import { RejectionDialog } from '../components/ui/RejectionDialog';
import { Modal } from '../components/ui/Modal';
import { FormField } from '../components/ui/FormField';
import { TextArea } from '../components/ui/Inputs';
import { useToast } from '../components/ui/Toast';
import { useAdminStore, newId } from '../store/AdminStore';
import { useAdminAuth } from '../auth/AdminAuth';
import { can, canViewVerificationDocuments } from '../rbac';
import { formatDate, formatDateTime, titleCase } from '../utils/helpers';

const rejectionReasons = ['Invalid Document', 'Expired Document', 'Information Mismatch', 'Missing Documents', 'Unclear Document Image', 'Other'];

export default function VerificationReviewPage() {
  const { verificationId } = useParams();
  const store = useAdminStore();
  const { session } = useAdminAuth();
  const { toast } = useToast();
  const record = store.verifications.find((v) => v.id === verificationId);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [infoText, setInfoText] = useState('');

  if (!record) {
    return <div><PageHeader title="Verification Not Found" breadcrumbs={[{ label: 'Admin', to: '/admin' }, { label: 'Verifications', to: '/admin/verifications' }, { label: 'Not Found' }]} /><Link to="/admin/verifications" className="btn-secondary">Back</Link></div>;
  }

  const user = store.users.find((u) => u.id === record.userId);
  const canApprove = session && can(session.roleId, 'verification', 'approve');
  const showDocs = session && canViewVerificationDocuments(session.roleId);

  const decide = (status: 'verified' | 'rejected' | 'requested_info', note?: string, reason?: string) => {
    store.setVerifications((prev) => prev.map((v) => (v.id === record.id ? { ...v, status, reviewedBy: session!.adminId, reviewedAt: new Date().toISOString(), decisionNote: note, rejectionReason: reason } : v)));
    store.setUsers((prev) => prev.map((u) => (u.id === record.userId ? { ...u, verificationStatus: status } : u)));
    store.addLog({ adminId: session!.adminId, action: status === 'verified' ? 'approve' : status === 'rejected' ? 'reject' : 'request_info', module: 'verification', targetType: 'verification', targetId: record.id, targetLabel: `${record.id} (${user?.fullName})`, result: 'success', before: { status: record.status }, after: { status } });
    store.addNotification({ type: 'admin_alert', title: `Verification ${titleCase(status)}`, body: `${user?.fullName}'s verification was ${titleCase(status).toLowerCase()}.`, createdAt: new Date().toISOString(), read: false, linkTo: `/admin/verifications/${record.id}` });
    toast(`Verification ${titleCase(status).toLowerCase()}. Notification delivery requires backend (mock).`, 'success');
    setRejectOpen(false);
    setInfoOpen(false);
  };

  return (
    <div>
      <PageHeader
        title={`Verification ${record.id}`}
        description={`${user?.fullName} · submitted ${formatDate(record.submittedAt)}`}
        breadcrumbs={[{ label: 'Admin', to: '/admin' }, { label: 'Verifications', to: '/admin/verifications' }, { label: record.id }]}
        actions={<StatusBadge tone={statusTone(record.status)}>{titleCase(record.status)}</StatusBadge>}
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <div className="card p-4">
            <h3 className="mb-3 font-serif text-lg text-navy-deep">{titleCase(record.type)} Information</h3>
            <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {Object.entries(record.fields).map(([k, val]) => (
                <div key={k}><dt className="text-[10px] uppercase tracking-wider text-navy-sub">{k.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase())}</dt><dd className="text-sm text-navy-deep">{val || '—'}</dd></div>
              ))}
            </dl>
          </div>

          <div className="card p-4">
            <h3 className="mb-3 font-serif text-lg text-navy-deep">Documents</h3>
            {showDocs ? (
              <ul className="space-y-2">
                {record.documents.map((d) => (
                  <li key={d.id} className="flex items-center justify-between rounded-button border border-border-blue bg-navy-light/20 px-3 py-2">
                    <span className="text-sm text-navy-deep">{d.label} · {d.fileName}</span>
                    <button onClick={() => toast('Document preview is a mock reference. Production storage requires backend.', 'info')} className="text-xs font-semibold text-navy-mid hover:text-navy-deep">Preview</button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="rounded-button border border-border-blue bg-pale-blue-gray px-3 py-2 text-sm text-slate-gray">Document previews are hidden because your role lacks permission to view sensitive verification documents.</p>
            )}
          </div>

          {record.reviewedAt && (
            <div className="card p-4">
              <h3 className="mb-2 font-serif text-lg text-navy-deep">Review Decision</h3>
              <p className="text-sm text-navy-deep">Reviewed by {store.admins.find((a) => a.id === record.reviewedBy)?.fullName ?? record.reviewedBy} on {formatDateTime(record.reviewedAt)}</p>
              {record.rejectionReason && <p className="text-sm text-slate-gray">Reason: {record.rejectionReason}</p>}
              {record.decisionNote && <p className="text-sm text-slate-gray">{record.decisionNote}</p>}
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="card p-4">
            <h3 className="mb-3 font-serif text-lg text-navy-deep">Review Actions</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-navy-sub">User</span>{user && <Link to={`/admin/users/${user.id}`} className="text-navy-mid hover:text-navy-deep">{user.fullName}</Link>}</div>
              <div className="flex justify-between"><span className="text-navy-sub">Type</span><span className="text-navy-deep">{titleCase(record.type)}</span></div>
            </div>
            {canApprove && record.status !== 'verified' && <button onClick={() => decide('verified')} className="btn-primary mt-3 w-full text-xs">Approve</button>}
            {canApprove && record.status !== 'rejected' && <button onClick={() => setRejectOpen(true)} className="mt-2 w-full rounded-button bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700">Reject</button>}
            {canApprove && <button onClick={() => { setInfoText(''); setInfoOpen(true); }} className="btn-secondary mt-2 w-full text-xs">Request More Information</button>}
            {!canApprove && <p className="mt-3 text-xs text-slate-gray">Your role cannot review verifications.</p>}
          </div>
          <div className="rounded-button border border-border-blue bg-navy-light/20 p-3 text-[11px] text-navy-sub">
            Sensitive documents are mock references only. Production storage and access control require backend implementation. Reviewer, decision, and timestamp are stored in local mock audit history.
          </div>
        </div>
      </div>

      <RejectionDialog open={rejectOpen} title="Reject Verification" reasons={rejectionReasons} onClose={() => setRejectOpen(false)} onConfirm={(reason, details) => decide('rejected', details, reason)} />

      <Modal open={infoOpen} onClose={() => setInfoOpen(false)} title="Request More Information" footer={<><button onClick={() => setInfoOpen(false)} className="btn-secondary">Cancel</button><button disabled={!infoText.trim()} onClick={() => decide('requested_info', infoText.trim())} className="btn-primary disabled:opacity-50">Send Request</button></>}>
        <FormField label="Information Needed" required><TextArea value={infoText} onChange={(e) => setInfoText(e.target.value)} placeholder="Describe what the user must provide..." /></FormField>
      </Modal>
    </div>
  );
}