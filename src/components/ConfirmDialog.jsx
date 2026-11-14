import { AlertTriangle } from 'lucide-react';
import { useDialog } from '../hooks/useDialog.js';

/** Small confirmation dialog. Cancel is focused by default (safe choice). */
export default function ConfirmDialog({ open, title, message, confirmLabel, onConfirm, onCancel }) {
  const ref = useDialog(open, onCancel);
  if (!open) return null;

  return (
    <div className="overlay overlay--center" onMouseDown={(e) => e.target === e.currentTarget && onCancel()}>
      <div
        ref={ref}
        className="confirm"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        aria-describedby="confirm-msg"
        tabIndex={-1}
      >
        <span className="confirm__icon" aria-hidden="true">
          <AlertTriangle />
        </span>
        <h2 id="confirm-title" className="confirm__title">
          {title}
        </h2>
        <p id="confirm-msg" className="confirm__msg">
          {message}
        </p>
        <div className="confirm__actions">
          <button type="button" className="btn btn--secondary btn--md" onClick={onCancel} data-autofocus>
            Cancel
          </button>
          <button type="button" className="btn btn--primary btn--md" onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
