import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import { useSiteData } from '../../context/SiteDataContext';

const AdminLogin = () => {
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login, company } = useSiteData();
  const navigate = useNavigate();

  const brandName = company?.brandName || 'Gigabull';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!password.trim()) {
      setError('Please enter your administrator password.');
      return;
    }

    setIsSubmitting(true);
    try {
      const success = await login(password, rememberMe);
      if (success) {
        try {
          sessionStorage.setItem('gigabull_admin_active_tab', 'overview');
        } catch {
          // Ignore storage restrictions
        }
      } else {
        setError('Invalid password. Please check your credentials and try again.');
      }
    } catch {
      setError('Unable to verify credentials right now. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className='min-h-screen w-full bg-ivory text-[#171412] font-sans flex flex-col items-center justify-center px-4 py-12 relative overflow-hidden'>
      {/* Subtle warm ambient backdrop */}
      <div
        aria-hidden='true'
        className='pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[680px] h-[420px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(245,199,63,0.12)_0%,rgba(252,249,241,0)_70%)]'
      />

      <main className='relative z-10 w-full max-w-[420px]'>
        <div className='bg-white border border-[#e8e1d3] rounded-2xl p-8 sm:p-10 shadow-[0_24px_60px_-28px_rgba(23,20,18,0.16)]'>
          {/* Centered Brand Header */}
          <div className='flex flex-col items-center text-center mb-8'>
            <div className='w-14 h-14 rounded-2xl bg-[#171412] text-primary flex items-center justify-center shadow-[0_12px_28px_-12px_rgba(23,20,18,0.45)] mb-5'>
              <ShieldCheck className='w-7 h-7 stroke-[2]' />
            </div>

            <h1 className='font-heading font-bold text-2xl sm:text-[26px] tracking-tight text-[#171412]'>
              {brandName} Admin
            </h1>
            <p className='text-xs font-semibold text-[#8a6518] mt-1.5'>
              by Shivansh International
            </p>
            <p className='text-xs sm:text-[13px] text-[#6d6252] leading-relaxed mt-3 max-w-[300px]'>
              Sign in to manage products, branding, and official documents.
            </p>
          </div>

          {/* Clean Light Login Form */}
          <form onSubmit={handleSubmit} className='space-y-5' noValidate>
            <div>
              <label
                htmlFor='admin-password-input'
                className='block text-xs font-semibold text-[#3b352c] mb-2'
              >
                Admin Password
              </label>
              <div className='relative'>
                <Lock className='w-4 h-4 text-[#8c7e68] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none' />
                <input
                  id='admin-password-input'
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder='Enter admin password'
                  autoComplete='current-password'
                  autoFocus
                  disabled={isSubmitting}
                  className='w-full pl-10 pr-11 py-3 rounded-xl bg-[#faf8f3] border border-[#e3d9c5] text-sm text-[#171412] placeholder:text-[#968972] focus:outline-none focus:bg-white focus:border-[#171412] focus:ring-2 focus:ring-primary/35 transition-colors disabled:opacity-60'
                />
                <button
                  type='button'
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className='absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#7d705c] hover:text-[#171412] transition-colors cursor-pointer'
                >
                  {showPassword ? (
                    <EyeOff className='w-4 h-4' />
                  ) : (
                    <Eye className='w-4 h-4' />
                  )}
                </button>
              </div>
            </div>

            <label
              htmlFor='admin-remember-me'
              className='flex items-center gap-2.5 text-xs text-[#595043] select-none cursor-pointer w-fit'
            >
              <input
                id='admin-remember-me'
                type='checkbox'
                checked={rememberMe}
                disabled={isSubmitting}
                onChange={(e) => setRememberMe(e.target.checked)}
                className='w-4 h-4 rounded accent-[#171412] border border-[#cfc3ad] cursor-pointer'
              />
              <span>Keep me signed in on this device</span>
            </label>

            {error && (
              <div
                role='alert'
                className='flex items-start gap-2.5 px-3.5 py-2.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 leading-relaxed'
              >
                <AlertCircle className='w-4 h-4 text-red-600 shrink-0 mt-0.5' />
                <span>{error}</span>
              </div>
            )}

            <button
              type='submit'
              disabled={isSubmitting}
              className='w-full py-3.5 px-5 rounded-xl bg-[#171412] hover:bg-[#2a2520] text-primary font-semibold text-sm flex items-center justify-center gap-2 transition-colors shadow-[0_12px_24px_-12px_rgba(23,20,18,0.4)] disabled:opacity-70 cursor-pointer'
            >
              {isSubmitting ? (
                <>
                  <Loader2 className='w-4 h-4 animate-spin' />
                  Signing In...
                </>
              ) : (
                <>
                  Sign In as Administrator
                  <ArrowRight className='w-4 h-4' />
                </>
              )}
            </button>
          </form>

          {/* Quiet Card Footer */}
          <div className='mt-7 pt-5 border-t border-[#efe9dc] text-center text-[11px] text-[#7d705c]'>
            Protected Session
            <span className='mx-2' aria-hidden='true'>
              ·
            </span>
            {brandName} India
          </div>
        </div>

        {/* Return Link */}
        <div className='text-center mt-5'>
          <button
            type='button'
            onClick={() => navigate('/')}
            className='inline-flex items-center gap-1.5 text-xs font-medium text-[#6d6252] hover:text-[#171412] transition-colors cursor-pointer'
          >
            <ArrowLeft className='w-3.5 h-3.5' />
            Return to Storefront
          </button>
        </div>
      </main>
    </div>
  );
};

export default AdminLogin;
