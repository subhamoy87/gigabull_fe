import React from 'react';
import { CommonReturnImg } from '../assets/common';
import PageHero from '../component/shared/PageHero';

const ReturnPolicyPage = () => {
  return (
    <div className='w-full font-sans bg-ivory text-[#3b352c]'>
      <PageHero
        image={CommonReturnImg}
        imageAlt='Return and exchange policy banner'
        eyebrow='Policies & Legal'
        title='Return and Exchange Policy'
        subtitle='Guidelines for returns, transit damage claims, repairs, and exchanges.'
        breadcrumbLabel='Return Policy'
        compact
      />

      <section className='max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12'>
        <article className='rounded-2xl bg-white border border-[#e8e1d3] p-6 sm:p-10 lg:p-12 space-y-6 text-sm sm:text-[15px] leading-[1.8] shadow-[0_14px_32px_-22px_rgba(23,20,18,0.16)]'>
          <p className='font-heading font-semibold text-base sm:text-lg text-[#171412]'>
            We want you to be happy with your products. Your satisfaction is our reward!
          </p>

          <p>
            Shivansh International accepts the return of products only restricted to
            order deals among merchant and customer. This solitary involves deals
            on the web, and not through retail outlets.
          </p>

          <p>
            Any item that has been hampered or harmed while transportation must be
            told by email within 48 hours of the item being delivered and returned
            back to our distribution center inside a precise time-frame of one
            week, else Shivansh International won’t be at risk to acknowledge the
            product. In such cases, the client should send an email to{' '}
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
            </a>{' '}
            and a quick response is ensured from our end. We will examine the harm
            from our end and fix the merchandise in its entirety.
          </p>

          <p>
            ALL dispatches of this nature will be borne by the actual client.
            Shivansh International will just bear the costs of the exchange after
            the maintenance of the product.
          </p>

          <p>
            In cases wherein due to usage of the merchandise, some part of the
            product is damaged, such as hardware – locks, studs, screws, buckles,
            straps, will only be repaired within a period of two weeks from the
            time of receipt of the merchandise after dispatch from our warehouse.
          </p>

          <p>
            Please note, damaged products specific to repair will have to be
            couriered back to our warehouse wherein all costs will be borne by the
            customer themselves. Shivansh International will only bear the expenses
            of the transaction after the repair of the merchandise.
          </p>

          <section className='pt-2'>
            <h2 className='font-heading font-bold text-lg text-[#171412] mb-2'>
              Exchange or Return Terms &amp; Conditions
            </h2>
            <p className='mb-3'>
              All exchanges and returns would need to be raised within one week of
              the invoice date for Indian orders, and 20 days for overseas orders.
            </p>
            <p className='mb-2'>
              For whatever reason that you are not satisfied, we would be most happy
              to provide exchanges and returns for all items purchased from us if
              the following conditions are met:
            </p>
            <ul className='list-disc pl-6 space-y-1.5 text-[#4e463a] mb-3'>
              <li>All items must be in their original packaging with product tags intact</li>
              <li>All items must be unworn, unused, unwashed, and in the same original condition</li>
              <li>Leather Bags should have no scuff marks on same outside</li>
              <li>Original receipts would need to be included</li>
              <li>All items would need to be purchased originally from India</li>
            </ul>
            <p>
              If none of the above conditions are met, we regret to inform you that
              we are unable to process any claims for exchanges or refund regardless
              that the items have been mailed back to us.
            </p>
          </section>

          <section className='pt-2'>
            <h2 className='font-heading font-bold text-lg text-[#171412] mb-2'>
              Exchange or Return Required Detail
            </h2>
            <div className='space-y-4'>
              <p>
                You will need to include your original invoice together with the
                item(s) in its original condition and packaging.
              </p>
              <p>
                Kindly print and fill up the Exchange/Return Request Form here and
                follow the steps indicated in the form for your exchange.
              </p>
              <p className='font-semibold text-[#171412]'>
                Mail us your parcel via a traceable mode of postage.
              </p>
              <p>
                Wait for our email confirmation and you will be notified. Generally,
                the processing period is 5 working days upon receipt of your parcel.
              </p>
              <p>
                No refunds will be given for taxes, duties, tariffs and excise charges
                levied for overseas orders either for refunds or exchanged items.
              </p>
              <p>
                All returns and exchanges made via online portal at{' '}
                <a
                  href='https://www.gigabull.in'
                  target='_blank'
                  rel='noopener noreferrer'
                  className='text-[#8a6518] font-semibold underline hover:text-[#171412]'
                >
                  www.gigabull.in
                </a>{' '}
                would need to be shipped to:
              </p>
            </div>
          </section>

          <address className='rounded-xl bg-[#f5efe4] border border-[#e6dcc8] p-5 space-y-2 text-[#171412] not-italic mt-4'>
            <p className='font-heading font-bold text-base'>Shivansh International</p>
            <p className='text-sm text-[#3b352c]'>
              P-68, Sector-A, Metropolitan, Co-Operative Housing Society Ltd,
              <br />
              Canal South Road, Kolkata – 700105
            </p>
            <p className='text-sm tabular-nums'>
              <span className='font-semibold'>Tel:</span> +91-9874525414
            </p>
            <p className='text-sm'>
              <span className='font-semibold'>Email:</span>{' '}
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
            </p>
          </address>
        </article>
      </section>
    </div>
  );
};

export default ReturnPolicyPage;
