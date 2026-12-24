import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  Loader2,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  Upload,
  Wand2,
  X,
} from 'lucide-react';
import { AdminThumbnail } from './AdminUI';

const INPUT_CLASS =
  'w-full px-3.5 py-2.5 rounded-xl bg-[#faf8f3] border border-[#e3d9c5] text-sm text-[#171412] placeholder:text-[#968972] focus:outline-none focus:bg-white focus:border-[#171412] focus:ring-2 focus:ring-primary/35 transition-colors disabled:opacity-60';

const LABEL_CLASS = 'block text-xs font-semibold text-[#3b352c] mb-1.5';

const AI_TONE_OPTIONS = [
  { id: 'luxury', label: 'Refined Luxury' },
  { id: 'concise', label: 'Crisp & Modern' },
  { id: 'b2b', label: 'Wholesale & Export' },
];

export default function ProductEditorModal({
  open,
  editingProduct,
  isDuplicate,
  productForm,
  setProductForm,
  isSaving,
  onImageFileUpload,
  onSave,
  onClose,
  onNotify,
  featuredCount = 0,
}) {
  const [aiTone, setAiTone] = useState('luxury');
  const [aiInstruction, setAiInstruction] = useState('');
  const [aiLoadingMode, setAiLoadingMode] = useState(null); // 'generate' | 'polish' | null
  const [aiError, setAiError] = useState('');
  const [previousDescription, setPreviousDescription] = useState(null);

  const isAiBusy = aiLoadingMode !== null;

  useEffect(() => {
    if (!open) return;
    setAiError('');
    setAiInstruction('');
    setPreviousDescription(null);
    setAiLoadingMode(null);
  }, [open, editingProduct, isDuplicate]);

  useEffect(() => {
    if (!open) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKey = (e) => {
      if (e.key === 'Escape' && !isSaving && !isAiBusy) onClose();
    };
    window.addEventListener('keydown', handleKey);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [open, isSaving, isAiBusy, onClose]);

  const handleAiDescription = async (mode) => {
    setAiError('');
    const currentDesc = (productForm.details.description || '').trim();

    if (mode === 'generate' && !productForm.name.trim()) {
      setAiError('Enter a product name above first so the assistant can tailor the description.');
      return;
    }
    if (mode === 'polish' && !currentDesc) {
      setAiError('Type or paste an existing description first to polish it.');
      return;
    }

    setAiLoadingMode(mode);
    try {
      const response = await fetch('/api/generate-description', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode,
          tone: aiTone,
          instruction: aiInstruction.trim(),
          existingDescription: currentDesc,
          product: {
            name: productForm.name.trim(),
            category: productForm.category,
            modelNo: productForm.details.model_no,
            material: productForm.details.material,
            color: productForm.details.color,
            pattern: productForm.details.pattern,
            cardSlots: productForm.details.card_slots,
            cashCompartments: productForm.details.cash_compartments,
            features: productForm.details.features,
            tags: productForm.tags,
          },
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data?.description) {
        setAiError(
          data?.error || 'Could not generate a description right now. Please try again.'
        );
        return;
      }

      setPreviousDescription(productForm.details.description || '');
      setProductForm((prev) => ({
        ...prev,
        details: { ...prev.details, description: data.description },
      }));
      if (onNotify) {
        onNotify(
          mode === 'polish'
            ? 'Product description polished. Review and save when ready.'
            : 'Product description generated. Review and save when ready.'
        );
      }
    } catch {
      setAiError('Network error while contacting the AI assistant. Please try again.');
    } finally {
      setAiLoadingMode(null);
    }
  };

  const handleUndoDescription = () => {
    if (previousDescription === null) return;
    setProductForm((prev) => ({
      ...prev,
      details: { ...prev.details, description: previousDescription },
    }));
    setPreviousDescription(null);
    setAiError('');
  };

  if (!open) return null;

  const descriptionText = productForm.details.description || '';
  const wordCount = descriptionText.trim()
    ? descriptionText.trim().split(/\s+/).length
    : 0;

  const moveImage = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= productForm.images.length) return;
    setProductForm((prev) => {
      const next = [...prev.images];
      const temp = next[index];
      next[index] = next[target];
      next[target] = temp;
      return { ...prev, images: next };
    });
  };

  const title = editingProduct
    ? 'Edit Product'
    : isDuplicate
      ? 'Duplicate Product'
      : 'Add New Product';

  const subtitle = editingProduct
    ? editingProduct.name
    : isDuplicate
      ? 'Adjust the details below to save this copy as a new item.'
      : 'Complete the details below to publish a new leather product.';

  return (
    <div
      className='fixed inset-0 z-[60] bg-[#12100d]/72 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6'
      onClick={() => !isSaving && onClose()}
    >
      <div
        role='dialog'
        aria-modal='true'
        aria-labelledby='product-editor-title'
        onClick={(e) => e.stopPropagation()}
        className='w-full max-w-3xl max-h-[92vh] bg-white border border-[#e8e1d3] rounded-2xl shadow-[0_32px_70px_-24px_rgba(18,16,13,0.5)] flex flex-col overflow-hidden'
      >
        {/* Modal Header */}
        <div className='bg-[#12100d] text-white px-6 py-5 flex items-start justify-between gap-4 border-b border-primary/20 shrink-0'>
          <div className='min-w-0'>
            <p className='text-[11px] font-semibold tracking-[0.16em] uppercase text-primary mb-1'>
              Catalog Editor
            </p>
            <h2
              id='product-editor-title'
              className='font-heading font-bold text-xl leading-tight truncate'
            >
              {title}
            </h2>
            <p className='text-xs text-stone-300 mt-1 truncate'>{subtitle}</p>
          </div>
          <button
            type='button'
            disabled={isSaving}
            onClick={onClose}
            aria-label='Close product editor'
            className='w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-stone-200 flex items-center justify-center shrink-0 transition-colors cursor-pointer disabled:opacity-50'
          >
            <X className='w-4 h-4' />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form
          id='admin-product-editor-form'
          onSubmit={onSave}
          className='flex-1 overflow-y-auto px-6 py-6 space-y-7 bg-ivory'
        >
          {/* Basic Details */}
          <section className='space-y-4'>
            <h3 className='font-heading font-semibold text-sm text-[#171412] border-b border-[#e8e1d3] pb-2'>
              Basic Information
            </h3>

            <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
              <div>
                <label htmlFor='prod-category' className={LABEL_CLASS}>
                  Category
                </label>
                <select
                  id='prod-category'
                  value={productForm.category}
                  disabled={isSaving}
                  onChange={(e) =>
                    setProductForm((p) => ({ ...p, category: e.target.value }))
                  }
                  className={INPUT_CLASS}
                >
                  <option value="Men's Collection">Men&apos;s Collection</option>
                  <option value="Women's Collection">
                    Women&apos;s Collection
                  </option>
                  <option value='Accessories'>Accessories</option>
                </select>
              </div>

              <div>
                <label htmlFor='prod-name' className={LABEL_CLASS}>
                  Product Name *
                </label>
                <input
                  id='prod-name'
                  type='text'
                  required
                  disabled={isSaving}
                  value={productForm.name}
                  onChange={(e) =>
                    setProductForm((p) => ({ ...p, name: e.target.value }))
                  }
                  placeholder='e.g. Classic Bifold Genuine Leather Wallet'
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            <div className='grid grid-cols-1 sm:grid-cols-3 gap-4'>
              <div>
                <label htmlFor='prod-slug' className={LABEL_CLASS}>
                  URL Slug
                </label>
                <input
                  id='prod-slug'
                  type='text'
                  disabled={isSaving}
                  value={productForm.slug}
                  onChange={(e) =>
                    setProductForm((p) => ({ ...p, slug: e.target.value }))
                  }
                  placeholder='auto-generated if blank'
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label htmlFor='prod-model' className={LABEL_CLASS}>
                  Model Number / SKU
                </label>
                <input
                  id='prod-model'
                  type='text'
                  disabled={isSaving}
                  value={productForm.details.model_no}
                  onChange={(e) =>
                    setProductForm((p) => ({
                      ...p,
                      details: { ...p.details, model_no: e.target.value },
                    }))
                  }
                  placeholder='e.g. GB-W-104'
                  className={`${INPUT_CLASS} tabular-nums`}
                />
              </div>

              <div>
                <label htmlFor='prod-tags' className={LABEL_CLASS}>
                  Tags (comma separated)
                </label>
                <input
                  id='prod-tags'
                  type='text'
                  disabled={isSaving}
                  value={productForm.tags}
                  onChange={(e) =>
                    setProductForm((p) => ({ ...p, tags: e.target.value }))
                  }
                  placeholder='leather, wallet, genuine'
                  className={INPUT_CLASS}
                />
              </div>
            </div>
          </section>

          {/* Merchandising Flags */}
          <section className='space-y-3'>
            <h3 className='font-heading font-semibold text-sm text-[#171412] border-b border-[#e8e1d3] pb-2'>
              Visibility &amp; Placement
            </h3>

            <div className='grid grid-cols-1 sm:grid-cols-2 gap-3'>
              <div
                className={`p-3.5 rounded-xl border transition-colors ${
                  productForm.isShowcase
                    ? 'bg-white border-[#171412] shadow-xs'
                    : 'bg-[#faf8f3] border-[#e3d9c5] hover:border-[#b8aa92]'
                }`}
              >
                <label
                  htmlFor='modalIsShowcase'
                  className='flex items-start gap-3 cursor-pointer'
                >
                  <input
                    type='checkbox'
                    id='modalIsShowcase'
                    disabled={isSaving}
                    checked={!!productForm.isShowcase}
                    onChange={(e) =>
                      setProductForm((p) => ({
                        ...p,
                        isShowcase: e.target.checked,
                        featuredPosition:
                          e.target.checked && !p.featuredPosition
                            ? String(featuredCount + 1)
                            : p.featuredPosition,
                      }))
                    }
                    className='w-4 h-4 mt-0.5 accent-[#171412] rounded cursor-pointer'
                  />
                  <span>
                    <span className='block text-xs font-semibold text-[#171412]'>
                      Homepage Showcase
                    </span>
                    <span className='block text-[11px] text-[#6d6252] mt-0.5'>
                      Highlight this item in the Our Products section on the home
                      page.
                    </span>
                  </span>
                </label>

                {productForm.isShowcase && (
                  <div className='mt-3 pt-3 border-t border-[#efe9dc] flex items-center justify-between gap-3'>
                    <label
                      htmlFor='modalFeaturedPosition'
                      className='text-[11px] font-semibold text-[#5f5546]'
                    >
                      Homepage Serial No.
                    </label>
                    <input
                      id='modalFeaturedPosition'
                      type='number'
                      min={1}
                      max={Math.max(1, editingProduct?.isShowcase ? featuredCount : featuredCount + 1)}
                      step={1}
                      disabled={isSaving}
                      value={productForm.featuredPosition ?? ''}
                      onChange={(e) =>
                        setProductForm((p) => ({
                          ...p,
                          featuredPosition: e.target.value,
                        }))
                      }
                      placeholder={String(Math.max(1, editingProduct?.isShowcase ? featuredCount : featuredCount + 1))}
                      className='w-20 px-2.5 py-1.5 rounded-lg bg-[#faf8f3] border border-[#e3d9c5] text-xs font-semibold text-[#171412] tabular-nums text-center focus:outline-none focus:bg-white focus:border-[#171412] focus:ring-2 focus:ring-primary/35'
                    />
                  </div>
                )}
              </div>

              <label
                htmlFor='modalIsModelImage'
                className={`p-3.5 rounded-xl border flex items-start gap-3 cursor-pointer transition-colors ${
                  productForm.isModelImage
                    ? 'bg-white border-[#171412] shadow-xs'
                    : 'bg-[#faf8f3] border-[#e3d9c5] hover:border-[#b8aa92]'
                }`}
              >
                <input
                  type='checkbox'
                  id='modalIsModelImage'
                  disabled={isSaving}
                  checked={!!productForm.isModelImage}
                  onChange={(e) =>
                    setProductForm((p) => ({
                      ...p,
                      isModelImage: e.target.checked,
                    }))
                  }
                  className='w-4 h-4 mt-0.5 accent-[#171412] rounded cursor-pointer'
                />
                <span>
                  <span className='block text-xs font-semibold text-[#171412]'>
                    Hero / Model Photography
                  </span>
                  <span className='block text-[11px] text-[#6d6252] mt-0.5'>
                    Pin this product near the top of its collection gallery.
                  </span>
                </span>
              </label>
            </div>
          </section>

          {/* Specifications */}
          <section className='space-y-4'>
            <h3 className='font-heading font-semibold text-sm text-[#171412] border-b border-[#e8e1d3] pb-2'>
              Specifications
            </h3>

            <div className='grid grid-cols-1 sm:grid-cols-3 gap-4'>
              <div>
                <label htmlFor='prod-material' className={LABEL_CLASS}>
                  Material
                </label>
                <input
                  id='prod-material'
                  type='text'
                  disabled={isSaving}
                  value={productForm.details.material}
                  onChange={(e) =>
                    setProductForm((p) => ({
                      ...p,
                      details: { ...p.details, material: e.target.value },
                    }))
                  }
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label htmlFor='prod-color' className={LABEL_CLASS}>
                  Color / Finish
                </label>
                <input
                  id='prod-color'
                  type='text'
                  disabled={isSaving}
                  value={productForm.details.color}
                  onChange={(e) =>
                    setProductForm((p) => ({
                      ...p,
                      details: { ...p.details, color: e.target.value },
                    }))
                  }
                  placeholder='e.g. Cognac Brown'
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label htmlFor='prod-pattern' className={LABEL_CLASS}>
                  Pattern
                </label>
                <input
                  id='prod-pattern'
                  type='text'
                  disabled={isSaving}
                  value={productForm.details.pattern}
                  onChange={(e) =>
                    setProductForm((p) => ({
                      ...p,
                      details: { ...p.details, pattern: e.target.value },
                    }))
                  }
                  placeholder='e.g. Solid, Textured'
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label htmlFor='prod-slots' className={LABEL_CLASS}>
                  Card Slots
                </label>
                <input
                  id='prod-slots'
                  type='text'
                  disabled={isSaving}
                  value={productForm.details.card_slots}
                  onChange={(e) =>
                    setProductForm((p) => ({
                      ...p,
                      details: { ...p.details, card_slots: e.target.value },
                    }))
                  }
                  placeholder='e.g. 9'
                  className={`${INPUT_CLASS} tabular-nums`}
                />
              </div>

              <div>
                <label htmlFor='prod-cash' className={LABEL_CLASS}>
                  Cash Compartments
                </label>
                <input
                  id='prod-cash'
                  type='text'
                  disabled={isSaving}
                  value={productForm.details.cash_compartments}
                  onChange={(e) =>
                    setProductForm((p) => ({
                      ...p,
                      details: {
                        ...p.details,
                        cash_compartments: e.target.value,
                      },
                    }))
                  }
                  placeholder='e.g. 2'
                  className={`${INPUT_CLASS} tabular-nums`}
                />
              </div>

              <div>
                <label htmlFor='prod-features' className={LABEL_CLASS}>
                  Key Features
                </label>
                <input
                  id='prod-features'
                  type='text'
                  disabled={isSaving}
                  value={productForm.details.features}
                  onChange={(e) =>
                    setProductForm((p) => ({
                      ...p,
                      details: { ...p.details, features: e.target.value },
                    }))
                  }
                  placeholder='RFID safe, brass zipper'
                  className={INPUT_CLASS}
                />
              </div>
            </div>
          </section>

          {/* Product Images */}
          <section className='space-y-3'>
            <div className='flex items-center justify-between border-b border-[#e8e1d3] pb-2'>
              <h3 className='font-heading font-semibold text-sm text-[#171412]'>
                Product Images ({productForm.images.filter(Boolean).length})
              </h3>
              <button
                type='button'
                disabled={isSaving}
                onClick={() =>
                  setProductForm((p) => ({ ...p, images: [...p.images, ''] }))
                }
                className='inline-flex items-center gap-1 text-xs font-semibold text-[#8a6518] hover:text-[#171412] transition-colors cursor-pointer disabled:opacity-50'
              >
                <Plus className='w-3.5 h-3.5' />
                Add Image Slot
              </button>
            </div>

            <div className='space-y-2.5'>
              {productForm.images.map((img, idx) => (
                <div
                  key={idx}
                  className='flex items-center gap-3 bg-white border border-[#e8e1d3] rounded-xl p-3'
                >
                  <AdminThumbnail
                    src={img}
                    alt={`Product image ${idx + 1}`}
                    className='w-14 h-14 rounded-lg'
                  />

                  <div className='flex-1 min-w-0 space-y-2'>
                    <input
                      type='text'
                      disabled={isSaving}
                      value={img}
                      onChange={(e) => {
                        const val = e.target.value;
                        setProductForm((p) => {
                          const next = [...p.images];
                          next[idx] = val;
                          return { ...p, images: next };
                        });
                      }}
                      placeholder='Paste hosted image URL or upload below'
                      className='w-full px-3 py-1.5 rounded-lg bg-[#faf8f3] border border-[#e3d9c5] text-xs text-[#171412] placeholder:text-[#968972] focus:outline-none focus:bg-white focus:border-[#171412]'
                    />
                    <div className='flex items-center gap-3 text-[11px] text-[#6d6252]'>
                      <label className='inline-flex items-center gap-1 font-semibold text-[#8a6518] hover:text-[#171412] cursor-pointer transition-colors'>
                        <Upload className='w-3 h-3' />
                        Upload File
                        <input
                          type='file'
                          accept='image/*'
                          disabled={isSaving}
                          onChange={(e) => onImageFileUpload(e, idx)}
                          className='hidden'
                        />
                      </label>
                      {idx === 0 && (
                        <>
                          <span aria-hidden='true'>·</span>
                          <span>Primary photo</span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className='flex flex-col sm:flex-row items-center gap-1 shrink-0'>
                    <button
                      type='button'
                      disabled={idx === 0 || isSaving}
                      onClick={() => moveImage(idx, -1)}
                      aria-label='Move image up'
                      className='p-1.5 rounded-lg text-[#6d6252] hover:bg-[#f5efe4] hover:text-[#171412] disabled:opacity-30 cursor-pointer transition-colors'
                    >
                      <ArrowUp className='w-3.5 h-3.5' />
                    </button>
                    <button
                      type='button'
                      disabled={
                        idx === productForm.images.length - 1 || isSaving
                      }
                      onClick={() => moveImage(idx, 1)}
                      aria-label='Move image down'
                      className='p-1.5 rounded-lg text-[#6d6252] hover:bg-[#f5efe4] hover:text-[#171412] disabled:opacity-30 cursor-pointer transition-colors'
                    >
                      <ArrowDown className='w-3.5 h-3.5' />
                    </button>
                    {productForm.images.length > 1 && (
                      <button
                        type='button'
                        disabled={isSaving}
                        onClick={() =>
                          setProductForm((p) => ({
                            ...p,
                            images: p.images.filter((_, i) => i !== idx),
                          }))
                        }
                        aria-label='Remove image slot'
                        className='p-1.5 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer transition-colors'
                      >
                        <Trash2 className='w-3.5 h-3.5' />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Description + AI Writing Assistant */}
          <section className='space-y-3'>
            <div className='flex items-center justify-between gap-2 border-b border-[#e8e1d3] pb-2'>
              <label
                htmlFor='prod-description'
                className='block font-heading font-semibold text-sm text-[#171412]'
              >
                Product Description
              </label>
              <span className='text-[11px] text-[#7d705c] tabular-nums'>
                {wordCount} {wordCount === 1 ? 'word' : 'words'}
                <span className='mx-1.5' aria-hidden='true'>
                  ·
                </span>
                {descriptionText.length} chars
              </span>
            </div>

            {/* AI Copywriting Toolbar */}
            <div className='rounded-xl bg-[#f5efe4] border border-[#e3d9c5] p-3.5 space-y-3'>
              <div className='flex flex-wrap items-center justify-between gap-2'>
                <div className='flex items-center gap-2 min-w-0'>
                  <div className='w-7 h-7 rounded-lg bg-[#171412] text-primary flex items-center justify-center shrink-0'>
                    <Wand2 className='w-3.5 h-3.5' />
                  </div>
                  <div className='min-w-0'>
                    <p className='text-xs font-semibold text-[#171412] leading-tight'>
                      AI Writing Assistant
                    </p>
                    <p className='text-[11px] text-[#6d6252] leading-tight mt-0.5'>
                      Draft from product specs or polish existing copy
                    </p>
                  </div>
                </div>

                {previousDescription !== null && (
                  <button
                    type='button'
                    disabled={isAiBusy || isSaving}
                    onClick={handleUndoDescription}
                    className='inline-flex items-center gap-1 text-[11px] font-semibold text-[#8a6518] hover:text-[#171412] transition-colors cursor-pointer disabled:opacity-50'
                  >
                    <RotateCcw className='w-3 h-3' />
                    Undo Last AI Edit
                  </button>
                )}
              </div>

              {/* Tone Selector */}
              <div className='flex flex-wrap items-center gap-1.5'>
                <span className='text-[11px] font-medium text-[#6d6252] mr-1'>
                  Tone:
                </span>
                {AI_TONE_OPTIONS.map((option) => (
                  <button
                    key={option.id}
                    type='button'
                    disabled={isAiBusy || isSaving}
                    onClick={() => setAiTone(option.id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer disabled:opacity-50 ${
                      aiTone === option.id
                        ? 'bg-[#171412] text-primary'
                        : 'bg-white text-[#595043] border border-[#e3d9c5] hover:border-[#171412]/40 hover:text-[#171412]'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>

              {/* Optional Guidance + Action Buttons */}
              <div className='flex flex-col sm:flex-row gap-2'>
                <input
                  type='text'
                  disabled={isAiBusy || isSaving}
                  value={aiInstruction}
                  onChange={(e) => setAiInstruction(e.target.value)}
                  placeholder='Optional note (e.g., highlight gifting appeal, keep crisp)'
                  aria-label='Optional AI writing guidance'
                  className='flex-1 px-3 py-2 rounded-lg bg-white border border-[#e3d9c5] text-xs text-[#171412] placeholder:text-[#968972] focus:outline-none focus:border-[#171412] focus:ring-2 focus:ring-primary/35 disabled:opacity-60'
                />
                <div className='flex items-center gap-2 shrink-0'>
                  <button
                    type='button'
                    disabled={isAiBusy || isSaving}
                    onClick={() => handleAiDescription('generate')}
                    className='flex-1 sm:flex-none px-3.5 py-2 rounded-lg bg-[#171412] hover:bg-[#2a2520] text-primary text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap disabled:opacity-60 cursor-pointer'
                  >
                    {aiLoadingMode === 'generate' ? (
                      <>
                        <Loader2 className='w-3.5 h-3.5 animate-spin' />
                        Generating...
                      </>
                    ) : (
                      <>
                        <Wand2 className='w-3.5 h-3.5' />
                        Generate
                      </>
                    )}
                  </button>
                  <button
                    type='button'
                    disabled={isAiBusy || isSaving || !descriptionText.trim()}
                    onClick={() => handleAiDescription('polish')}
                    title={
                      !descriptionText.trim()
                        ? 'Add an existing description first to polish it'
                        : 'Rewrite and polish the current description'
                    }
                    className='flex-1 sm:flex-none px-3.5 py-2 rounded-lg bg-white border border-[#e3d9c5] hover:border-[#171412] text-[#171412] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap disabled:opacity-45 cursor-pointer'
                  >
                    {aiLoadingMode === 'polish' ? (
                      <>
                        <Loader2 className='w-3.5 h-3.5 animate-spin' />
                        Polishing...
                      </>
                    ) : (
                      'Polish Existing'
                    )}
                  </button>
                </div>
              </div>

              {aiError && (
                <div
                  role='alert'
                  className='flex items-start gap-2 px-3 py-2 rounded-lg bg-red-50 border border-red-200 text-[11px] text-red-700 leading-snug'
                >
                  <AlertCircle className='w-3.5 h-3.5 text-red-600 shrink-0 mt-0.5' />
                  <span>{aiError}</span>
                </div>
              )}
            </div>

            <textarea
              id='prod-description'
              rows={7}
              disabled={isSaving || isAiBusy}
              value={descriptionText}
              onChange={(e) => {
                setProductForm((p) => ({
                  ...p,
                  details: { ...p.details, description: e.target.value },
                }));
                if (aiError) setAiError('');
              }}
              placeholder='Describe the leather grade, craftsmanship, compartments, and everyday use—or click Generate above to draft one from your product details.'
              className={`${INPUT_CLASS} resize-y leading-relaxed bg-white`}
            />
          </section>
        </form>

        {/* Sticky Modal Footer */}
        <div className='bg-white border-t border-[#e8e1d3] px-6 py-4 flex items-center justify-end gap-3 shrink-0'>
          <button
            type='button'
            disabled={isSaving}
            onClick={onClose}
            className='px-5 py-2.5 rounded-xl bg-white border border-[#e3d9c5] hover:border-[#171412] text-[#3b352c] text-xs sm:text-sm font-semibold transition-colors disabled:opacity-60 cursor-pointer'
          >
            Cancel
          </button>
          <button
            type='submit'
            form='admin-product-editor-form'
            disabled={isSaving}
            className='px-6 py-2.5 rounded-xl bg-[#171412] hover:bg-[#2a2520] text-primary text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors shadow-sm disabled:opacity-70 cursor-pointer'
          >
            {isSaving ? (
              <>
                <Loader2 className='w-4 h-4 animate-spin' />
                Saving Product...
              </>
            ) : (
              <>
                <Save className='w-4 h-4' />
                {isDuplicate ? 'Save Duplicate' : 'Save Product'}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
