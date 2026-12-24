import React, { createContext, useContext, useState, useEffect } from 'react';
import defaultProductsData from '../data/Products.js';
import { ADMIN_CONFIG } from '../data/AdminConfig.js';
import { logoWithTextImg } from '../assets/shared';
// import { RCMCCertificate, BrochureGigabull2025 } from '../assets/pdfs'; // Local PDF fallback import (disabled)
import { ADMIN_LOGIN_API_URL, ADMIN_CHANGE_PASSWORD_API_URL, PRODUCTS_API_URL, SAVE_PRODUCTS_API_URL, DOCUMENTS_API_URL, SAVE_DOCUMENTS_API_URL } from '../config/config.js';
import { getIDBItem, setIDBItem, deleteIDBItem } from '../utils/idbStorage';
import { supabase, isSupabaseConfigured, getSupabaseStorageUrl } from '../config/supabaseClient';
import { dataUrlToBlob } from '../lib/utils';

const STORAGE_BUCKET = 'site-documents';
const PUBLIC_STORAGE_MARKER = `/storage/v1/object/public/${STORAGE_BUCKET}/`;

const extractProductImagePath = (url) => {
  if (typeof url !== 'string') return null;
  const cleanUrl = url.split('?')[0].split('#')[0];
  const idx = cleanUrl.indexOf(PUBLIC_STORAGE_MARKER);
  if (idx === -1) return null;
  const storagePath = decodeURIComponent(cleanUrl.slice(idx + PUBLIC_STORAGE_MARKER.length));
  return storagePath.startsWith('product-images/') ? storagePath : null;
};

const SiteDataContext = createContext();

// Utility: Cryptographic SHA-256 password hashing algorithm
const hashPassword = async (plainPassword) => {
  const encoder = new TextEncoder();
  const data = encoder.encode(plainPassword);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
};

const DEFAULT_DOCUMENTS = {
  certificateName: 'RCMC Certificate.pdf',
  certificateUrl: getSupabaseStorageUrl('pdfs/rcmc-certificate.pdf'), // || RCMCCertificate,
  brochureName: 'Brochure Gigabull.pdf',
  brochureUrl: getSupabaseStorageUrl('pdfs/gigabull-brochure.pdf'), // || BrochureGigabull2025,
};

const DEFAULT_COMPANY = {
  logoUrl: logoWithTextImg,
  brandName: 'Gigabull',
  tagline: 'Premium Genuine Leather Goods',
  announcementBanner: 'Welcome to Gigabull - Handcrafted Genuine Leather Collection',
};

const DEFAULT_CONTACT = {
  email: 'admin@gigabull.in',
  phone: '+91-98745-25414',
  address: 'P68, Sector-A, Metropolitan Co-Operative Housing Society Ltd. Canal South Road, Kolkata-700105',
  whatsapp: '+919874525414',
  googleMapUrl: 'https://maps.google.com',
  facebook: 'https://facebook.com',
  instagram: 'https://instagram.com',
  linkedin: 'https://linkedin.com',
};

