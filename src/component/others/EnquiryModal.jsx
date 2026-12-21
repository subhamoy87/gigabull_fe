import React, { useEffect, useRef, useState } from 'react';
import {
  X,
  ArrowRight,
  AlertCircle,
  Phone,
  Mail,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { ENQUIRY_API_URL } from '../../config/config';
import { useSiteData } from '../../context/SiteDataContext';

const INQUIRY_TYPES = [
  {
    id: 'bulk',
    label: 'Bulk Wholesale',
    buildMessage: (name) =>
      `Hello Gigabull, I'm interested in wholesale pricing and MOQ details for "${name}".`,
  },
  {
    id: 'sample',
    label: 'Sample Order',
    buildMessage: (name) =>
      `Hello Gigabull, I'd like to request a sample and pricing for "${name}".`,
  },
  {
    id: 'oem',
    label: 'Custom / OEM',
    buildMessage: (name) =>
      `Hello Gigabull, I'm interested in custom branding or OEM manufacturing for "${name}".`,
  },
];

const INPUT_CLASS =
  'w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#e3d9c5] text-sm text-[#171412] placeholder:text-[#968972] focus:outline-none focus:border-[#171412] focus:ring-2 focus:ring-primary/40 transition-colors disabled:opacity-60';

export default function EnquiryModal({
  productName,
  productSlug,
  productImage = '',
  categoryName = '',
  sku = '',
  isOpen,
  onClose,
}) {
  const { contact, company } = useSiteData();
  const [selectedType, setSelectedType] = useState('bulk');
  const [imageError, setImageError] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    message: INQUIRY_TYPES[0].buildMessage(productName || 'this product'),
  });
  const [submitState, setSubmitState] = useState({ type: null, text: '' });
  const [loading, setLoading] = useState(false);
  const closeTimerRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setSelectedType('bulk');
      setImageError(false);
      setFormData((prev) => ({
        ...prev,
        message: INQUIRY_TYPES[0].buildMessage(productName || 'this product'),
      }));
      setSubmitState({ type: null, text: '' });
    } else if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, [isOpen, productName]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !loading) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, loading, onClose]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) {
        clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  const handleSelectType = (type) => {
    setSelectedType(type.id);
    setFormData((prev) => ({
      ...prev,
      message: type.buildMessage(productName || 'this product'),
    }));
  };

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
        'Thank you! Our team has received your enquiry and will respond shortly.';
      setSubmitState({ type: 'success', text: successMsg });
      setFormData({
        name: '',
        phone: '',
        email: '',
        message: INQUIRY_TYPES[0].buildMessage(productName || 'this product'),
      });

      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
      closeTimerRef.current = setTimeout(() => {
        closeTimerRef.current = null;
        setSubmitState({ type: null, text: '' });
        onClose();
      }, 3200);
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

  const displayPhone = contact?.phone || '+91-98745-25414';
  const displayEmail = contact?.email || 'admin@gigabull.in';
  const brandLabel = company?.brandName || 'Gigabull India';
  const cleanPhone = displayPhone.replace(/[^0-9+]/g, '');
  const showProductPhoto = Boolean(productImage) && !imageError;

  return (
    <div
      role='dialog'
      aria-modal='true'
      aria-labelledby='enquiry-modal-title'
      className='fixed inset-0 z-50 bg-[#0c0a08]/72 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto'
      onClick={() => !loading && onClose()}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className='relative w-full max-w-3xl my-auto rounded-2xl overflow-hidden bg-ivory shadow-[0_36px_90px_-24px_rgba(0,0,0,0.75)] ring-1 ring-white/10 grid grid-cols-1 md:grid-cols-12'
      >
        {/* Left Atelier Showcase Column (Obsidian & Gold) */}
        <aside className='md:col-span-5 bg-[#12100d] text-white p-6 sm:p-7 flex flex-col justify-between relative overflow-hidden'>
          {/* Subtle top gold hairline accent */}
          <div
            aria-hidden='true'
            className='absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-primary/80 via-primary to-primary/20'
          />
          <div
            aria-hidden='true'
            className='hidden md:block absolute inset-y-0 right-0 w-px bg-gradient-to-b from-primary/25 via-white/10 to-transparent'
          />

          <div>
            <p className='text-[11px] font-semibold tracking-[0.18em] uppercase text-primary mb-1'>
              {brandLabel}
            </p>
            <p className='text-xs text-stone-400 mb-5'>
              Private &amp; Wholesale Concierge
            </p>

            {/* Selected Product Preview Card */}
            <div className='rounded-xl bg-[#1b1713] border border-white/10 p-3 flex md:flex-col items-center md:items-stretch gap-3.5'>
              <div className='w-20 h-20 md:w-full md:aspect-[4/3] rounded-lg bg-white overflow-hidden shrink-0 flex items-center justify-center p-2'>
                {showProductPhoto ? (
                  <img
                    src={productImage}
                    alt={productName}
                    referrerPolicy='no-referrer'
                    onError={() => setImageError(true)}
                    className='w-full h-full object-contain'
                  />
                ) : (
                  <ShoppingBag className='w-7 h-7 text-[#8a7d65] opacity-70' />
                )}
              </div>

              <div className='min-w-0 flex-1'>
                {(categoryName || sku) && (
                  <p className='text-[10px] font-semibold tracking-[0.12em] uppercase text-primary/90 truncate mb-1'>
                    {[categoryName, sku].filter(Boolean).join(' · ')}
                  </p>
                )}
                <p className='font-heading font-semibold text-sm text-white leading-snug line-clamp-2'>
                  {productName}
                </p>
              </div>
            </div>
          </div>

          {/* Direct Contact & Trust Details */}
          <div className='hidden md:block mt-6 pt-5 border-t border-white/10 space-y-3'>
            <div className='flex items-start gap-2.5 text-xs text-stone-300'>
              <ShieldCheck className='w-4 h-4 text-primary shrink-0 mt-0.5' />
              <span className='leading-relaxed'>
                Direct manufacturer pricing with custom logo embossing &amp; export packaging.
              </span>
            </div>

            <div className='space-y-1.5 pt-2 text-xs text-stone-300'>
              <a
                href={`tel:${cleanPhone}`}
                className='flex items-center gap-2 hover:text-primary transition-colors tabular-nums'
              >
                <Phone className='w-3.5 h-3.5 text-primary shrink-0' />
                <span>{displayPhone}</span>
              </a>
              <a
                href={`mailto:${displayEmail}`}
                className='flex items-center gap-2 hover:text-primary transition-colors truncate'
              >
                <Mail className='w-3.5 h-3.5 text-primary shrink-0' />
                <span className='truncate'>{displayEmail}</span>
              </a>
            </div>
          </div>
        </aside>

        {/* Right Warm Ivory Form Column */}
        <div className='md:col-span-7 bg-ivory p-6 sm:p-8 flex flex-col justify-center relative'>
          <button
            type='button'
            aria-label='Close enquiry dialog'
            disabled={loading}
            onClick={onClose}
            className='absolute top-4 right-4 sm:top-5 sm:right-5 w-9 h-9 rounded-full bg-white border border-[#e3d9c5] text-[#4e463a] hover:bg-[#171412] hover:text-primary hover:border-[#171412] flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50'
          >
            <X className='w-4 h-4' />
          </button>

          {submitState.type === 'success' ? (
            <div className='py-10 text-center space-y-4'>
              <div className='w-14 h-14 mx-auto rounded-full bg-[#171412] text-primary flex items-center justify-center shadow-lg'>
                <Sparkles className='w-6 h-6' />
              </div>
              <div>
                <p className='text-[11px] font-semibold tracking-[0.16em] uppercase text-[#8a6518] mb-1'>
                  Enquiry Sent
                </p>
                <h2
                  id='enquiry-modal-title'
                  className='font-heading font-bold text-2xl text-[#171412] mb-2'
                >
                  Thank You for Reaching Out
                </h2>
                <p className='text-sm text-[#595043] leading-relaxed max-w-sm mx-auto'>
                  {submitState.text}
                </p>
              </div>
              <button
                type='button'
                onClick={onClose}
                className='inline-flex items-center justify-center px-6 py-2.5 rounded-full bg-[#171412] text-primary hover:bg-[#2a2520] text-sm font-semibold transition-colors cursor-pointer'
              >
                Done
              </button>
            </div>
          ) : (
            <>
              <div className='pr-10 mb-5'>
                <p className='text-[11px] font-semibold tracking-[0.16em] uppercase text-[#8a6518] mb-1'>
                  Direct Quotation
                </p>
                <h2
                  id='enquiry-modal-title'
                  className='font-heading font-bold text-xl sm:text-2xl tracking-tight text-[#171412] leading-tight'
                >
                  Request a Quote
                </h2>
                <p className='text-xs sm:text-sm text-[#615748] mt-1'>
                  Share your requirements and our team will get back to you promptly.
                </p>
              </div>

              {/* Order Intent Selector */}
              <div className='mb-4'>
                <p className='text-[11px] font-semibold text-[#3b352c] mb-1.5'>
                  Enquiry Type
                </p>
                <div className='flex flex-wrap gap-1.5 p-1 rounded-xl bg-[#f1ebde] border border-[#e3d9c5]'>
                  {INQUIRY_TYPES.map((type) => {
                    const active = selectedType === type.id;
                    return (
                      <button
                        key={type.id}
                        type='button'
                        disabled={loading}
                        onClick={() => handleSelectType(type)}
                        className={`flex-1 min-w-[96px] py-1.5 px-2.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#171412] text-primary shadow-sm'
                            : 'text-[#52493d] hover:text-[#171412] hover:bg-white/60'
                        }`}
                      >
                        {type.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <form onSubmit={handleSubmit} className='space-y-3.5'>
                <div>
                  <label
                    htmlFor='enquiry-name'
                    className='block text-xs font-semibold text-[#332c23] mb-1'
                  >
                    Full Name
                  </label>
                  <input
                    id='enquiry-name'
                    name='name'
                    type='text'
                    required
                    disabled={loading}
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder='Your full name'
                    className={INPUT_CLASS}
                  />
                </div>

                <div className='grid grid-cols-1 sm:grid-cols-2 gap-3.5'>
                  <div>
                    <label
                      htmlFor='enquiry-phone'
                      className='block text-xs font-semibold text-[#332c23] mb-1'
                    >
                      Phone / WhatsApp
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
                      className={INPUT_CLASS}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor='enquiry-email'
                      className='block text-xs font-semibold text-[#332c23] mb-1'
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
                      placeholder='you@company.com'
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor='enquiry-message'
                    className='block text-xs font-semibold text-[#332c23] mb-1'
                  >
                    Message &amp; Quantity Details
                  </label>
                  <textarea
                    id='enquiry-message'
                    name='message'
                    rows='3'
                    required
                    disabled={loading}
                    value={formData.message}
                    onChange={handleInputChange}
                    className={`${INPUT_CLASS} resize-none leading-relaxed`}
                  />
                </div>

                {submitState.type === 'error' && (
                  <div
                    role='alert'
                    className='flex items-start gap-2 rounded-xl px-3.5 py-2.5 text-xs font-medium bg-red-50 text-red-700 border border-red-200'
                  >
                    <AlertCircle className='w-4 h-4 shrink-0 mt-0.5' />
                    <span>{submitState.text}</span>
                  </div>
                )}

                <div className='pt-2 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2.5'>
                  <button
                    type='button'
                    onClick={onClose}
                    disabled={loading}
                    className='px-4 py-2.5 rounded-full text-xs sm:text-sm font-medium text-[#5c5243] hover:text-[#171412] hover:bg-[#efe8d9] transition-colors cursor-pointer'
                  >
                    Cancel
                  </button>

                  <button
                    type='submit'
                    disabled={loading}
                    className='flex-1 sm:flex-none px-7 py-3 rounded-full bg-[#171412] hover:bg-[#2a2520] text-primary text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors shadow-sm cursor-pointer disabled:opacity-60'
                  >
                    {loading ? (
                      <>
                        <span className='w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin' />
                        <span>Sending...</span>
                      </>
                    ) : (
                      <>
                        <span>Send Enquiry</span>
                        <ArrowRight className='w-4 h-4' />
                      </>
                    )}
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
