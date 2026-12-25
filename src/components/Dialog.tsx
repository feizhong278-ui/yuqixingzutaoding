import { useEffect, useId, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';

let scrollLocks = 0;

function lockScroll() {
  if (typeof document === 'undefined') return;
  scrollLocks += 1;
  document.body.classList.add('is-locked');
}

function unlockScroll() {
  if (typeof document === 'undefined') return;
  scrollLocks = Math.max(0, scrollLocks - 1);
  if (scrollLocks === 0) document.body.classList.remove('is-locked');
}

export type DialogVariant = 'modal' | 'sheet' | 'side' | 'lightbox' | 'studio';

interface DialogProps {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  variant?: DialogVariant;
  label?: string;
  labelledBy?: string;
  className?: string;
  showClose?: boolean;
  closeLabel?: string;
}

/**
 * Native <dialog>: gives us top-layer stacking, Escape handling and focus containment.
 * Each dialog is conditionally mounted by the page, so its state resets cleanly.
 */
export function Dialog({
  open,
  onClose,
  children,
  variant = 'modal',
  label,
  labelledBy,
  className = '',
  showClose = true,
  closeLabel = '关闭',
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const fallbackLabelId = useId();

  useEffect(() => {
    if (!open) return;
    const dialog = ref.current;
    if (!dialog || dialog.open) return;
    dialog.showModal();
    lockScroll();
    return () => {
      if (dialog.open) dialog.close();
      unlockScroll();
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const dialog = ref.current;
    if (!dialog) return;
    const handleCancel = (event: Event) => {
      event.preventDefault();
      onClose();
    };
    dialog.addEventListener('cancel', handleCancel);
    return () => dialog.removeEventListener('cancel', handleCancel);
  }, [open, onClose]);

  return (
    <dialog
      ref={ref}
      className={`dialog dialog--${variant} ${className}`.trim()}
      aria-modal="true"
      aria-label={label}
      aria-labelledby={labelledBy ?? (label ? undefined : fallbackLabelId)}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="dialog__panel">
        {showClose ? (
          <button type="button" className="dialog__close" onClick={onClose} aria-label={closeLabel}>
            <X size={18} strokeWidth={1.6} />
          </button>
        ) : null}
        {children}
      </div>
    </dialog>
  );
}
