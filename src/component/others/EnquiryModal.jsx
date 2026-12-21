import React, { useEffect, useRef, useState } from 'react';
import { X, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';
import { ENQUIRY_API_URL } from '../../config/config';

export default function EnquiryModal({
  productName,
  productSlug,
  isOpen,
  onClose,
}) {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    message: `I'm interested in the product: ${productName}`,
  });
  const [submitState, setSubmitState] = useState({ type: null, text: '' });
  const [loading, setLoading] = useState(false);
  const closeTimerRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setFormData((prev) => ({
        ...prev,
        message: `I'm interested in the product: ${productName}`,
      }));
      setSubmitState({ type: null, text: '' });
    } else if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, [isOpen, productName]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) {
        clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !loading) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, loading, onClose]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSubmitState({ type: null, text: '' });

    const payload = {
      productName,
      productSlug,
      ...formData,
    };

    try {
      const response = await fetch(`${ENQUIRY_API_URL}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const rawText = await response.text();
      let parsed = null;
      if (rawText) {
        try {
          parsed = JSON.parse(rawText);
        } catch {
          parsed = null;
        }
      }

      if (!response.ok) {
        const msg =
          (typeof parsed?.error === 'string' && parsed.error.trim()) ||
          'Unable to send enquiry right now. Please try again.';
        throw new Error(msg);
      }

      const successMsg =
        (typeof parsed?.message === 'string' && parsed.message.trim()) ||
        'Thank you! Your enquiry has been sent.';
      setSubmitState({ type: 'success', text: successMsg });
      setFormData({
        name: '',
        phone: '',
        email: '',
        message: `I'm interested in the product: ${productName}`,
      });
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
      closeTimerRef.current = setTimeout(() => {
        closeTimerRef.current = null;
        setSubmitState({ type: null, text: '' });
        onClose();
      }, 2600);
    } catch (err) {
      setSubmitState({
        type: 'error',
        text:
          err instanceof Error && err.message
            ? err.message
            : 'Error sending enquiry. Please try again.',
      });
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      role='dialog'
      aria-modal='true'
      aria-labelledby='enquiry-modal-title'
      className='fixed inset-0 bg-black/65 backdrop-blur-xs flex items-center justify-center z-50 p-4'
      onClick={() => !loading && onClose()}
    >
      <div
        className='bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl border border-[#e8e1d3]'
        onClick={(e) => e.stopPropagation()}
      >
        {/* Obsidian & Gold Header */}
        <div className='bg-[#171412] px-6 py-4 flex items-start justify-between gap-4 border-b border-primary/25'>
          <div className='min-w-0'>
            <p className='text-[11px] font-medium tracking-[0.14em] text-primary mb-0.5'>
              Product Enquiry
            </p>
            <h2
              id='enquiry-modal-title'
              className='font-heading font-bold text-lg text-white leading-snug line-clamp-2'
            >
              {productName}
            </h2>
          </div>
          <button
            type='button'
            aria-label='Close enquiry dialog'
            disabled={loading}
            onClick={onClose}
            className='w-8 h-8 rounded-full border border-white/15 text-stone-300 hover:text-primary hover:border-primary/40 flex items-center justify-center shrink-0 transition-colors cursor-pointer'
          >
            <X className='w-4 h-4' />
          </button>
        </div>

        <form onSubmit={handleSubmit} className='p-6 space-y-4'>
          <div>
            <label
              className='block text-xs font-semibold text-[#332c23] mb-1.5'
              htmlFor='enquiry-name'
            >
              Your Name
            </label>
            <input
              id='enquiry-name'
              name='name'
              type='text'
              required
              disabled={loading}
              value={formData.name}
              onChange={handleInputChange}
              placeholder='Enter your full name'
              className='w-full border border-[#ddd4c3] bg-[#faf8f3] px-3.5 py-2.5 rounded-lg text-sm text-[#171412] focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition'
            />
          </div>

          <div className='grid grid-cols-1 sm:grid-cols-2 gap-3.5'>
            <div>
              <label
                className='block text-xs font-semibold text-[#332c23] mb-1.5'
                htmlFor='enquiry-phone'
              >
                Phone Number
              </label>
              <input
                id='enquiry-phone'
                name='phone'
                type='tel'
                required
                disabled={loading}
                value={formData.phone}
                onChange={handleInputChange}
                placeholder='+91 98765 43210'
                className='w-full border border-[#ddd4c3] bg-[#faf8f3] px-3.5 py-2.5 rounded-lg text-sm text-[#171412] focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition'
              />
            </div>

            <div>
              <label
                className='block text-xs font-semibold text-[#332c23] mb-1.5'
                htmlFor='enquiry-email'
              >
                Email Address
              </label>
              <input
                id='enquiry-email'
                name='email'
                type='email'
                required
                disabled={loading}
                value={formData.email}
                onChange={handleInputChange}
                placeholder='you@example.com'
                className='w-full border border-[#ddd4c3] bg-[#faf8f3] px-3.5 py-2.5 rounded-lg text-sm text-[#171412] focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition'
              />
            </div>
          </div>

          <div>
            <label
              className='block text-xs font-semibold text-[#332c23] mb-1.5'
              htmlFor='enquiry-message'
            >
              Message
            </label>
            <textarea
              id='enquiry-message'
              name='message'
              rows='3'
              required
              disabled={loading}
              value={formData.message}
              onChange={handleInputChange}
              className='w-full border border-[#ddd4c3] bg-[#faf8f3] px-3.5 py-2.5 rounded-lg text-sm text-[#171412] focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition resize-none'
            />
          </div>

          {submitState.text && (
            <div
              role='status'
              className={`flex items-start gap-2 rounded-lg px-3.5 py-2.5 text-xs font-medium ${
                submitState.type === 'success'
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  : 'bg-red-50 text-red-700 border border-red-200'
              }`}
            >
              {submitState.type === 'success' ? (
                <CheckCircle2 className='w-4 h-4 shrink-0 mt-0.5' />
              ) : (
                <AlertCircle className='w-4 h-4 shrink-0 mt-0.5' />
              )}
              <span>{submitState.text}</span>
            </div>
          )}

          <div className='flex items-center justify-end gap-2.5 pt-1'>
            <button
              type='button'
              onClick={onClose}
              disabled={loading}
              className='px-4 py-2.5 rounded-lg border border-[#d6ccb8] text-sm font-medium text-[#4a4236] hover:bg-[#f4efe5] transition cursor-pointer'
            >
              Cancel
            </button>
            <button
              type='submit'
              disabled={loading}
              className='px-5 py-2.5 rounded-lg bg-[#171412] text-primary hover:bg-[#2a2520] text-sm font-semibold inline-flex items-center gap-2 transition cursor-pointer disabled:opacity-60'
            >
              {loading ? (
                <>
                  <svg
                    className='animate-spin h-4 w-4 text-primary'
                    xmlns='http://www.w3.org/2000/svg'
                    fill='none'
                    viewBox='0 0 24 24'
                  >
                    <circle
                      className='opacity-25'
                      cx='12'
                      cy='12'
                      r='10'
                      stroke='currentColor'
                      strokeWidth='4'
                    />
                    <path
                      className='opacity-75'
                      fill='currentColor'
                      d='M4 12a8 8 0 018-8v8z'
                    />
                  </svg>
                  Sending...
                </>
              ) : (
                <>
                  Send Enquiry
                  <ArrowRight className='w-4 h-4' />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
