import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Image as ImageIcon,
  Loader2,
  X,
} from 'lucide-react';

/**
 * Resilient product/logo thumbnail that gracefully degrades if an image fails to load.
 */
export function AdminThumbnail({
  src,
  alt,
  className = 'w-11 h-11 rounded-lg',
  fit = 'cover',
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        className={`${className} bg-[#f5efe4] border border-[#e3d9c5] text-[#9b8e78] flex items-center justify-center shrink-0`}
        aria-label={alt || 'No image available'}
      >
        <ImageIcon className='w-4 h-4' />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt || 'Image'}
      referrerPolicy='no-referrer'
      onError={() => setFailed(true)}
      className={`${className} ${
        fit === 'contain' ? 'object-contain p-1' : 'object-cover'
      } bg-[#faf8f3] border border-[#e8e1d3] shrink-0`}
    />
  );
}

/**
 * Clean luxury in-app toast notification (replaces browser window.alert).
 */
export function AdminToast({ toast, onClose }) {
  if (!toast?.show) return null;

  const isError = toast.type === 'error';

  return (
    <div
      role='status'
      aria-live='polite'
      className={`fixed bottom-5 right-5 z-[70] max-w-sm w-[calc(100%-2.5rem)] sm:w-auto flex items-start gap-3 px-4 py-3.5 rounded-xl border shadow-[0_18px_38px_-18px_rgba(23,20,18,0.45)] transition-all ${
        isError
          ? 'bg-[#2a1615] border-red-400/40 text-red-100'
          : 'bg-[#171412] border-primary/40 text-white'
      }`}
    >
      {isError ? (
        <AlertCircle className='w-4 h-4 text-red-400 shrink-0 mt-0.5' />
      ) : (
        <CheckCircle2 className='w-4 h-4 text-primary shrink-0 mt-0.5' />
      )}
      <p className='text-xs sm:text-[13px] leading-snug font-medium flex-1'>
        {toast.message}
      </p>
      <button
        type='button'
        onClick={onClose}
        aria-label='Dismiss notification'
        className='text-stone-400 hover:text-white transition-colors shrink-0 cursor-pointer'
      >
        <X className='w-4 h-4' />
      </button>
    </div>
  );
}

/**
 * In-app confirmation modal (replaces browser window.confirm).
 */
export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'danger',
  isBusy = false,
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    if (!open) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape' && !isBusy) onCancel();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, isBusy, onCancel]);

  if (!open) return null;

  return (
    <div
      className='fixed inset-0 z-[65] bg-[#12100d]/70 backdrop-blur-xs flex items-center justify-center p-4'
      onClick={() => !isBusy && onCancel()}
    >
      <div
        role='dialog'
        aria-modal='true'
        aria-labelledby='confirm-dialog-title'
        onClick={(e) => e.stopPropagation()}
        className='w-full max-w-md bg-white border border-[#e8e1d3] rounded-2xl p-6 shadow-[0_28px_60px_-24px_rgba(18,16,13,0.45)]'
      >
        <h3
          id='confirm-dialog-title'
          className='font-heading font-bold text-lg text-[#171412]'
        >
          {title}
        </h3>
        <p className='text-sm text-[#5f5546] leading-relaxed mt-2'>{message}</p>

        <div className='mt-6 flex items-center justify-end gap-2.5'>
          <button
            type='button'
            disabled={isBusy}
            onClick={onCancel}
            className='px-4 py-2.5 rounded-xl bg-white border border-[#e3d9c5] hover:border-[#171412] text-[#3b352c] text-xs font-semibold transition-colors disabled:opacity-60 cursor-pointer'
          >
            {cancelLabel}
          </button>
          <button
            type='button'
            disabled={isBusy}
            onClick={onConfirm}
            className={`px-4 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors disabled:opacity-60 cursor-pointer ${
              tone === 'danger'
                ? 'bg-red-600 hover:bg-red-700 text-white'
                : 'bg-[#171412] hover:bg-[#2a2520] text-primary'
            }`}
          >
            {isBusy && <Loader2 className='w-3.5 h-3.5 animate-spin' />}
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
