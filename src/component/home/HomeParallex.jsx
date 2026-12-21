import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ParallaxImg } from '../../assets/home';

const HomeParallex = () => {
  return (
    <section
      aria-labelledby='wholesale-banner-heading'
      className='relative w-full h-[360px] sm:h-[400px] overflow-hidden bg-[#12100d]'
    >
      <img
        src={ParallaxImg}
        alt='Handcrafted genuine leather workshop banner'
        referrerPolicy='no-referrer'
        className='absolute inset-0 w-full h-full object-cover object-center opacity-50'
      />

      <div
        aria-hidden='true'
        className='absolute inset-0 bg-gradient-to-r from-[#12100d]/92 via-[#12100d]/72 to-[#12100d]/55'
      />
      <div
        aria-hidden='true'
        className='absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent'
      />
      <div
        aria-hidden='true'
        className='absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent'
      />

      <div className='relative z-10 h-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-center text-center'>
        <div className='max-w-2xl'>
          <p className='text-[11px] sm:text-xs font-semibold tracking-[0.2em] uppercase text-primary mb-3'>
            Wholesale &amp; Export Orders
          </p>
          <h2
            id='wholesale-banner-heading'
            className='font-heading font-bold text-2xl sm:text-4xl leading-[1.15] tracking-tight text-white [text-wrap:balance] mb-3'
          >
            Get Better Discounts on Bulk Leather Orders
          </h2>
          <p className='text-sm sm:text-[15px] text-stone-200/90 leading-relaxed mb-6'>
            Handcrafted excellence in every detail — tailored pricing for retail partners, corporate gifting, and international buyers.
          </p>
          <Link
            to='/contact'
            className='inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-primary hover:bg-secondary text-[#171412] font-semibold text-sm tracking-wide transition-colors whitespace-nowrap'
          >
            Request Wholesale Quote
            <ArrowRight className='w-4 h-4' />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default HomeParallex;
