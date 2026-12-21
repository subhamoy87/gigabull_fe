import React from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const QUICK_LINKS = [
  { label: "Men's Collection", to: '/mens-collection' },
  { label: "Women's Collection", to: '/womens-collection' },
  { label: 'Accessories', to: '/accessories' },
];

export default function NotFoundPage() {
  return (
    <section className='bg-ivory py-20 sm:py-28 px-4'>
      <div className='max-w-xl mx-auto text-center rounded-2xl bg-white border border-[#e8e1d3] p-8 sm:p-12 shadow-[0_18px_38px_-22px_rgba(23,20,18,0.18)]'>
        <p className='text-[11px] font-semibold tracking-[0.2em] uppercase text-[#8a6518] mb-2 tabular-nums'>
          Error 404
        </p>
        <h1 className='font-heading font-bold text-3xl sm:text-4xl tracking-tight text-[#171412] [text-wrap:balance] mb-3'>
          Page Not Found
        </h1>
        <p className='text-sm sm:text-[15px] text-[#595043] leading-relaxed mb-7'>
          The page you&apos;re looking for may have moved or no longer exists. Explore our genuine leather collections below.
        </p>

        <div className='flex flex-wrap items-center justify-center gap-3 mb-7'>
          <Link
            to='/'
            className='inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#171412] hover:bg-[#2a2520] text-primary text-sm font-semibold transition-colors'
          >
            <ArrowLeft className='w-4 h-4' />
            Back to Home
          </Link>
          <Link
            to='/contact'
            className='inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-primary hover:bg-secondary text-[#171412] text-sm font-semibold transition-colors'
          >
            Contact Us
            <ArrowRight className='w-4 h-4' />
          </Link>
        </div>

        <div className='pt-5 border-t border-[#ece4d5] flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs sm:text-sm'>
          {QUICK_LINKS.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className='font-medium text-[#595043] hover:text-[#8a6518] transition-colors'
            >
              {item.label}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
