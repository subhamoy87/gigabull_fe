import React from 'react';
import { CommonPrivacyImg } from '../assets/common';
import PageHero from '../component/shared/PageHero';

const PrivacyPolicyPage = () => {
  return (
    <div className='w-full font-sans bg-ivory text-[#3b352c]'>
      <PageHero
        image={CommonPrivacyImg}
        imageAlt='Privacy policy banner'
        eyebrow='Policies & Legal'
        title='Privacy Policy'
        subtitle='How Shivansh International collects, uses, and protects your personal information.'
        breadcrumbLabel='Privacy Policy'
        compact
      />

      <section className='max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12'>
        <article className='rounded-2xl bg-white border border-[#e8e1d3] p-6 sm:p-10 lg:p-12 space-y-7 text-sm sm:text-[15px] leading-[1.8] shadow-[0_14px_32px_-22px_rgba(23,20,18,0.16)]'>
          <p>
            This Privacy Policy describes how Shivansh International collects,
            uses, and shares your personal information when you visit or make a
            purchase from our website www.gigabull.in. We are committed to
            protecting your privacy and handling your data responsibly.
          </p>

          <section>
            <h2 className='font-heading font-bold text-lg text-[#171412] mb-2'>
              Information We Collect
            </h2>
            <p>
              When you visit the Site, we automatically collect certain
              information about your device, including your IP address, web
              browser, time zone, and some of the cookies that are installed on
              your device. Additionally, when you make a purchase or attempt to
              make a purchase, we collect information about you, including your
              name, billing address, shipping address, email address, phone
              number, and payment information. We may also collect information
              you provide to us through forms on the Site, such as contact
              forms.
            </p>
          </section>

          <section>
            <h2 className='font-heading font-bold text-lg text-[#171412] mb-2'>
              How We Use Your Information
            </h2>
            <p>
              We use the information we collect to fulfill your orders,
              communicate with you about your orders and our products,
              personalize your experience on the Site, and improve our Site and
              services. Specifically, we may use your information to:
            </p>
            <ul className='list-disc pl-6 mt-2.5 space-y-1.5 text-[#4e463a]'>
              <li>Process and fulfill your orders.</li>
              <li>Send you order confirmations and shipping updates.</li>
              <li>Respond to your inquiries and requests.</li>
              <li>Provide customer support.</li>
              <li>
                Send you marketing communications (if you have opted in to
                receive them).
              </li>
              <li>Improve the functionality and user experience of the Site.</li>
              <li>Analyze Site usage and trends.</li>
              <li>Prevent and detect fraud.</li>
              <li>Comply with legal obligations.</li>
            </ul>
          </section>

          <section>
            <h2 className='font-heading font-bold text-lg text-[#171412] mb-2'>
              Sharing Your Information
            </h2>
            <p>
              We may share your information with third-party service providers
              who help us operate our Site and fulfill your orders, such as
              payment processors, shipping carriers, and marketing agencies. We
              will never sell your personal information. We may also disclose
              your information if required by law or legal process. We ensure
              that our third-party service providers are contractually obligated
              to protect your information and only use it for the purposes we
              specify.
            </p>
          </section>

          <section>
            <h2 className='font-heading font-bold text-lg text-[#171412] mb-2'>
              Cookies
            </h2>
            <p>
              We use cookies to collect information about your browsing activity
              on the Site. Cookies are small text files that are stored on your
              device. We use cookies to personalize your experience, remember
              your preferences, and track Site usage. You can choose to disable
              cookies in your browser settings, but this may affect the
              functionality of the Site.
            </p>
          </section>

          <section>
            <h2 className='font-heading font-bold text-lg text-[#171412] mb-2'>
              Data Retention
            </h2>
            <p>
              We will retain your personal information for as long as necessary
              to fulfill the purposes for which it was collected, including
              fulfilling your orders, providing customer support, and complying
              with legal obligations.
            </p>
          </section>

          <section>
            <h2 className='font-heading font-bold text-lg text-[#171412] mb-2'>
              Your Rights
            </h2>
            <p>
              You have the right to access, correct, and delete your personal
              information. You also have the right to object to the processing
              of your personal information. If you would like to exercise any of
              these rights, please contact us at{' '}
              <a
                href='mailto:admin@gigabull.in'
                className='text-[#8a6518] font-semibold underline hover:text-[#171412]'
              >
                admin@gigabull.in
              </a>{' '}
              /{' '}
              <a
                href='mailto:admin.shivansh@gmail.com'
                className='text-[#8a6518] font-semibold underline hover:text-[#171412]'
              >
                admin.shivansh@gmail.com
              </a>
              .
            </p>
          </section>

          <section>
            <h2 className='font-heading font-bold text-lg text-[#171412] mb-2'>
              Children’s Privacy
            </h2>
            <p>
              Our Site is not intended for children under the age of 13. We do
              not knowingly collect personal information from children under 13.
              If you become aware that a child under 13 has provided us with
              personal information, please contact us immediately.
            </p>
          </section>

          <section>
            <h2 className='font-heading font-bold text-lg text-[#171412] mb-2'>
              Changes to this Privacy Policy
            </h2>
            <p>
              We may update this Privacy Policy from time to time. Any changes
              will be posted on this page. We encourage you to review this
              Privacy Policy periodically.
            </p>
          </section>
        </article>
      </section>
    </div>
  );
};

export default PrivacyPolicyPage;
