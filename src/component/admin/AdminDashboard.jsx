import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Copy,
  Database,
  Download,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  Package,
  Plus,
  RotateCcw,
  Save,
  Search,
  Settings,
  ShieldCheck,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useSiteData } from '../../context/SiteDataContext';
import { convertImageToWebP } from '../../lib/utils';
import { seedSupabaseCatalog } from '../../utils/supabaseSeeder';
import {
  getOrderedFeaturedSlugs,
  moveFeaturedSlugToPosition,
  sortFeaturedProducts,
} from '../../utils/featuredOrder';
import { AdminThumbnail, AdminToast, ConfirmDialog } from './AdminUI';
import FeaturedReorderList from './FeaturedReorderList';
import ProductEditorModal from './ProductEditorModal';

const CATEGORIES = ["Men's Collection", "Women's Collection", 'Accessories'];

const INPUT_CLASS =
  'w-full px-3.5 py-2.5 rounded-xl bg-[#faf8f3] border border-[#e3d9c5] text-sm text-[#171412] placeholder:text-[#968972] focus:outline-none focus:bg-white focus:border-[#171412] focus:ring-2 focus:ring-primary/35 transition-colors disabled:opacity-60';

const LABEL_CLASS = 'block text-xs font-semibold text-[#3b352c] mb-1.5';

const EMPTY_PRODUCT_FORM = {
  category: "Men's Collection",
  name: '',
  slug: '',
  tags: 'leather, wallet, genuine',
  isShowcase: false,
  featuredPosition: '',
  isModelImage: false,
  images: [''],
  details: {
    model_no: '',
    features: '',
    pattern: '',
    card_slots: '',
    cash_compartments: '',
    material: 'Genuine Leather',
    color: '',
    description: '',
  },
};

const TAB_META = {
  overview: {
    label: 'Overview',
    title: 'Dashboard Overview',
    subtitle: 'Monitor your catalog, brand identity, and storefront readiness.',
    icon: LayoutDashboard,
  },
  products: {
    label: 'Products',
    title: 'Product Catalog',
    subtitle: 'Add, edit, feature, duplicate, or remove leather goods across collections.',
    icon: Package,
  },
  branding: {
    label: 'Branding',
    title: 'Branding & Identity',
    subtitle: 'Update your logo, brand name, tagline, and top announcement banner.',
    icon: ImageIcon,
  },
  documents: {
    label: 'Documents',
    title: 'Certificate & Brochure',
    subtitle: 'Upload official PDF files for live preview and customer downloads.',
    icon: FileText,
  },
  settings: {
    label: 'Settings',
    title: 'Security & Backups',
    subtitle: 'Manage administrator credentials, catalog backups, and database sync.',
    icon: Settings,
  },
};

function formatFileSize(bytes) {
  if (!bytes || bytes <= 0) return '0 KB';
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function FeaturedPositionInput({ position, max, disabled, productName, onCommit }) {
  const [draft, setDraft] = useState(String(position));

  useEffect(() => {
    setDraft(String(position));
  }, [position]);

  const commit = () => {
    const parsed = Number.parseInt(draft, 10);
    if (Number.isNaN(parsed)) {
      setDraft(String(position));
      return;
    }
    const clamped = Math.min(Math.max(parsed, 1), Math.max(1, max));
    setDraft(String(clamped));
    if (clamped !== position) {
      onCommit(clamped);
    }
  };

  return (
    <input
      type='number'
      min={1}
      max={Math.max(1, max)}
      step={1}
      disabled={disabled}
      value={draft}
      aria-label={`Featured serial number for ${productName}`}
      title='Set homepage serial number and press Enter'
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          e.currentTarget.blur();
        } else if (e.key === 'Escape') {
          setDraft(String(position));
          e.currentTarget.blur();
        }
      }}
      className='w-12 px-1.5 py-1 rounded-lg bg-[#faf8f3] border border-[#dfd4c0] text-xs font-bold text-[#171412] tabular-nums text-center focus:outline-none focus:bg-white focus:border-[#171412] focus:ring-2 focus:ring-primary/35 disabled:opacity-60'
    />
  );
}

