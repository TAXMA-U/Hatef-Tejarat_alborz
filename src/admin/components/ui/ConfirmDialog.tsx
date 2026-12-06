import { useState, type ReactNode } from 'react';
import { Modal } from './Modal';

type ConfirmDialogProps = {
  open: boolean;
  title: string;
  message: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  requireText?: string;
  onConfirm: () => void;
  onCancel: () => void;
};

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive,
  requireText,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const [text, setText] = useState('');
  const blocked = requireText ? text.trim() !== requireText : false;

  const close = () => {
    setText('');
    onCancel();
  };

  const confirm = () => {
    setText('');
    onConfirm();
  };

  return (
    <Modal
      open={open}
      onClose={close}
      title={title}
      size="sm"
      footer={
        <>
          <button onClick={close} className="btn-secondary">
            {cancelLabel}
          </button>
          <button
            onClick={confirm}
            disabled={blocked}
            className={
              destructive
                ? 'inline-flex items-center justify-center rounded-button bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:opacity-50'
                : 'btn-primary'
            }
          >
            {confirmLabel}
          </button>
        </>
      }
    >
      <div className="space-y-3 text-sm text-slate-gray">
        <div>{message}</div>
        {requireText && (
          <div>
            <label className="mb-1 block text-xs font-semibold text-navy-deep">
              Type &ldquo;{requireText}&rdquo; to confirm
            </label>
            <input
              className="input-field"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={requireText}
            />
          </div>
        )}
      </div>
    </Modal>
  );
}

export default ConfirmDialog;