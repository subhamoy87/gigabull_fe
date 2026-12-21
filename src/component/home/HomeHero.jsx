import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import heroWalletLifestyleImg from '../../assets/images/hero_slide_wallet_lifestyle_1797836245479.jpg';
import heroMensBriefcaseImg from '../../assets/images/hero_slide_mens_briefcase_1797836243956.jpg';
import heroLeatherJacketImg from '../../assets/images/hero_slide_leather_jacket_1797836970772.jpg';
import heroTravelDuffleImg from '../../assets/images/hero_slide_travel_duffle_1797836244332.jpg';
import heroWomensPurseImg from '../../assets/images/hero_slide_womens_purse_1797836968628.jpg';
import heroAtelierCraftImg from '../../assets/images/hero_slide_atelier_craft_1797836246160.jpg';

const SLIDE_INTERVAL_MS = 5500;

const SLIDES = [
  {
    src: heroWalletLifestyleImg,
    alt: 'Handcrafted chestnut leather bi-fold wallet on a dark walnut table beside a wristwatch and brass pen',
    eyebrow: 'Fine Small Goods',
    headline: 'Precision Stitched Everyday Wallets',
    subcopy:
      'Compact full-grain leather wallets built for clean organization, rich hand-feel, and lasting structure.',
    ctaLabel: "Explore Men's",
    ctaTo: '/mens-collection',
    objectPosition: 'object-[74%_bottom]',
  },
  {
    src: heroMensBriefcaseImg,
    alt: 'Gentleman in dark charcoal overcoat carrying a handcrafted espresso brown leather briefcase',
    eyebrow: 'Heritage Craftsmanship',
    headline: 'Crafted Leather for the Modern Carry',
    subcopy:
      'Full-grain hunter leather briefcases designed with precision stitching, durability, and timeless poise.',
    ctaLabel: "Explore Men's",
    ctaTo: '/mens-collection',
    objectPosition: 'object-[78%_60%]',
  },
  {
    src: heroLeatherJacketImg,
    alt: 'Tailored dark cognac full-grain lambskin leather jacket worn over a charcoal turtleneck in a stone alleyway',
    eyebrow: 'Leather Outerwear',
    headline: 'Tailored Jackets Built to Endure',
    subcopy:
      'Supple full-grain leather outerwear with refined quilting, antique brass zippers, and structured fit.',
    ctaLabel: "Explore Men's",
    ctaTo: '/mens-collection',
    objectPosition: 'object-[72%_25%]',
  },
  {
    src: heroTravelDuffleImg,
    alt: 'Cognac full-grain leather weekend duffle bag resting on a walnut bench in a warm hotel lounge',
    eyebrow: 'Travel & Weekenders',
    headline: 'Timeless Bags Built for Every Mile',
    subcopy:
      'Oil-tanned leather duffles and structured travel gear finished with antique brass hardware.',
    ctaLabel: "Explore Men's",
    ctaTo: '/mens-collection',
    objectPosition: 'object-[78%_center]',
  },
  {
    src: heroWomensPurseImg,
    alt: 'Burgundy and saddle-tan stitched leather ladies purse with brushed gold clasp on a travertine cafe table',
    eyebrow: "Women's Collection",
    headline: 'Refined Purses with Artisanal Poise',
    subcopy:
      'Supple stitched leather clutches and ladies purses accented with brushed gold hardware for everyday grace.',
    ctaLabel: "Explore Women's",
    ctaTo: '/womens-collection',
    objectPosition: 'object-[76%_center]',
  },
  {
    src: heroAtelierCraftImg,
    alt: 'Forest-green leather laptop sleeve, cognac cardholder, black belt, and artisan tools on an oak workbench',
    eyebrow: 'Handcrafted Atelier',
    headline: 'Small-Batch Detail in Every Stitch',
    subcopy:
      'Hand-finished laptop sleeves, cardholders, and daily leather essentials crafted to age richly.',
    ctaLabel: 'Shop Accessories',
    ctaTo: '/accessories',
    objectPosition: 'object-[75%_center]',
  },
];

