import React from 'react';
import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function PageHero({
  image,
  imageAlt = '',
  eyebrow,
  title,
  subtitle,
  breadcrumbLabel,
  compact = false,
  actions = null,
}) {
  return (
    <section
      className={`relative w-full overflow-hidden bg-[#12100d] ${
        compact
          ? 'min-h-[230px] sm:min-h-[270px] lg:min-h-[290px]'
          : 'min-h-[270px] sm:min-h-[330px] lg:min-h-[360px]'
      } flex items-end`}
    >
      {image && (
        <img
          src={image}
          alt={imageAlt || title}
          referrerPolicy='no-referrer'
          className='absolute inset-0 w-full h-full object-cover object-center opacity-95'
        />
      )}

      {/* Subtle left-weighted scrim to keep copy crisp without darkening the photography */}
      <div
        aria-hidden='true'
        className='absolute inset-0 bg-gradient-to-r from-[#12100d]/76 via-[#12100d]/32 to-transparent'
      />
      <div
        aria-hidden='true'
        className='absolute inset-0 bg-gradient-to-t from-[#12100d]/38 via-transparent to-transparent'
      />
      <div
        aria-hidden='true'
        className='absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-primary/60 via-primary/20 to-transparent'
      />

      <div className='relative z-10 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-8 sm:pt-12 sm:pb-10'>
        <nav
          aria-label='Breadcrumb'
          className='flex items-center gap-1.5 text-xs text-stone-300/90 mb-3'
        >
          <Link
            to='/'
            className='hover:text-primary transition-colors whitespace-nowrap'
          >
            Home
          </Link>
          <ChevronRight className='w-3.5 h-3.5 text-stone-500 shrink-0' />
          <span className='text-primary font-medium truncate'>
            {breadcrumbLabel || title}
          </span>
        </nav>

        <div className='flex flex-col md:flex-row md:items-end justify-between gap-4'>
          <div className='max-w-2xl'>
            {eyebrow && (
              <p className='text-[11px] sm:text-xs font-semibold tracking-[0.18em] uppercase text-primary mb-2'>
                {eyebrow}
              </p>
            )}
            <h1 className='font-heading font-bold text-2xl sm:text-3xl lg:text-4xl leading-[1.15] tracking-tight text-white [text-wrap:balance]'>
              {title}
            </h1>
            {subtitle && (
              <p className='text-sm sm:text-[15px] text-stone-200/90 leading-relaxed mt-2.5 max-w-xl'>
                {subtitle}
              </p>
            )}
          </div>

          {actions && <div className='shrink-0'>{actions}</div>}
        </div>
      </div>
    </section>
  );
}
