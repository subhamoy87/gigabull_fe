import React from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSiteData } from '../../context/SiteDataContext';
import mensCampaignImg from '../../assets/images/cat_mens_luxury_1797833592848.jpg';
import womensCampaignImg from '../../assets/images/cat_womens_luxury_1797833595707.jpg';
import accessoriesCampaignImg from '../../assets/images/cat_accessories_luxury_1797833593499.jpg';

const CRAFTSMANSHIP_POINTS = [
  { label: 'Full-Grain Genuine Leather', detail: 'Sourced for lasting patina' },
  { label: 'Handcrafted Finish', detail: 'Reinforced saddle stitching' },
  { label: 'RFID-Safe Wallets', detail: 'Built-in card protection' },
  { label: 'Global Export Quality', detail: 'Trusted worldwide since launch' },
];

const HomeCategories = () => {
  const { productsData } = useSiteData();

  const getProductCount = (categoryKey) => {
    const match = (productsData || []).find(
      (cat) => cat.category === categoryKey
    );
    return Array.isArray(match?.products) ? match.products.length : 0;
  };

  const mensCount = getProductCount("Men's Collection");
  const womensCount = getProductCount("Women's Collection");
  const accessoriesCount = getProductCount('Accessories');

  return (
    <section
      aria-labelledby='categories-heading'
      className='relative bg-ivory pt-8 sm:pt-10 pb-8 sm:pb-10'
    >
      <div className='max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8'>
        {/* Compact Header Strip */}
        <div className='flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1.5 mb-5'>
          <div className='flex flex-wrap items-baseline gap-x-3 gap-y-0.5'>
            <h2
              id='categories-heading'
              className='font-heading font-bold text-2xl sm:text-3xl lg:text-[2rem] tracking-tight text-[#171412] [text-wrap:balance]'
            >
              Our Categories
            </h2>
            <span aria-hidden='true' className='hidden sm:inline text-[#b8a989]'>
              —
            </span>
            <p className='text-sm sm:text-[15px] text-[#595043]'>
              Handcrafted leather essentials for work, travel, and everyday carry.
            </p>
          </div>
        </div>

        {/* Full-Bleed Asymmetric Editorial Mosaic */}
        <div className='grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-4'>
          {/* Featured Left Card: Men's Collection */}
          <Link
            to='/mens-collection'
            className='
              group relative lg:col-span-7 overflow-hidden rounded-xl bg-[#171412]
              aspect-[3/2] lg:aspect-auto lg:h-[470px] xl:h-[510px]
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-ivory
            '
          >
            <img
              src={mensCampaignImg}
              alt="Gigabull Men's leather briefcase, wallet, and belt collection"
              referrerPolicy='no-referrer'
              className='
                absolute inset-0 w-full h-full object-cover object-center
                transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]
                group-hover:scale-[1.045]
                motion-reduce:transition-none motion-reduce:group-hover:scale-100
              '
            />
            <div
              aria-hidden='true'
              className='absolute inset-0 bg-gradient-to-t from-[#12100d]/90 via-[#12100d]/35 to-transparent'
            />
            <div
              aria-hidden='true'
              className='absolute inset-0 ring-1 ring-inset ring-white/10 rounded-xl pointer-events-none'
            />

            <div className='relative z-10 h-full flex flex-col justify-end p-5 sm:p-7 lg:p-8'>
              <div className='flex items-center gap-2 text-xs sm:text-[13px] font-medium text-stone-200 mb-1.5 tabular-nums'>
                <span className='text-primary font-semibold'>01</span>
                <span aria-hidden='true' className='text-stone-400'>
                  ·
                </span>
                <span>Work &amp; Travel</span>
                {mensCount > 0 && (
                  <>
                    <span aria-hidden='true' className='text-stone-400'>
                      ·
                    </span>
                    <span>
                      {mensCount} {mensCount === 1 ? 'Piece' : 'Pieces'}
                    </span>
                  </>
                )}
              </div>

              <h3 className='font-heading font-bold text-2xl sm:text-3xl lg:text-[2.15rem] leading-[1.12] tracking-tight text-white mb-2 [text-wrap:balance]'>
                Men&apos;s Collection
              </h3>

              <p className='text-sm sm:text-[15px] text-stone-200/95 max-w-md mb-4 sm:mb-5 leading-snug'>
                Full-grain briefcases, hunter-leather bags, belts, and RFID-safe wallets built to age with character.
              </p>

              <span className='inline-flex items-center gap-2 w-fit px-5 py-2.5 rounded-lg bg-primary text-[#171412] font-semibold text-sm tracking-wide whitespace-nowrap transition-colors duration-200 group-hover:bg-secondary'>
                Explore Men&apos;s
                <ArrowRight className='w-4 h-4 transition-transform duration-200 group-hover:translate-x-1' />
              </span>
            </div>
          </Link>

          {/* Right Stacked Duo: Women's Collection + Accessories */}
          <div className='lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 lg:grid-rows-2 gap-3.5 sm:gap-4 lg:h-[470px] xl:h-[510px]'>
            {/* Top Right: Women's Collection */}
            <Link
              to='/womens-collection'
              className='
                group relative overflow-hidden rounded-xl bg-[#171412]
                aspect-[16/9] lg:aspect-auto lg:h-full
                focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-ivory
              '
            >
              <img
                src={womensCampaignImg}
                alt="Gigabull Women's leather handbag and clutch wallet collection"
                referrerPolicy='no-referrer'
                className='
                  absolute inset-0 w-full h-full object-cover object-center
                  transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]
                  group-hover:scale-[1.05]
                  motion-reduce:transition-none motion-reduce:group-hover:scale-100
                '
              />
              <div
                aria-hidden='true'
                className='absolute inset-0 bg-gradient-to-t from-[#12100d]/90 via-[#12100d]/35 to-transparent'
              />
              <div
                aria-hidden='true'
                className='absolute inset-0 ring-1 ring-inset ring-white/10 rounded-xl pointer-events-none'
              />

              <div className='relative z-10 h-full flex flex-col justify-end p-5 sm:p-6'>
                <div className='flex items-end justify-between gap-4'>
                  <div>
                    <div className='flex items-center gap-2 text-xs font-medium text-stone-200 mb-1 tabular-nums'>
                      <span className='text-primary font-semibold'>02</span>
                      <span aria-hidden='true' className='text-stone-400'>
                        ·
                      </span>
                      <span>Artisanal Elegance</span>
                      {womensCount > 0 && (
                        <>
                          <span aria-hidden='true' className='text-stone-400'>
                            ·
                          </span>
                          <span>
                            {womensCount} {womensCount === 1 ? 'Piece' : 'Pieces'}
                          </span>
                        </>
                      )}
                    </div>
                    <h3 className='font-heading font-bold text-xl sm:text-2xl tracking-tight text-white mb-1'>
                      Women&apos;s Collection
                    </h3>
                    <p className='text-xs sm:text-sm text-stone-200/90 leading-snug max-w-xs'>
                      Sculpted totes, hand-painted bags, and refined wallets.
                    </p>
                  </div>

                  <span
                    aria-hidden='true'
                    className='
                      w-10 h-10 rounded-full shrink-0 flex items-center justify-center
                      bg-primary text-[#171412]
                      transition-transform duration-200 group-hover:scale-105
                    '
                  >
                    <ArrowUpRight className='w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5' />
                  </span>
                </div>
              </div>
            </Link>

            {/* Bottom Right: Accessories */}
            <Link
              to='/accessories'
              className='
                group relative overflow-hidden rounded-xl bg-[#171412]
                aspect-[16/9] lg:aspect-auto lg:h-full
                focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-ivory
              '
            >
              <img
                src={accessoriesCampaignImg}
                alt='Gigabull leather laptop sleeve, belt, cardholder, and accessories'
                referrerPolicy='no-referrer'
                className='
                  absolute inset-0 w-full h-full object-cover object-center
                  transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]
                  group-hover:scale-[1.05]
                  motion-reduce:transition-none motion-reduce:group-hover:scale-100
                '
              />
              <div
                aria-hidden='true'
                className='absolute inset-0 bg-gradient-to-t from-[#12100d]/90 via-[#12100d]/35 to-transparent'
              />
              <div
                aria-hidden='true'
                className='absolute inset-0 ring-1 ring-inset ring-white/10 rounded-xl pointer-events-none'
              />

              <div className='relative z-10 h-full flex flex-col justify-end p-5 sm:p-6'>
                <div className='flex items-end justify-between gap-4'>
                  <div>
                    <div className='flex items-center gap-2 text-xs font-medium text-stone-200 mb-1 tabular-nums'>
                      <span className='text-primary font-semibold'>03</span>
                      <span aria-hidden='true' className='text-stone-400'>
                        ·
                      </span>
                      <span>Everyday Essentials</span>
                      {accessoriesCount > 0 && (
                        <>
                          <span aria-hidden='true' className='text-stone-400'>
                            ·
                          </span>
                          <span>
                            {accessoriesCount}{' '}
                            {accessoriesCount === 1 ? 'Piece' : 'Pieces'}
                          </span>
                        </>
                      )}
                    </div>
                    <h3 className='font-heading font-bold text-xl sm:text-2xl tracking-tight text-white mb-1'>
                      Accessories
                    </h3>
                    <p className='text-xs sm:text-sm text-stone-200/90 leading-snug max-w-xs'>
                      Laptop sleeves, backpacks, belts, and slim cardholders.
                    </p>
                  </div>

                  <span
                    aria-hidden='true'
                    className='
                      w-10 h-10 rounded-full shrink-0 flex items-center justify-center
                      bg-primary text-[#171412]
                      transition-transform duration-200 group-hover:scale-105
                    '
                  >
                    <ArrowUpRight className='w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5' />
                  </span>
                </div>
              </div>
            </Link>
          </div>
        </div>

        {/* Sleek Craftsmanship Strip */}
        <div className='mt-3.5 sm:mt-4 rounded-xl bg-[#171412] text-white px-5 sm:px-6 py-4 grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-0 lg:divide-x lg:divide-white/15'>
          {CRAFTSMANSHIP_POINTS.map(({ label, detail }) => (
            <div key={label} className='lg:px-6 lg:first:pl-2 lg:last:pr-2'>
              <p className='text-sm font-semibold text-primary leading-tight'>
                {label}
              </p>
              <p className='text-xs text-stone-300 mt-0.5'>{detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HomeCategories;
