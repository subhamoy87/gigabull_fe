import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Quote } from 'lucide-react';

const reviews = [
  {
    title: 'Competitive Pricing & International Standards',
    text: 'As an importer, pricing is crucial for me, and Gigabull offers high-quality leather at competitive rates. Their products meet global standards, making them an ideal choice for international buyers. Looking forward to a long-term business relationship!',
    author: 'International Importer',
    tag: 'Wholesale Partner',
  },
  {
    title: 'Exceptional Quality & Service',
    text: "I have been delighted with the quality of Gigabull's products. The craftsmanship is top-notch and the service exceeds my expectations. Truly a premium experience!",
    author: 'Verified Buyer',
    tag: 'Leather Goods Client',
  },
];

const HomeCustomerReviews = () => {
  const [page, setPage] = useState(0);

  const paginate = (newDirection) => {
    setPage((prev) => (prev + newDirection + reviews.length) % reviews.length);
  };

  const review = reviews[page];

  return (
    <section
      aria-labelledby='reviews-heading'
      className='bg-ivory border-t border-[#ece4d5] py-12 sm:py-16'
    >
      <div className='max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8'>
        <div className='flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-8'>
          <div className='max-w-2xl'>
            <p className='text-[11px] sm:text-xs font-semibold tracking-[0.16em] uppercase text-[#8a6518] mb-2'>
              Client Testimonials
            </p>
            <h2
              id='reviews-heading'
              className='font-heading font-bold text-2xl sm:text-3xl lg:text-[2rem] tracking-tight text-[#171412] [text-wrap:balance]'
            >
              What Our Customers Say
            </h2>
            <p className='text-sm sm:text-[15px] text-[#595043] mt-1.5 leading-relaxed'>
              Genuine reviews from importers and buyers who trust our leather craftsmanship and export service.
            </p>
          </div>

          <div className='flex items-center gap-2 shrink-0'>
            <button
              type='button'
              onClick={() => paginate(-1)}
              aria-label='Previous review'
              className='w-10 h-10 rounded-full bg-white border border-[#e3d9c5] hover:bg-[#171412] hover:text-primary hover:border-[#171412] text-[#171412] flex items-center justify-center transition-colors cursor-pointer'
            >
              <ChevronLeft className='w-4 h-4' />
            </button>
            <span className='text-xs font-semibold text-[#595043] px-2 tabular-nums'>
              {String(page + 1).padStart(2, '0')} / {String(reviews.length).padStart(2, '0')}
            </span>
            <button
              type='button'
              onClick={() => paginate(1)}
              aria-label='Next review'
              className='w-10 h-10 rounded-full bg-white border border-[#e3d9c5] hover:bg-[#171412] hover:text-primary hover:border-[#171412] text-[#171412] flex items-center justify-center transition-colors cursor-pointer'
            >
              <ChevronRight className='w-4 h-4' />
            </button>
          </div>
        </div>

        <div className='grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch'>
          <article className='lg:col-span-7 rounded-2xl bg-[#171412] text-white p-6 sm:p-8 lg:p-10 flex flex-col justify-between border border-white/10'>
            <div>
              <Quote className='w-7 h-7 text-primary mb-4 opacity-90' />
              <h3 className='font-heading font-semibold text-xl sm:text-2xl text-white mb-3 [text-wrap:balance]'>
                {review.title}
              </h3>
              <p className='text-sm sm:text-[15px] text-stone-200/90 leading-relaxed'>
                &ldquo;{review.text}&rdquo;
              </p>
            </div>
            <div className='mt-6 pt-4 border-t border-white/15 flex items-center gap-2 text-xs text-stone-300'>
              <span className='font-semibold text-primary'>{review.author}</span>
              <span aria-hidden='true' className='text-stone-500'>·</span>
              <span>{review.tag}</span>
            </div>
          </article>

          <div className='lg:col-span-5 grid grid-cols-1 gap-3.5 sm:gap-4'>
            {reviews.map((item, idx) => {
              const isActive = idx === page;
              return (
                <button
                  key={item.title}
                  type='button'
                  onClick={() => setPage(idx)}
                  className={`text-left rounded-xl p-5 border transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#f5efe4] border-[#171412]/35'
                      : 'bg-white border-[#e8e1d3] hover:bg-[#faf8f3]'
                  }`}
                >
                  <div className='flex items-center gap-2 text-[11px] font-semibold text-[#8a6518] mb-1.5 tabular-nums'>
                    <span>0{idx + 1}</span>
                    <span aria-hidden='true' className='text-[#c4b596]'>·</span>
                    <span>{item.tag}</span>
                  </div>
                  <p className='font-heading font-semibold text-sm sm:text-[15px] text-[#171412] mb-1'>
                    {item.title}
                  </p>
                  <p className='text-xs text-[#615748] line-clamp-2 leading-relaxed'>
                    {item.text}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HomeCustomerReviews;
