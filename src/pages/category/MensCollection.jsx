import React from 'react';
import CollectionPage from '../../component/shared/CollectionPage';
import mensCampaignImg from '../../assets/images/cat_mens_luxury_1797833592848.jpg';

const MensCollection = () => {
  return (
    <CollectionPage
      categoryKey="Men's Collection"
      eyebrow='Work & Travel Essentials'
      title="Men's Collection"
      subtitle='Full-grain briefcases, hunter-leather bags, belts, and RFID-safe wallets crafted to age with distinction.'
      bannerImage={mensCampaignImg}
      bannerAlt="Gigabull Men's genuine leather collection"
    />
  );
};

export default MensCollection;