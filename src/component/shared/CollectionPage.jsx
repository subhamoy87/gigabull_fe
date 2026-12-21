import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Search,
  ShoppingBag,
  X,
} from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { useSiteData } from '../../context/SiteDataContext';
import PageHero from './PageHero';

const RELATED_COLLECTIONS = [
  { key: "Men's Collection", label: "Men's Collection", to: '/mens-collection' },
  { key: "Women's Collection", label: "Women's Collection", to: '/womens-collection' },
  { key: 'Accessories', label: 'Accessories', to: '/accessories' },
];

export default function CollectionPage({
  categoryKey,
  eyebrow,
  title,
  subtitle,
  bannerImage,
  bannerAlt,
  productsPerPage = 12,
}) {
  const { productsData } = useSiteData();
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState('');
  const [failedImages, setFailedImages] = useState({});

  const rawPage = parseInt(searchParams.get('page') || '1', 10);
  const currentPage = Number.isNaN(rawPage) || rawPage < 1 ? 1 : rawPage;

  const categoryProducts = useMemo(() => {
    const items =
      (productsData || []).find((cat) => cat.category === categoryKey)
        ?.products || [];

    // Keep featured & lifestyle shots first in deterministic order
    const showcase = items.filter((p) => p.isShowcase);
    const model = items.filter((p) => !p.isShowcase && p.isModelImage);
    const rest = items.filter((p) => !p.isShowcase && !p.isModelImage);
    return [...showcase, ...model, ...rest];
  }, [productsData, categoryKey]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return categoryProducts;
    return categoryProducts.filter((p) => {
      const haystack = [
        p.name,
        p.details?.color,
        p.details?.material,
        ...(Array.isArray(p.tags) ? p.tags : []),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [categoryProducts, searchQuery]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / productsPerPage)
  );
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * productsPerPage;
  const currentProducts = filteredProducts.slice(
    startIndex,
    startIndex + productsPerPage
  );

  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) {
      setSearchParams({ page: page.toString() });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
    if (currentPage !== 1) {
      setSearchParams({ page: '1' });
    }
  };

  const handleImageError = (key) => {
    setFailedImages((prev) => (prev[key] ? prev : { ...prev, [key]: true }));
  };

  const otherCollections = RELATED_COLLECTIONS.filter(
    (col) => col.key !== categoryKey
  );

  return (
    <div className='w-full bg-ivory font-sans'>
      <PageHero
        image={bannerImage}
        imageAlt={bannerAlt || `${title} banner`}
        eyebrow={eyebrow}
        title={title}
        subtitle={subtitle}
        breadcrumbLabel={title}
      />

      {/* Collection Toolbar & Product Grid */}
      <section className='max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10'>
        {/* Clean Toolbar Matching Homepage */}
        <div className='flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 mb-6 border-b border-[#e8dfd0]'>
          <div className='flex flex-wrap items-baseline gap-x-3 gap-y-1'>
            <p className='text-sm font-semibold text-[#171412] tabular-nums'>
              Showing{' '}
              {filteredProducts.length === 0
                ? '0'
                : `${startIndex + 1}–${Math.min(
                    startIndex + productsPerPage,
                    filteredProducts.length
                  )}`}{' '}
              of {filteredProducts.length}{' '}
              {filteredProducts.length === 1 ? 'product' : 'products'}
            </p>
            <span aria-hidden='true' className='text-[#b8a989] hidden sm:inline'>
              ·
            </span>
            <p className='text-xs sm:text-sm text-[#615748]'>
              Select any piece to view specifications and request a quote.
            </p>
          </div>

          <div className='relative w-full md:w-72'>
            <Search className='w-4 h-4 text-[#7c6f59] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none' />
            <input
              type='search'
              value={searchQuery}
              onChange={handleSearchChange}
              placeholder={`Search ${title.toLowerCase()}...`}
              aria-label={`Search ${title}`}
              className='w-full pl-9 pr-9 py-2 rounded-lg bg-white border border-[#e3d9c5] text-sm text-[#171412] placeholder:text-[#8a7d65] focus:outline-none focus:border-[#171412] focus:ring-2 focus:ring-primary/40 transition-colors'
            />
            {searchQuery && (
              <button
                type='button'
                onClick={() => setSearchQuery('')}
                aria-label='Clear search'
                className='absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#7c6f59] hover:text-[#171412] cursor-pointer'
              >
                <X className='w-3.5 h-3.5' />
              </button>
            )}
          </div>
        </div>

        {/* Product Grid Matching HomeProductsShowcase */}
        {currentProducts.length === 0 ? (
          <div className='rounded-xl border border-[#e8e1d3] bg-white py-14 px-4 text-center'>
            <ShoppingBag className='w-9 h-9 mx-auto text-[#8a7d65] mb-2.5' />
            <h2 className='font-heading font-semibold text-lg text-[#171412]'>
              {searchQuery ? 'No matching products found' : 'No products available yet'}
            </h2>
            <p className='text-sm text-[#615748] mt-1 mb-5'>
              {searchQuery
                ? 'Try a different keyword or clear your search filter.'
                : 'Check back soon or browse our other handcrafted collections.'}
            </p>
            {searchQuery ? (
              <button
                type='button'
                onClick={() => setSearchQuery('')}
                className='inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#171412] text-primary text-sm font-semibold hover:bg-[#2a2520] transition-colors cursor-pointer'
              >
                Clear Search
              </button>
            ) : (
              <Link
                to='/'
                className='inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#171412] text-primary text-sm font-semibold hover:bg-[#2a2520] transition-colors'
              >
                Back to Home
              </Link>
            )}
          </div>
        ) : (
          <div className='grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5 items-stretch'>
            {currentProducts.map((product, index) => {
              const itemKey = product.slug || `${categoryKey}-${index}`;
              const mainImage = product.images?.[0] || '';
              const showFallback = !mainImage || Boolean(failedImages[itemKey]);
              const metaParts = [categoryKey, product.details?.color].filter(
                Boolean
              );
              const material = product.details?.material || 'Genuine Leather';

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
                    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-ivory
                    motion-reduce:transition-none motion-reduce:hover:translate-y-0
                  '
                >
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

                  <div className='flex flex-col flex-1 p-3 sm:p-4'>
                    <p className='text-[11px] sm:text-xs font-medium text-[#7c5d0b] truncate mb-1'>
                      {metaParts.join(' · ') || 'Genuine Leather'}
                    </p>

                    <h2 className='font-heading font-semibold text-[13px] sm:text-[15px] leading-snug text-[#171412] line-clamp-2 mb-2.5 group-hover:text-[#7c5d0b] transition-colors'>
                      {product.name}
                    </h2>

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

        {/* Obsidian & Gold Pagination */}
        {totalPages > 1 && (
          <nav
            aria-label='Collection pagination'
            className='flex justify-center mt-10'
          >
            <div className='inline-flex items-center gap-1.5 p-1.5 rounded-xl bg-white border border-[#e6dcc8]'>
              <button
                type='button'
                onClick={() => handlePageChange(safePage - 1)}
                disabled={safePage === 1}
                aria-label='Previous page'
                className='flex items-center justify-center w-9 h-9 rounded-lg text-[#171412] hover:bg-[#f4efe5] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors'
              >
                <ChevronLeft size={16} />
              </button>

              {Array.from({ length: totalPages }, (_, i) => {
                const pageNum = i + 1;
                const isActive = safePage === pageNum;
                return (
                  <button
                    key={pageNum}
                    type='button'
                    onClick={() => handlePageChange(pageNum)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`flex items-center justify-center min-w-[36px] h-9 px-2.5 rounded-lg text-sm tabular-nums transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#171412] text-primary font-semibold'
                        : 'text-[#4e463a] hover:bg-[#f4efe5] hover:text-[#171412]'
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}

              <button
                type='button'
                onClick={() => handlePageChange(safePage + 1)}
                disabled={safePage === totalPages}
                aria-label='Next page'
                className='flex items-center justify-center w-9 h-9 rounded-lg text-[#171412] hover:bg-[#f4efe5] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors'
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </nav>
        )}
      </section>

      {/* Explore Other Collections Band */}
      <section className='bg-white border-t border-[#ece4d5]'>
        <div className='max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 flex flex-col md:flex-row md:items-center justify-between gap-5'>
          <div>
            <p className='text-[11px] font-semibold tracking-[0.14em] uppercase text-[#8a6518] mb-1'>
              Continue Exploring
            </p>
            <h2 className='font-heading font-bold text-xl sm:text-2xl tracking-tight text-[#171412]'>
              Browse Other Collections
            </h2>
          </div>

          <div className='flex flex-wrap items-center gap-3'>
            {otherCollections.map((col) => (
              <Link
                key={col.key}
                to={col.to}
                className='inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#faf8f3] border border-[#e3d9c5] hover:border-[#171412] hover:bg-[#171412] hover:text-primary text-[#171412] text-sm font-semibold transition-colors whitespace-nowrap'
              >
                {col.label}
                <ArrowRight className='w-4 h-4' />
              </Link>
            ))}
            <Link
              to='/contact'
              className='inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary hover:bg-secondary text-[#171412] text-sm font-semibold transition-colors whitespace-nowrap'
            >
              Bulk &amp; OEM Enquiry
              <ArrowUpRight className='w-4 h-4' />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