const AdminDashboard = () => {
  const {
    productsData,
    company,
    contact,
    documents,
    logout,
    changeAdminPassword,
    updateProduct,
    addProduct,
    deleteProduct,
    updateCompany,
    featuredOrder,
    updateFeaturedOrder,
    uploadPdfToSupabase,
    uploadImageToSupabase,
    deleteStorageImagesByUrl,
    resetToDefaults,
    exportData,
    importData,
  } = useSiteData();

  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState(() => {
    try {
      const saved = sessionStorage.getItem('gigabull_admin_active_tab');
      return saved && TAB_META[saved] ? saved : 'overview';
    } catch {
      return 'overview';
    }
  });

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleSelectTab = (tabId) => {
    setActiveTab(tabId);
    setIsMobileMenuOpen(false);
    try {
      sessionStorage.setItem('gigabull_admin_active_tab', tabId);
    } catch {
      // Ignore storage errors
    }
  };

  // Toast notifications with timer cleanup
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });
  const toastTimerRef = useRef(null);

  const showToast = (message, type = 'success') => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ show: true, message, type });
    toastTimerRef.current = setTimeout(() => {
      setToast({ show: false, message: '', type: 'success' });
    }, 4500);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Reusable In-App Confirmation Dialog state
  const [confirmState, setConfirmState] = useState({
    open: false,
    title: '',
    message: '',
    confirmLabel: 'Confirm',
    tone: 'danger',
    isBusy: false,
    action: null,
  });

  const openConfirm = ({ title, message, confirmLabel, tone = 'danger', action }) => {
    setConfirmState({ open: true, title, message, confirmLabel, tone, isBusy: false, action });
  };

  const closeConfirm = () => {
    setConfirmState((prev) => ({ ...prev, open: false, isBusy: false, action: null }));
  };

  const handleConfirmAction = async () => {
    if (!confirmState.action) return;
    setConfirmState((prev) => ({ ...prev, isBusy: true }));
    try {
      await confirmState.action();
    } finally {
      closeConfirm();
    }
  };

  // Products filtering state
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('All');
  const [featureFilter, setFeatureFilter] = useState('all'); // 'all' | 'showcase' | 'model'
  const [productSearch, setProductSearch] = useState('');
  const [togglingSlug, setTogglingSlug] = useState(null);
  const [isSavingOrder, setIsSavingOrder] = useState(false);

  // Product modal state
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [isDuplicate, setIsDuplicate] = useState(false);
  const [isSavingProduct, setIsSavingProduct] = useState(false);
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT_FORM);

  // Branding local draft state (prevents Supabase write on every keystroke)
  const [brandingDraft, setBrandingDraft] = useState(() => ({
    logoUrl: company?.logoUrl || '',
    brandName: company?.brandName || '',
    tagline: company?.tagline || '',
    announcementBanner: company?.announcementBanner || '',
  }));
  const [isSavingBranding, setIsSavingBranding] = useState(false);
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);

  const isBrandingDirty =
    brandingDraft.logoUrl !== (company?.logoUrl || '') ||
    brandingDraft.brandName !== (company?.brandName || '') ||
    brandingDraft.tagline !== (company?.tagline || '') ||
    brandingDraft.announcementBanner !== (company?.announcementBanner || '');

  useEffect(() => {
    if (!isBrandingDirty) {
      setBrandingDraft({
        logoUrl: company?.logoUrl || '',
        brandName: company?.brandName || '',
        tagline: company?.tagline || '',
        announcementBanner: company?.announcementBanner || '',
      });
    }
  }, [company, isBrandingDirty]);

  // Documents upload state
  const [pdfUploading, setPdfUploading] = useState({ cert: false, brochure: false });
  const [selectedCertFile, setSelectedCertFile] = useState(null);
  const [selectedBrochureFile, setSelectedBrochureFile] = useState(null);

  // Settings / Password state
  const [passForm, setPassForm] = useState({ newPass: '', confirmPass: '' });
  const [showPass, setShowPass] = useState({ newPass: false, confirmPass: false });
  const [passMessage, setPassMessage] = useState({ type: '', text: '' });
  const [isSavingPass, setIsSavingPass] = useState(false);
  const [isSeeding, setIsSeeding] = useState(false);
  const importInputRef = useRef(null);

  // Derived catalog metrics
  const allProducts = useMemo(() => {
    const rows = [];
    productsData.forEach((cat) => {
      (cat.products || []).forEach((p) => {
        rows.push({ ...p, categoryName: cat.category });
      });
    });
    return rows;
  }, [productsData]);

  const totalProductsCount = allProducts.length;
  const showcaseProducts = useMemo(
    () =>
      sortFeaturedProducts(
        allProducts.filter((p) => !!p.isShowcase),
        featuredOrder
      ),
    [allProducts, featuredOrder]
  );
  const featuredPositionMap = useMemo(() => {
    const map = new Map();
    showcaseProducts.forEach((p, idx) => {
      if (p.slug) map.set(p.slug, idx + 1);
    });
    return map;
  }, [showcaseProducts]);
  const modelPhotoCount = useMemo(
    () => allProducts.filter((p) => !!p.isModelImage).length,
    [allProducts]
  );

  const categoryBreakdown = useMemo(() => {
    return productsData.map((cat) => {
      const count = cat.products?.length || 0;
      const pct = totalProductsCount > 0 ? Math.round((count / totalProductsCount) * 100) : 0;
      return { name: cat.category, count, pct };
    });
  }, [productsData, totalProductsCount]);

  const filteredProducts = useMemo(() => {
    let list = featureFilter === 'showcase' ? showcaseProducts : allProducts;
    if (selectedCategoryFilter !== 'All') {
      list = list.filter((p) => p.categoryName === selectedCategoryFilter);
    }
    if (featureFilter === 'model') {
      list = list.filter((p) => !!p.isModelImage);
    }
    if (productSearch.trim()) {
      const q = productSearch.trim().toLowerCase();
      list = list.filter(
        (p) =>
          (p.name || '').toLowerCase().includes(q) ||
          (p.slug || '').toLowerCase().includes(q) ||
          (p.categoryName || '').toLowerCase().includes(q) ||
          (p.details?.model_no || '').toLowerCase().includes(q) ||
          (p.details?.material || '').toLowerCase().includes(q)
      );
    }
    return list;
  }, [allProducts, showcaseProducts, selectedCategoryFilter, featureFilter, productSearch]);

  const todayFormatted = useMemo(() => {
    try {
      return new Intl.DateTimeFormat('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      }).format(new Date());
    } catch {
      return '';
    }
  }, []);

  // Product modal handlers
  const handleOpenAddProduct = () => {
    setEditingProduct(null);
    setIsDuplicate(false);
    setProductForm({
      ...EMPTY_PRODUCT_FORM,
      images: [''],
      details: { ...EMPTY_PRODUCT_FORM.details },
    });
    setIsProductModalOpen(true);
  };

  const handleOpenEditProduct = (prod) => {
    setEditingProduct(prod);
    setIsDuplicate(false);
    setProductForm({
      category: prod.categoryName || "Men's Collection",
      name: prod.name || '',
      slug: prod.slug || '',
      isShowcase: !!prod.isShowcase,
      featuredPosition: prod.isShowcase
        ? String(featuredPositionMap.get(prod.slug) || showcaseProducts.length + 1)
        : '',
      isModelImage: !!prod.isModelImage,
      tags: Array.isArray(prod.tags) ? prod.tags.join(', ') : prod.tags || '',
      images: prod.images && prod.images.length > 0 ? [...prod.images] : [''],
      details: {
        model_no: prod.details?.model_no || '',
        features: prod.details?.features || '',
        pattern: prod.details?.pattern || '',
        card_slots: prod.details?.card_slots !== undefined ? prod.details.card_slots : '',
        cash_compartments:
          prod.details?.cash_compartments !== undefined ? prod.details.cash_compartments : '',
        material: prod.details?.material || 'Genuine Leather',
        color: prod.details?.color || '',
        description: prod.details?.description || '',
      },
    });
    setIsProductModalOpen(true);
  };

  const handleOpenDuplicateProduct = (prod) => {
    setEditingProduct(null);
    setIsDuplicate(true);
    setProductForm({
      category: prod.categoryName || "Men's Collection",
      name: prod.name ? `${prod.name} (Copy)` : '',
      slug: prod.slug ? `${prod.slug}-copy-${Date.now().toString(36).slice(-4)}` : '',
      isShowcase: !!prod.isShowcase,
      featuredPosition: prod.isShowcase ? String(showcaseProducts.length + 1) : '',
      isModelImage: !!prod.isModelImage,
      tags: Array.isArray(prod.tags) ? prod.tags.join(', ') : prod.tags || '',
      images: prod.images && prod.images.length > 0 ? [...prod.images] : [''],
      details: {
        model_no: prod.details?.model_no ? `${prod.details.model_no}-COPY` : '',
        features: prod.details?.features || '',
        pattern: prod.details?.pattern || '',
        card_slots: prod.details?.card_slots !== undefined ? prod.details.card_slots : '',
        cash_compartments:
          prod.details?.cash_compartments !== undefined ? prod.details.cash_compartments : '',
        material: prod.details?.material || 'Genuine Leather',
        color: prod.details?.color || '',
        description: prod.details?.description || '',
      },
    });
    setIsProductModalOpen(true);
  };

  const handleImageFileUpload = async (e, index) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const webpDataUrl = await convertImageToWebP(file);
      setProductForm((prev) => {
        const nextImages = [...prev.images];
        nextImages[index] = webpDataUrl;
        return { ...prev, images: nextImages };
      });
      showToast('Image prepared for upload.');
    } catch {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProductForm((prev) => {
          const nextImages = [...prev.images];
          nextImages[index] = reader.result;
          return { ...prev, images: nextImages };
        });
      };
      reader.readAsDataURL(file);
    } finally {
      if (e.target) e.target.value = '';
    }
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (!productForm.name.trim()) {
      showToast('Product name is required.', 'error');
      return;
    }

    setIsSavingProduct(true);
    try {
      const generatedSlug = productForm.slug.trim()
        ? productForm.slug
            .trim()
            .toLowerCase()
            .replace(/[^a-z0-9-]+/g, '-')
            .replace(/(^-|-$)+/g, '')
        : productForm.name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)+/g, '');

      const tagsArray =
        typeof productForm.tags === 'string'
          ? productForm.tags
              .split(',')
              .map((t) => t.trim())
              .filter(Boolean)
          : productForm.tags;

      const isLocalAsset = (str) => {
        if (typeof str !== 'string') return false;
        if (str.startsWith('data:image/')) return false;
        if (str.includes('/src/assets/') || str.includes('/assets/')) return true;
        if (str.startsWith('/') || str.startsWith('./') || str.startsWith('../')) return true;
        try {
          if (typeof window !== 'undefined' && window.location) {
            const urlObj = new URL(str, window.location.href);
            if (urlObj.origin === window.location.origin) return true;
          }
        } catch {
          return false;
        }
        return false;
      };

      let processedImages = await Promise.all(
        productForm.images.filter(Boolean).map(async (img) => {
          if (typeof img === 'string' && !isLocalAsset(img)) {
            if (img.startsWith('data:image/webp;base64,')) return img;
            if (
              img.startsWith('data:image/') ||
              img.startsWith('http://') ||
              img.startsWith('https://')
            ) {
              try {
                return await convertImageToWebP(img);
              } catch {
                return img;
              }
            }
          }
          return img;
        })
      );

      const hasBase64Images = processedImages.some(
        (img) => typeof img === 'string' && img.startsWith('data:image/')
      );

      if (hasBase64Images) {
        const resolveCategoryFolder = (category) => {
          const c = String(category || '').toLowerCase();
          if (c.includes('women')) return 'womens';
          if (c.includes('accessor')) return 'accessories';
          if (c.includes('men')) return 'mens';
          return c.replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '') || 'general';
        };

        const safeSlug =
          generatedSlug
            .toLowerCase()
            .replace(/[^a-z0-9_-]+/g, '-')
            .replace(/^-+|-+$/g, '')
            .slice(0, 80) || 'product';
        const catFolder = resolveCategoryFolder(productForm.category);
        const versionTag = Date.now().toString(36);

        processedImages = await Promise.all(
          processedImages.map(async (img, idx) => {
            if (typeof img === 'string' && img.startsWith('data:image/')) {
              const storagePath = `product-images/${catFolder}/${safeSlug}-${idx + 1}-${versionTag}.webp`;
              const uploadedUrl = await uploadImageToSupabase(img, storagePath);
              return uploadedUrl || img;
            }
            return img;
          })
        );

        const failedUpload = processedImages.some(
          (img) => typeof img === 'string' && img.startsWith('data:image/')
        );
        if (failedUpload) {
          showToast(
            'One or more images could not be uploaded to Supabase Storage. Please check storage configuration and try again.',
            'error'
          );
          return;
        }
      }

      if (editingProduct && Array.isArray(editingProduct.images)) {
        const removedImages = editingProduct.images.filter(
          (oldImg) => !processedImages.includes(oldImg)
        );
        if (removedImages.length > 0) {
          await deleteStorageImagesByUrl(removedImages);
        }
      }

      const formattedProduct = {
        category: productForm.category,
        name: productForm.name.trim(),
        slug: generatedSlug,
        tags: tagsArray,
        isShowcase: !!productForm.isShowcase,
        isModelImage: !!productForm.isModelImage,
        images: processedImages,
        details: { ...productForm.details },
      };

      if (editingProduct) {
        await updateProduct(editingProduct.categoryName, editingProduct.slug, formattedProduct);
        if (formattedProduct.isShowcase && productForm.featuredPosition) {
          const baseSlugs = getOrderedFeaturedSlugs(showcaseProducts, featuredOrder).map((s) =>
            s === editingProduct.slug ? generatedSlug : s
          );
          const nextSlugs = moveFeaturedSlugToPosition(
            baseSlugs,
            generatedSlug,
            productForm.featuredPosition
          );
          await updateFeaturedOrder(nextSlugs);
        }
        showToast(`Updated "${formattedProduct.name}".`);
      } else {
        await addProduct(productForm.category, formattedProduct);
        if (formattedProduct.isShowcase && productForm.featuredPosition) {
          const baseSlugs = getOrderedFeaturedSlugs(showcaseProducts, featuredOrder);
          const nextSlugs = moveFeaturedSlugToPosition(
            baseSlugs,
            generatedSlug,
            productForm.featuredPosition
          );
          await updateFeaturedOrder(nextSlugs);
        }
        showToast(`Added "${formattedProduct.name}" to ${productForm.category}.`);
      }

      setIsProductModalOpen(false);
    } catch (err) {
      showToast(err?.message || 'Unable to save product. Please try again.', 'error');
    } finally {
      setIsSavingProduct(false);
    }
  };

  const handleToggleShowcase = async (prod) => {
    setTogglingSlug(prod.slug);
    try {
      await updateProduct(prod.categoryName, prod.slug, {
        ...prod,
        isShowcase: !prod.isShowcase,
      });
      showToast(
        !prod.isShowcase
          ? `"${prod.name}" is now featured on the homepage.`
          : `"${prod.name}" removed from homepage showcase.`
      );
    } catch {
      showToast('Could not update featured status.', 'error');
    } finally {
      setTogglingSlug(null);
    }
  };

  const handleMoveFeaturedPosition = async (prod, targetSerialNo) => {
    const currentSlugs = getOrderedFeaturedSlugs(showcaseProducts, featuredOrder);
    const nextSlugs = moveFeaturedSlugToPosition(currentSlugs, prod.slug, targetSerialNo);
    const newPos = nextSlugs.indexOf(prod.slug) + 1;

    setIsSavingOrder(true);
    try {
      const result = await updateFeaturedOrder(nextSlugs);
      if (result && result.success === false) {
        showToast(`Order updated locally, but cloud sync failed: ${result.message}`, 'error');
      } else {
        showToast(`Moved "${prod.name}" to Featured #${newPos}.`);
      }
    } catch {
      showToast('Could not update featured order.', 'error');
    } finally {
      setIsSavingOrder(false);
    }
  };

  const handleCommitFeaturedOrder = async (nextSlugs, draggedSlug) => {
    setIsSavingOrder(true);
    try {
      const result = await updateFeaturedOrder(nextSlugs);
      const movedProduct = showcaseProducts.find((p) => p.slug === draggedSlug);
      const newPos = nextSlugs.indexOf(draggedSlug) + 1;
      if (result && result.success === false) {
        showToast(`Order updated locally, but cloud sync failed: ${result.message}`, 'error');
      } else if (movedProduct && newPos > 0) {
        showToast(`Moved "${movedProduct.name}" to Featured #${newPos}.`);
      } else {
        showToast('Featured order updated.');
      }
    } catch {
      showToast('Could not save featured order.', 'error');
    } finally {
      setIsSavingOrder(false);
    }
  };

  const requestDeleteProduct = (prod) => {
    openConfirm({
      title: 'Delete Product',
      message: `Remove "${prod.name}" from ${prod.categoryName}? This will also remove any hosted product images stored for this item.`,
      confirmLabel: 'Delete Product',
      tone: 'danger',
      action: async () => {
        try {
          await deleteProduct(prod.categoryName, prod.slug);
          showToast(`Deleted "${prod.name}".`);
        } catch {
          showToast('Unable to delete product. Please try again.', 'error');
        }
      },
    });
  };

  // Branding handlers
  const handleLogoFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingLogo(true);
    try {
      const webpDataUrl = await convertImageToWebP(file);
      setBrandingDraft((prev) => ({ ...prev, logoUrl: webpDataUrl }));
      try {
        const res = await fetch('/api/upload-logo', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ fileData: webpDataUrl }),
        });
        const data = await res.json();
        if (data?.success) {
          showToast('Logo uploaded and saved to site assets.');
        } else {
          showToast('Logo loaded into preview. Click Save Changes to apply.');
        }
      } catch {
        showToast('Logo loaded into preview. Click Save Changes to apply.');
      }
    } catch {
      showToast('Could not process the selected logo image.', 'error');
    } finally {
      setIsUploadingLogo(false);
      if (e.target) e.target.value = '';
    }
  };

  const handleSaveBranding = async (e) => {
    e.preventDefault();
    setIsSavingBranding(true);
    try {
      const res = await updateCompany({
        logoUrl: brandingDraft.logoUrl.trim(),
        brandName: brandingDraft.brandName.trim() || 'Gigabull',
        tagline: brandingDraft.tagline.trim(),
        announcementBanner: brandingDraft.announcementBanner.trim(),
      });
      if (res && res.success === false) {
        showToast(`Saved locally, with sync warning: ${res.message}`, 'error');
      } else {
        showToast('Branding settings saved successfully.');
      }
    } catch {
      showToast('Failed to save branding settings.', 'error');
    } finally {
      setIsSavingBranding(false);
    }
  };

  const handleDiscardBranding = () => {
    setBrandingDraft({
      logoUrl: company?.logoUrl || '',
      brandName: company?.brandName || '',
      tagline: company?.tagline || '',
      announcementBanner: company?.announcementBanner || '',
    });
  };

  // Document handlers
  const handleSelectPdfFile = (e, docType) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      showToast('Please select a valid PDF document (.pdf).', 'error');
      if (e.target) e.target.value = '';
      return;
    }
    if (docType === 'cert') {
      setSelectedCertFile(file);
    } else {
      setSelectedBrochureFile(file);
    }
    if (e.target) e.target.value = '';
  };

  const handleUploadPdf = async (docType) => {
    const isCert = docType === 'cert';
    const file = isCert ? selectedCertFile : selectedBrochureFile;
    if (!file) {
      showToast(`Please select a ${isCert ? 'Certificate' : 'Brochure'} PDF first.`, 'error');
      return;
    }

    setPdfUploading((p) => ({ ...p, [docType]: true }));
    try {
      const res = await uploadPdfToSupabase(file, isCert ? 'certificate' : 'brochure');
      if (res?.success) {
        showToast(`Published "${file.name}" successfully.`);
        if (isCert) setSelectedCertFile(null);
        else setSelectedBrochureFile(null);
      } else {
        showToast(res?.error || res?.message || 'PDF upload failed.', 'error');
      }
    } catch (err) {
      showToast(err?.message || 'Error uploading PDF document.', 'error');
    } finally {
      setPdfUploading((p) => ({ ...p, [docType]: false }));
    }
  };

  // Password & maintenance handlers
  const handleSavePassword = async (e) => {
    e.preventDefault();
    setPassMessage({ type: '', text: '' });

    if (passForm.newPass.length < 6) {
      setPassMessage({
        type: 'error',
        text: 'Please choose a password with at least 6 characters.',
      });
      return;
    }
    if (passForm.newPass !== passForm.confirmPass) {
      setPassMessage({ type: 'error', text: 'Passwords do not match.' });
      return;
    }

    setIsSavingPass(true);
    try {
      const res = await changeAdminPassword(passForm.newPass);
      if (res?.success) {
        setPassMessage({
          type: 'success',
          text: 'Administrator password updated successfully.',
        });
        setPassForm({ newPass: '', confirmPass: '' });
        showToast('Password updated.');
      } else {
        setPassMessage({
          type: 'error',
          text: res?.message || 'Could not update administrator password.',
        });
      }
    } catch {
      setPassMessage({
        type: 'error',
        text: 'An error occurred while updating the password.',
      });
    } finally {
      setIsSavingPass(false);
    }
  };

  const requestSeedSupabase = () => {
    openConfirm({
      title: 'Sync Default Catalog to Supabase',
      message:
        'This will upsert all default catalog products into your Supabase database without overwriting your existing admin password.',
      confirmLabel: 'Run Sync',
      tone: 'primary',
      action: async () => {
        setIsSeeding(true);
        try {
          const res = await seedSupabaseCatalog();
          if (res?.success) showToast(res.message);
          else showToast(res?.message || res?.error || 'Sync returned a notice.', 'error');
        } finally {
          setIsSeeding(false);
        }
      },
    });
  };

  const handleImportBackup = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const res = importData(event.target?.result, { silent: true });
      if (res?.success) showToast(res.message);
      else showToast(res?.message || 'Invalid backup file.', 'error');
    };
    reader.readAsText(file);
    if (e.target) e.target.value = '';
  };

  const requestResetDefaults = () => {
    openConfirm({
      title: 'Reset Site Data to Defaults',
      message:
        'This will reset your local catalog, branding, and document metadata back to the built-in defaults. Export a backup first if you want to keep recent changes.',
      confirmLabel: 'Reset Data',
      tone: 'danger',
      action: async () => {
        resetToDefaults({ skipConfirm: true, silent: true });
        showToast('Site data restored to defaults.');
      },
    });
  };

  const activeMeta = TAB_META[activeTab] || TAB_META.overview;

  const renderSidebarContent = () => (
    <div className='flex flex-col h-full justify-between'>
      <div>
        {/* Brand Anchor */}
        <div className='px-6 h-16 border-b border-white/10 flex items-center justify-between'>
          <button
            type='button'
            onClick={() => handleSelectTab('overview')}
            className='flex items-center gap-2.5 min-w-0 cursor-pointer'
          >
            {company?.logoUrl ? (
              <img
                src={company.logoUrl}
                alt={company.brandName || 'Gigabull'}
                referrerPolicy='no-referrer'
                className='h-7 max-w-[130px] object-contain brightness-0 invert opacity-95'
              />
            ) : (
              <span className='font-heading font-bold text-lg text-white tracking-wide'>
                {company?.brandName || 'Gigabull'}
              </span>
            )}
          </button>
          <button
            type='button'
            onClick={() => setIsMobileMenuOpen(false)}
            aria-label='Close navigation menu'
            className='lg:hidden p-1.5 rounded-lg text-stone-400 hover:text-white hover:bg-white/10 cursor-pointer'
          >
            <X className='w-5 h-5' />
          </button>
        </div>

        {/* Nav Items */}
        <nav className='px-3.5 py-5 space-y-1' aria-label='Admin navigation'>
          <p className='px-3 pb-2 text-[10px] font-semibold tracking-[0.16em] uppercase text-stone-500'>
            Workspace
          </p>
          {Object.entries(TAB_META).map(([id, item]) => {
            const Icon = item.icon;
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type='button'
                onClick={() => handleSelectTab(id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-primary text-[#171412] font-semibold'
                    : 'text-stone-300 hover:text-white hover:bg-white/5'
                }`}
              >
                <span className='flex items-center gap-3'>
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-[#171412]' : 'text-stone-400'
                    }`}
                  />
                  <span>{item.label}</span>
                </span>
                {id === 'products' && (
                  <span
                    className={`text-xs font-semibold tabular-nums ${
                      isActive ? 'text-[#171412]/80' : 'text-stone-500'
                    }`}
                  >
                    {totalProductsCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Sidebar Bottom Controls */}
      <div className='p-4 border-t border-white/10 space-y-2'>
        <button
          type='button'
          onClick={() => navigate('/')}
          className='w-full py-2.5 px-3.5 rounded-xl bg-white/5 hover:bg-white/10 text-stone-200 text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap'
        >
          <Eye className='w-4 h-4 text-primary' />
          View Live Storefront
        </button>
        <button
          type='button'
          onClick={logout}
          className='w-full py-2.5 px-3.5 rounded-xl text-stone-400 hover:text-red-300 hover:bg-red-500/10 text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap'
        >
          <LogOut className='w-4 h-4' />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className='min-h-screen w-full bg-ivory text-[#171412] font-sans flex'>
      {/* Desktop Obsidian Sidebar */}
      <aside className='hidden lg:block w-[256px] bg-[#12100d] text-white shrink-0 sticky top-0 h-screen border-r border-white/10'>
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer Backdrop + Sidebar */}
      {isMobileMenuOpen && (
        <div
          className='fixed inset-0 z-50 lg:hidden flex'
          onClick={() => setIsMobileMenuOpen(false)}
        >
          <div className='absolute inset-0 bg-[#12100d]/65 backdrop-blur-xs' />
          <aside
            className='relative w-[272px] max-w-[82vw] h-full bg-[#12100d] text-white shadow-2xl'
            onClick={(e) => e.stopPropagation()}
          >
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className='flex-1 min-w-0 flex flex-col'>
        {/* Sticky Top Header Bar */}
        <header className='sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-sm border-b border-[#e8e1d3] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4'>
          <div className='flex items-center gap-3 min-w-0'>
            <button
              type='button'
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label='Open navigation menu'
              className='lg:hidden p-2 -ml-2 rounded-lg text-[#171412] hover:bg-[#f5efe4] transition-colors cursor-pointer'
            >
              <Menu className='w-5 h-5' />
            </button>
            <div className='flex items-center gap-2 text-xs sm:text-sm min-w-0'>
              <span className='hidden sm:inline text-[#7d705c] whitespace-nowrap'>
                {company?.brandName || 'Gigabull'} Admin
              </span>
              <span className='hidden sm:inline text-[#c9bda7]' aria-hidden='true'>
                /
              </span>
              <span className='font-heading font-semibold text-[#171412] truncate'>
                {activeMeta.label}
              </span>
            </div>
          </div>

          <div className='flex items-center gap-2.5 shrink-0'>
            {(activeTab === 'overview' || activeTab === 'products') && (
              <button
                type='button'
                onClick={handleOpenAddProduct}
                className='px-4 py-2 rounded-xl bg-[#171412] hover:bg-[#2a2520] text-primary text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0'
              >
                <Plus className='w-4 h-4' />
                <span>Add Product</span>
              </button>
            )}
            {activeTab === 'branding' && isBrandingDirty && (
              <button
                type='submit'
                form='branding-settings-form'
                disabled={isSavingBranding}
                className='px-4 py-2 rounded-xl bg-[#171412] hover:bg-[#2a2520] text-primary text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60'
              >
                {isSavingBranding ? (
                  <Loader2 className='w-4 h-4 animate-spin' />
                ) : (
                  <Save className='w-4 h-4' />
                )}
                <span>Save Changes</span>
              </button>
            )}
          </div>
        </header>

        {/* Scrollable Workspace Viewport */}
        <main className='flex-1 w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-9'>
          {/* Page Intro Heading */}
          <div className='mb-7 flex flex-col sm:flex-row sm:items-end justify-between gap-2'>
            <div>
              <h1 className='font-heading font-bold text-2xl sm:text-[28px] text-[#171412] tracking-tight'>
                {activeMeta.title}
              </h1>
              <p className='text-sm text-[#6d6252] mt-1'>{activeMeta.subtitle}</p>
            </div>
            {activeTab === 'overview' && todayFormatted && (
              <p className='text-xs text-[#7d705c] whitespace-nowrap'>{todayFormatted}</p>
            )}
          </div>

          {/* ================= TAB: OVERVIEW ================= */}
          {activeTab === 'overview' && (
            <div className='space-y-8'>
              {/* 4-Column Clean KPI Strip */}
              <div className='grid grid-cols-2 lg:grid-cols-4 gap-4'>
                <div className='bg-white border border-[#e8e1d3] rounded-2xl p-5'>
                  <div className='flex items-center justify-between mb-3'>
                    <span className='text-xs font-medium text-[#6d6252]'>Total Products</span>
                    <Package className='w-4 h-4 text-[#8a6518]' />
                  </div>
                  <div className='font-heading font-bold text-3xl text-[#171412] tabular-nums'>
                    {totalProductsCount}
                  </div>
                  <p className='text-xs text-[#7d705c] mt-1.5'>Live across storefront</p>
                </div>

                <div className='bg-white border border-[#e8e1d3] rounded-2xl p-5'>
                  <div className='flex items-center justify-between mb-3'>
                    <span className='text-xs font-medium text-[#6d6252]'>Homepage Featured</span>
                    <Star className='w-4 h-4 text-[#8a6518]' />
                  </div>
                  <div className='font-heading font-bold text-3xl text-[#171412] tabular-nums'>
                    {showcaseProducts.length}
                  </div>
                  <p className='text-xs text-[#7d705c] mt-1.5'>Shown in Our Products</p>
                </div>

                <div className='bg-white border border-[#e8e1d3] rounded-2xl p-5'>
                  <div className='flex items-center justify-between mb-3'>
                    <span className='text-xs font-medium text-[#6d6252]'>Model Photos</span>
                    <ImageIcon className='w-4 h-4 text-[#8a6518]' />
                  </div>
                  <div className='font-heading font-bold text-3xl text-[#171412] tabular-nums'>
                    {modelPhotoCount}
                  </div>
                  <p className='text-xs text-[#7d705c] mt-1.5'>Pinned in collections</p>
                </div>

                <div className='bg-white border border-[#e8e1d3] rounded-2xl p-5'>
                  <div className='flex items-center justify-between mb-3'>
                    <span className='text-xs font-medium text-[#6d6252]'>Collections</span>
                    <Layers className='w-4 h-4 text-[#8a6518]' />
                  </div>
                  <div className='font-heading font-bold text-3xl text-[#171412] tabular-nums'>
                    {productsData.length}
                  </div>
                  <p className='text-xs text-[#7d705c] mt-1.5'>Men, Women &amp; Accessories</p>
                </div>
              </div>

              {/* Main 2-Column Overview Grid */}
              <div className='grid grid-cols-1 lg:grid-cols-12 gap-6'>
                {/* Category Distribution */}
                <section className='lg:col-span-7 bg-white border border-[#e8e1d3] rounded-2xl p-6'>
                  <div className='flex items-center justify-between mb-5'>
                    <div>
                      <h2 className='font-heading font-bold text-base text-[#171412]'>
                        Collection Distribution
                      </h2>
                      <p className='text-xs text-[#7d705c] mt-0.5'>
                        Select a collection to inspect or edit its products.
                      </p>
                    </div>
                    <button
                      type='button'
                      onClick={() => {
                        setSelectedCategoryFilter('All');
                        setFeatureFilter('all');
                        handleSelectTab('products');
                      }}
                      className='text-xs font-semibold text-[#8a6518] hover:text-[#171412] inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap'
                    >
                      View All
                      <ArrowRight className='w-3.5 h-3.5' />
                    </button>
                  </div>

                  <div className='space-y-4'>
                    {categoryBreakdown.map((cat) => (
                      <button
                        key={cat.name}
                        type='button'
                        onClick={() => {
                          setSelectedCategoryFilter(cat.name);
                          setFeatureFilter('all');
                          handleSelectTab('products');
                        }}
                        className='w-full text-left group cursor-pointer'
                      >
                        <div className='flex items-baseline justify-between gap-4 mb-1.5'>
                          <span className='text-sm font-medium text-[#171412] group-hover:text-[#8a6518] transition-colors'>
                            {cat.name}
                          </span>
                          <span className='text-xs text-[#6d6252] tabular-nums'>
                            {cat.count} items · {cat.pct}%
                          </span>
                        </div>
                        <div className='h-2 w-full rounded-full bg-[#f2ece0] overflow-hidden'>
                          <div
                            className='h-full rounded-full bg-[#171412] group-hover:bg-[#8a6518] transition-colors'
                            style={{ width: `${Math.max(cat.pct, cat.count > 0 ? 4 : 0)}%` }}
                          />
                        </div>
                      </button>
                    ))}
                  </div>
                </section>

                {/* Storefront Brand Snapshot */}
                <section className='lg:col-span-5 bg-white border border-[#e8e1d3] rounded-2xl p-6 flex flex-col justify-between gap-5'>
                  <div>
                    <h2 className='font-heading font-bold text-base text-[#171412]'>
                      Storefront Identity
                    </h2>
                    <div className='mt-4 flex items-center gap-4 pb-5 border-b border-[#efe9dc]'>
                      <AdminThumbnail
                        src={company?.logoUrl}
                        alt={company?.brandName || 'Brand Logo'}
                        fit='contain'
                        className='w-16 h-12 rounded-xl'
                      />
                      <div className='min-w-0'>
                        <p className='font-heading font-bold text-sm text-[#171412] truncate'>
                          {company?.brandName || 'Gigabull'}
                        </p>
                        <p className='text-xs text-[#6d6252] truncate mt-0.5'>
                          {company?.tagline || 'Premium Genuine Leather Goods'}
                        </p>
                      </div>
                    </div>

                    <dl className='mt-4 space-y-2.5 text-xs'>
                      <div className='flex items-center justify-between gap-4'>
                        <dt className='text-[#7d705c]'>Support Email</dt>
                        <dd className='font-medium text-[#171412] truncate'>{contact.email}</dd>
                      </div>
                      <div className='flex items-center justify-between gap-4'>
                        <dt className='text-[#7d705c]'>Phone Desk</dt>
                        <dd className='font-medium text-[#171412] tabular-nums'>
                          {contact.phone}
                        </dd>
                      </div>
                      <div className='flex items-center justify-between gap-4'>
                        <dt className='text-[#7d705c]'>RCMC Certificate</dt>
                        <dd className='font-medium text-[#171412] truncate max-w-[180px]'>
                          {documents?.certificateName || 'Default PDF'}
                        </dd>
                      </div>
                      <div className='flex items-center justify-between gap-4'>
                        <dt className='text-[#7d705c]'>Product Brochure</dt>
                        <dd className='font-medium text-[#171412] truncate max-w-[180px]'>
                          {documents?.brochureName || 'Default PDF'}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <div className='flex flex-wrap gap-2 pt-2'>
                    <button
                      type='button'
                      onClick={() => handleSelectTab('branding')}
                      className='flex-1 px-3.5 py-2 rounded-xl bg-[#faf8f3] border border-[#e3d9c5] hover:border-[#171412] text-xs font-semibold text-[#171412] transition-colors cursor-pointer whitespace-nowrap'
                    >
                      Edit Branding
                    </button>
                    <button
                      type='button'
                      onClick={() => handleSelectTab('documents')}
                      className='flex-1 px-3.5 py-2 rounded-xl bg-[#faf8f3] border border-[#e3d9c5] hover:border-[#171412] text-xs font-semibold text-[#171412] transition-colors cursor-pointer whitespace-nowrap'
                    >
                      Manage PDFs
                    </button>
                  </div>
                </section>
              </div>

              {/* Featured Products Quick Strip */}
              <section className='bg-white border border-[#e8e1d3] rounded-2xl p-6'>
                <div className='flex items-center justify-between gap-4 mb-5'>
                  <div>
                    <h2 className='font-heading font-bold text-base text-[#171412]'>
                      Featured on Homepage
                    </h2>
                    <p className='text-xs text-[#7d705c] mt-0.5'>
                      Quickly jump in to update items displayed in your homepage showcase.
                    </p>
                  </div>
                  <button
                    type='button'
                    onClick={() => {
                      setSelectedCategoryFilter('All');
                      setFeatureFilter('showcase');
                      handleSelectTab('products');
                    }}
                    className='text-xs font-semibold text-[#8a6518] hover:text-[#171412] inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap'
                  >
                    Manage Featured Order
                    <ArrowRight className='w-3.5 h-3.5' />
                  </button>
                </div>

                {showcaseProducts.length === 0 ? (
                  <div className='py-8 text-center border border-dashed border-[#dfd4c0] rounded-xl bg-[#faf8f3]'>
                    <p className='text-sm text-[#5f5546]'>
                      No products are currently featured on the homepage.
                    </p>
                    <button
                      type='button'
                      onClick={() => handleSelectTab('products')}
                      className='mt-3 text-xs font-semibold text-[#8a6518] hover:text-[#171412] underline cursor-pointer'
                    >
                      Select products from the catalog
                    </button>
                  </div>
                ) : (
                  <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4'>
                    {showcaseProducts.slice(0, 4).map((prod, idx) => (
                      <div
                        key={prod.slug}
                        className='group flex items-center gap-3.5 p-3 rounded-xl bg-[#faf8f3] border border-[#e8e1d3] hover:border-[#171412]/35 transition-colors'
                      >
                        <AdminThumbnail
                          src={prod.images?.[0]}
                          alt={prod.name}
                          className='w-14 h-14 rounded-lg'
                        />
                        <div className='min-w-0 flex-1'>
                          <p className='text-[11px] font-bold text-[#8a6518] tabular-nums'>
                            #{idx + 1} · {prod.categoryName}
                          </p>
                          <p className='text-xs font-semibold text-[#171412] truncate mt-0.5'>
                            {prod.name}
                          </p>
                          <button
                            type='button'
                            onClick={() => handleOpenEditProduct(prod)}
                            className='mt-1.5 text-[11px] font-semibold text-[#8a6518] hover:text-[#171412] cursor-pointer'
                          >
                            Edit Item
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}

          {/* ================= TAB: PRODUCTS ================= */}
          {activeTab === 'products' && (
            <div className='space-y-5'>
              {/* Filter & Search Toolbar */}
              <div className='bg-white border border-[#e8e1d3] rounded-2xl p-4 space-y-3'>
                <div className='flex flex-col lg:flex-row lg:items-center justify-between gap-3'>
                  {/* Segmented Category Filter */}
                  <div className='flex items-center gap-1 p-1 bg-[#f5efe4] rounded-xl overflow-x-auto'>
                    {['All', ...CATEGORIES].map((cat) => {
                      const active = selectedCategoryFilter === cat;
                      return (
                        <button
                          key={cat}
                          type='button'
                          onClick={() => setSelectedCategoryFilter(cat)}
                          className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            active
                              ? 'bg-[#171412] text-primary shadow-xs'
                              : 'text-[#5f5546] hover:text-[#171412]'
                          }`}
                        >
                          {cat === 'All' ? 'All Collections' : cat}
                        </button>
                      );
                    })}
                  </div>

                  {/* Live Search */}
                  <div className='relative w-full lg:w-80'>
                    <Search className='w-4 h-4 text-[#8c7e68] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none' />
                    <input
                      type='text'
                      value={productSearch}
                      onChange={(e) => setProductSearch(e.target.value)}
                      placeholder='Search name, slug, SKU, material...'
                      aria-label='Search products'
                      className='w-full pl-10 pr-9 py-2.5 rounded-xl bg-[#faf8f3] border border-[#e3d9c5] text-xs sm:text-sm text-[#171412] placeholder:text-[#968972] focus:outline-none focus:bg-white focus:border-[#171412] focus:ring-2 focus:ring-primary/35 transition-colors'
                    />
                    {productSearch && (
                      <button
                        type='button'
                        onClick={() => setProductSearch('')}
                        aria-label='Clear search'
                        className='absolute right-3 top-1/2 -translate-y-1/2 text-[#8c7e68] hover:text-[#171412] cursor-pointer'
                      >
                        <X className='w-3.5 h-3.5' />
                      </button>
                    )}
                  </div>
                </div>

                {/* Secondary Feature Filter + Result Count */}
                <div className='flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#efe9dc]'>
                  <div className='flex items-center gap-1.5 text-xs'>
                    <span className='text-[#7d705c] mr-1'>Show:</span>
                    {[
                      { id: 'all', label: 'All' },
                      { id: 'showcase', label: 'Featured' },
                      { id: 'model', label: 'Model Photo' },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type='button'
                        onClick={() => setFeatureFilter(opt.id)}
                        className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer whitespace-nowrap ${
                          featureFilter === opt.id
                            ? 'bg-[#171412]/10 text-[#171412] font-semibold'
                            : 'text-[#6d6252] hover:bg-[#f5efe4]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                  <p className='text-xs text-[#6d6252] tabular-nums'>
                    {filteredProducts.length} of {totalProductsCount} products
                  </p>
                </div>
              </div>

              {/* Featured Serial Order Helper Banner */}
              {featureFilter === 'showcase' && showcaseProducts.length > 0 && (
                <div className='bg-[#faf8f3] border border-[#e3d9c5] rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3'>
                  <div className='flex items-center gap-2.5'>
                    <div className='w-8 h-8 rounded-lg bg-[#171412] text-primary flex items-center justify-center shrink-0'>
                      <Star className='w-4 h-4 fill-primary' />
                    </div>
                    <div>
                      <p className='text-xs font-semibold text-[#171412]'>
                        Homepage Featured Serial Order ({showcaseProducts.length} items)
                      </p>
                      <p className='text-[11px] text-[#6d6252]'>
                        {selectedCategoryFilter === 'All' && !productSearch.trim()
                          ? `Drag tiles up or down using the grip handle, type a serial number (1–${showcaseProducts.length}), or use the arrows. Changes save automatically.`
                          : 'Clear collection and search filters to enable drag-and-drop reordering. Serial numbers and arrows still update global order.'}
                      </p>
                    </div>
                  </div>
                  {isSavingOrder && (
                    <span className='inline-flex items-center gap-1.5 text-xs font-medium text-[#8a6518]'>
                      <Loader2 className='w-3.5 h-3.5 animate-spin' />
                      Saving order...
                    </span>
                  )}
                </div>
              )}

              {/* Featured Draggable Tile List OR Standard Products Table */}
              {featureFilter === 'showcase' ? (
                <FeaturedReorderList
                  showcaseProducts={showcaseProducts}
                  visibleProducts={filteredProducts}
                  canDrag={selectedCategoryFilter === 'All' && !productSearch.trim()}
                  isSavingOrder={isSavingOrder}
                  togglingSlug={togglingSlug}
                  onClearFilters={() => {
                    setSelectedCategoryFilter('All');
                    setFeatureFilter('all');
                    setProductSearch('');
                  }}
                  onToggleShowcase={handleToggleShowcase}
                  onMovePosition={handleMoveFeaturedPosition}
                  onCommitOrder={handleCommitFeaturedOrder}
                  onEdit={handleOpenEditProduct}
                  onDuplicate={handleOpenDuplicateProduct}
                  onDelete={requestDeleteProduct}
                />
              ) : (
              <div className='bg-white border border-[#e8e1d3] rounded-2xl overflow-hidden'>
                <div className='overflow-x-auto'>
                  <table className='w-full text-left text-xs sm:text-[13px]'>
                    <thead className='bg-[#faf8f3] text-[#6d6252] border-b border-[#e8e1d3]'>
                      <tr>
                        <th className='py-3.5 px-4 font-semibold'>Product</th>
                        <th className='py-3.5 px-4 font-semibold'>Collection</th>
                        <th className='py-3.5 px-4 font-semibold'>Model / SKU</th>
                        <th className='py-3.5 px-4 font-semibold'>Material</th>
                        <th className='py-3.5 px-4 font-semibold'>Homepage</th>
                        <th className='py-3.5 px-4 font-semibold text-right'>Actions</th>
                      </tr>
                    </thead>
                    <tbody className='divide-y divide-[#efe9dc]'>
                      {filteredProducts.length === 0 ? (
                        <tr>
                          <td colSpan={6} className='py-14 px-6 text-center'>
                            <p className='text-sm font-medium text-[#171412]'>
                              No matching products found
                            </p>
                            <p className='text-xs text-[#7d705c] mt-1'>
                              Try adjusting your search query or clearing active filters.
                            </p>
                            <button
                              type='button'
                              onClick={() => {
                                setSelectedCategoryFilter('All');
                                setFeatureFilter('all');
                                setProductSearch('');
                              }}
                              className='mt-4 px-4 py-2 rounded-xl bg-[#faf8f3] border border-[#e3d9c5] hover:border-[#171412] text-xs font-semibold text-[#171412] cursor-pointer transition-colors'
                            >
                              Clear Filters
                            </button>
                          </td>
                        </tr>
                      ) : (
                        filteredProducts.map((prod, idx) => (
                          <tr
                            key={`${prod.categoryName}-${prod.slug}-${idx}`}
                            className='hover:bg-[#fcfaf5] transition-colors'
                          >
                            <td className='py-3 px-4'>
                              <div className='flex items-center gap-3 min-w-[220px] max-w-[340px]'>
                                <AdminThumbnail
                                  src={prod.images?.[0]}
                                  alt={prod.name}
                                  className='w-11 h-11 rounded-lg'
                                />
                                <div className='min-w-0'>
                                  <p className='font-semibold text-[#171412] truncate'>
                                    {prod.name}
                                  </p>
                                  <p className='text-[11px] text-[#7d705c] truncate'>
                                    /{prod.slug}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className='py-3 px-4 text-[#4e463a] whitespace-nowrap'>
                              {prod.categoryName}
                            </td>
                            <td className='py-3 px-4 text-[#5f5546] tabular-nums whitespace-nowrap'>
                              {prod.details?.model_no || '—'}
                            </td>
                            <td className='py-3 px-4 text-[#5f5546] whitespace-nowrap'>
                              {prod.details?.material || 'Genuine Leather'}
                            </td>
                            <td className='py-3 px-4 whitespace-nowrap'>
                              <div className='flex items-center gap-2'>
                                <button
                                  type='button'
                                  disabled={togglingSlug === prod.slug}
                                  onClick={() => handleToggleShowcase(prod)}
                                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60 ${
                                    prod.isShowcase
                                      ? 'bg-[#171412] text-primary hover:bg-[#2a2520]'
                                      : 'bg-[#f5efe4] text-[#6d6252] hover:bg-[#e9e0cf] hover:text-[#171412]'
                                  }`}
                                >
                                  {togglingSlug === prod.slug ? (
                                    <Loader2 className='w-3.5 h-3.5 animate-spin' />
                                  ) : (
                                    <Star
                                      className={`w-3.5 h-3.5 ${
                                        prod.isShowcase ? 'fill-primary text-primary' : ''
                                      }`}
                                    />
                                  )}
                                  <span>{prod.isShowcase ? 'Featured' : 'Standard'}</span>
                                </button>

                                {prod.isShowcase && featuredPositionMap.has(prod.slug) && (
                                  <div className='flex items-center gap-1'>
                                    <FeaturedPositionInput
                                      position={featuredPositionMap.get(prod.slug)}
                                      max={showcaseProducts.length}
                                      disabled={isSavingOrder}
                                      productName={prod.name}
                                      onCommit={(nextPos) =>
                                        handleMoveFeaturedPosition(prod, nextPos)
                                      }
                                    />
                                    <div className='flex flex-col'>
                                      <button
                                        type='button'
                                        disabled={
                                          isSavingOrder ||
                                          featuredPositionMap.get(prod.slug) <= 1
                                        }
                                        onClick={() =>
                                          handleMoveFeaturedPosition(
                                            prod,
                                            featuredPositionMap.get(prod.slug) - 1
                                          )
                                        }
                                        aria-label={`Move ${prod.name} earlier`}
                                        title='Move up in Featured order'
                                        className='p-0.5 rounded text-[#6d6252] hover:bg-[#f5efe4] hover:text-[#171412] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer'
                                      >
                                        <ArrowUp className='w-3 h-3' />
                                      </button>
                                      <button
                                        type='button'
                                        disabled={
                                          isSavingOrder ||
                                          featuredPositionMap.get(prod.slug) >=
                                            showcaseProducts.length
                                        }
                                        onClick={() =>
                                          handleMoveFeaturedPosition(
                                            prod,
                                            featuredPositionMap.get(prod.slug) + 1
                                          )
                                        }
                                        aria-label={`Move ${prod.name} later`}
                                        title='Move down in Featured order'
                                        className='p-0.5 rounded text-[#6d6252] hover:bg-[#f5efe4] hover:text-[#171412] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer'
                                      >
                                        <ArrowDown className='w-3 h-3' />
                                      </button>
                                    </div>
                                  </div>
                                )}
                              </div>
                            </td>
                            <td className='py-3 px-4 whitespace-nowrap'>
                              <div className='flex items-center justify-end gap-1'>
                                <Link
                                  to={`/product/${prod.slug}`}
                                  target='_blank'
                                  rel='noopener noreferrer'
                                  aria-label={`View ${prod.name} live`}
                                  title='View on Storefront'
                                  className='p-2 rounded-lg text-[#6d6252] hover:bg-[#f5efe4] hover:text-[#171412] transition-colors'
                                >
                                  <ExternalLink className='w-4 h-4' />
                                </Link>
                                <button
                                  type='button'
                                  onClick={() => handleOpenEditProduct(prod)}
                                  aria-label={`Edit ${prod.name}`}
                                  title='Edit Product'
                                  className='p-2 rounded-lg text-[#8a6518] hover:bg-[#f5efe4] hover:text-[#171412] transition-colors cursor-pointer'
                                >
                                  <Edit3 className='w-4 h-4' />
                                </button>
                                <button
                                  type='button'
                                  onClick={() => handleOpenDuplicateProduct(prod)}
                                  aria-label={`Duplicate ${prod.name}`}
                                  title='Duplicate Product'
                                  className='p-2 rounded-lg text-[#5f5546] hover:bg-[#f5efe4] hover:text-[#171412] transition-colors cursor-pointer'
                                >
                                  <Copy className='w-4 h-4' />
                                </button>
                                <button
                                  type='button'
                                  onClick={() => requestDeleteProduct(prod)}
                                  aria-label={`Delete ${prod.name}`}
                                  title='Delete Product'
                                  className='p-2 rounded-lg text-red-600 hover:bg-red-50 transition-colors cursor-pointer'
                                >
                                  <Trash2 className='w-4 h-4' />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
              )}
            </div>
          )}

          {/* ================= TAB: BRANDING ================= */}
          {activeTab === 'branding' && (
            <form
              id='branding-settings-form'
              onSubmit={handleSaveBranding}
              className='grid grid-cols-1 lg:grid-cols-12 gap-6 items-start'
            >
              {/* Form Column */}
              <div className='lg:col-span-7 bg-white border border-[#e8e1d3] rounded-2xl p-6 sm:p-7 space-y-6'>
                <div className='space-y-3'>
                  <span className={LABEL_CLASS}>Company Logo</span>
                  <div className='flex flex-col sm:flex-row sm:items-center gap-5 p-4 rounded-xl bg-[#faf8f3] border border-[#e8e1d3]'>
                    <AdminThumbnail
                      src={brandingDraft.logoUrl}
                      alt='Brand logo preview'
                      fit='contain'
                      className='w-32 h-20 rounded-xl bg-white'
                    />
                    <div className='flex-1 space-y-2.5 min-w-0'>
                      <label className='inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#171412] hover:bg-[#2a2520] text-primary text-xs font-semibold cursor-pointer transition-colors'>
                        {isUploadingLogo ? (
                          <Loader2 className='w-3.5 h-3.5 animate-spin' />
                        ) : (
                          <Upload className='w-3.5 h-3.5' />
                        )}
                        <span>{isUploadingLogo ? 'Processing...' : 'Upload Logo File'}</span>
                        <input
                          type='file'
                          accept='image/*'
                          disabled={isUploadingLogo}
                          onChange={handleLogoFileUpload}
                          className='hidden'
                        />
                      </label>
                      <input
                        type='text'
                        value={brandingDraft.logoUrl}
                        onChange={(e) =>
                          setBrandingDraft((prev) => ({ ...prev, logoUrl: e.target.value }))
                        }
                        placeholder='Or paste logo image URL'
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>
                </div>

                <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
                  <div>
                    <label htmlFor='brand-name' className={LABEL_CLASS}>
                      Brand Name
                    </label>
                    <input
                      id='brand-name'
                      type='text'
                      value={brandingDraft.brandName}
                      onChange={(e) =>
                        setBrandingDraft((prev) => ({ ...prev, brandName: e.target.value }))
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label htmlFor='brand-tagline' className={LABEL_CLASS}>
                      Tagline
                    </label>
                    <input
                      id='brand-tagline'
                      type='text'
                      value={brandingDraft.tagline}
                      onChange={(e) =>
                        setBrandingDraft((prev) => ({ ...prev, tagline: e.target.value }))
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor='brand-banner' className={LABEL_CLASS}>
                    Announcement Banner Text
                  </label>
                  <input
                    id='brand-banner'
                    type='text'
                    value={brandingDraft.announcementBanner}
                    onChange={(e) =>
                      setBrandingDraft((prev) => ({
                        ...prev,
                        announcementBanner: e.target.value,
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>

                <div className='pt-4 border-t border-[#efe9dc] flex flex-wrap items-center justify-between gap-3'>
                  <p className='text-xs text-[#7d705c]'>
                    {isBrandingDirty
                      ? 'You have unsaved branding changes.'
                      : 'All branding settings are up to date.'}
                  </p>
                  <div className='flex items-center gap-2.5'>
                    <button
                      type='button'
                      disabled={!isBrandingDirty || isSavingBranding}
                      onClick={handleDiscardBranding}
                      className='px-4 py-2.5 rounded-xl bg-white border border-[#e3d9c5] hover:border-[#171412] text-xs font-semibold text-[#3b352c] disabled:opacity-40 cursor-pointer transition-colors'
                    >
                      Discard
                    </button>
                    <button
                      type='submit'
                      disabled={!isBrandingDirty || isSavingBranding}
                      className='px-5 py-2.5 rounded-xl bg-[#171412] hover:bg-[#2a2520] text-primary text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-40 cursor-pointer transition-colors'
                    >
                      {isSavingBranding ? (
                        <Loader2 className='w-3.5 h-3.5 animate-spin' />
                      ) : (
                        <Save className='w-3.5 h-3.5' />
                      )}
                      Save Branding Changes
                    </button>
                  </div>
                </div>
              </div>

              {/* Live Header Preview Column */}
              <aside className='lg:col-span-5 bg-white border border-[#e8e1d3] rounded-2xl p-6 space-y-4'>
                <div>
                  <h2 className='font-heading font-bold text-base text-[#171412]'>
                    Live Storefront Preview
                  </h2>
                  <p className='text-xs text-[#7d705c] mt-0.5'>
                    Approximate preview of your top bar and announcement strip.
                  </p>
                </div>

                <div className='rounded-xl overflow-hidden border border-[#e3d9c5]'>
                  <div className='bg-[#12100d] text-primary text-[11px] font-medium px-3 py-2 text-center truncate'>
                    {brandingDraft.announcementBanner || 'Welcome to Gigabull'}
                  </div>
                  <div className='bg-ivory px-4 py-3.5 flex items-center justify-between gap-3 border-b border-[#e8e1d3]'>
                    <div className='flex items-center gap-2.5 min-w-0'>
                      <AdminThumbnail
                        src={brandingDraft.logoUrl}
                        alt='Preview logo'
                        fit='contain'
                        className='h-8 w-16 rounded-md bg-white'
                      />
                      <span className='font-heading font-bold text-sm text-[#171412] truncate'>
                        {brandingDraft.brandName || 'Gigabull'}
                      </span>
                    </div>
                    <span className='text-[11px] text-[#6d6252] whitespace-nowrap'>
                      Men · Women · Contact
                    </span>
                  </div>
                  <div className='bg-[#faf8f3] px-4 py-4'>
                    <p className='text-xs text-[#5f5546]'>
                      {brandingDraft.tagline || 'Premium Genuine Leather Goods'}
                    </p>
                  </div>
                </div>
              </aside>
            </form>
          )}

          {/* ================= TAB: DOCUMENTS ================= */}
          {activeTab === 'documents' && (
            <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
              {[
                {
                  key: 'cert',
                  title: 'RCMC Certificate',
                  description: 'Official council registration PDF shown on the Certificate page.',
                  currentName: documents?.certificateName || 'Default Certificate.pdf',
                  previewHref: '/certificate',
                  selectedFile: selectedCertFile,
                  clearFile: () => setSelectedCertFile(null),
                  uploading: pdfUploading.cert,
                },
                {
                  key: 'brochure',
                  title: 'Product Brochure',
                  description: 'Downloadable lookbook and export catalog PDF for buyers.',
                  currentName: documents?.brochureName || 'Default Brochure.pdf',
                  previewHref: '/brochure',
                  selectedFile: selectedBrochureFile,
                  clearFile: () => setSelectedBrochureFile(null),
                  uploading: pdfUploading.brochure,
                },
              ].map((doc) => (
                <section
                  key={doc.key}
                  className='bg-white border border-[#e8e1d3] rounded-2xl p-6 flex flex-col justify-between gap-5'
                >
                  <div className='space-y-4'>
                    <div className='flex items-start justify-between gap-3'>
                      <div>
                        <h2 className='font-heading font-bold text-lg text-[#171412]'>
                          {doc.title}
                        </h2>
                        <p className='text-xs text-[#6d6252] mt-1 leading-relaxed'>
                          {doc.description}
                        </p>
                      </div>
                      <Link
                        to={doc.previewHref}
                        target='_blank'
                        rel='noopener noreferrer'
                        className='inline-flex items-center gap-1 text-xs font-semibold text-[#8a6518] hover:text-[#171412] shrink-0 whitespace-nowrap'
                      >
                        <ExternalLink className='w-3.5 h-3.5' />
                        Preview
                      </Link>
                    </div>

                    <div className='p-3.5 rounded-xl bg-[#faf8f3] border border-[#e8e1d3] flex items-center gap-3'>
                      <div className='w-9 h-9 rounded-lg bg-[#171412] text-primary flex items-center justify-center shrink-0'>
                        <FileText className='w-4 h-4' />
                      </div>
                      <div className='min-w-0'>
                        <p className='text-[11px] text-[#7d705c]'>Currently Published</p>
                        <p className='text-xs font-semibold text-[#171412] truncate'>
                          {doc.currentName}
                        </p>
                      </div>
                    </div>

                    <label className='flex flex-col items-center justify-center gap-2 py-7 px-4 rounded-xl border border-dashed border-[#c9bba1] bg-[#fcfaf5] hover:bg-[#f6f0e4] hover:border-[#171412]/50 transition-colors cursor-pointer text-center'>
                      <Upload className='w-5 h-5 text-[#8a6518]' />
                      <span className='text-xs font-semibold text-[#171412]'>
                        {doc.selectedFile ? 'Choose a different PDF' : 'Select PDF file to upload'}
                      </span>
                      <span className='text-[11px] text-[#7d705c]'>PDF format only (.pdf)</span>
                      <input
                        type='file'
                        accept='application/pdf,.pdf'
                        onChange={(e) => handleSelectPdfFile(e, doc.key)}
                        className='hidden'
                      />
                    </label>

                    {doc.selectedFile && (
                      <div className='flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-[#171412] text-white text-xs'>
                        <div className='min-w-0'>
                          <p className='font-medium truncate'>{doc.selectedFile.name}</p>
                          <p className='text-[11px] text-stone-300 tabular-nums'>
                            {formatFileSize(doc.selectedFile.size)}
                          </p>
                        </div>
                        <button
                          type='button'
                          onClick={doc.clearFile}
                          aria-label='Clear selected PDF'
                          className='p-1 text-stone-400 hover:text-white cursor-pointer shrink-0'
                        >
                          <X className='w-4 h-4' />
                        </button>
                      </div>
                    )}
                  </div>

                  <button
                    type='button'
                    disabled={!doc.selectedFile || doc.uploading}
                    onClick={() => handleUploadPdf(doc.key)}
                    className='w-full py-3 px-4 rounded-xl bg-[#171412] hover:bg-[#2a2520] text-primary text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-40 cursor-pointer'
                  >
                    {doc.uploading ? (
                      <>
                        <Loader2 className='w-4 h-4 animate-spin' />
                        Uploading {doc.title}...
                      </>
                    ) : (
                      <>
                        <Upload className='w-4 h-4' />
                        Publish {doc.title}
                      </>
                    )}
                  </button>
                </section>
              ))}
            </div>
          )}

          {/* ================= TAB: SETTINGS & BACKUPS ================= */}
          {activeTab === 'settings' && (
            <div className='grid grid-cols-1 lg:grid-cols-12 gap-6 items-start'>
              {/* Change Password */}
              <section className='lg:col-span-6 bg-white border border-[#e8e1d3] rounded-2xl p-6 sm:p-7'>
                <div className='flex items-start gap-3 mb-5'>
                  <div className='w-10 h-10 rounded-xl bg-[#171412] text-primary flex items-center justify-center shrink-0'>
                    <ShieldCheck className='w-5 h-5' />
                  </div>
                  <div>
                    <h2 className='font-heading font-bold text-lg text-[#171412]'>
                      Change Admin Password
                    </h2>
                    <p className='text-xs text-[#6d6252] mt-0.5'>
                      Use a strong password with at least 6 characters.
                    </p>
                  </div>
                </div>

                <form onSubmit={handleSavePassword} className='space-y-4'>
                  <div>
                    <label htmlFor='new-admin-pass' className={LABEL_CLASS}>
                      New Password
                    </label>
                    <div className='relative'>
                      <input
                        id='new-admin-pass'
                        type={showPass.newPass ? 'text' : 'password'}
                        required
                        value={passForm.newPass}
                        disabled={isSavingPass}
                        onChange={(e) => {
                          setPassForm((p) => ({ ...p, newPass: e.target.value }));
                          if (passMessage.text) setPassMessage({ type: '', text: '' });
                        }}
                        placeholder='Enter new password'
                        className={`${INPUT_CLASS} pr-10`}
                      />
                      <button
                        type='button'
                        aria-label={showPass.newPass ? 'Hide password' : 'Show password'}
                        onClick={() => setShowPass((p) => ({ ...p, newPass: !p.newPass }))}
                        className='absolute right-3 top-1/2 -translate-y-1/2 text-[#7d705c] hover:text-[#171412] cursor-pointer'
                      >
                        {showPass.newPass ? (
                          <EyeOff className='w-4 h-4' />
                        ) : (
                          <Eye className='w-4 h-4' />
                        )}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label htmlFor='confirm-admin-pass' className={LABEL_CLASS}>
                      Confirm New Password
                    </label>
                    <div className='relative'>
                      <input
                        id='confirm-admin-pass'
                        type={showPass.confirmPass ? 'text' : 'password'}
                        required
                        value={passForm.confirmPass}
                        disabled={isSavingPass}
                        onChange={(e) => {
                          setPassForm((p) => ({ ...p, confirmPass: e.target.value }));
                          if (passMessage.text) setPassMessage({ type: '', text: '' });
                        }}
                        placeholder='Re-enter new password'
                        className={`${INPUT_CLASS} pr-10`}
                      />
                      <button
                        type='button'
                        aria-label={showPass.confirmPass ? 'Hide password' : 'Show password'}
                        onClick={() =>
                          setShowPass((p) => ({ ...p, confirmPass: !p.confirmPass }))
                        }
                        className='absolute right-3 top-1/2 -translate-y-1/2 text-[#7d705c] hover:text-[#171412] cursor-pointer'
                      >
                        {showPass.confirmPass ? (
                          <EyeOff className='w-4 h-4' />
                        ) : (
                          <Eye className='w-4 h-4' />
                        )}
                      </button>
                    </div>
                  </div>

                  {passMessage.text && (
                    <div
                      role='alert'
                      className={`px-3.5 py-3 rounded-xl text-xs font-medium border ${
                        passMessage.type === 'error'
                          ? 'bg-red-50 border-red-200 text-red-700'
                          : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      }`}
                    >
                      {passMessage.text}
                    </div>
                  )}

                  <button
                    type='submit'
                    disabled={isSavingPass}
                    className='w-full py-3 px-5 rounded-xl bg-[#171412] hover:bg-[#2a2520] text-primary text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60 cursor-pointer'
                  >
                    {isSavingPass ? (
                      <Loader2 className='w-4 h-4 animate-spin' />
                    ) : (
                      <Save className='w-4 h-4' />
                    )}
                    Update Password
                  </button>
                </form>
              </section>

              {/* Catalog Backup & Maintenance */}
              <section className='lg:col-span-6 bg-white border border-[#e8e1d3] rounded-2xl p-6 sm:p-7 space-y-4'>
                <div>
                  <h2 className='font-heading font-bold text-lg text-[#171412]'>
                    Backup &amp; Maintenance
                  </h2>
                  <p className='text-xs text-[#6d6252] mt-0.5'>
                    Download snapshots, restore from JSON backups, or sync default catalog data.
                  </p>
                </div>

                <div className='divide-y divide-[#efe9dc]'>
                  <div className='py-4 flex items-center justify-between gap-4'>
                    <div>
                      <p className='text-sm font-semibold text-[#171412]'>Export JSON Backup</p>
                      <p className='text-xs text-[#6d6252] mt-0.5'>
                        Download products, branding, and document metadata.
                      </p>
                    </div>
                    <button
                      type='button'
                      onClick={() => {
                        exportData();
                        showToast('Backup JSON downloaded.');
                      }}
                      className='px-4 py-2 rounded-xl bg-[#faf8f3] border border-[#e3d9c5] hover:border-[#171412] text-xs font-semibold text-[#171412] inline-flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors whitespace-nowrap'
                    >
                      <Download className='w-3.5 h-3.5' />
                      Export
                    </button>
                  </div>

                  <div className='py-4 flex items-center justify-between gap-4'>
                    <div>
                      <p className='text-sm font-semibold text-[#171412]'>Import JSON Backup</p>
                      <p className='text-xs text-[#6d6252] mt-0.5'>
                        Restore site state from a previously exported backup file.
                      </p>
                    </div>
                    <input
                      ref={importInputRef}
                      type='file'
                      accept='application/json,.json'
                      onChange={handleImportBackup}
                      className='hidden'
                    />
                    <button
                      type='button'
                      onClick={() => importInputRef.current?.click()}
                      className='px-4 py-2 rounded-xl bg-[#faf8f3] border border-[#e3d9c5] hover:border-[#171412] text-xs font-semibold text-[#171412] inline-flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors whitespace-nowrap'
                    >
                      <Upload className='w-3.5 h-3.5' />
                      Import
                    </button>
                  </div>

                  <div className='py-4 flex items-center justify-between gap-4'>
                    <div>
                      <p className='text-sm font-semibold text-[#171412]'>
                        Sync Default Catalog to Supabase
                      </p>
                      <p className='text-xs text-[#6d6252] mt-0.5'>
                        Upsert built-in products into your connected database.
                      </p>
                    </div>
                    <button
                      type='button'
                      disabled={isSeeding}
                      onClick={requestSeedSupabase}
                      className='px-4 py-2 rounded-xl bg-[#faf8f3] border border-[#e3d9c5] hover:border-[#171412] text-xs font-semibold text-[#171412] inline-flex items-center gap-1.5 shrink-0 disabled:opacity-50 cursor-pointer transition-colors whitespace-nowrap'
                    >
                      {isSeeding ? (
                        <Loader2 className='w-3.5 h-3.5 animate-spin' />
                      ) : (
                        <Database className='w-3.5 h-3.5' />
                      )}
                      {isSeeding ? 'Syncing...' : 'Sync DB'}
                    </button>
                  </div>

                  <div className='pt-4 flex items-center justify-between gap-4'>
                    <div>
                      <p className='text-sm font-semibold text-red-700'>Reset Local Data</p>
                      <p className='text-xs text-[#6d6252] mt-0.5'>
                        Restore default products, logo, and document pointers.
                      </p>
                    </div>
                    <button
                      type='button'
                      onClick={requestResetDefaults}
                      className='px-4 py-2 rounded-xl bg-red-50 border border-red-200 hover:bg-red-100 text-xs font-semibold text-red-700 inline-flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors whitespace-nowrap'
                    >
                      <RotateCcw className='w-3.5 h-3.5' />
                      Reset
                    </button>
                  </div>
                </div>
              </section>
            </div>
          )}
        </main>
      </div>

      {/* Product Editor Modal */}
      <ProductEditorModal
        open={isProductModalOpen}
        editingProduct={editingProduct}
        isDuplicate={isDuplicate}
        productForm={productForm}
        setProductForm={setProductForm}
        isSaving={isSavingProduct}
        onImageFileUpload={handleImageFileUpload}
        onSave={handleSaveProduct}
        onClose={() => setIsProductModalOpen(false)}
        onNotify={showToast}
        featuredCount={showcaseProducts.length}
      />

      {/* In-App Confirmation Dialog */}
      <ConfirmDialog
        open={confirmState.open}
        title={confirmState.title}
        message={confirmState.message}
        confirmLabel={confirmState.confirmLabel}
        tone={confirmState.tone}
        isBusy={confirmState.isBusy}
        onConfirm={handleConfirmAction}
        onCancel={closeConfirm}
      />

      {/* In-App Toast */}
      <AdminToast
        toast={toast}
        onClose={() => setToast({ show: false, message: '', type: 'success' })}
      />
    </div>
  );
};

export default AdminDashboard;
