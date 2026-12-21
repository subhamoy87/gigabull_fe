import React from 'react';
import { ArrowRight, MapPin, Phone, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSiteData } from '../../context/SiteDataContext';

const DEFAULT_ADDRESS =
  'P-68, Sector-A, Metropolitan Co-Operative Housing Society Ltd., Canal South Road, Kolkata – 700105';
const DEFAULT_PHONE = '+91-98745-25414';
const DEFAULT_EMAIL = 'admin@gigabull.in';

const Footer = () => {
  const { company, contact } = useSiteData();

  const address = contact?.address || DEFAULT_ADDRESS;
  const phone = contact?.phone || DEFAULT_PHONE;
  const email = contact?.email || DEFAULT_EMAIL;
  const cleanPhone = phone.replace(/[^0-9+]/g, '');

  return (
    <footer className='bg-[#12100d] text-white border-t border-primary/20'>
      <div className='max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8'>
        {/* Brand + CTA */}
        <div className='space-y-4 lg:col-span-3'>
          <Link to='/' className='inline-flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm'>
            {company.logoUrl ? (
              <img
                src={company.logoUrl}
                alt={company.brandName || 'Gigabull'}
                className='max-h-12 sm:max-h-14 object-contain'
              />
            ) : (
              <span className='font-heading font-bold text-2xl tracking-[0.12em] text-primary'>
                {company.brandName || 'GIGABULL'}
              </span>
            )}
          </Link>
          <p className='text-sm text-stone-300 leading-relaxed max-w-xs'>
            Handcrafted genuine leather goods built for durability, refined style, and global export standards.
          </p>
          <Link
            to='/contact'
            className='inline-flex items-center gap-2 bg-primary text-[#171412] font-semibold text-sm px-5 py-2.5 rounded-lg hover:bg-secondary transition-colors whitespace-nowrap'
          >
            Send Enquiry
            <ArrowRight className='w-4 h-4' />
          </Link>
        </div>

        {/* Categories */}
        <div className='space-y-3 lg:col-span-2'>
          <h3 className='font-heading text-primary font-semibold text-xs uppercase tracking-[0.16em]'>
            Categories
          </h3>
          <ul className='space-y-2.5 text-sm text-stone-300'>
            <li>
              <Link to='/mens-collection' className='hover:text-primary transition-colors'>
                Men’s Collection
              </Link>
            </li>
            <li>
              <Link to='/womens-collection' className='hover:text-primary transition-colors'>
                Women’s Collection
              </Link>
            </li>
            <li>
              <Link to='/accessories' className='hover:text-primary transition-colors'>
                Accessories
              </Link>
            </li>
            <li>
              <Link to='/brochure' className='hover:text-primary transition-colors'>
                Product Brochure
              </Link>
            </li>
            <li>
              <Link to='/certificate' className='hover:text-primary transition-colors'>
                RCMC Certificate
              </Link>
            </li>
          </ul>
        </div>

        {/* Quick Links */}
        <div className='space-y-3 lg:col-span-3'>
          <h3 className='font-heading text-primary font-semibold text-xs uppercase tracking-[0.16em]'>
            Quick Links
          </h3>
          <ul className='space-y-2.5 text-sm text-stone-300'>
            <li>
              <Link to='/about' className='hover:text-primary transition-colors'>
                About Us
              </Link>
            </li>
            <li>
              <Link to='/faq' className='hover:text-primary transition-colors'>
                FAQs
              </Link>
            </li>
            <li>
              <Link to='/terms' className='hover:text-primary transition-colors'>
                Terms and Conditions
              </Link>
            </li>
            <li>
              <Link to='/privacy' className='hover:text-primary transition-colors'>
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link to='/return' className='hover:text-primary transition-colors'>
                Return and Exchange Policy
              </Link>
            </li>
            <li>
              <Link to='/shipping' className='hover:text-primary transition-colors'>
                Shipping &amp; Delivery
              </Link>
            </li>
          </ul>
        </div>

        {/* Reach Us */}
        <div className='rounded-2xl bg-[#1a1613] border border-white/10 p-5 sm:p-6 space-y-3.5 md:col-span-2 lg:col-span-4'>
          <h3 className='font-heading text-primary font-semibold text-xs uppercase tracking-[0.16em]'>
            Reach Us
          </h3>
          <div className='space-y-3 text-sm text-stone-300'>
            <div className='flex items-start gap-3'>
              <MapPin size={17} className='shrink-0 text-primary mt-0.5' />
              <p className='whitespace-pre-line leading-relaxed'>{address}</p>
            </div>
            <div className='flex items-center gap-3'>
              <Phone size={17} className='text-primary shrink-0' />
              <a
                href={`tel:${cleanPhone}`}
                className='hover:text-primary transition-colors tabular-nums'
              >
                {phone}
              </a>
            </div>
            <div className='flex items-center gap-3'>
              <Mail size={17} className='text-primary shrink-0' />
              <a
                href={`mailto:${email}`}
                className='hover:text-primary transition-colors break-all'
              >
                {email}
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className='border-t border-white/10 py-4 px-4 text-center text-xs sm:text-sm text-stone-400'>
        <p>© 2026 Gigabull India. All rights reserved. Created with ❤️ in India.</p>
        {/*
        <p>
          Developed By{' '}
          <a href='https://dhigrowth.com' target='_blank' rel='noopener noreferrer' className='hover:text-primary underline transition'>
            DhiGrowth
          </a>
        </p>
        */}
      </div>
    </footer>
  );
};

export default Footer;
