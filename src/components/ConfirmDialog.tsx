import type { ReactNode } from 'react';
import { Dialog } from './Dialog';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  alternateLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  onAlternate?: () => void;
  tone?: 'default' | 'danger';
  variant?: 'modal' | 'sheet';
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel,
  cancelLabel = '取消',
  alternateLabel,
  onConfirm,
  onCancel,
  onAlternate,
  tone = 'default',
  variant = 'modal',
}: ConfirmDialogProps) {
  if (!open) return null;

  return (
    <Dialog open={open} onClose={onCancel} variant={variant} label={title} showClose={false}>
      <div className="confirm-dialog">
        <p className="eyebrow eyebrow--plain confirm-dialog__eyebrow">CONFIRM</p>
        <h2 className="confirm-dialog__title">{title}</h2>
        <div className="confirm-dialog__message">{message}</div>
        <div className="confirm-dialog__actions">
          <button type="button" className="btn btn--sm" onClick={onCancel}>
            {cancelLabel}
          </button>
          {alternateLabel && onAlternate ? (
            <button type="button" className="btn btn--sm" onClick={onAlternate}>
              {alternateLabel}
            </button>
          ) : null}
          <button
            type="button"
            className={`btn btn--sm ${tone === 'danger' ? 'btn--danger' : 'btn--solid-light'}`}
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </Dialog>
  );
}
