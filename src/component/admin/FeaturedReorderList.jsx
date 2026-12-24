import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Reorder, useDragControls } from 'framer-motion';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Edit3,
  ExternalLink,
  GripVertical,
  Loader2,
  Star,
  Trash2,
} from 'lucide-react';
import { AdminThumbnail } from './AdminUI';

function TilePositionInput({ position, max, disabled, productName, onCommit }) {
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
      onPointerDown={(e) => e.stopPropagation()}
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

function FeaturedTileItem({
  slug,
  prod,
  displayPosition,
  totalFeatured,
  canDrag,
  isSavingOrder,
  togglingSlug,
  onToggleShowcase,
  onMovePosition,
  onEdit,
  onDuplicate,
  onDelete,
  onDragStartItem,
  onDragEndItem,
}) {
  const dragControls = useDragControls();
  const [isDragging, setIsDragging] = useState(false);

  const startDrag = (e) => {
    if (!canDrag || isSavingOrder) return;
    dragControls.start(e);
  };

  return (
    <Reorder.Item
      value={slug}
      dragListener={false}
      dragControls={dragControls}
      layout='position'
      transition={{
        type: 'spring',
        stiffness: 420,
        damping: 34,
        mass: 0.7,
      }}
      onDragStart={() => {
        setIsDragging(true);
        onDragStartItem(slug);
      }}
      onDragEnd={() => {
        setIsDragging(false);
        onDragEndItem(slug);
      }}
      className={`relative rounded-xl border bg-white px-3.5 py-3 transition-shadow duration-150 select-none ${
        isDragging
          ? 'z-30 border-[#171412] ring-2 ring-primary/50 shadow-[0_20px_40px_-14px_rgba(23,20,18,0.28)] scale-[1.012]'
          : 'z-0 border-[#e8e1d3] hover:border-[#cfc3ad] hover:shadow-[0_6px_18px_-10px_rgba(23,20,18,0.14)]'
      }`}
    >
      <div className='grid grid-cols-1 lg:grid-cols-[minmax(250px,2.2fr)_minmax(125px,1fr)_minmax(95px,0.8fr)_minmax(130px,1.05fr)_minmax(195px,1.35fr)_140px] gap-3 items-center'>
        {/* Drag Handle + Product Identity */}
        <div className='flex items-center gap-2.5 min-w-0'>
          <button
            type='button'
            disabled={!canDrag || isSavingOrder}
            onPointerDown={startDrag}
            aria-label={`Drag to reorder ${prod.name}`}
            title={
              canDrag
                ? 'Drag up or down to reorder'
                : 'Clear collection or search filters to drag tiles'
            }
            className={`p-1.5 -ml-1 rounded-lg shrink-0 transition-colors touch-none ${
              canDrag && !isSavingOrder
                ? isDragging
                  ? 'bg-[#171412] text-primary cursor-grabbing'
                  : 'text-[#8c7e68] hover:bg-[#f5efe4] hover:text-[#171412] cursor-grab active:cursor-grabbing'
                : 'text-[#ccc1ad] cursor-not-allowed'
            }`}
          >
            <GripVertical className='w-4 h-4' />
          </button>

          <div
            onPointerDown={startDrag}
            className={`flex items-center gap-3 min-w-0 flex-1 ${
              canDrag && !isSavingOrder
                ? isDragging
                  ? 'cursor-grabbing'
                  : 'cursor-grab active:cursor-grabbing'
                : ''
            }`}
          >
            <AdminThumbnail
              src={prod.images?.[0]}
              alt={prod.name}
              className='w-11 h-11 rounded-lg shrink-0 pointer-events-none'
            />
            <div className='min-w-0'>
              <p className='text-[13px] font-semibold text-[#171412] truncate'>
                {prod.name}
              </p>
              <p className='text-[11px] text-[#7d705c] truncate'>
                /{prod.slug}
              </p>
            </div>
          </div>
        </div>

        {/* Collection */}
        <div className='text-xs sm:text-[13px] text-[#4e463a] truncate pl-9 lg:pl-0'>
          {prod.categoryName}
        </div>

        {/* Model / SKU */}
        <div className='text-xs sm:text-[13px] text-[#5f5546] tabular-nums truncate pl-9 lg:pl-0'>
          <span className='lg:hidden text-[11px] text-[#8c7e68] mr-1.5'>SKU:</span>
          {prod.details?.model_no || '—'}
        </div>

        {/* Material */}
        <div className='text-xs sm:text-[13px] text-[#5f5546] truncate hidden lg:block'>
          {prod.details?.material || 'Genuine Leather'}
        </div>

        {/* Homepage Featured Status + Serial No + Arrows */}
        <div className='flex items-center gap-2 pl-9 lg:pl-0'>
          <button
            type='button'
            disabled={togglingSlug === prod.slug}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => onToggleShowcase(prod)}
            className='inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-[#171412] text-primary hover:bg-[#2a2520] transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap'
          >
            {togglingSlug === prod.slug ? (
              <Loader2 className='w-3.5 h-3.5 animate-spin' />
            ) : (
              <Star className='w-3.5 h-3.5 fill-primary text-primary' />
            )}
            <span>Featured</span>
          </button>

          <TilePositionInput
            position={displayPosition}
            max={totalFeatured}
            disabled={isSavingOrder}
            productName={prod.name}
            onCommit={(nextPos) => onMovePosition(prod, nextPos)}
          />

          <div className='flex flex-col'>
            <button
              type='button'
              disabled={isSavingOrder || displayPosition <= 1}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => onMovePosition(prod, displayPosition - 1)}
              aria-label={`Move ${prod.name} earlier`}
              title='Move up in Featured order'
              className='p-0.5 rounded text-[#6d6252] hover:bg-[#f5efe4] hover:text-[#171412] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer'
            >
              <ArrowUp className='w-3 h-3' />
            </button>
            <button
              type='button'
              disabled={isSavingOrder || displayPosition >= totalFeatured}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => onMovePosition(prod, displayPosition + 1)}
              aria-label={`Move ${prod.name} later`}
              title='Move down in Featured order'
              className='p-0.5 rounded text-[#6d6252] hover:bg-[#f5efe4] hover:text-[#171412] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer'
            >
              <ArrowDown className='w-3 h-3' />
            </button>
          </div>
        </div>

        {/* Actions */}
        <div className='flex items-center justify-end gap-1'>
          <Link
            to={`/product/${prod.slug}`}
            target='_blank'
            rel='noopener noreferrer'
            onPointerDown={(e) => e.stopPropagation()}
            aria-label={`View ${prod.name} live`}
            title='View on Storefront'
            className='p-2 rounded-lg text-[#6d6252] hover:bg-[#f5efe4] hover:text-[#171412] transition-colors'
          >
            <ExternalLink className='w-4 h-4' />
          </Link>
          <button
            type='button'
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => onEdit(prod)}
            aria-label={`Edit ${prod.name}`}
            title='Edit Product'
            className='p-2 rounded-lg text-[#8a6518] hover:bg-[#f5efe4] hover:text-[#171412] transition-colors cursor-pointer'
          >
            <Edit3 className='w-4 h-4' />
          </button>
          <button
            type='button'
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => onDuplicate(prod)}
            aria-label={`Duplicate ${prod.name}`}
            title='Duplicate Product'
            className='p-2 rounded-lg text-[#5f5546] hover:bg-[#f5efe4] hover:text-[#171412] transition-colors cursor-pointer'
          >
            <Copy className='w-4 h-4' />
          </button>
          <button
            type='button'
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => onDelete(prod)}
            aria-label={`Delete ${prod.name}`}
            title='Delete Product'
            className='p-2 rounded-lg text-red-600 hover:bg-red-50 transition-colors cursor-pointer'
          >
            <Trash2 className='w-4 h-4' />
          </button>
        </div>
      </div>
    </Reorder.Item>
  );
}

