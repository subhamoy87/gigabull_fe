import React, { useState, useEffect, useRef } from 'react';
import { Download, ExternalLink, AlertCircle, FileText } from 'lucide-react';
import {
  supabase,
  getSupabaseStorageUrl,
  isSupabaseConfigured,
} from '../../config/supabaseClient';
import PageHero from './PageHero';

export default function PdfDocumentViewer({
  heroImage,
  heroAlt,
  eyebrow,
  title,
  subtitle,
  breadcrumbLabel,
  introText,
  documentLabel,
  documentName,
  storagePath,
  publicUrlOverride,
  fallbackSubject,
  icon = FileText,
}) {
  const Icon = icon;
  const [blobUrl, setBlobUrl] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pdfError, setPdfError] = useState(false);
  const activeBlobRef = useRef(null);

  const revokeActiveBlob = () => {
    if (activeBlobRef.current) {
      window.URL.revokeObjectURL(activeBlobRef.current);
      activeBlobRef.current = null;
    }
  };

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setPdfError(false);

    async function loadPdf() {
      if (!isSupabaseConfigured()) {
        if (isMounted) {
          revokeActiveBlob();
          setBlobUrl(null);
          setPdfError(true);
          setLoading(false);
        }
        return;
      }

      try {
        const { data, error } = await supabase.storage
          .from('site-documents')
          .download(storagePath);

        if (error || !data) {
          console.warn(
            'Supabase storage download notice:',
            error?.message || 'File not found'
          );

          const fallbackUrl =
            publicUrlOverride || getSupabaseStorageUrl(storagePath);
          if (fallbackUrl) {
            const res = await fetch(fallbackUrl);
            if (res.ok) {
              const contentType = res.headers.get('content-type');
              if (contentType && !contentType.includes('application/json')) {
                const arrayBuffer = await res.arrayBuffer();
                const pdfBlob = new Blob([arrayBuffer], {
                  type: 'application/pdf',
                });
                const localUrl = window.URL.createObjectURL(pdfBlob);
                if (isMounted) {
                  revokeActiveBlob();
                  activeBlobRef.current = localUrl;
                  setBlobUrl(localUrl);
                  setLoading(false);
                  return;
                }
                window.URL.revokeObjectURL(localUrl);
                return;
              }
            }
          }

          if (isMounted) {
            revokeActiveBlob();
            setBlobUrl(null);
            setPdfError(true);
            setLoading(false);
          }
          return;
        }

        const pdfBlob = new Blob([data], { type: 'application/pdf' });
        const localUrl = window.URL.createObjectURL(pdfBlob);

        if (isMounted) {
          revokeActiveBlob();
          activeBlobRef.current = localUrl;
          setBlobUrl(localUrl);
          setLoading(false);
        } else {
          window.URL.revokeObjectURL(localUrl);
        }
      } catch (err) {
        console.warn(`Error loading ${fallbackSubject} PDF:`, err);
        if (isMounted) {
          revokeActiveBlob();
          setBlobUrl(null);
          setPdfError(true);
          setLoading(false);
        }
      }
    }

    loadPdf();

    return () => {
      isMounted = false;
      revokeActiveBlob();
    };
  }, [storagePath, publicUrlOverride, fallbackSubject]);

  const handleDownloadPdf = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    const safeFileName = documentName.endsWith('.pdf')
      ? documentName
      : `${documentName}.pdf`;

    if (blobUrl) {
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = safeFileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return;
    }

    try {
      const { data, error } = await supabase.storage
        .from('site-documents')
        .download(storagePath);

      if (error || !data) throw error || new Error('File download failed');

      const pdfBlob = new Blob([data], { type: 'application/pdf' });
      const downloadUrl = window.URL.createObjectURL(pdfBlob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = safeFileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
    } catch (err) {
      console.warn('Download notice:', err);
      const publicUrl =
        publicUrlOverride || getSupabaseStorageUrl(storagePath);
      if (publicUrl) window.open(publicUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const publicViewUrl =
    publicUrlOverride || getSupabaseStorageUrl(storagePath);

  return (
    <div className='w-full bg-ivory font-sans'>
      <PageHero
        image={heroImage}
        imageAlt={heroAlt}
        eyebrow={eyebrow}
        title={title}
        subtitle={subtitle}
        breadcrumbLabel={breadcrumbLabel}
      />

      <section className='max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12'>
        {introText && (
          <p className='text-sm sm:text-[15px] text-[#595043] max-w-3xl mb-6 leading-relaxed'>
            {introText}
          </p>
        )}

        <div className='w-full rounded-2xl overflow-hidden border border-[#e3d9c5] bg-[#171412] shadow-[0_18px_38px_-22px_rgba(23,20,18,0.28)]'>
          <div className='bg-[#171412] px-4 sm:px-6 py-3.5 border-b border-white/10 flex flex-wrap items-center justify-between gap-3'>
            <div className='flex items-center gap-3 min-w-0'>
              <div className='w-9 h-9 rounded-lg bg-primary/15 border border-primary/30 flex items-center justify-center text-primary shrink-0'>
                <Icon className='w-4 h-4' />
              </div>
              <div className='min-w-0'>
                <p className='text-[10px] uppercase tracking-[0.14em] text-stone-400'>
                  {documentLabel}
                </p>
                <h2 className='text-sm sm:text-[15px] font-heading font-semibold text-white truncate'>
                  {documentName}
                </h2>
              </div>
            </div>

            <div className='flex items-center gap-2'>
              {!pdfError && (
                <a
                  href={blobUrl || publicViewUrl}
                  target='_blank'
                  rel='noopener noreferrer'
                  className='inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-stone-100 text-xs font-semibold transition-colors whitespace-nowrap'
                >
                  <ExternalLink className='w-3.5 h-3.5' />
                  <span>Open Fullscreen</span>
                </a>
              )}
              <button
                type='button'
                onClick={handleDownloadPdf}
                disabled={pdfError}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary hover:bg-secondary text-[#171412] text-xs font-semibold transition-colors whitespace-nowrap ${
                  pdfError ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
                }`}
              >
                <Download className='w-3.5 h-3.5' />
                <span>Download PDF</span>
              </button>
            </div>
          </div>

          <div className='relative w-full h-[78vh] min-h-[460px] bg-[#211d19]'>
            {loading ? (
              <div className='flex flex-col items-center justify-center h-full text-primary gap-3'>
                <div className='w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin' />
                <span className='text-xs font-medium text-stone-300'>
                  Loading {fallbackSubject} PDF...
                </span>
              </div>
            ) : pdfError || !blobUrl ? (
              <div className='flex flex-col items-center justify-center h-full text-stone-300 text-sm gap-3 p-6 text-center'>
                <div className='w-12 h-12 rounded-full bg-primary/15 border border-primary/30 flex items-center justify-center text-primary mb-1'>
                  <AlertCircle className='w-5 h-5' />
                </div>
                <p className='text-primary font-heading font-semibold text-base'>
                  {fallbackSubject} PDF Not Available Yet
                </p>
                <p className='text-xs text-stone-400 max-w-md leading-relaxed'>
                  The PDF document has not been uploaded to Supabase Storage yet. Please log into the{' '}
                  <strong className='text-stone-200'>
                    Admin Panel → PDF File Manager
                  </strong>{' '}
                  tab and upload your {fallbackSubject} PDF file.
                </p>
              </div>
            ) : (
              <iframe
                src={blobUrl}
                title={documentName}
                className='w-full h-full border-0'
              />
            )}
          </div>
        </div>

        <p className='text-center mt-4 text-xs sm:text-sm text-[#615748]'>
          Can’t view the {fallbackSubject.toLowerCase()}?{' '}
          <button
            type='button'
            onClick={handleDownloadPdf}
            disabled={pdfError}
            className='text-[#8a6518] font-semibold underline hover:text-[#171412] transition-colors cursor-pointer disabled:opacity-50'
          >
            Download {documentName}
          </button>
          {!pdfError && (
            <>
              {' '}
              or{' '}
              <a
                href={blobUrl || publicViewUrl}
                target='_blank'
                rel='noopener noreferrer'
                className='text-[#8a6518] font-semibold underline hover:text-[#171412] transition-colors'
              >
                Open in New Tab
              </a>
            </>
          )}
          .
        </p>
      </section>
    </div>
  );
}
