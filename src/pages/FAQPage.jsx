import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { faqBannerImg } from '../assets/shared';
import FAQAccordion from '../component/about/FAQAccordion';
import PageHero from '../component/shared/PageHero';

export default function FAQPage() {
  return (
    <div className='bg-ivory font-sans'>
      <PageHero
        image={faqBannerImg}
        imageAlt='Frequently asked questions banner'
        eyebrow='Help & Information'
        title='Frequently Asked Questions'
        subtitle='Answers to common questions about Gigabull leather goods, ordering, shipping, and wholesale options.'
        breadcrumbLabel='FAQs'
      />

      <section className='max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14'>
        <FAQAccordion />

        <div className='mt-8 rounded-2xl bg-[#171412] text-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4'>
          <div>
            <h2 className='font-heading font-bold text-lg sm:text-xl mb-1'>
              Still Have Questions?
            </h2>
            <p className='text-sm text-stone-300'>
              Reach out to our team directly for custom orders or export details.
            </p>
          </div>
          <Link
            to='/contact'
            className='inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-primary hover:bg-secondary text-[#171412] font-semibold text-sm whitespace-nowrap shrink-0 transition-colors'
          >
            Contact Us
            <ArrowRight className='w-4 h-4' />
          </Link>
        </div>
      </section>

      <section className='bg-white border-t border-[#ece4d5]'>
        <div className='max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10'>
          <p className='text-[11px] font-semibold tracking-[0.16em] uppercase text-[#8a6518] mb-1'>
            Visit Us
          </p>
          <h2 className='font-heading font-bold text-xl sm:text-2xl text-[#171412] mb-4'>
            Our Kolkata Location
          </h2>
          <div className='h-80 sm:h-96 rounded-2xl overflow-hidden border border-[#e8e1d3] bg-[#faf8f3] p-2'>
            <iframe
              src='https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d9965.355950193825!2d88.3951078307683!3d22.556971416295514!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a0277edf0421f99%3A0xd336dfd249e9be87!2sGigabull!5e0!3m2!1sen!2sin!4v1749727093097!5m2!1sen!2sin'
              width='100%'
              height='100%'
              allowFullScreen
              loading='lazy'
              aria-label='Gigabull Location Map'
              title='Gigabull Location'
              className='w-full h-full rounded-xl border-0'
            />
          </div>
        </div>
      </section>
    </div>
  );
}
