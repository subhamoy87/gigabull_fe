import { useState, useEffect, useMemo, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Globe,
  Mail,
  Maximize2,
  MessageCircle,
  Phone,
  Share2,
  ShoppingBag,
} from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import DOMPurify from 'dompurify';
import Lightbox from 'yet-another-react-lightbox';
import Zoom from 'yet-another-react-lightbox/plugins/zoom';
import 'yet-another-react-lightbox/styles.css';
import EnquiryModal from '../component/others/EnquiryModal';

const CATEGORY_ROUTES = {
  "Men's Collection": '/mens-collection',
  "Women's Collection": '/womens-collection',
  Accessories: '/accessories',
};

const DETAIL_TABS = [
  { id: 'description', label: 'Product Details' },
  { id: 'care', label: 'Leather Care' },
  { id: 'wholesale', label: 'Wholesale & Bulk' },
];

const CARE_GUIDE = [
  {
    title: 'Keep Dry & Air Out',
    text: 'If exposed to moisture, blot gently with a soft dry cloth and air-dry away from direct heat or harsh sunlight.',
  },
  {
    title: 'Gentle Cleaning',
    text: 'Wipe away surface dust regularly with a clean cotton cloth. Avoid alcohol wipes, detergents, or chemical sprays.',
  },
  {
    title: 'Store With Shape',
    text: 'Store lightly stuffed inside a breathable cotton dust bag when not in use to preserve silhouette and stitching.',
  },
  {
    title: 'Condition Naturally',
    text: 'Apply a neutral, wax-free leather conditioner occasionally to nourish full-grain hide and maintain its rich patina.',
  },
];

const INITIAL_SPEC_COUNT = 5;

export function formatDescription(htmlString) {
  const clean = DOMPurify.sanitize(htmlString || '');
  return clean
    .split(/\n{3,}/g)
    .map((block) => `<p>${block.replace(/\n/g, '<br/>')}</p>`)
    .join('');
}

function formatSpecLabel(key) {
  return key
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (l) => l.toUpperCase());
}

