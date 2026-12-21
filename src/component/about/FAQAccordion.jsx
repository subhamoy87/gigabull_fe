import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

const defaultFaqItems = [
  {
    question: 'Who is GIGABULL?',
    answer:
      'GIGABULL is a brand dedicated to crafting high-quality genuine leather products with exceptional craftsmanship and durability.',
  },
  {
    question: 'What are all the leather products GIGABULL offer?',
    answer:
      'We offer a variety of genuine leather products, including wallets, clutches, laptop bags, and ladies’ bags.',
  },
  {
    question: 'Are all GIGABULL products made from genuine leather?',
    answer:
      'Yes, we use only genuine leather to ensure a luxurious feel, durability, and timeless elegance.',
  },
  {
    question: 'What makes GIGABULL products unique?',
    answer:
      'Our products stand out due to high stitching quality, premium leather, pocket-friendly pricing, and a dedicated team committed to excellence.',
  },
  {
    question: 'How do I place an order?',
    answer:
      'You can place an order by sending us an inquiry through our contact form or reaching out via email or phone.',
  },
  {
    question: 'Do you offer wholesale options?',
    answer:
      'Yes, we provide wholesale opportunities. Contact us to discuss bulk orders and pricing.',
  },
  {
    question: 'Do you provide international shipping?',
    answer:
      'Please contact us to inquire about international shipping options and availability.',
  },
  {
    question: 'How can I get in touch with customer support?',
    answer:
      'You can reach us at +91 9874525414 or email us at admin@gigabull.in / admin.shivansh@gmail.com for any inquiries.',
  },
  {
    question: 'Do you offer custom leather products?',
    answer:
      'We may be able to accommodate custom requests. Please contact us with your requirements for more details.',
  },
];

function FAQAccordion() {
  const [openIndex, setOpenIndex] = useState(0);

  const toggle = (idx) => {
    setOpenIndex((prev) => (prev === idx ? null : idx));
  };

  return (
    <div className='space-y-3'>
      {defaultFaqItems.map((item, idx) => {
        const isOpen = idx === openIndex;
        return (
          <div
            key={item.question}
            className={`rounded-xl border transition-colors overflow-hidden ${
              isOpen
                ? 'bg-white border-[#171412]/30 shadow-[0_12px_28px_-20px_rgba(23,20,18,0.2)]'
                : 'bg-[#faf8f3] border-[#e8e1d3] hover:bg-white'
            }`}
          >
            <button
              type='button'
              onClick={() => toggle(idx)}
              aria-expanded={isOpen}
              className='w-full px-5 sm:px-6 py-4 sm:py-5 flex justify-between items-center gap-4 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset'
            >
              <div className='flex items-baseline gap-3 min-w-0'>
                <span className='text-xs font-semibold text-[#8a6518] tabular-nums shrink-0'>
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span className='font-heading font-semibold text-sm sm:text-base text-[#171412]'>
                  {item.question}
                </span>
              </div>
              <span
                aria-hidden='true'
                className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                  isOpen
                    ? 'bg-[#171412] text-primary'
                    : 'bg-[#efe8d9] text-[#4e463a]'
                }`}
              >
                {isOpen ? (
                  <ChevronUp className='w-4 h-4' />
                ) : (
                  <ChevronDown className='w-4 h-4' />
                )}
              </span>
            </button>

            {isOpen && (
              <div className='px-5 sm:px-6 pb-5 pt-0'>
                <p className='pl-7 text-sm text-[#4e463a] leading-[1.7] border-t border-[#efe8d9] pt-3.5'>
                  {item.answer}
                </p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default FAQAccordion;
