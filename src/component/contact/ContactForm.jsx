import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';
import { CONTACT_API_URL } from '../../config/config';

const INPUT_CLASS =
  'w-full px-4 py-2.5 rounded-lg bg-[#faf8f3] border border-[#e3d9c5] text-sm text-[#171412] placeholder:text-[#8a7d65] focus:outline-none focus:bg-white focus:border-[#171412] focus:ring-2 focus:ring-primary/40 transition-colors';

const ContactForm = () => {
  const location = useLocation();
  const productName = location.state?.productName || '';
  const productSlug = location.state?.productSlug || '';

  const [form, setForm] = useState({
    name: '',
    email: '',
    subject: productName ? `Enquiry about: ${productName}` : '',
    phone: '',
    message: productName
      ? `I'm interested in ${productName} (slug: ${productSlug}). Please provide more details.`
      : '',
  });

  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({
    loading: false,
    success: null,
    error: null,
  });

  const validate = () => {
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = 'Name is required';
    if (!form.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(form.email)) {
      newErrors.email = 'Email is invalid';
    }
    if (!form.message.trim()) newErrors.message = 'Message is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setStatus({ loading: true, success: null, error: null });

    try {
      const response = await fetch(`${CONTACT_API_URL}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const rawText = await response.text();
      let result = {};
      if (rawText) {
        try {
          result = JSON.parse(rawText);
        } catch {
          result = {};
        }
      }

      if (response.ok) {
        setStatus({
          loading: false,
          success:
            result.message ||
            'Thank you! Your message has been sent successfully.',
          error: null,
        });
        setForm({ name: '', email: '', subject: '', phone: '', message: '' });
      } else {
        throw new Error(
          result.error ||
            'Unable to send message right now. Please try again later.'
        );
      }
    } catch (error) {
      setStatus({ loading: false, success: null, error: error.message });
    }
  };

  return (
    <div className='w-full rounded-2xl bg-white border border-[#e8e1d3] p-6 sm:p-8 shadow-[0_16px_34px_-22px_rgba(23,20,18,0.18)]'>
      <p className='text-[11px] font-semibold tracking-[0.16em] uppercase text-[#8a6518] mb-1.5'>
        Send a Message
      </p>
      <h2 className='font-heading font-bold text-2xl tracking-tight text-[#171412] mb-1.5'>
        Get in Touch
      </h2>
      <p className='text-sm text-[#615748] mb-6'>
        Share your product interest, bulk quantity, or custom requirements and our team will respond promptly.
      </p>

      <form className='space-y-4' onSubmit={handleSubmit} noValidate>
        <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
          <div>
            <label htmlFor='contact-name' className='block text-xs font-semibold text-[#3b352c] mb-1.5'>
              Your Name *
            </label>
            <input
              id='contact-name'
              type='text'
              name='name'
              value={form.name}
              onChange={handleChange}
              placeholder='Full name'
              className={INPUT_CLASS}
            />
            {errors.name && (
              <p className='text-red-600 text-xs mt-1'>{errors.name}</p>
            )}
          </div>

          <div>
            <label htmlFor='contact-email' className='block text-xs font-semibold text-[#3b352c] mb-1.5'>
              Email Address *
            </label>
            <input
              id='contact-email'
              type='email'
              name='email'
              value={form.email}
              onChange={handleChange}
              placeholder='you@example.com'
              className={INPUT_CLASS}
            />
            {errors.email && (
              <p className='text-red-600 text-xs mt-1'>{errors.email}</p>
            )}
          </div>
        </div>

        <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
          <div>
            <label htmlFor='contact-phone' className='block text-xs font-semibold text-[#3b352c] mb-1.5'>
              Phone Number
            </label>
            <input
              id='contact-phone'
              type='tel'
              name='phone'
              value={form.phone}
              onChange={handleChange}
              placeholder='+91 98745 25414'
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label htmlFor='contact-subject' className='block text-xs font-semibold text-[#3b352c] mb-1.5'>
              Subject
            </label>
            <input
              id='contact-subject'
              type='text'
              name='subject'
              value={form.subject}
              onChange={handleChange}
              placeholder='Wholesale, OEM, or product enquiry'
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div>
          <label htmlFor='contact-message' className='block text-xs font-semibold text-[#3b352c] mb-1.5'>
            Message *
          </label>
          <textarea
            id='contact-message'
            name='message'
            value={form.message}
            onChange={handleChange}
            placeholder='Tell us how we can help...'
            rows='5'
            className={`${INPUT_CLASS} resize-none`}
          />
          {errors.message && (
            <p className='text-red-600 text-xs mt-1'>{errors.message}</p>
          )}
        </div>

        <button
          type='submit'
          disabled={status.loading}
          className='w-full inline-flex items-center justify-center gap-2 bg-[#171412] hover:bg-[#2a2520] text-primary text-sm font-semibold py-3 px-6 rounded-lg transition-colors disabled:opacity-60 cursor-pointer'
        >
          <span>{status.loading ? 'Sending Message...' : 'Send Message'}</span>
          {!status.loading && <ArrowRight className='w-4 h-4' />}
        </button>

        {status.success && (
          <div className='flex items-start gap-2 rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-800'>
            <CheckCircle2 className='w-4 h-4 shrink-0 mt-0.5' />
            <span>{status.success}</span>
          </div>
        )}
        {status.error && (
          <div className='flex items-start gap-2 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800'>
            <AlertCircle className='w-4 h-4 shrink-0 mt-0.5' />
            <span>{status.error}</span>
          </div>
        )}
      </form>
    </div>
  );
};

export default ContactForm;