export default function ProductDetailsPage() {
  const { slug } = useParams();
  const { productsData, contact, company } = useSiteData();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [showAllSpecs, setShowAllSpecs] = useState(false);
  const [activeTab, setActiveTab] = useState('description');
  const [copiedLink, setCopiedLink] = useState(false);
  const [failedImages, setFailedImages] = useState({});

  const match = useMemo(() => {
    for (const category of productsData || []) {
      const product = (category.products || []).find((p) => p.slug === slug);
      if (product) {
        return { product, categoryName: category.category };
      }
    }
    return null;
  }, [productsData, slug]);

  const selectedProduct = match?.product || null;
  const categoryName = match?.categoryName || '';
  const images = useMemo(
    () =>
      Array.isArray(selectedProduct?.images)
        ? selectedProduct.images.filter(Boolean)
        : [],
    [selectedProduct]
  );

  useEffect(() => {
    setSelectedIndex(0);
    setIsLightboxOpen(false);
    setShowAllSpecs(false);
    setActiveTab('description');
    setFailedImages({});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [slug]);

  const handlePrevImage = useCallback(() => {
    if (images.length <= 1) return;
    setSelectedIndex((prev) => (prev <= 0 ? images.length - 1 : prev - 1));
  }, [images.length]);

  const handleNextImage = useCallback(() => {
    if (images.length <= 1) return;
    setSelectedIndex((prev) => (prev >= images.length - 1 ? 0 : prev + 1));
  }, [images.length]);

  useEffect(() => {
    if (images.length <= 1 || isLightboxOpen || isModalOpen) return undefined;
    const handleKey = (e) => {
      if (e.key === 'ArrowLeft') handlePrevImage();
      if (e.key === 'ArrowRight') handleNextImage();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [images.length, isLightboxOpen, isModalOpen, handlePrevImage, handleNextImage]);

  const relatedProducts = useMemo(() => {
    if (!selectedProduct) return [];
    const productTags = Array.isArray(selectedProduct.tags)
      ? selectedProduct.tags
      : [];
    const allProducts = (productsData || []).flatMap((cat) =>
      (cat.products || []).map((p) => ({
        ...p,
        category: cat.category,
      }))
    );

    const sameCategory = allProducts.filter(
      (p) => p.slug !== slug && p.category === categoryName
    );

    return sameCategory
      .map((p) => {
        const pTags = Array.isArray(p.tags) ? p.tags : [];
        const matchCount = pTags.filter((tag) => productTags.includes(tag)).length;
        return { ...p, matchCount };
      })
      .sort((a, b) => b.matchCount - a.matchCount)
      .slice(0, 4);
  }, [productsData, selectedProduct, categoryName, slug]);

  if (!selectedProduct) {
    return (
      <section className='bg-ivory py-20 px-4 text-center'>
        <div className='max-w-md mx-auto bg-white border border-[#e8e1d3] rounded-2xl p-8'>
          <ShoppingBag className='w-9 h-9 mx-auto text-[#8a7d65] mb-3' />
          <h1 className='font-heading text-xl font-bold text-[#171412] mb-2'>
            Product Not Found
          </h1>
          <p className='text-sm text-[#595043] mb-6'>
            The product you&apos;re looking for may have moved or been updated.
          </p>
          <Link
            to='/'
            className='inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#171412] text-white hover:bg-[#2a2520] text-sm font-medium transition-colors'
          >
            <ArrowLeft className='w-4 h-4' />
            Back to Home
          </Link>
        </div>
      </section>
    );
  }

  const { name, details = {} } = selectedProduct;
  const activeImage = images[selectedIndex] || images[0] || '';
  const categoryRoute =
    CATEGORY_ROUTES[categoryName] ||
    `/${categoryName.toLowerCase().replace(/\s+/g, '-').replace(/'/g, '')}`;

  const specEntries = Object.entries(details).filter(
    ([key, value]) =>
      key !== 'description' &&
      value != null &&
      String(value).trim() !== ''
  );

  // Extract real SKU/model code if present in product details
  const skuEntry = specEntries.find(([key]) =>
    /^(sku|model|model_no|model_code|code|style_code|item_code)$/i.test(key)
  );
  const skuValue = skuEntry ? String(skuEntry[1]).trim() : '';

  const hasExtraSpecs = specEntries.length > INITIAL_SPEC_COUNT;
  const visibleSpecs = showAllSpecs
    ? specEntries
    : specEntries.slice(0, INITIAL_SPEC_COUNT);

  const displayPhone = contact?.phone || '+91-98745-25414';
  const telHref = `tel:${displayPhone.replace(/[^0-9+]/g, '')}`;
  const cleanWhatsAppPhone = displayPhone.replace(/[^0-9]/g, '');
  const whatsAppUrl = `https://wa.me/${cleanWhatsAppPhone}?text=${encodeURIComponent(
    `Hello Gigabull, I'm interested in "${name}". Could you please share pricing and availability?`
  )}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setCopiedLink(false);
    }
  };

  const handleImageError = (key) => {
    setFailedImages((prev) => (prev[key] ? prev : { ...prev, [key]: true }));
  };

  const showMainFallback = !activeImage || Boolean(failedImages[activeImage]);
  const brandLabel = company?.brandName || 'Gigabull India';

  return (
    <div className='bg-ivory pb-20 lg:pb-12'>
      {/* Subtle Top Breadcrumb Bar */}
      <div className='max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-2 flex items-center justify-between gap-4'>
        <nav
          aria-label='Breadcrumb'
          className='flex items-center gap-1.5 text-xs min-w-0'
        >
          <Link
            to='/'
            className='text-[#6e6353] hover:text-[#171412] transition-colors whitespace-nowrap shrink-0'
          >
            Home
          </Link>
          <ChevronRight className='w-3.5 h-3.5 text-[#b5a78c] shrink-0' />
          <Link
            to={categoryRoute}
            className='text-[#6e6353] hover:text-[#171412] transition-colors whitespace-nowrap shrink-0'
          >
            {categoryName}
          </Link>
          <ChevronRight className='w-3.5 h-3.5 text-[#b5a78c] shrink-0' />
          <span className='font-medium text-[#171412] truncate'>{name}</span>
        </nav>

        <button
          type='button'
          onClick={handleCopyLink}
          className='inline-flex items-center gap-1.5 text-xs font-medium text-[#5c5243] hover:text-[#171412] transition-colors whitespace-nowrap shrink-0 cursor-pointer'
        >
          {copiedLink ? (
            <>
              <Check className='w-3.5 h-3.5 text-emerald-700' />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Share2 className='w-3.5 h-3.5' />
              <span className='hidden sm:inline'>Share</span>
            </>
          )}
        </button>
      </div>

      {/* Main Warm-Ivory Split Product Layout */}
      <section className='max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-3 pb-10 sm:pb-12'>
        <div className='grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-12 items-start'>
          {/* Left Column: Clean White Gallery Card + Horizontal Thumbnail Row */}
          <div className='lg:col-span-6'>
            <div className='relative bg-white rounded-2xl border border-[#ece3d2] shadow-[0_14px_34px_-22px_rgba(27,25,23,0.16)] p-3 sm:p-4'>
              {/* Subtle Corner Labels (only real SKU/category) */}
              <div className='absolute top-5 left-5 right-5 z-10 flex items-center justify-between gap-2 pointer-events-none'>
                {skuValue ? (
                  <span className='text-[11px] font-semibold tracking-wide text-white bg-[#171412]/90 px-2.5 py-1 rounded-full'>
                    SKU: {skuValue}
                  </span>
                ) : (
                  <span />
                )}

                <span className='text-[10px] font-semibold tracking-[0.1em] uppercase text-[#7a5b14] bg-[#f6efe0]/95 border border-[#e6d9be] px-2.5 py-1 rounded-full'>
                  {categoryName}
                </span>
              </div>

              {/* Image Stage */}
              <div
                role='button'
                tabIndex={0}
                onClick={() => !showMainFallback && setIsLightboxOpen(true)}
                onKeyDown={(e) => {
                  if ((e.key === 'Enter' || e.key === ' ') && !showMainFallback) {
                    e.preventDefault();
                    setIsLightboxOpen(true);
                  }
                }}
                aria-label='Open full-screen image zoom'
                className='relative aspect-[4/3] sm:aspect-square lg:aspect-[5/4] w-full rounded-xl overflow-hidden bg-white flex items-center justify-center cursor-zoom-in'
              >
                {showMainFallback ? (
                  <div className='w-full h-full flex flex-col items-center justify-center bg-[#faf8f3] rounded-xl text-[#7a6d56]'>
                    <ShoppingBag className='w-9 h-9 mb-2 opacity-60' />
                    <span className='text-xs font-medium'>{name}</span>
                  </div>
                ) : (
                  <img
                    key={activeImage}
                    src={activeImage}
                    alt={name}
                    referrerPolicy='no-referrer'
                    onError={() => handleImageError(activeImage)}
                    className='w-full h-full object-contain select-none transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-[1.03]'
                  />
                )}
              </div>

              {/* Prev / Next Edge Buttons */}
              {images.length > 1 && (
                <>
                  <button
                    type='button'
                    onClick={handlePrevImage}
                    aria-label='Previous image'
                    className='absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/95 border border-[#e3d9c5] text-[#171412] hover:bg-[#171412] hover:text-primary hover:border-[#171412] shadow-sm flex items-center justify-center transition-colors cursor-pointer'
                  >
                    <ChevronLeft className='w-4 h-4' />
                  </button>
                  <button
                    type='button'
                    onClick={handleNextImage}
                    aria-label='Next image'
                    className='absolute right-2.5 sm:right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/95 border border-[#e3d9c5] text-[#171412] hover:bg-[#171412] hover:text-primary hover:border-[#171412] shadow-sm flex items-center justify-center transition-colors cursor-pointer'
                  >
                    <ChevronRight className='w-4 h-4' />
                  </button>
                </>
              )}

              {/* Subtle Bottom-Right Zoom Trigger */}
              {!showMainFallback && (
                <button
                  type='button'
                  onClick={() => setIsLightboxOpen(true)}
                  aria-label='Zoom image'
                  className='absolute bottom-5 right-5 w-8 h-8 rounded-full bg-white/90 border border-[#e3d9c5] text-[#40392f] hover:bg-[#171412] hover:text-primary hover:border-[#171412] shadow-sm flex items-center justify-center transition-colors cursor-pointer'
                >
                  <Maximize2 className='w-3.5 h-3.5' />
                </button>
              )}
            </div>

            {/* Horizontal Thumbnail Grid Row */}
            {images.length > 1 && (
              <div className='grid grid-cols-4 sm:grid-cols-5 gap-2.5 sm:gap-3 mt-3.5'>
                {images.map((img, idx) => {
                  const isActive = idx === selectedIndex;
                  return (
                    <button
                      key={`${img}-${idx}`}
                      type='button'
                      aria-label={`View image ${idx + 1} of ${images.length}`}
                      aria-pressed={isActive}
                      onClick={() => setSelectedIndex(idx)}
                      className={`
                        aspect-square rounded-xl overflow-hidden bg-white p-1.5 cursor-pointer
                        transition-all duration-200
                        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary
                        ${
                          isActive
                            ? 'border-2 border-[#171412] shadow-sm'
                            : 'border border-[#e6dcc8] opacity-80 hover:opacity-100 hover:border-[#b5a78c]'
                        }
                      `}
                    >
                      <img
                        src={img}
                        alt={`${name} thumbnail ${idx + 1}`}
                        referrerPolicy='no-referrer'
                        className='w-full h-full object-contain'
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Column: Clean Editorial Info Directly on Warm Ivory Canvas */}
          <div className='lg:col-span-6 lg:pt-1'>
            {/* Small Kicker */}
            <p className='text-[11px] font-semibold tracking-[0.14em] uppercase text-[#8a6518] mb-2 tabular-nums'>
              {categoryName}
              {skuValue && (
                <>
                  <span className='mx-2 text-[#bfa97c]' aria-hidden='true'>
                    ·
                  </span>
                  <span>{skuValue}</span>
                </>
              )}
            </p>

            {/* Refined, Slightly Smaller Product Title */}
            <h1 className='font-heading font-semibold text-xl sm:text-2xl lg:text-[1.75rem] leading-[1.22] tracking-tight text-[#1b1917] [text-wrap:balance] mb-3'>
              {name}
            </h1>

            {/* Compact Unboxed Trust Line */}
            <div className='flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#574d3f] mb-6'>
              <span className='inline-flex items-center gap-1.5'>
                <CheckCircle2 className='w-3.5 h-3.5 text-[#8a6518]' />
                <span>{brandLabel}</span>
              </span>
              <span className='inline-flex items-center gap-1.5'>
                <Globe className='w-3.5 h-3.5 text-[#8a6518]' />
                <span>Export &amp; OEM Ready</span>
              </span>
            </div>

            {/* Collapsible Specifications Card */}
            {specEntries.length > 0 && (
              <div className='mb-6'>
                <h2 className='text-[11px] font-semibold tracking-[0.12em] uppercase text-[#2e2820] mb-2.5'>
                  Specifications &amp; Details
                </h2>

                <div className='rounded-xl bg-[#f5efe4] border border-[#e5dac6] px-4 sm:px-5 py-1'>
                  <dl className='divide-y divide-[#e3d7c2]'>
                    {visibleSpecs.map(([key, value]) => (
                      <div
                        key={key}
                        className='py-2.5 flex items-baseline justify-between gap-4 text-xs sm:text-[13px]'
                      >
                        <dt className='text-[#6d6252] shrink-0'>
                          {formatSpecLabel(key)}
                        </dt>
                        <dd className='font-semibold text-[#1b1917] text-right break-words'>
                          {value}
                        </dd>
                      </div>
                    ))}
                  </dl>

                  {hasExtraSpecs && (
                    <button
                      type='button'
                      onClick={() => setShowAllSpecs((prev) => !prev)}
                      className='w-full py-2.5 border-t border-[#e3d7c2] text-xs font-semibold text-[#8a6518] hover:text-[#171412] inline-flex items-center justify-center gap-1 transition-colors cursor-pointer'
                    >
                      <span>
                        {showAllSpecs
                          ? 'Show Less'
                          : `Show All Specifications (${specEntries.length})`}
                      </span>
                      {showAllSpecs ? (
                        <ChevronUp className='w-3.5 h-3.5' />
                      ) : (
                        <ChevronDown className='w-3.5 h-3.5' />
                      )}
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Action Buttons (Reference Hierarchy) */}
            <div className='space-y-2.5'>
              <button
                type='button'
                onClick={() => setIsModalOpen(true)}
                className='w-full py-3 px-6 rounded-full bg-[#171412] text-white hover:bg-[#2a2520] font-semibold text-xs sm:text-sm tracking-wide inline-flex items-center justify-center gap-2 transition-colors duration-200 shadow-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-ivory'
              >
                <Mail className='w-4 h-4 text-primary' />
                <span>Request Wholesale Quote</span>
              </button>

              <div className='grid grid-cols-1 sm:grid-cols-2 gap-2.5'>
                <a
                  href={telHref}
                  className='py-2.5 px-4 rounded-full bg-white border border-[#dfd4be] hover:border-[#171412] text-[#1b1917] text-xs sm:text-[13px] font-medium inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap tabular-nums'
                >
                  <Phone className='w-3.5 h-3.5 text-[#8a6518] shrink-0' />
                  <span>{displayPhone}</span>
                </a>

                <a
                  href={whatsAppUrl}
                  target='_blank'
                  rel='noopener noreferrer'
                  className='py-2.5 px-4 rounded-full bg-white border border-[#dfd4be] hover:border-emerald-700/60 text-[#1b1917] text-xs sm:text-[13px] font-medium inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap'
                >
                  <MessageCircle className='w-3.5 h-3.5 text-emerald-600 shrink-0' />
                  <span>Inquire on WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Compact Tabbed Description / Care / Wholesale Band */}
      <section className='bg-white border-t border-[#ece4d5]'>
        <div className='max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10'>
          <div
            role='tablist'
            aria-label='Product information sections'
            className='flex items-center gap-1 p-1 rounded-lg bg-[#f4efe5] border border-[#e6dcc8] w-fit max-w-full overflow-x-auto mb-5'
          >
            {DETAIL_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type='button'
                  role='tab'
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#171412] text-primary shadow-sm'
                      : 'text-[#4e463a] hover:text-[#171412] hover:bg-white/60'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {activeTab === 'description' && (
            <div className='max-w-3xl'>
              {details.description ? (
                <div
                  className='text-sm text-[#3d362d] leading-[1.7] space-y-2.5'
                  dangerouslySetInnerHTML={{
                    __html: formatDescription(details.description),
                  }}
                />
              ) : (
                <p className='text-sm text-[#615748]'>
                  Crafted from genuine leather with reinforced stitching and durable hardware. Contact our team for detailed specifications and customization options.
                </p>
              )}
            </div>
          )}

          {activeTab === 'care' && (
            <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5'>
              {CARE_GUIDE.map((tip, idx) => (
                <div
                  key={tip.title}
                  className='rounded-xl bg-[#faf8f3] border border-[#e8e1d3] p-4'
                >
                  <p className='text-[11px] font-semibold text-[#8a6518] mb-1 tabular-nums'>
                    0{idx + 1}
                  </p>
                  <h3 className='font-heading font-semibold text-sm text-[#171412] mb-1'>
                    {tip.title}
                  </h3>
                  <p className='text-xs text-[#595043] leading-relaxed'>
                    {tip.text}
                  </p>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'wholesale' && (
            <div className='rounded-2xl bg-[#171412] text-white p-5 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-5'>
              <div className='max-w-2xl'>
                <p className='text-[11px] font-semibold tracking-[0.14em] uppercase text-primary mb-1.5'>
                  B2B &amp; Export Orders
                </p>
                <h3 className='font-heading font-semibold text-lg sm:text-xl mb-1.5'>
                  Ordering in Bulk or Custom Branding?
                </h3>
                <p className='text-xs sm:text-sm text-stone-300 leading-relaxed'>
                  We supply international buyers, corporate gifting programs, and retail partners with custom logo embossing, tailored packaging, and competitive export pricing.
                </p>
              </div>
              <button
                type='button'
                onClick={() => setIsModalOpen(true)}
                className='px-5 py-2.5 rounded-full bg-primary text-[#171412] hover:bg-secondary font-semibold text-xs sm:text-sm whitespace-nowrap shrink-0 inline-flex items-center justify-center gap-2 transition-colors cursor-pointer'
              >
                Request Bulk Quote
                <ArrowRight className='w-4 h-4' />
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Related Products Grid */}
      {relatedProducts.length > 0 && (
        <section className='bg-white border-t border-[#ece4d5]'>
          <div className='max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10'>
            <div className='flex items-end justify-between gap-4 mb-5'>
              <div>
                <h2 className='font-heading font-semibold text-lg sm:text-xl tracking-tight text-[#171412]'>
                  You May Also Like
                </h2>
                <p className='text-xs sm:text-sm text-[#615748] mt-0.5'>
                  More handcrafted pieces from {categoryName}.
                </p>
              </div>
              <Link
                to={categoryRoute}
                className='inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-[#171412] hover:text-[#8a6518] whitespace-nowrap shrink-0 transition-colors'
              >
                View All
                <ArrowRight className='w-3.5 h-3.5' />
              </Link>
            </div>

            <div className='grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-5 items-stretch'>
              {relatedProducts.map((product) => {
                const thumb = product.images?.[0] || '';
                const showFallback =
                  !thumb || Boolean(failedImages[product.slug]);
                const metaParts = [
                  product.category,
                  product.details?.color,
                ].filter(Boolean);

                return (
                  <Link
                    to={`/product/${product.slug}`}
                    key={product.slug}
                    className='
                      group flex flex-col h-full rounded-xl overflow-hidden
                      bg-[#faf8f3] border border-[#e8e1d3]
                      transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]
                      hover:-translate-y-1 hover:border-[#171412]/30
                      hover:shadow-[0_16px_32px_-18px_rgba(23,20,18,0.22)]
                    '
                  >
                    <div className='relative aspect-square w-full bg-white p-3 flex items-center justify-center overflow-hidden border-b border-[#ece5d7]'>
                      {showFallback ? (
                        <div className='w-full h-full flex flex-col items-center justify-center bg-[#f4efe5] rounded-lg text-[#7a6d56]'>
                          <ShoppingBag className='w-6 h-6 mb-1.5 opacity-70' />
                          <span className='text-[11px] px-2 text-center line-clamp-2'>
                            {product.name}
                          </span>
                        </div>
                      ) : (
                        <img
                          src={thumb}
                          alt={product.name}
                          referrerPolicy='no-referrer'
                          loading='lazy'
                          onError={() => handleImageError(product.slug)}
                          className='w-full h-full object-contain transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]'
                        />
                      )}
                    </div>
                    <div className='flex flex-col flex-1 p-3'>
                      <p className='text-[11px] font-medium text-[#8a6518] truncate mb-0.5'>
                        {metaParts.join(' · ') || product.category}
                      </p>
                      <h3 className='font-heading font-semibold text-xs sm:text-[13px] leading-snug text-[#171412] line-clamp-2 mb-2 group-hover:text-[#8a6518] transition-colors'>
                        {product.name}
                      </h3>
                      <div className='mt-auto pt-2 border-t border-[#e8e1d3] flex items-center justify-between gap-2'>
                        <span className='text-[11px] text-[#615748] truncate'>
                          {product.details?.material || 'Genuine Leather'}
                        </span>
                        <span className='inline-flex items-center gap-0.5 text-[11px] font-semibold text-[#171412] whitespace-nowrap shrink-0'>
                          Details
                          <ArrowUpRight className='w-3 h-3' />
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Mobile Sticky Bottom Enquiry Bar */}
      <div className='lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#171412]/95 backdrop-blur-md border-t border-white/15 px-4 py-2.5 flex items-center justify-between gap-3'>
        <div className='min-w-0'>
          <p className='text-[10px] text-stone-400 truncate'>{categoryName}</p>
          <p className='text-xs font-semibold text-white truncate'>{name}</p>
        </div>
        <button
          type='button'
          onClick={() => setIsModalOpen(true)}
          className='px-4 py-2 rounded-full bg-primary text-[#171412] font-semibold text-xs whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer'
        >
          Request Quote
          <ArrowRight className='w-3.5 h-3.5' />
        </button>
      </div>

      {/* Enquiry Modal */}
      <EnquiryModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        productName={name}
        productSlug={slug}
        productImage={activeImage}
        categoryName={categoryName}
        sku={skuValue}
      />

      {/* Fullscreen Zoom Lightbox synced to active image */}
      {isLightboxOpen && images.length > 0 && (
        <Lightbox
          open={isLightboxOpen}
          close={() => setIsLightboxOpen(false)}
          index={selectedIndex}
          slides={images.map((img) => ({ src: img }))}
          plugins={[Zoom]}
        />
      )}
    </div>
  );
}