const HomeHero = () => {
  const [index, setIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const goNext = useCallback(() => {
    setIndex((prev) => (prev + 1) % SLIDES.length);
  }, []);

  const goPrev = useCallback(() => {
    setIndex((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
  }, []);

  useEffect(() => {
    if (isPaused) return undefined;
    const interval = setInterval(goNext, SLIDE_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [isPaused, goNext]);

  const activeSlide = SLIDES[index];
  const slideNumber = String(index + 1).padStart(2, '0');
  const totalSlides = String(SLIDES.length).padStart(2, '0');

  return (
    <section
      aria-label='Featured leather collections slideshow'
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className='relative w-full h-[460px] sm:h-[500px] lg:h-[540px] xl:h-[580px] overflow-hidden bg-[#0f0d0b]'
    >
      {/* Layered Crossfade Background Slides (zero flash to black) */}
      {SLIDES.map((slide, slideIdx) => {
        const isActive = slideIdx === index;
        return (
          <motion.div
            key={slide.eyebrow}
            aria-hidden={!isActive}
            initial={false}
            animate={{
              opacity: isActive ? 1 : 0,
              scale: isActive ? 1.035 : 1.09,
            }}
            transition={{
              opacity: { duration: 0.85, ease: [0.16, 1, 0.3, 1] },
              scale: { duration: isActive ? 6 : 0.9, ease: 'easeOut' },
            }}
            className={`absolute inset-0 w-full h-full will-change-transform ${
              isActive ? 'z-[1]' : 'z-0'
            }`}
          >
            <img
              src={slide.src}
              alt={slide.alt}
              referrerPolicy='no-referrer'
              loading={slideIdx === 0 ? 'eager' : 'lazy'}
              decoding='async'
              fetchPriority={slideIdx === 0 ? 'high' : undefined}
              className={`w-full h-full object-cover ${slide.objectPosition}`}
            />
          </motion.div>
        );
      })}

      {/* Measured Editorial Gradient Scrims */}
      <div
        aria-hidden='true'
        className='absolute inset-0 z-10 bg-gradient-to-r from-[#0e0c0a]/88 via-[#0e0c0a]/42 to-transparent pointer-events-none'
      />
      <div
        aria-hidden='true'
        className='absolute inset-0 z-10 bg-gradient-to-t from-[#0e0c0a]/72 via-transparent to-[#0e0c0a]/15 pointer-events-none'
      />

      {/* Foreground Content + Bottom Controls */}
      <div className='relative z-20 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-full flex flex-col justify-between pt-12 pb-6 sm:pt-16 sm:pb-8'>
        {/* Slide Copy Block */}
        <div className='flex-1 flex items-center'>
          <div className='max-w-2xl'>
            <AnimatePresence mode='wait'>
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
              >
                <p className='flex items-center gap-3 text-xs sm:text-[13px] font-medium tracking-[0.18em] text-primary mb-4'>
                  <span
                    aria-hidden='true'
                    className='w-8 h-[1.5px] bg-primary inline-block'
                  />
                  <span>{activeSlide.eyebrow}</span>
                </p>

                <h1 className='font-heading font-bold text-3xl sm:text-5xl lg:text-[3.4rem] leading-[1.08] tracking-tight text-white mb-4 [text-wrap:balance]'>
                  {activeSlide.headline}
                </h1>

                <p className='font-sans text-sm sm:text-base lg:text-lg text-stone-200/95 leading-relaxed max-w-lg mb-7'>
                  {activeSlide.subcopy}
                </p>

                <div className='flex flex-wrap items-center gap-5'>
                  <Link
                    to={activeSlide.ctaTo}
                    className='inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-primary text-[#171412] hover:bg-secondary font-semibold text-sm tracking-wide whitespace-nowrap transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-[#0e0c0a]'
                  >
                    {activeSlide.ctaLabel}
                    <ArrowRight className='w-4 h-4' />
                  </Link>

                  <Link
                    to='/contact'
                    className='text-sm font-medium text-white/90 hover:text-primary underline underline-offset-4 decoration-white/40 hover:decoration-primary whitespace-nowrap transition-colors duration-200'
                  >
                    Request Wholesale Enquiry
                  </Link>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Bottom Slideshow Control Bar */}
        <div className='flex items-center justify-between gap-4 pt-5 border-t border-white/15'>
          {/* Left: Slide Progress Bars + Numeric Counter */}
          <div className='flex items-center gap-4'>
            <span className='text-xs font-medium text-stone-200 tabular-nums whitespace-nowrap'>
              <strong className='text-primary font-semibold'>{slideNumber}</strong>
              <span className='text-stone-400 mx-1'>/</span>
              <span>{totalSlides}</span>
            </span>

            <div
              className='flex items-center gap-2'
              role='tablist'
              aria-label='Select hero slide'
            >
              {SLIDES.map((slide, slideIdx) => {
                const isActive = slideIdx === index;
                return (
                  <button
                    key={slide.eyebrow}
                    type='button'
                    role='tab'
                    aria-selected={isActive}
                    aria-label={`Show slide ${slideIdx + 1}: ${slide.eyebrow}`}
                    onClick={() => setIndex(slideIdx)}
                    className={`relative h-1.5 rounded-full overflow-hidden bg-white/25 cursor-pointer transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                      isActive ? 'w-10' : 'w-[18px]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        key={`${index}-${isPaused}`}
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: isPaused ? 0.35 : 1 }}
                        transition={{
                          duration: isPaused ? 0.2 : SLIDE_INTERVAL_MS / 1000,
                          ease: 'linear',
                        }}
                        className='absolute inset-0 bg-primary origin-left'
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Quiet Quality Note + Prev/Next Controls */}
          <div className='flex items-center gap-4'>
            <span className='hidden md:inline text-xs text-stone-300 whitespace-nowrap'>
              100% Genuine Leather · Export Standard
            </span>

            <div className='flex items-center gap-2'>
              <button
                type='button'
                aria-label='Previous slide'
                onClick={goPrev}
                className='w-9 h-9 rounded-full border border-white/25 bg-black/35 backdrop-blur-sm text-white flex items-center justify-center hover:bg-primary hover:text-[#171412] hover:border-primary transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary'
              >
                <ChevronLeft className='w-4 h-4' />
              </button>
              <button
                type='button'
                aria-label='Next slide'
                onClick={goNext}
                className='w-9 h-9 rounded-full border border-white/25 bg-black/35 backdrop-blur-sm text-white flex items-center justify-center hover:bg-primary hover:text-[#171412] hover:border-primary transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary'
              >
                <ChevronRight className='w-4 h-4' />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HomeHero;
