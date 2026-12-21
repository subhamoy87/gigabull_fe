import React from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AboutMainBanner, AboutSubBanner } from '../assets/about';
import PageHero from '../component/shared/PageHero';

const HIGHLIGHTS = [
  'We use only genuine leather for a luxurious feel and long-lasting durability.',
  'Every product is handmade by skilled artisans with precision and care.',
  'Get high-quality leather products at pocket-friendly prices without compromise.',
];

const COMPANY_FACTS = [
  { label: 'Name of Business', value: 'Shivansh International' },
  { label: 'Nature of Business', value: 'Manufacturer, Exporter And Supplier' },
  { label: 'Year of Establishment', value: '2022' },
  { label: 'No. of Employees', value: '100' },
  { label: 'No. of Designers', value: '02' },
  { label: 'Monthly Production Capacity', value: '20,000 to 50,000 pieces of every product' },
  { label: 'Working As Original Equipment', value: 'Yes' },
  { label: 'Banker', value: 'HDFC Bank' },
  { label: 'Legal Status of The Firm', value: 'Proprietorship Firm' },
  { label: 'Export Percentage', value: '100%' },
];

export default function AboutPage() {
  return (
    <div className='w-full bg-ivory font-sans'>
      <PageHero
        image={AboutMainBanner}
        imageAlt='Gigabull leather craftsmanship workshop'
        eyebrow='Heritage & Craftsmanship'
        title='About Our Company'
        subtitle='Genuine leather goods crafted by Shivansh International for discerning buyers worldwide.'
        breadcrumbLabel='About Us'
      />

      {/* Story Split Section */}
      <section className='max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14'>
        <div className='grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center'>
          <div className='lg:col-span-6'>
            <p className='text-[11px] sm:text-xs font-semibold tracking-[0.16em] uppercase text-[#8a6518] mb-2'>
              Our Story
            </p>
            <h2 className='font-heading font-bold text-2xl sm:text-3xl tracking-tight text-[#171412] [text-wrap:balance] mb-4'>
              Handcrafted Leather Built for Timeless Everyday Carry
            </h2>
            <p className='text-sm sm:text-[15px] text-[#4e463a] leading-[1.75] mb-6'>
              GIGABULL is committed to delivering premium genuine leather products that blend style, durability, and craftsmanship. We take pride in offering luxurious leather goods at pocket-friendly prices. Whether you&apos;re looking for wallets, clutches, or laptop bags, our collection is designed to meet your needs.
            </p>

            <div className='space-y-3 mb-7'>
              {HIGHLIGHTS.map((point) => (
                <div key={point} className='flex items-start gap-2.5'>
                  <CheckCircle2 className='w-4 h-4 text-[#8a6518] shrink-0 mt-1' />
                  <p className='text-sm text-[#3b352c] leading-relaxed'>{point}</p>
                </div>
              ))}
            </div>

            <div className='flex flex-wrap items-center gap-3'>
              <Link
                to='/mens-collection'
                className='inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#171412] text-primary hover:bg-[#2a2520] text-sm font-semibold transition-colors'
              >
                Explore Collections
                <ArrowRight className='w-4 h-4' />
              </Link>
              <Link
                to='/contact'
                className='inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white border border-[#e3d9c5] hover:border-[#171412] text-[#171412] text-sm font-semibold transition-colors'
              >
                Contact Our Team
              </Link>
            </div>
          </div>

          <div className='lg:col-span-6'>
            <div className='rounded-2xl overflow-hidden bg-white border border-[#e8e1d3] p-2.5 sm:p-3 shadow-[0_18px_36px_-22px_rgba(23,20,18,0.2)]'>
              <img
                src={AboutSubBanner}
                alt='GIGABULL Leather Products Collection'
                referrerPolicy='no-referrer'
                className='w-full h-auto rounded-xl object-cover'
              />
            </div>
          </div>
        </div>
      </section>

      {/* Key Company Facts Band */}
      <section className='bg-white border-t border-[#ece4d5]'>
        <div className='max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14'>
          <div className='max-w-2xl mb-7'>
            <p className='text-[11px] sm:text-xs font-semibold tracking-[0.16em] uppercase text-[#8a6518] mb-2'>
              Company Profile
            </p>
            <h2 className='font-heading font-bold text-2xl sm:text-3xl tracking-tight text-[#171412] [text-wrap:balance]'>
              Key Features of Gigabull
            </h2>
          </div>

          <div className='rounded-2xl bg-[#f5efe4] border border-[#e6dcc8] px-5 sm:px-8 py-2'>
            <dl className='grid grid-cols-1 md:grid-cols-2 md:gap-x-10'>
              {COMPANY_FACTS.map((fact) => (
                <div
                  key={fact.label}
                  className='py-4 border-b border-[#e3d7c2] last:border-b-0 md:[&:nth-last-child(2)]:border-b-0 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 sm:gap-4'
                >
                  <dt className='text-xs sm:text-sm text-[#6d6252] shrink-0'>
                    {fact.label}
                  </dt>
                  <dd className='text-sm sm:text-[15px] font-semibold text-[#171412] sm:text-right tabular-nums'>
                    {fact.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* Obsidian B2B Callout Strip */}
      <section className='bg-ivory border-t border-[#ece4d5]'>
        <div className='max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12'>
          <div className='rounded-2xl bg-[#171412] text-white p-6 sm:p-9 flex flex-col md:flex-row md:items-center justify-between gap-6'>
            <div className='max-w-2xl'>
              <p className='text-[11px] font-semibold tracking-[0.16em] uppercase text-primary mb-1.5'>
                Global Export &amp; OEM
              </p>
              <h2 className='font-heading font-bold text-xl sm:text-2xl mb-1.5'>
                Partner With Gigabull for Bulk &amp; Private Label Orders
              </h2>
              <p className='text-sm text-stone-300 leading-relaxed'>
                With 100% export focus and dedicated OEM production capacity, we support retail brands, corporate buyers, and international distributors.
              </p>
            </div>
            <Link
              to='/contact'
              className='inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-primary hover:bg-secondary text-[#171412] font-semibold text-sm whitespace-nowrap shrink-0 transition-colors'
            >
              Start an Enquiry
              <ArrowRight className='w-4 h-4' />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
