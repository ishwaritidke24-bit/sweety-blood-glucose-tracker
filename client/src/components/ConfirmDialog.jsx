import { AlertCircle } from 'lucide-react';
import { Button } from './Button';
import './ConfirmDialog.css';

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Remove',
  cancelLabel = 'Keep it',
  onConfirm,
  onCancel,
}) {
  if (!open) return null;

  return (
    <div
      className="confirm-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div className="confirm-dialog card">
        <div className="confirm-dialog__icon" aria-hidden="true">
          <AlertCircle size={24} />
        </div>
        <h2 id="confirm-dialog-title" className="confirm-dialog__title">
          {title}
        </h2>
        <p className="confirm-dialog__desc">{description}</p>
        <div className="confirm-dialog__actions">
          <Button variant="secondary" onClick={onCancel}>
            {cancelLabel}
          </Button>
          <Button variant="danger" onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
