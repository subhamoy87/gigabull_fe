import React from 'react';
import { Award } from 'lucide-react';
import { certificateBannerImage } from '../assets/common';
import { useSiteData } from '../context/SiteDataContext';
import PdfDocumentViewer from '../component/shared/PdfDocumentViewer';

const CertificatePage = () => {
  const { documents } = useSiteData();

  return (
    <PdfDocumentViewer
      heroImage={certificateBannerImage}
      heroAlt='RCMC export certification banner'
      eyebrow='Verified Exporter'
      title='RCMC Certificate'
      subtitle='Issued by FIEO — Federation of Indian Export Organisations.'
      breadcrumbLabel='Certificate'
      introText='View or download our official Registration-Cum-Membership Certificate confirming Gigabull’s standing as a registered Indian leather goods exporter.'
      documentLabel='PDF Certificate'
      documentName={documents?.certificateName || 'RCMC Certificate.pdf'}
      storagePath='pdfs/rcmc-certificate.pdf'
      publicUrlOverride={documents?.certificateUrl}
      fallbackSubject='Certificate'
      icon={Award}
    />
  );
};

export default CertificatePage;
