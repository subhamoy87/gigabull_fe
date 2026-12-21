import React from 'react';
import CollectionPage from '../../component/shared/CollectionPage';
import womensCampaignImg from '../../assets/images/cat_womens_luxury_1797833595707.jpg';

const WomensCollection = () => {
  return (
    <CollectionPage
      categoryKey="Women's Collection"
      eyebrow='Artisanal Elegance'
      title="Women's Collection"
      subtitle='Sculpted leather totes, refined handbags, purses, and clutches hand-finished for everyday sophistication.'
      bannerImage={womensCampaignImg}
      bannerAlt="Gigabull Women's genuine leather collection"
    />
  );
};

export default WomensCollection;
