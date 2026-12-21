import React from 'react';
import { CommonShippingDeliveryImg } from '../assets/common';
import PageHero from '../component/shared/PageHero';

const ShippingDeliveryPage = () => {
  return (
    <div className='w-full font-sans bg-ivory text-[#3b352c]'>
      <PageHero
        image={CommonShippingDeliveryImg}
        imageAlt='Shipping and delivery banner'
        eyebrow='Policies & Legal'
        title='Shipping & Delivery'
        subtitle='Information about domestic and international dispatch timelines, charges, and duties.'
        breadcrumbLabel='Shipping & Delivery'
        compact
      />

      <section className='max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12'>
        <article className='rounded-2xl bg-white border border-[#e8e1d3] p-6 sm:p-10 lg:p-12 space-y-6 text-sm sm:text-[15px] leading-[1.8] shadow-[0_14px_32px_-22px_rgba(23,20,18,0.16)]'>
          <p>
            Shipment or Delivery charges being calculated based on the additive
            weight of the whole order and are different for domestic and
            international delivery. Delivery charges may be nil for certain
            products or some nominal charges are levied.
          </p>
          <p>
            Due to any miscommunication or event that a non-delivery occurs on
            account of a mistake by you (i.e. wrong name, address, or contact
            number), any extra cost towards re-delivery shall be claimed by the
            user placing the order.
          </p>
          <p>
            Shipment/delivery time, of the order processing, starts from the day
            of receipt of the payment confirmed against the order placed with
            Shivansh International.
          </p>
          <p>
            Shipment/delivery time for a product depends on the time taken to
            procure the item, time taken to ship the item by courier service,
            location of the product, and location of the customer. Depending on
            all this an estimated delivery time frame will be given to the
            customer. Shivansh International shall not be liable for any delay /
            non-delivery of purchased goods by flood, fire, wars, acts of God or
            any cause that is beyond the control of Shivansh International.
          </p>
          <p>
            The client should consent to give valid and genuine data, to stay away
            from any sort of postponement or loss of merchandise. Shivansh
            International reserves the right to confirm and validate the information
            and other details provided by the user at any point of time. If upon
            confirmation, such user details are found not true (wholly or partly),
            Shivansh International has the right in its sole discretion to reject
            the registration and debar the user from using the services available
            at this website, and/or other affiliated websites without prior
            intimation whatsoever.
          </p>
          <div className='rounded-xl bg-[#f5efe4] border border-[#e6dcc8] p-5'>
            <p className='font-semibold text-[#171412]'>
              All Duties and taxes for international shipping shall be ensured by
              the customer. Shivansh International is not liable to pay any Duties or
              Taxes for International Shipping.
            </p>
          </div>
        </article>
      </section>
    </div>
  );
};

export default ShippingDeliveryPage;
