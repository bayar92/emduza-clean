'use client';

import { useEffect } from 'react';

type Variant = 'confirm' | 'alert';

export default function ConfirmDialog({
  open,
  message,
  variant = 'confirm',
  confirmLabel = 'Тийм',
  cancelLabel = 'Үгүй',
  okLabel = 'Ойлголоо',
  onConfirm,
  onCancel,
}: {
  open: boolean;
  message: string;
  variant?: Variant;
  confirmLabel?: string;
  cancelLabel?: string;
  okLabel?: string;
  onConfirm?: () => void;
  onCancel?: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onCancel?.();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onCancel]);

  if (!open) return null;

  const isConfirm = variant === 'confirm';

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-label={message}
      className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-950/40 p-4"
      onClick={onCancel}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="pop-in w-full max-w-[400px] rounded-2xl bg-white p-6 shadow-[var(--shadow-pop)]"
      >
        <p className="text-[17px] font-medium leading-relaxed text-slate-900">{message}</p>
        <div className="mt-6 flex justify-end gap-2">
          {isConfirm && (
            <button type="button" autoFocus onClick={onCancel} className="btn-ghost">
              {cancelLabel}
            </button>
          )}
          <button
            type="button"
            autoFocus={!isConfirm}
            onClick={onConfirm}
            className={isConfirm ? 'btn-danger' : 'btn-primary'}
          >
            {isConfirm ? confirmLabel : okLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
