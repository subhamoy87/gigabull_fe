import React, { useEffect } from 'react';
import HomeHero from '../component/home/HomeHero';
import HomeCategories from '../component/home/HomeCategories';
import HomeProductsShowcase from '../component/home/HomeProductsShowcase';
import HomeParallex from '../component/home/HomeParallex';
import HomeCustomerReviews from '../component/home/HomeCustomerReviews';
import HomeClientele from '../component/home/HomeClientele';
// import HomePremiumAccessories from '../component/home/HomePremiumAccessories';
import { PING_API_URL } from '../config/config';

const HomePage = () => {
  useEffect(() => {
    const pingServer = async () => {
      try {
        await fetch(`${PING_API_URL}`, { mode: 'no-cors' });
      } catch {
        // Optional keep-alive ping; ignore when external backend is unreachable
      }
    };

    pingServer();

    const interval = setInterval(pingServer, 300000);

    return () => clearInterval(interval);
  }, []);

  return (
    <>
      <HomeHero />
      <HomeCategories />
      {/* <HomePremiumAccessories /> */}
      <HomeProductsShowcase />
      <HomeParallex />
      <HomeCustomerReviews />
      <HomeClientele />
    </>
  );
};

export default HomePage;
