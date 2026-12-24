import React, { useMemo, useState } from 'react';
import { ArrowRight, ArrowUpRight, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSiteData } from '../../context/SiteDataContext';
import { sortFeaturedProducts } from '../../utils/featuredOrder';

const FILTER_TABS = [
  { key: 'featured', label: 'Featured', route: '/mens-collection', ctaLabel: 'Browse All Collections' },
  { key: "Men's Collection", label: "Men's", route: '/mens-collection', ctaLabel: "View Men's Collection" },
  { key: "Women's Collection", label: "Women's", route: '/womens-collection', ctaLabel: "View Women's Collection" },
  { key: 'Accessories', label: 'Accessories', route: '/accessories', ctaLabel: 'View Accessories' },
];

export default function HomeProductsShowcase() {
  const { productsData, featuredOrder } = useSiteData();
  const [activeFilter, setActiveFilter] = useState('featured');
  const [failedImages, setFailedImages] = useState({});

  const allProducts = useMemo(
    () =>
      (productsData || []).flatMap((cat) =>
        (cat.products || []).map((p) => ({ ...p, categoryName: cat.category }))
      ),
    [productsData]
  );

  const displayedProducts = useMemo(() => {
    const sortByPriority = (items) => {
      const showcase = sortFeaturedProducts(
        items.filter((p) => p.isShowcase),
        featuredOrder
      );
      const model = items.filter((p) => !p.isShowcase && p.isModelImage);
      const rest = items.filter((p) => !p.isShowcase && !p.isModelImage);
      return [...showcase, ...model, ...rest];
    };

    if (activeFilter === 'featured') {
      const showcase = allProducts.filter((p) => p.isShowcase);
      if (showcase.length > 0) {
        return sortFeaturedProducts(showcase, featuredOrder);
      }
      const modelImages = allProducts.filter((p) => p.isModelImage);
      return (modelImages.length > 0 ? modelImages : allProducts).slice(0, 8);
    }

    const categoryItems = allProducts.filter(
      (p) => p.categoryName === activeFilter
    );
    return sortByPriority(categoryItems).slice(0, 8);
  }, [allProducts, activeFilter, featuredOrder]);

  const activeTab =
    FILTER_TABS.find((tab) => tab.key === activeFilter) || FILTER_TABS[0];

  const handleImageError = (key) => {
    setFailedImages((prev) => (prev[key] ? prev : { ...prev, [key]: true }));
  };

  return (
    <section
      aria-labelledby='products-heading'
      className='bg-white border-t border-[#ece4d5] py-8 sm:py-10'
    >
      <div className='max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8'>
        {/* Compact Header + Interactive Category Tabs */}
        <div className='flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 mb-5 border-b border-[#ece4d5]'>
          <div>
            <h2
              id='products-heading'
              className='font-heading font-bold text-2xl sm:text-3xl lg:text-[2rem] tracking-tight text-[#171412] [text-wrap:balance]'
            >
              Our Products
            </h2>
            <p className='text-sm sm:text-[15px] text-[#595043] mt-1 max-w-xl'>
              Signature genuine leather goods crafted for precision, durability, and everyday elegance.
            </p>
          </div>

          <div
            role='tablist'
            aria-label='Filter showcase products by category'
            className='flex items-center gap-1 p-1 rounded-lg bg-[#f4efe5] border border-[#e6dcc8] overflow-x-auto max-w-full w-fit'
          >
            {FILTER_TABS.map((tab) => {
              const isActive = activeFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type='button'
                  role='tab'
                  aria-selected={isActive}
                  onClick={() => setActiveFilter(tab.key)}
                  className={`
                    px-3.5 py-1.5 text-xs sm:text-sm font-semibold rounded-md
                    whitespace-nowrap shrink-0 cursor-pointer
                    transition-colors duration-200
                    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary
                    ${
                      isActive
                        ? 'bg-[#171412] text-primary shadow-sm'
                        : 'text-[#4e463a] hover:text-[#171412] hover:bg-white/60'
                    }
                  `}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Product Grid */}
        {displayedProducts.length === 0 ? (
          <div className='rounded-xl border border-[#e8e1d3] bg-[#faf8f3] py-12 px-4 text-center'>
            <ShoppingBag className='w-8 h-8 mx-auto text-[#8a7d65] mb-2' />
            <p className='font-heading font-semibold text-[#171412]'>
              No products found in this collection yet
            </p>
            <p className='text-sm text-[#615748] mt-1'>
              Switch tabs to explore our available leather collections.
            </p>
          </div>
        ) : (
          <div className='grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5 items-stretch'>
            {displayedProducts.map((product, index) => {
              const itemKey = product.slug || `${activeFilter}-${index}`;
              const mainImage = product.images?.[0] || '';
              const showFallback = !mainImage || Boolean(failedImages[itemKey]);
              const metaParts = [
                product.categoryName,
                product.details?.color,
              ].filter(Boolean);
              const material =
                product.details?.material || 'Genuine Leather';

              return (
                <Link
                  key={itemKey}
                  to={`/product/${product.slug}`}
                  className='
                    group flex flex-col h-full rounded-xl overflow-hidden
                    bg-[#faf8f3] border border-[#e8e1d3]
                    transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]
                    hover:-translate-y-1 hover:border-[#171412]/30
                    hover:shadow-[0_18px_36px_-18px_rgba(23,20,18,0.24)]
                    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2
                    motion-reduce:transition-none motion-reduce:hover:translate-y-0
                  '
                >
                  {/* Clean Studio Product Stage */}
                  <div className='relative aspect-square w-full bg-white p-3 sm:p-4 flex items-center justify-center overflow-hidden border-b border-[#ece5d7]'>
                    {showFallback ? (
                      <div className='w-full h-full flex flex-col items-center justify-center bg-[#f4efe5] rounded-lg text-[#7a6d56] px-3 text-center'>
                        <ShoppingBag className='w-7 h-7 mb-2 opacity-70' />
                        <span className='text-xs font-medium line-clamp-2'>
                          {product.name}
                        </span>
                      </div>
                    ) : (
                      <img
                        src={mainImage}
                        alt={product.name}
                        referrerPolicy='no-referrer'
                        loading='lazy'
                        onError={() => handleImageError(itemKey)}
                        className='
                          w-full h-full object-contain
                          transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]
                          group-hover:scale-[1.06]
                          motion-reduce:transition-none motion-reduce:group-hover:scale-100
                        '
                      />
                    )}

                    <span
                      aria-hidden='true'
                      className='
                        absolute bottom-3 right-3 w-8 h-8 rounded-full
                        bg-[#171412] text-primary flex items-center justify-center
                        opacity-0 translate-y-1
                        transition-all duration-200
                        group-hover:opacity-100 group-hover:translate-y-0
                      '
                    >
                      <ArrowUpRight className='w-4 h-4' />
                    </span>
                  </div>

                  {/* Compact Editorial Metadata */}
                  <div className='flex flex-col flex-1 p-3 sm:p-4'>
                    <p className='text-[11px] sm:text-xs font-medium text-[#7c5d0b] truncate mb-1'>
                      {metaParts.join(' · ') || 'Genuine Leather'}
                    </p>

                    <h3 className='font-heading font-semibold text-[13px] sm:text-[15px] leading-snug text-[#171412] line-clamp-2 mb-2.5 group-hover:text-[#7c5d0b] transition-colors'>
                      {product.name}
                    </h3>

                    <div className='mt-auto pt-2.5 border-t border-[#e8e1d3] flex items-center justify-between gap-2'>
                      <span className='text-[11px] sm:text-xs text-[#615748] truncate'>
                        {material}
                      </span>
                      <span className='inline-flex items-center gap-1 text-[11px] sm:text-xs font-semibold text-[#171412] whitespace-nowrap shrink-0 group-hover:text-[#7c5d0b] transition-colors'>
                        Details
                        <ArrowUpRight className='w-3.5 h-3.5' />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {/* Tight Bottom Collection Action Bar */}
        <div className='mt-5 pt-4 border-t border-[#ece4d5] flex flex-wrap items-center justify-between gap-3'>
          <p className='text-xs sm:text-sm text-[#595043]'>
            Explore the full catalog across Men&apos;s, Women&apos;s, and Accessories.
          </p>
          <Link
            to={activeTab.route}
            className='
              inline-flex items-center gap-2 px-5 py-2.5 rounded-lg
              bg-[#171412] text-primary hover:bg-[#2a2520]
              font-semibold text-sm tracking-wide whitespace-nowrap shrink-0
              transition-colors duration-200
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2
            '
          >
            {activeTab.ctaLabel}
            <ArrowRight className='w-4 h-4' />
          </Link>
        </div>
      </div>
    </section>
  );
}