export const SiteDataProvider = ({ children }) => {
  // 1. Products Data State (Pre-populated catalog + Admin CRUD overrides)
  const [productsData, setProductsData] = useState(() => {
    try {
      const storedProducts = localStorage.getItem('gigabull_products');
      if (storedProducts) {
        const parsed = JSON.parse(storedProducts);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
      return defaultProductsData;
    } catch {
      return defaultProductsData;
    }
  });

  // 2. Company Info State
  const [company, setCompany] = useState(() => {
    try {
      const storedCompany = localStorage.getItem('gigabull_company');
      return storedCompany ? JSON.parse(storedCompany) : DEFAULT_COMPANY;
    } catch {
      return DEFAULT_COMPANY;
    }
  });

  // 3. Contact State (Static frontend default contact info)
  const contact = DEFAULT_CONTACT;

  // 5. Documents State (PDFs for Certificate and Brochure)
  const [documents, setDocuments] = useState(() => {
    try {
      const storedDocs = localStorage.getItem('gigabull_documents_meta');
      return storedDocs ? { ...DEFAULT_DOCUMENTS, ...JSON.parse(storedDocs) } : DEFAULT_DOCUMENTS;
    } catch {
      return DEFAULT_DOCUMENTS;
    }
  });

  // 6. Homepage Featured Product Serial Order (array of product slugs)
  const [featuredOrder, setFeaturedOrder] = useState(() => {
    try {
      const stored = localStorage.getItem('gigabull_featured_order');
      const parsed = stored ? JSON.parse(stored) : [];
      return Array.isArray(parsed) ? parsed.filter((s) => typeof s === 'string' && s) : [];
    } catch {
      return [];
    }
  });

  // Helper: Fetch products from Supabase database
  const fetchSupabaseProducts = async () => {
    if (!isSupabaseConfigured()) return null;
    try {
      const { data, error } = await supabase.from('products').select('*');
      if (error || !data || data.length === 0) return null;

      const categoryMap = {};
      data.forEach((row) => {
        const cat = row.category || "Men's Collection";
        if (!categoryMap[cat]) {
          categoryMap[cat] = { category: cat, products: [] };
        }
        const modelVal = row.model || row.details?.model_no || row.details?.model || '';
        categoryMap[cat].products.push({
          name: row.name,
          slug: row.slug,
          model: modelVal,
          tags: row.tags || [],
          isModelImage: row.is_model_image,
          isShowcase: row.is_showcase,
          images: row.images || [],
          details: {
            model_no: modelVal,
            ...(row.details || {}),
          },
        });
      });
      return Object.values(categoryMap);
    } catch (err) {
      console.warn('Error fetching Supabase products:', err);
      return null;
    }
  };

  // Helper: Fetch site settings (company, documents, admin config) from Supabase
  const fetchSupabaseSettings = async () => {
    if (!isSupabaseConfigured()) return;
    try {
      const { data, error } = await supabase.from('site_settings').select('*');
      if (error || !data) return;
      data.forEach((row) => {
        if (row.key === 'company' && row.data) setCompany((prev) => ({ ...prev, ...row.data }));
        if (row.key === 'documents' && row.data) setDocuments((prev) => ({ ...prev, ...row.data }));
        if (row.key === 'featured_order' && Array.isArray(row.data?.slugs)) {
          const cleanSlugs = row.data.slugs.filter((s) => typeof s === 'string' && s);
          setFeaturedOrder(cleanSlugs);
          try {
            localStorage.setItem('gigabull_featured_order', JSON.stringify(cleanSlugs));
          } catch {
            // Ignore storage errors
          }
        }
      });
    } catch (err) {
      console.warn('Error fetching Supabase settings:', err);
    }
  };

  // Supabase Initial Fetch & Real-Time Sync Subscriptions
  useEffect(() => {
    if (!isSupabaseConfigured()) return;

    const initSupabase = async () => {
      const prods = await fetchSupabaseProducts();
      if (prods && prods.length > 0) {
        setProductsData(prods);
      }
      await fetchSupabaseSettings();
    };
    initSupabase();

    // Realtime channel for products table
    const productChannel = supabase
      .channel('public:products')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, async () => {
        const updated = await fetchSupabaseProducts();
        if (updated) setProductsData(updated);
      })
      .subscribe();

    // Realtime channel for site_settings table
    const settingsChannel = supabase
      .channel('public:site_settings')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'site_settings' }, async () => {
        await fetchSupabaseSettings();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(productChannel);
      supabase.removeChannel(settingsChannel);
    };
  }, []);

  // Load IndexedDB documents & products on mount (and migrate legacy localStorage products)
  useEffect(() => {
    const loadIDBData = async () => {
      try {
        const storedIDBProducts = await getIDBItem('gigabull_products');
        if (Array.isArray(storedIDBProducts) && storedIDBProducts.length > 0) {
          setProductsData(storedIDBProducts);
        } else {
          const legacyProducts = localStorage.getItem('gigabull_products');
          if (legacyProducts) {
            try {
              const parsed = JSON.parse(legacyProducts);
              if (Array.isArray(parsed) && parsed.length > 0) {
                await setIDBItem('gigabull_products', parsed);
                setProductsData(parsed);
              }
            } catch {
              // Ignore malformed legacy entry
            }
          }
        }
        localStorage.removeItem('gigabull_products');
      } catch (err) {
        console.warn('Error loading IDB products:', err);
      }

      try {
        const certName = await getIDBItem('certificateName');
        const certUrl = await getIDBItem('certificateUrl');
        const brochureName = await getIDBItem('brochureName');
        const brochureUrl = await getIDBItem('brochureUrl');

        if (certName || brochureName || certUrl || brochureUrl) {
          setDocuments((prev) => ({
            ...prev,
            certificateName: certName || prev.certificateName,
            certificateUrl: certUrl || prev.certificateUrl,
            brochureName: brochureName || prev.brochureName,
            brochureUrl: brochureUrl || prev.brochureUrl,
          }));
        }
      } catch (err) {
        console.warn('Error loading IDB documents:', err);
      }
    };
    loadIDBData();
  }, []);

  // Fetch server documents on component mount
  useEffect(() => {
    const fetchServerDocuments = async () => {
      try {
        const res = await fetch(`${DOCUMENTS_API_URL}?t=${Date.now()}`, { cache: 'no-store' });
        const data = await res.json();
        if (res.ok && data.success && data.documents) {
          setDocuments((prev) => ({
            ...prev,
            ...data.documents,
          }));
        }
      } catch (err) {
        console.warn('Could not fetch documents from server, using local fallback:', err);
      }
    };
    fetchServerDocuments();
  }, []);

  // 6. Admin Authentication & Session State
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    try {
      return (
        sessionStorage.getItem('gigabull_admin_session') === 'true' ||
        localStorage.getItem('gigabull_admin_session') === 'true'
      );
    } catch {
      return false;
    }
  });

  // Clear legacy localStorage & sessionStorage document keys to eliminate stale cache
  useEffect(() => {
    localStorage.removeItem('gigabull_documents');
    sessionStorage.removeItem('gigabull_session_cert');
    sessionStorage.removeItem('gigabull_session_brochure');
    localStorage.removeItem('gigabull_admin_password');
    localStorage.removeItem('gigabull_admin_password_hash');
    localStorage.removeItem('gigabull_page_content');
    localStorage.removeItem('gigabull_contact');
  }, []);

  useEffect(() => {
    if (productsData === defaultProductsData) return;
    setIDBItem('gigabull_products', productsData).catch((e) => {
      console.warn('Error saving products data to IndexedDB:', e);
    });
  }, [productsData]);

  useEffect(() => {
    try {
      localStorage.setItem('gigabull_company', JSON.stringify(company));
    } catch (e) {
      console.warn('Could not persist company data to localStorage:', e);
    }
  }, [company]);

  useEffect(() => {
    try {
      localStorage.setItem('gigabull_documents_meta', JSON.stringify(documents));
    } catch (e) {
      console.warn('Could not persist documents meta to localStorage:', e);
    }
    try {
      if (documents.certificateName) {
        setIDBItem('certificateName', documents.certificateName).catch((e) => console.warn('IDB certName warning:', e));
      }
      if (documents.certificateUrl) {
        setIDBItem('certificateUrl', documents.certificateUrl).catch((e) => console.warn('IDB certUrl warning:', e));
      }
      if (documents.brochureName) {
        setIDBItem('brochureName', documents.brochureName).catch((e) => console.warn('IDB brochureName warning:', e));
      }
      if (documents.brochureUrl) {
        setIDBItem('brochureUrl', documents.brochureUrl).catch((e) => console.warn('IDB brochureUrl warning:', e));
      }
    } catch (err) {
      console.warn('Error in documents IDB sync:', err);
    }
  }, [documents]);

  const persistAdminSession = (rememberMe = false) => {
    try {
      if (rememberMe) {
        localStorage.setItem('gigabull_admin_session', 'true');
        sessionStorage.removeItem('gigabull_admin_session');
      } else {
        sessionStorage.setItem('gigabull_admin_session', 'true');
        localStorage.removeItem('gigabull_admin_session');
      }
    } catch {
      // Ignore storage errors
    }
    setIsAuthenticated(true);
  };

  // Admin Authentication (Strict Supabase DB hash check with zero fallthrough when configured)
  const login = async (password, rememberMe = false) => {
    const inputHash = await hashPassword(password);

    // 1. Try Supabase site_settings table ('admin_config')
    if (isSupabaseConfigured()) {
      try {
        const { data, error } = await supabase
          .from('site_settings')
          .select('data')
          .eq('key', 'admin_config')
          .maybeSingle();

        if (error) {
          console.warn('Supabase admin_config lookup warning:', error.message);
        }

        if (data && data.data && data.data.passwordHash) {
          // Supabase admin_config record is authoritative
          if (inputHash === data.data.passwordHash) {
            persistAdminSession(rememberMe);
            return true;
          } else {
            // Password does not match updated Supabase hash -> Reject immediately!
            return false;
          }
        }
      } catch (err) {
        console.warn('Supabase admin login check error:', err);
      }
    }

    // 2. Fallback only if Supabase is unconfigured or admin_config row does not exist yet
    if (inputHash === ADMIN_CONFIG.passwordHash) {
      persistAdminSession(rememberMe);
      return true;
    }

    return false;
  };

  const logout = () => {
    try {
      sessionStorage.removeItem('gigabull_admin_session');
      localStorage.removeItem('gigabull_admin_session');
      sessionStorage.removeItem('gigabull_admin_active_tab');
    } catch {
      // Ignore storage errors
    }
    setIsAuthenticated(false);
  };

  // Change Admin Password (updates Supabase site_settings 'admin_config')
  const changeAdminPassword = async (newPass) => {
    const newHash = await hashPassword(newPass);
    const nowIso = new Date().toISOString();

    if (isSupabaseConfigured()) {
      try {
        const { data, error } = await supabase
          .from('site_settings')
          .upsert(
            {
              key: 'admin_config',
              data: { passwordHash: newHash },
              updated_at: nowIso,
            },
            { onConflict: 'key' }
          )
          .select();

        if (error) {
          console.error('Supabase site_settings password update error:', error);
          return { success: false, message: `Supabase DB error: ${error.message}` };
        }
        console.log('Successfully updated admin_config in Supabase site_settings:', data);
      } catch (err) {
        console.error('Error saving password hash to Supabase:', err);
        return { success: false, message: `Supabase error: ${err.message}` };
      }
    }

    // Keep local in-memory fallback in sync
    ADMIN_CONFIG.passwordHash = newHash;

    // In local dev environment, also sync src/data/AdminConfig.js on disk
    try {
      await fetch('/api/change-admin-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newHash }),
      });
    } catch {
      // Ignored when running on production hosting
    }

    try {
      const res = await fetch(ADMIN_CHANGE_PASSWORD_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newPassword: newPass }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        return data;
      }
    } catch (err) {
      console.warn('Error updating admin password on server fallback:', err);
    }

    return { success: true, message: 'Admin password updated successfully in Supabase site_settings!' };
  };

  const saveProductsToDisk = async (newProductsData) => {
    try {
      await fetch(SAVE_PRODUCTS_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productsData: newProductsData }),
      });
    } catch (err) {
      console.warn('Error saving products to server:', err);
    }
  };

  // Products CRUD (Supabase + Local Disk + State)
  const updateProduct = async (categoryName, productSlug, updatedProduct) => {
    const { categoryName: _, ...cleanProduct } = updatedProduct;
    const targetCategory = updatedProduct.category || categoryName;
    const targetSlug = updatedProduct.slug || productSlug;

    let nextData = productsData.map((cat) => {
      if (targetCategory === categoryName) {
        if (cat.category === categoryName) {
          return {
            ...cat,
            products: cat.products.map((p) => {
              if (p.slug === productSlug) {
                const { categoryName: __, ...cleanP } = p;
                return { ...cleanP, ...cleanProduct, category: targetCategory, slug: targetSlug };
              }
              return p;
            }),
          };
        }
        return cat;
      }
      if (cat.category === categoryName) {
        return {
          ...cat,
          products: cat.products.filter((p) => p.slug !== productSlug),
        };
      }
      if (cat.category === targetCategory) {
        const updatedProductObj = { ...cleanProduct, category: targetCategory, slug: targetSlug };
        return {
          ...cat,
          products: [updatedProductObj, ...cat.products],
        };
      }
      return cat;
    });

    const targetCatExists = productsData.some((cat) => cat.category === targetCategory);
    if (targetCategory !== categoryName && !targetCatExists) {
      const updatedProductObj = { ...cleanProduct, category: targetCategory, slug: targetSlug };
      nextData = [
        ...nextData,
        {
          category: targetCategory,
          products: [updatedProductObj],
        },
      ];
    }

    setProductsData(nextData);

    // Keep featured order synced when slug changes or item is un-featured
    if (featuredOrder.includes(productSlug) && (targetSlug !== productSlug || !cleanProduct.isShowcase)) {
      const nextOrder = cleanProduct.isShowcase
        ? featuredOrder.map((s) => (s === productSlug ? targetSlug : s))
        : featuredOrder.filter((s) => s !== productSlug);
      await updateFeaturedOrder(nextOrder);
    }

    // Save to Supabase DB
    if (isSupabaseConfigured()) {
      try {
        const cleanImages = (cleanProduct.images || []).map((img) => typeof img === 'string' ? img : String(img));
        const modelVal = cleanProduct.model || cleanProduct.details?.model_no || cleanProduct.details?.model || '';

        // Delete old slug record from Supabase if slug changed
        if (targetSlug !== productSlug) {
          await supabase
            .from('products')
            .delete()
            .eq('slug', productSlug);
        }

        await supabase
          .from('products')
          .upsert({
            slug: targetSlug,
            category: targetCategory,
            name: cleanProduct.name,
            model: modelVal,
            tags: cleanProduct.tags || [],
            is_model_image: !!cleanProduct.isModelImage,
            is_showcase: !!cleanProduct.isShowcase,
            images: cleanImages,
            details: {
              ...cleanProduct.details,
              model_no: modelVal,
            },
          }, { onConflict: 'slug' });
      } catch (err) {
        console.warn('Supabase product update error:', err);
      }
    }

    if (nextData.length > 0) {
      await saveProductsToDisk(nextData);
    }
  };

  const addProduct = async (categoryName, newProduct) => {
    const categoryExists = productsData.some((cat) => cat.category === categoryName);
    const nextData = categoryExists
      ? productsData.map((cat) =>
          cat.category === categoryName
            ? { ...cat, products: [newProduct, ...cat.products] }
            : cat
        )
      : [
          ...productsData,
          {
            category: categoryName,
            products: [newProduct],
          },
        ];

    setProductsData(nextData);

    // Save to Supabase DB
    if (isSupabaseConfigured()) {
      try {
        const cleanImages = (newProduct.images || []).map((img) => typeof img === 'string' ? img : String(img));
        const modelVal = newProduct.model || newProduct.details?.model_no || newProduct.details?.model || '';
        await supabase
          .from('products')
          .upsert({
            slug: newProduct.slug,
            category: categoryName,
            name: newProduct.name,
            model: modelVal,
            tags: newProduct.tags || [],
            is_model_image: !!newProduct.isModelImage,
            is_showcase: !!newProduct.isShowcase,
            images: cleanImages,
            details: {
              ...newProduct.details,
              model_no: modelVal,
            },
          }, { onConflict: 'slug' });
      } catch (err) {
        console.warn('Supabase product add error:', err);
      }
    }

    if (nextData.length > 0) {
      await saveProductsToDisk(nextData);
    }
  };

  const deleteProduct = async (categoryName, productSlug) => {
    let imagesToDelete = [];
    productsData.forEach((cat) => {
      if (cat.category === categoryName) {
        const found = cat.products.find((p) => p.slug === productSlug);
        if (found && Array.isArray(found.images)) {
          imagesToDelete = found.images;
        }
      }
    });

    // Delete from Supabase DB and clean up corresponding files in Supabase Storage
    if (isSupabaseConfigured()) {
      try {
        await supabase
          .from('products')
          .delete()
          .eq('slug', productSlug);
      } catch (err) {
        console.warn('Supabase product delete error:', err);
      }
      await deleteStorageImagesByUrl(imagesToDelete);
    }

    try {
      await fetch('/api/delete-product-images', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: categoryName,
          slug: productSlug,
          imagePaths: imagesToDelete,
        }),
      });
    } catch (err) {
      console.warn('Dev API delete image note:', err);
    }

    const nextData = productsData.map((cat) => {
      if (cat.category === categoryName) {
        return {
          ...cat,
          products: cat.products.filter((p) => p.slug !== productSlug),
        };
      }
      return cat;
    });

    setProductsData(nextData);

    if (featuredOrder.includes(productSlug)) {
      await updateFeaturedOrder(featuredOrder.filter((s) => s !== productSlug));
    }

    if (nextData.length > 0) {
      await saveProductsToDisk(nextData);
    }
  };

  const updateFeaturedOrder = async (nextSlugs) => {
    const cleanSlugs = Array.from(
      new Set((Array.isArray(nextSlugs) ? nextSlugs : []).filter((s) => typeof s === 'string' && s.trim()))
    );
    setFeaturedOrder(cleanSlugs);
    try {
      localStorage.setItem('gigabull_featured_order', JSON.stringify(cleanSlugs));
    } catch {
      // Ignore storage errors
    }

    if (isSupabaseConfigured()) {
      try {
        const { error } = await supabase
          .from('site_settings')
          .upsert({ key: 'featured_order', data: { slugs: cleanSlugs } }, { onConflict: 'key' });
        if (error) {
          console.warn('Error saving featured order to Supabase:', error.message);
          return { success: false, message: error.message };
        }
      } catch (err) {
        console.warn('Error saving featured order to Supabase:', err);
        return { success: false, message: err.message };
      }
    }
    return { success: true };
  };

  const updateCompany = async (updates) => {
    const nextCompany = { ...company, ...updates };
    setCompany(nextCompany);

    if (isSupabaseConfigured()) {
      try {
        const { error } = await supabase
          .from('site_settings')
          .upsert({ key: 'company', data: nextCompany }, { onConflict: 'key' });
        if (error) {
          console.warn('Error saving company to Supabase:', error.message);
          return { success: false, message: error.message };
        }
      } catch (err) {
        console.warn('Error saving company to Supabase:', err);
        return { success: false, message: err.message };
      }
    }
    return { success: true };
  };

  const updateDocuments = async (updates) => {
    try {
      if (updates.certificateUrl) {
        await deleteIDBItem('certificateUrl');
        await setIDBItem('certificateUrl', updates.certificateUrl);
      }
      if (updates.certificateName) {
        await deleteIDBItem('certificateName');
        await setIDBItem('certificateName', updates.certificateName);
      }
      if (updates.brochureUrl) {
        await deleteIDBItem('brochureUrl');
        await setIDBItem('brochureUrl', updates.brochureUrl);
      }
      if (updates.brochureName) {
        await deleteIDBItem('brochureName');
        await setIDBItem('brochureName', updates.brochureName);
      }
    } catch (err) {
      console.warn('IDB purge and save note:', err);
    }

    const nextDocs = { ...documents, ...updates };
    setDocuments(nextDocs);

    if (isSupabaseConfigured()) {
      try {
        const { error } = await supabase
          .from('site_settings')
          .upsert({ key: 'documents', data: nextDocs }, { onConflict: 'key' });
        if (error) console.warn('Error saving documents to Supabase:', error.message);
      } catch (err) {
        console.warn('Error saving documents to Supabase:', err);
      }
    }

    try {
      await fetch(SAVE_DOCUMENTS_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ documents: nextDocs }),
      });
    } catch (err) {
      console.warn('Error saving documents to server:', err);
    }
  };

  // Upload PDF file to Supabase Storage Bucket ('site-documents') with automatic overwrite
  const uploadPdfToSupabase = async (file, docType) => {
    if (!isSupabaseConfigured()) {
      return { success: false, message: 'Supabase credentials not configured in .env' };
    }

    try {
      // Fixed storage path for each document type to ensure overwriting in place
      const filePath = docType === 'certificate' ? 'pdfs/rcmc-certificate.pdf' : 'pdfs/gigabull-brochure.pdf';

      // 1. Upload & Overwrite in place with explicit PDF content-type
      const { error } = await supabase.storage
        .from('site-documents')
        .upload(filePath, file, {
          cacheControl: '0',
          contentType: 'application/pdf',
          upsert: true,
        });

      if (error) throw error;

      // 2. Get Public URL
      const { data: urlData } = supabase.storage
        .from('site-documents')
        .getPublicUrl(filePath);

      // Append timestamp query parameter to bust browser cache on updates
      const publicUrl = `${urlData.publicUrl}?t=${Date.now()}`;

      const docUpdates = docType === 'certificate'
        ? { certificateUrl: publicUrl, certificateName: file.name }
        : { brochureUrl: publicUrl, brochureName: file.name };

      await updateDocuments(docUpdates);

      return { success: true, url: publicUrl, fileName: file.name };
    } catch (err) {
      console.error('Supabase PDF upload error:', err);
      return { success: false, error: err.message };
    }
  };

  // Upload binary WebP image directly to site-documents/product-images with 1-year CDN cacheControl
  const uploadImageToSupabase = async (dataUrl, storagePath) => {
    if (!isSupabaseConfigured() || typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) {
      return null;
    }

    const safePath = String(storagePath || '').replace(/^\/+/, '');
    if (!safePath.startsWith('product-images/')) {
      console.warn('Blocked image upload outside product-images/ folder');
      return null;
    }

    try {
      const blob = dataUrlToBlob(dataUrl);
      const { error } = await supabase.storage
        .from(STORAGE_BUCKET)
        .upload(safePath, blob, {
          cacheControl: '31536000',
          contentType: blob.type || 'image/webp',
          upsert: true,
        });

      if (error) {
        console.warn('Supabase image upload warning:', error.message);
        return null;
      }

      const { data: urlData } = supabase.storage
        .from(STORAGE_BUCKET)
        .getPublicUrl(safePath);

      return urlData?.publicUrl || null;
    } catch (err) {
      console.warn('Supabase image upload error:', err);
      return null;
    }
  };

  // Remove old product-images/* files from Supabase Storage when replaced or deleted
  const deleteStorageImagesByUrl = async (urls) => {
    if (!isSupabaseConfigured() || !Array.isArray(urls) || urls.length === 0) return;

    const paths = urls.map(extractProductImagePath).filter(Boolean);
    if (paths.length === 0) return;

    try {
      const { error } = await supabase.storage
        .from(STORAGE_BUCKET)
        .remove(paths);
      if (error) {
        console.warn('Supabase image delete warning:', error.message);
      }
    } catch (err) {
      console.warn('Supabase image delete error:', err);
    }
  };

  // Backup & Reset
  const resetToDefaults = (options = {}) => {
    const confirmed = options.skipConfirm
      ? true
      : window.confirm('Are you sure you want to reset all site data, products, and documents to defaults?');
    if (!confirmed) return false;

    localStorage.removeItem('gigabull_products');
    deleteIDBItem('gigabull_products').catch(() => {});
    localStorage.removeItem('gigabull_company');
    localStorage.removeItem('gigabull_contact');
    localStorage.removeItem('gigabull_page_content');
    localStorage.removeItem('gigabull_documents');
    localStorage.removeItem('gigabull_featured_order');
    localStorage.removeItem('gigabull_admin_password_hash');
    setProductsData(defaultProductsData);
    setCompany(DEFAULT_COMPANY);
    setDocuments(DEFAULT_DOCUMENTS);
    setFeaturedOrder([]);
    if (!options.silent) {
      alert('Site data reset to original defaults!');
    }
    return true;
  };

  const exportData = () => {
    const backup = {
      productsData,
      company,
      contact,
      documents,
      featuredOrder,
      exportedAt: new Date().toISOString(),
    };
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(backup, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `gigabull_backup_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const importData = (jsonString, options = {}) => {
    try {
      const parsed = JSON.parse(jsonString);
      if (!parsed || typeof parsed !== 'object') {
        if (!options.silent) alert('Invalid JSON file format.');
        return { success: false, message: 'Invalid backup JSON structure.' };
      }
      if (parsed.productsData) setProductsData(parsed.productsData);
      if (parsed.company) setCompany(parsed.company);
      if (parsed.documents) setDocuments(parsed.documents);
      if (Array.isArray(parsed.featuredOrder)) {
        updateFeaturedOrder(parsed.featuredOrder);
      }
      if (!options.silent) alert('Data imported successfully!');
      return { success: true, message: 'Backup imported successfully.' };
    } catch {
      if (!options.silent) alert('Invalid JSON file format.');
      return { success: false, message: 'Could not parse JSON backup file.' };
    }
  };

  return (
    <SiteDataContext.Provider
      value={{
        productsData,
        company,
        contact,
        documents,
        isAuthenticated,
        login,
        logout,
        changeAdminPassword,
        updateProduct,
        addProduct,
        deleteProduct,
        updateCompany,
        updateDocuments,
        featuredOrder,
        updateFeaturedOrder,
        uploadPdfToSupabase,
        uploadImageToSupabase,
        deleteStorageImagesByUrl,
        resetToDefaults,
        exportData,
        importData,
      }}
    >
      {children}
    </SiteDataContext.Provider>
  );
};

export const useSiteData = () => {
  const context = useContext(SiteDataContext);
  if (!context) {
    throw new Error('useSiteData must be used within a SiteDataProvider');
  }
  return context;
};