export default function FeaturedReorderList({
  showcaseProducts,
  visibleProducts,
  canDrag,
  isSavingOrder,
  togglingSlug,
  onClearFilters,
  onToggleShowcase,
  onMovePosition,
  onCommitOrder,
  onEdit,
  onDuplicate,
  onDelete,
}) {
  const canonicalSlugs = useMemo(
    () => showcaseProducts.map((p) => p.slug).filter(Boolean),
    [showcaseProducts]
  );

  const productBySlug = useMemo(() => {
    const map = new Map();
    showcaseProducts.forEach((p) => {
      if (p.slug) map.set(p.slug, p);
    });
    return map;
  }, [showcaseProducts]);

  const [orderedSlugs, setOrderedSlugs] = useState(canonicalSlugs);
  const orderedSlugsRef = useRef(canonicalSlugs);
  const isDraggingRef = useRef(false);
  const dragStartSlugsRef = useRef(canonicalSlugs);

  useEffect(() => {
    if (!isDraggingRef.current) {
      setOrderedSlugs(canonicalSlugs);
      orderedSlugsRef.current = canonicalSlugs;
    }
  }, [canonicalSlugs]);

  const handleLiveReorder = (nextSlugs) => {
    orderedSlugsRef.current = nextSlugs;
    setOrderedSlugs(nextSlugs);
  };

  const handleDragStartItem = () => {
    isDraggingRef.current = true;
    dragStartSlugsRef.current = orderedSlugsRef.current;
  };

  const handleDragEndItem = (draggedSlug) => {
    isDraggingRef.current = false;
    const finalSlugs = orderedSlugsRef.current;
    const prevSlugs = dragStartSlugsRef.current;
    const changed =
      finalSlugs.length === prevSlugs.length &&
      finalSlugs.some((s, i) => s !== prevSlugs[i]);
    if (changed) {
      onCommitOrder(finalSlugs, draggedSlug);
    }
  };

  if (visibleProducts.length === 0) {
    return (
      <div className='bg-white border border-[#e8e1d3] rounded-2xl py-14 px-6 text-center'>
        <p className='text-sm font-medium text-[#171412]'>
          No matching featured products found
        </p>
        <p className='text-xs text-[#7d705c] mt-1'>
          Try adjusting your search query or clearing active filters.
        </p>
        <button
          type='button'
          onClick={onClearFilters}
          className='mt-4 px-4 py-2 rounded-xl bg-[#faf8f3] border border-[#e3d9c5] hover:border-[#171412] text-xs font-semibold text-[#171412] cursor-pointer transition-colors'
        >
          Clear Filters
        </button>
      </div>
    );
  }

  // When unfiltered, render full drag-and-drop vertical tile list backed by orderedSlugs
  const renderedSlugs = canDrag
    ? orderedSlugs.filter((slug) => productBySlug.has(slug))
    : visibleProducts.map((p) => p.slug).filter((slug) => productBySlug.has(slug));

  const livePositionMap = new Map();
  orderedSlugs.forEach((slug, idx) => livePositionMap.set(slug, idx + 1));

  return (
    <div className='space-y-2.5'>
      {/* Desktop Column Header */}
      <div className='hidden lg:grid grid-cols-[minmax(250px,2.2fr)_minmax(125px,1fr)_minmax(95px,0.8fr)_minmax(130px,1.05fr)_minmax(195px,1.35fr)_140px] gap-3 px-4 py-2.5 rounded-xl bg-[#f5efe4]/80 border border-[#e8e1d3] text-xs font-semibold text-[#6d6252]'>
        <div className='pl-8'>Product</div>
        <div>Collection</div>
        <div>Model / SKU</div>
        <div>Material</div>
        <div>Homepage &amp; Serial</div>
        <div className='text-right'>Actions</div>
      </div>

      {canDrag ? (
        <Reorder.Group
          axis='y'
          values={renderedSlugs}
          onReorder={handleLiveReorder}
          className='space-y-2 list-none p-0 m-0'
        >
          {renderedSlugs.map((slug) => {
            const prod = productBySlug.get(slug);
            if (!prod) return null;
            const displayPosition = livePositionMap.get(slug) || 1;
            return (
              <FeaturedTileItem
                key={slug}
                slug={slug}
                prod={prod}
                displayPosition={displayPosition}
                totalFeatured={showcaseProducts.length}
                canDrag={true}
                isSavingOrder={isSavingOrder}
                togglingSlug={togglingSlug}
                onToggleShowcase={onToggleShowcase}
                onMovePosition={onMovePosition}
                onEdit={onEdit}
                onDuplicate={onDuplicate}
                onDelete={onDelete}
                onDragStartItem={handleDragStartItem}
                onDragEndItem={handleDragEndItem}
              />
            );
          })}
        </Reorder.Group>
      ) : (
        <div className='space-y-2'>
          {renderedSlugs.map((slug) => {
            const prod = productBySlug.get(slug);
            if (!prod) return null;
            const displayPosition = livePositionMap.get(slug) || 1;
            return (
              <div
                key={slug}
                className='rounded-xl border border-[#e8e1d3] bg-white px-3.5 py-3 hover:border-[#cfc3ad] transition-colors'
              >
                <div className='grid grid-cols-1 lg:grid-cols-[minmax(250px,2.2fr)_minmax(125px,1fr)_minmax(95px,0.8fr)_minmax(130px,1.05fr)_minmax(195px,1.35fr)_140px] gap-3 items-center'>
                  <div className='flex items-center gap-2.5 min-w-0'>
                    <span
                      title='Clear collection or search filters to drag tiles'
                      className='p-1.5 -ml-1 rounded-lg text-[#ccc1ad] cursor-not-allowed shrink-0'
                    >
                      <GripVertical className='w-4 h-4' />
                    </span>
                    <AdminThumbnail
                      src={prod.images?.[0]}
                      alt={prod.name}
                      className='w-11 h-11 rounded-lg shrink-0'
                    />
                    <div className='min-w-0'>
                      <p className='text-[13px] font-semibold text-[#171412] truncate'>
                        {prod.name}
                      </p>
                      <p className='text-[11px] text-[#7d705c] truncate'>
                        /{prod.slug}
                      </p>
                    </div>
                  </div>
                  <div className='text-xs sm:text-[13px] text-[#4e463a] truncate pl-9 lg:pl-0'>
                    {prod.categoryName}
                  </div>
                  <div className='text-xs sm:text-[13px] text-[#5f5546] tabular-nums truncate pl-9 lg:pl-0'>
                    <span className='lg:hidden text-[11px] text-[#8c7e68] mr-1.5'>SKU:</span>
                    {prod.details?.model_no || '—'}
                  </div>
                  <div className='text-xs sm:text-[13px] text-[#5f5546] truncate hidden lg:block'>
                    {prod.details?.material || 'Genuine Leather'}
                  </div>
                  <div className='flex items-center gap-2 pl-9 lg:pl-0'>
                    <button
                      type='button'
                      disabled={togglingSlug === prod.slug}
                      onClick={() => onToggleShowcase(prod)}
                      className='inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-[#171412] text-primary hover:bg-[#2a2520] transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap'
                    >
                      {togglingSlug === prod.slug ? (
                        <Loader2 className='w-3.5 h-3.5 animate-spin' />
                      ) : (
                        <Star className='w-3.5 h-3.5 fill-primary text-primary' />
                      )}
                      <span>Featured</span>
                    </button>
                    <TilePositionInput
                      position={displayPosition}
                      max={showcaseProducts.length}
                      disabled={isSavingOrder}
                      productName={prod.name}
                      onCommit={(nextPos) => onMovePosition(prod, nextPos)}
                    />
                    <div className='flex flex-col'>
                      <button
                        type='button'
                        disabled={isSavingOrder || displayPosition <= 1}
                        onClick={() => onMovePosition(prod, displayPosition - 1)}
                        aria-label={`Move ${prod.name} earlier`}
                        title='Move up in Featured order'
                        className='p-0.5 rounded text-[#6d6252] hover:bg-[#f5efe4] hover:text-[#171412] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer'
                      >
                        <ArrowUp className='w-3 h-3' />
                      </button>
                      <button
                        type='button'
                        disabled={isSavingOrder || displayPosition >= showcaseProducts.length}
                        onClick={() => onMovePosition(prod, displayPosition + 1)}
                        aria-label={`Move ${prod.name} later`}
                        title='Move down in Featured order'
                        className='p-0.5 rounded text-[#6d6252] hover:bg-[#f5efe4] hover:text-[#171412] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer'
                      >
                        <ArrowDown className='w-3 h-3' />
                      </button>
                    </div>
                  </div>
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
                      onClick={() => onEdit(prod)}
                      aria-label={`Edit ${prod.name}`}
                      title='Edit Product'
                      className='p-2 rounded-lg text-[#8a6518] hover:bg-[#f5efe4] hover:text-[#171412] transition-colors cursor-pointer'
                    >
                      <Edit3 className='w-4 h-4' />
                    </button>
                    <button
                      type='button'
                      onClick={() => onDuplicate(prod)}
                      aria-label={`Duplicate ${prod.name}`}
                      title='Duplicate Product'
                      className='p-2 rounded-lg text-[#5f5546] hover:bg-[#f5efe4] hover:text-[#171412] transition-colors cursor-pointer'
                    >
                      <Copy className='w-4 h-4' />
                    </button>
                    <button
                      type='button'
                      onClick={() => onDelete(prod)}
                      aria-label={`Delete ${prod.name}`}
                      title='Delete Product'
                      className='p-2 rounded-lg text-red-600 hover:bg-red-50 transition-colors cursor-pointer'
                    >
                      <Trash2 className='w-4 h-4' />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
