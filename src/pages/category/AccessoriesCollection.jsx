import React from 'react';
import CollectionPage from '../../component/shared/CollectionPage';
import accessoriesCampaignImg from '../../assets/images/cat_accessories_luxury_1797833593499.jpg';

const AccessoriesCollection = () => {
  return (
    <CollectionPage
      categoryKey='Accessories'
      eyebrow='Everyday Leather Carry'
      title='Accessories'
      subtitle='Laptop sleeves, backpacks, belts, and slim cardholders engineered for durability and timeless finish.'
      bannerImage={accessoriesCampaignImg}
      bannerAlt='Gigabull genuine leather accessories collection'
    />
  );
};

export default AccessoriesCollection;
