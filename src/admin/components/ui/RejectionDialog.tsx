import { useState } from 'react';
import { Modal } from './Modal';
import { FormField } from './FormField';
import { TextField, TextArea } from './Inputs';
import { Select } from './Select';

type Props = {
  open: boolean;
  title: string;
  reasons: string[];
  onClose: () => void;
  onConfirm: (reason: string, details: string) => void;
};

export function RejectionDialog({ open, title, reasons, onClose, onConfirm }: Props) {
  const [reason, setReason] = useState('');
  const [details, setDetails] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [confirming, setConfirming] = useState(false);

  const reset = () => {
    setReason('');
    setDetails('');
    setMessage('');
    setError('');
    setConfirming(false);
  };

  const close = () => {
    reset();
    onClose();
  };

  const next = () => {
    if (!reason) return setError('Select a reason.');
    if (reason === 'Other' && !details.trim()) return setError('Provide details for Other.');
    setError('');
    setConfirming(true);
  };

  const confirm = () => {
    onConfirm(reason, [details, message].filter(Boolean).join(' — '));
    reset();
  };

  return (
    <Modal
      open={open}
      onClose={close}
      title={title}
      footer={
        confirming ? (
          <>
            <button onClick={() => setConfirming(false)} className="btn-secondary">Back</button>
            <button onClick={confirm} className="inline-flex items-center justify-center rounded-button bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700">Confirm Rejection</button>
          </>
        ) : (
          <>
            <button onClick={close} className="btn-secondary">Cancel</button>
            <button onClick={next} className="inline-flex items-center justify-center rounded-button bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700">Continue</button>
          </>
        )
      }
    >
      {confirming ? (
        <div className="space-y-2 text-sm">
          <p className="text-slate-gray">Confirm rejection with the following details:</p>
          <p className="font-medium text-navy-deep">Reason: {reason}</p>
          {details && <p className="text-slate-gray">{details}</p>}
          <p className="rounded-button border border-amber-300/60 bg-amber-50 px-3 py-2 text-xs text-amber-800">Backend handoff and notifications are not connected. This decision is recorded in local mock history only.</p>
        </div>
      ) : (
        <div className="space-y-3">
          <FormField label="Rejection Reason" required>
            <Select value={reason} onChange={(v) => { setReason(v); setError(''); }} options={reasons.map((r) => ({ value: r, label: r }))} placeholder="Select a reason" />
          </FormField>
          {reason === 'Other' && (
            <FormField label="Details (required for Other)" required><TextField value={details} onChange={(e) => setDetails(e.target.value)} /></FormField>
          )}
          <FormField label="Additional Message (optional)"><TextArea value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Optional explanatory message" /></FormField>
          {error && <p className="text-xs font-medium text-red-600">{error}</p>}
        </div>
      )}
    </Modal>
  );
}

export default RejectionDialog;