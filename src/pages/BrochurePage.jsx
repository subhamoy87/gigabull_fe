import React from 'react';
import { FileText } from 'lucide-react';
import { brochureBannerImage } from '../assets/common';
import { useSiteData } from '../context/SiteDataContext';
import PdfDocumentViewer from '../component/shared/PdfDocumentViewer';

const BrochurePage = () => {
  const { documents } = useSiteData();

  return (
    <PdfDocumentViewer
      heroImage={brochureBannerImage}
      heroAlt='Gigabull product brochure banner'
      eyebrow='Digital Catalog'
      title='Product Brochure'
      subtitle='Explore our detailed catalog of handcrafted genuine leather goods, materials, and specifications.'
      breadcrumbLabel='Brochure'
      introText='Our brochure offers a comprehensive look at the materials, craftsmanship, and styles we offer across our collections. Scroll through below or download a copy for offline reference.'
      documentLabel='PDF Document'
      documentName={documents?.brochureName || 'Brochure Gigabull.pdf'}
      storagePath='pdfs/gigabull-brochure.pdf'
      publicUrlOverride={documents?.brochureUrl}
      fallbackSubject='Brochure'
      icon={FileText}
    />
  );
};

export default BrochurePage;
