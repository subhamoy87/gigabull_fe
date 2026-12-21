import React, { useState } from 'react';
import { CreditCard, Mail, MapPin, Phone, ArrowUpRight } from 'lucide-react';
import { ContactImg } from '../assets/contact';
import { useSiteData } from '../context/SiteDataContext';
import ContactForm from '../component/contact/ContactForm';
import PageHero from '../component/shared/PageHero';

const ContactPage = () => {
  const [loading, setLoading] = useState(true);
  const { contact } = useSiteData();

  const displayPhone = contact?.phone || '+91-98745-25414';
  const displayEmail = contact?.email || 'admin@gigabull.in';
  const displayAddress =
    contact?.address ||
    'P-68, Sector-A, Metropolitan Co-Operative Housing Society Ltd, Canal South Road, Kolkata – 700105';
  const telHref = `tel:${displayPhone.replace(/[^0-9+]/g, '')}`;

  return (
    <div className='w-full font-sans bg-ivory text-[#171412]'>
      <PageHero
        image={ContactImg}
        imageAlt='Contact Gigabull team'
        eyebrow='Direct Support & Wholesale'
        title='Contact Us'
        subtitle='Connect with our export and customer care team for quotes, OEM manufacturing, or order inquiries.'
        breadcrumbLabel='Contact Us'
      />

      {/* Quick Contact Details Row */}
      <section className='max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10'>
        <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
          <a
            href={telHref}
            className='rounded-xl bg-[#faf8f3] border border-[#e8e1d3] hover:border-[#171412]/35 p-5 flex items-start gap-3.5 transition-colors'
          >
            <div className='w-10 h-10 rounded-lg bg-[#171412] text-primary flex items-center justify-center shrink-0'>
              <Phone className='w-4 h-4' />
            </div>
            <div className='min-w-0'>
              <p className='text-[11px] font-semibold tracking-[0.12em] uppercase text-[#8a6518] mb-0.5'>
                Phone
              </p>
              <p className='font-heading font-semibold text-sm sm:text-[15px] text-[#171412] tabular-nums'>
                {displayPhone}
              </p>
              <p className='text-xs text-[#615748] mt-0.5'>Call or WhatsApp our desk</p>
            </div>
          </a>

          <a
            href={`mailto:${displayEmail}`}
            className='rounded-xl bg-[#faf8f3] border border-[#e8e1d3] hover:border-[#171412]/35 p-5 flex items-start gap-3.5 transition-colors'
          >
            <div className='w-10 h-10 rounded-lg bg-[#171412] text-primary flex items-center justify-center shrink-0'>
              <Mail className='w-4 h-4' />
            </div>
            <div className='min-w-0'>
              <p className='text-[11px] font-semibold tracking-[0.12em] uppercase text-[#8a6518] mb-0.5'>
                Email
              </p>
              <p className='font-heading font-semibold text-sm sm:text-[15px] text-[#171412] break-all'>
                {displayEmail}
              </p>
              <p className='text-xs text-[#615748] mt-0.5'>Quotes &amp; general support</p>
            </div>
          </a>

          <div className='rounded-xl bg-[#faf8f3] border border-[#e8e1d3] p-5 flex items-start gap-3.5'>
            <div className='w-10 h-10 rounded-lg bg-[#171412] text-primary flex items-center justify-center shrink-0'>
              <MapPin className='w-4 h-4' />
            </div>
            <div className='min-w-0'>
              <p className='text-[11px] font-semibold tracking-[0.12em] uppercase text-[#8a6518] mb-0.5'>
                Headquarters
              </p>
              <p className='text-xs sm:text-[13px] text-[#3b352c] leading-relaxed'>
                {displayAddress}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Map + Contact Form Split */}
      <section className='max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12'>
        <div className='grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch'>
          <div className='lg:col-span-6 flex'>
            <div className='relative w-full min-h-[380px] lg:min-h-full rounded-2xl overflow-hidden bg-white border border-[#e8e1d3] p-2 shadow-[0_16px_34px_-22px_rgba(23,20,18,0.18)]'>
              {loading && (
                <div className='absolute inset-2 bg-[#f4efe5] rounded-xl animate-pulse flex items-center justify-center z-10'>
                  <div className='w-8 h-8 border-2 border-[#171412] border-t-transparent rounded-full animate-spin' />
                </div>
              )}
              <iframe
                src='https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d9965.355950193825!2d88.3951078307683!3d22.556971416295514!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a0277edf0421f99%3A0xd336dfd249e9be87!2sGigabull!5e0!3m2!1sen!2sin!4v1749727093097!5m2!1sen!2sin'
                width='100%'
                height='100%'
                allowFullScreen
                loading='lazy'
                aria-label='Gigabull Location Map'
                title='Gigabull Location'
                className='rounded-xl w-full h-full min-h-[380px] border-0'
                onLoad={() => setLoading(false)}
              />
            </div>
          </div>

          <div className='lg:col-span-6 flex'>
            <ContactForm />
          </div>
        </div>
      </section>

      {/* Secure Payment Band */}
      <section className='bg-white border-t border-[#ece4d5]'>
        <div className='max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12'>
          <div className='rounded-2xl bg-[#171412] text-white p-6 sm:p-9 flex flex-col md:flex-row md:items-center justify-between gap-6'>
            <div className='max-w-2xl'>
              <p className='text-[11px] font-semibold tracking-[0.16em] uppercase text-primary mb-1.5'>
                Razorpay Verified
              </p>
              <h2 className='font-heading font-bold text-xl sm:text-2xl mb-1.5'>
                Make a Secure Payment
              </h2>
              <p className='text-sm text-stone-300 leading-relaxed'>
                By clicking the button, you will be redirected to Razorpay’s secure payment gateway. Gigabull ensures a safe and hassle-free transaction experience.
              </p>
            </div>
            <a
              className='inline-flex items-center justify-center gap-2 bg-primary hover:bg-secondary text-[#171412] font-semibold py-3 px-6 rounded-lg text-sm whitespace-nowrap shrink-0 transition-colors'
              target='_blank'
              rel='noopener noreferrer'
              href='https://razorpay.me/@gigabull'
            >
              <CreditCard size={17} />
              <span>Pay Here</span>
              <ArrowUpRight size={16} />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ContactPage;
