import React, { useEffect } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Loader2,
  Plus,
  Save,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { AdminThumbnail } from './AdminUI';

const INPUT_CLASS =
  'w-full px-3.5 py-2.5 rounded-xl bg-[#faf8f3] border border-[#e3d9c5] text-sm text-[#171412] placeholder:text-[#968972] focus:outline-none focus:bg-white focus:border-[#171412] focus:ring-2 focus:ring-primary/35 transition-colors disabled:opacity-60';

const LABEL_CLASS = 'block text-xs font-semibold text-[#3b352c] mb-1.5';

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
}) {
  useEffect(() => {
    if (!open) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKey = (e) => {
      if (e.key === 'Escape' && !isSaving) onClose();
    };
    window.addEventListener('keydown', handleKey);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [open, isSaving, onClose]);

  if (!open) return null;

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
              <label
                htmlFor='modalIsShowcase'
                className={`p-3.5 rounded-xl border flex items-start gap-3 cursor-pointer transition-colors ${
                  productForm.isShowcase
                    ? 'bg-white border-[#171412] shadow-xs'
                    : 'bg-[#faf8f3] border-[#e3d9c5] hover:border-[#b8aa92]'
                }`}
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

          {/* Description */}
          <section className='space-y-2'>
            <label
              htmlFor='prod-description'
              className='block font-heading font-semibold text-sm text-[#171412] border-b border-[#e8e1d3] pb-2'
            >
              Product Description
            </label>
            <textarea
              id='prod-description'
              rows={4}
              disabled={isSaving}
              value={productForm.details.description}
              onChange={(e) =>
                setProductForm((p) => ({
                  ...p,
                  details: { ...p.details, description: e.target.value },
                }))
              }
              placeholder='Describe the leather grade, craftsmanship, compartments, and everyday use.'
              className={`${INPUT_CLASS} resize-y leading-relaxed`}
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
