import { useId, useRef } from 'react';
import { useDialogFocusTrap } from './use-dialog-focus';

interface ConfirmDialogProps {
  cancelLabel?: string;
  confirmLabel: string;
  description: string;
  error?: string | null;
  loading?: boolean;
  loadingLabel?: string;
  onCancel: () => void;
  onConfirm: () => void;
  title: string;
  tone?: 'danger' | 'primary';
}

export function ConfirmDialog({
  cancelLabel = 'Cancel',
  confirmLabel,
  description,
  error = null,
  loading = false,
  loadingLabel = 'Working…',
  onCancel,
  onConfirm,
  title,
  tone = 'danger',
}: ConfirmDialogProps) {
  const titleId = useId();
  const descriptionId = useId();
  const cancelButtonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useDialogFocusTrap<HTMLDivElement>({
    canClose: !loading,
    initialFocusRef: cancelButtonRef,
    onClose: onCancel,
  });

  return (
    <div
      className="app-dialog-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !loading) {
          onCancel();
        }
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        className="app-dialog"
      >
        <h2 id={titleId} className="app-dialog__title">
          {title}
        </h2>
        <p id={descriptionId} className="app-dialog__description">
          {description}
        </p>

        {error !== null && (
          <div
            role="alert"
            className="app-alert app-alert--error app-dialog__error"
          >
            {error}
          </div>
        )}

        <div className="app-dialog__actions">
          <button
            ref={cancelButtonRef}
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="app-btn app-btn--secondary"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`app-btn ${
              tone === 'primary' ? 'app-btn--primary' : 'app-btn--danger'
            }`}
          >
            {loading && <span className="app-spinner" aria-hidden="true" />}
            {loading ? loadingLabel : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
