import {
  Facebook,
  Instagram,
  Youtube,
  Menu,
  X,
  Mail,
  Phone,
  ArrowRight,
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Link, useLocation } from 'react-router-dom';
import { useSiteData } from '../../context/SiteDataContext';

const NAV_ITEMS = [
  { name: 'Home', to: '/' },
  { name: "Men's", to: '/mens-collection' },
  { name: "Women's", to: '/womens-collection' },
  { name: 'Accessories', to: '/accessories' },
  { name: 'About', to: '/about' },
  { name: 'FAQs', to: '/faq' },
  { name: 'Certificate', to: '/certificate' },
  { name: 'Brochure', to: '/brochure' },
  { name: 'Contact', to: '/contact' },
];

export default function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const { company, contact } = useSiteData();
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 12);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  const email = contact.email || 'admin@gigabull.in';
  const phone = contact.phone || '+91-98745-25414';
  const cleanPhone = phone.replace(/[^0-9+]/g, '');

  const isRouteActive = (to) => {
    if (to === '/') return location.pathname === '/';
    return location.pathname.startsWith(to);
  };

  return (
    <header className='w-full sticky top-0 z-50'>
      {/* Slim Brand Endorsement Strip (Mobile — Google Business Profile clarity) */}
      <div className='md:hidden bg-[#0f0d0b] border-b border-white/10'>
        <Link
          to='/about'
          className='h-7 px-3 flex items-center justify-center gap-1.5 text-[11px] tracking-[0.04em] text-stone-300 hover:text-stone-100 transition-colors'
        >
          <span>A Brand of</span>
          <span className='font-semibold text-primary whitespace-nowrap'>
            Shivansh International
          </span>
        </Link>
      </div>

      {/* Slim Utility Contact & Parent Brand Bar (Desktop) */}
      <div className='hidden md:block bg-[#0f0d0b] border-b border-white/10'>
        <div className='max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-8 flex items-center justify-between gap-4'>
          <div className='flex items-center gap-4 text-xs text-stone-300 min-w-0'>
            <Link
              to='/about'
              className='inline-flex items-center gap-1.5 text-[11px] tracking-[0.05em] text-stone-300 hover:text-white transition-colors whitespace-nowrap shrink-0'
            >
              <span>A Brand of</span>
              <span className='font-semibold text-primary'>
                Shivansh International
              </span>
            </Link>
            <span aria-hidden='true' className='text-white/20 hidden md:inline'>
              |
            </span>
            <a
              href={`mailto:${email}`}
              className='hidden md:inline-flex items-center gap-1.5 hover:text-primary transition-colors whitespace-nowrap shrink-0'
            >
              <Mail className='w-3.5 h-3.5 text-primary' />
              <span>{email}</span>
            </a>
            <span aria-hidden='true' className='text-white/20 hidden lg:inline'>
              |
            </span>
            <a
              href={`tel:${cleanPhone}`}
              className='hidden lg:inline-flex items-center gap-1.5 hover:text-primary transition-colors whitespace-nowrap shrink-0 tabular-nums'
            >
              <Phone className='w-3.5 h-3.5 text-primary' />
              <span>{phone}</span>
            </a>
          </div>

          <div className='flex items-center gap-4 text-stone-300 shrink-0'>
            <span className='text-[11px] tracking-[0.06em] text-stone-400 hidden xl:inline whitespace-nowrap'>
              Genuine Leather · Worldwide Export
            </span>
            <div className='flex items-center gap-3'>
              <a
                href={contact.facebook || 'https://www.facebook.com/gigabullindia'}
                target='_blank'
                rel='noopener noreferrer'
                aria-label='Gigabull on Facebook'
                className='hover:text-primary transition-colors'
              >
                <Facebook className='w-3.5 h-3.5' />
              </a>
              <a
                href={contact.instagram || 'https://www.instagram.com/gigabullindia'}
                target='_blank'
                rel='noopener noreferrer'
                aria-label='Gigabull on Instagram'
                className='hover:text-primary transition-colors'
              >
                <Instagram className='w-3.5 h-3.5' />
              </a>
              <a
                href='https://www.youtube.com/@gigabullindia'
                target='_blank'
                rel='noopener noreferrer'
                aria-label='Gigabull on YouTube'
                className='hover:text-primary transition-colors'
              >
                <Youtube className='w-3.5 h-3.5' />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Main Obsidian Navigation Bar */}
      <div
        className={`bg-[#171412]/95 backdrop-blur-md border-b transition-shadow duration-200 ${
          isScrolled
            ? 'border-primary/25 shadow-[0_10px_30px_-15px_rgba(0,0,0,0.65)]'
            : 'border-white/10'
        }`}
      >
        <div className='max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 lg:gap-6'>
          {/* Zone 1: Brand Wordmark / Logo */}
          <Link
            to='/'
            className='inline-flex items-center shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm'
          >
            {company.logoUrl ? (
              <img
                src={company.logoUrl}
                alt={company.brandName || 'GIGABULL'}
                className='max-h-10 md:max-h-11 object-contain'
              />
            ) : (
              <span className='font-heading text-xl font-bold text-primary tracking-[0.12em] whitespace-nowrap'>
                {company.brandName || 'GIGABULL'}
              </span>
            )}
          </Link>

          {/* Zone 2: Desktop Single-Row Navigation */}
          <nav
            aria-label='Primary navigation'
            className='hidden lg:flex items-center gap-5 xl:gap-7'
          >
            {NAV_ITEMS.map((item) => {
              const active = isRouteActive(item.to);
              return (
                <Link
                  key={item.name}
                  to={item.to}
                  className={`relative py-1.5 text-[13px] font-medium tracking-[0.03em] whitespace-nowrap shrink-0 transition-colors duration-200 focus-visible:outline-none focus-visible:text-primary ${
                    active
                      ? 'text-primary'
                      : 'text-stone-200 hover:text-primary'
                  }`}
                >
                  {item.name}
                  <span
                    aria-hidden='true'
                    className={`absolute left-0 right-0 -bottom-0.5 h-[2px] bg-primary transition-transform duration-200 origin-left ${
                      active ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                </Link>
              );
            })}
          </nav>

          {/* Zone 3: Tablet Nav (compact) + Primary Enquiry CTA + Mobile Menu */}
          <div className='flex items-center gap-3 shrink-0'>
            <Link
              to='/contact'
              className='hidden md:inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-[#171412] hover:bg-secondary text-xs font-semibold tracking-wide whitespace-nowrap shrink-0 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-[#171412]'
            >
              Send Enquiry
              <ArrowRight className='w-3.5 h-3.5' />
            </Link>

            <button
              type='button'
              aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={isMobileMenuOpen}
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              className='lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-white/15 text-stone-100 hover:text-primary hover:border-primary/40 transition-colors cursor-pointer'
            >
              {isMobileMenuOpen ? (
                <X className='w-5 h-5' />
              ) : (
                <Menu className='w-5 h-5' />
              )}
            </button>
          </div>
        </div>

        {/* Tablet & Mobile Slide-Down Drawer */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className='lg:hidden overflow-hidden bg-[#141210] border-t border-white/10'
            >
              <nav aria-label='Mobile navigation' className='px-4 py-3'>
                <ul className='flex flex-col divide-y divide-white/10'>
                  {NAV_ITEMS.map((item) => {
                    const active = isRouteActive(item.to);
                    return (
                      <li key={item.name}>
                        <Link
                          to={item.to}
                          onClick={() => setIsMobileMenuOpen(false)}
                          className={`flex items-center justify-between py-3 text-sm font-medium transition-colors ${
                            active
                              ? 'text-primary'
                              : 'text-stone-200 hover:text-primary'
                          }`}
                        >
                          <span>{item.name}</span>
                          {active && (
                            <span className='text-[11px] font-semibold text-primary/90'>
                              Current
                            </span>
                          )}
                        </Link>
                      </li>
                    );
                  })}
                </ul>

                <div className='mt-4 pt-3 border-t border-white/10 flex flex-col gap-2.5 text-xs text-stone-300 md:hidden'>
                  <a
                    href={`mailto:${email}`}
                    className='inline-flex items-center gap-2 hover:text-primary transition-colors'
                  >
                    <Mail className='w-4 h-4 text-primary' />
                    <span>{email}</span>
                  </a>
                  <a
                    href={`tel:${cleanPhone}`}
                    className='inline-flex items-center gap-2 hover:text-primary transition-colors tabular-nums'
                  >
                    <Phone className='w-4 h-4 text-primary' />
                    <span>{phone}</span>
                  </a>
                  <Link
                    to='/contact'
                    onClick={() => setIsMobileMenuOpen(false)}
                    className='mt-2 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-primary text-[#171412] font-semibold text-sm'
                  >
                    Send Enquiry
                    <ArrowRight className='w-4 h-4' />
                  </Link>
                </div>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
