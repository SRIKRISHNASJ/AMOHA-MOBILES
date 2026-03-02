'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { HiOutlineX, HiOutlineAdjustments, HiStar, HiChevronDown, HiChevronUp } from 'react-icons/hi';
import type { ProductFilters } from '@/types';
import { formatPrice } from '@/lib/utils';

interface FilterSidebarProps {
  filters: ProductFilters;
  onFilterChange: (filters: Partial<ProductFilters>) => void;
  onClear: () => void;
}

const brands = ['Samsung', 'Apple', 'OnePlus', 'Xiaomi', 'Realme', 'Vivo', 'OPPO', 'Google', 'Nothing', 'Motorola'];
const ramOptions = ['4 GB', '6 GB', '8 GB', '12 GB', '16 GB'];
const storageOptions = ['64 GB', '128 GB', '256 GB', '512 GB', '1 TB'];
const batteryOptions = ['4000 mAh', '5000 mAh', '5500 mAh', '6000 mAh'];
const sortOptions = [
  { value: 'newest', label: 'Newest First' },
  { value: 'price_low', label: 'Price: Low to High' },
  { value: 'price_high', label: 'Price: High to Low' },
  { value: 'popular', label: 'Popularity' },
  { value: 'rating', label: 'Highest Rated' },
];

const PRICE_MIN = 0;
const PRICE_MAX = 200000;
const PRICE_STEP = 1000;

// --- Collapsible section wrapper ---
function FilterSection({ title, defaultOpen = true, children }: { title: string; defaultOpen?: boolean; children: React.ReactNode }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-white/[0.06] pb-5">
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between py-1 text-[13px] font-semibold uppercase tracking-wider text-gray-300 transition-colors hover:text-white"
      >
        {title}
        {open ? <HiChevronUp className="h-4 w-4 text-gray-500" /> : <HiChevronDown className="h-4 w-4 text-gray-500" />}
      </button>
      <div className={`mt-3 overflow-hidden transition-all duration-300 ${open ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'}`}>
        {children}
      </div>
    </div>
  );
}

// --- Dual Range Slider Component ---
function PriceRangeSlider({
  min,
  max,
  valueMin,
  valueMax,
  step,
  onChange,
}: {
  min: number;
  max: number;
  valueMin: number;
  valueMax: number;
  step: number;
  onChange: (minVal: number, maxVal: number) => void;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState<'min' | 'max' | null>(null);

  const getPercent = (value: number) => ((value - min) / (max - min)) * 100;

  const getValueFromPosition = useCallback(
    (clientX: number) => {
      if (!trackRef.current) return min;
      const rect = trackRef.current.getBoundingClientRect();
      const percent = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      const rawValue = min + percent * (max - min);
      return Math.round(rawValue / step) * step;
    },
    [min, max, step],
  );

  const handlePointerDown = (type: 'min' | 'max') => (e: React.PointerEvent) => {
    e.preventDefault();
    setDragging(type);
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!dragging) return;
      const val = getValueFromPosition(e.clientX);
      if (dragging === 'min') {
        onChange(Math.min(val, valueMax - step), valueMax);
      } else {
        onChange(valueMin, Math.max(val, valueMin + step));
      }
    },
    [dragging, getValueFromPosition, onChange, valueMin, valueMax, step],
  );

  const handlePointerUp = () => setDragging(null);

  const leftPercent = getPercent(valueMin);
  const rightPercent = getPercent(valueMax);

  return (
    <div className="px-1 pt-2 pb-1">
      <div
        ref={trackRef}
        className="relative h-1.5 w-full rounded-full bg-white/10 cursor-pointer"
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      >
        {/* Active range track */}
        <div
          className="absolute top-0 h-full rounded-full bg-gradient-to-r from-primary-500 to-primary-400"
          style={{ left: `${leftPercent}%`, width: `${rightPercent - leftPercent}%` }}
        />
        {/* Min thumb */}
        <div
          onPointerDown={handlePointerDown('min')}
          className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-5 w-5 rounded-full border-2 border-primary-500 bg-surface-100 shadow-lg cursor-grab active:cursor-grabbing transition-shadow hover:shadow-glow touch-none"
          style={{ left: `${leftPercent}%` }}
        />
        {/* Max thumb */}
        <div
          onPointerDown={handlePointerDown('max')}
          className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-5 w-5 rounded-full border-2 border-primary-500 bg-surface-100 shadow-lg cursor-grab active:cursor-grabbing transition-shadow hover:shadow-glow touch-none"
          style={{ left: `${rightPercent}%` }}
        />
      </div>
      {/* Labels */}
      <div className="mt-3 flex items-center justify-between text-xs text-gray-400">
        <span className="rounded bg-white/5 px-2 py-1 font-medium tabular-nums">{formatPrice(valueMin)}</span>
        <span className="text-gray-600">—</span>
        <span className="rounded bg-white/5 px-2 py-1 font-medium tabular-nums">{formatPrice(valueMax)}</span>
      </div>
    </div>
  );
}

export default function FilterSidebar({ filters, onFilterChange, onClear }: FilterSidebarProps) {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [brandSearch, setBrandSearch] = useState('');

  const [localPriceMin, setLocalPriceMin] = useState(filters.priceMin ?? PRICE_MIN);
  const [localPriceMax, setLocalPriceMax] = useState(filters.priceMax ?? PRICE_MAX);
  const debounceRef = useRef<NodeJS.Timeout>();

  // Sync local price with filters when filters change externally (e.g. clear)
  useEffect(() => {
    setLocalPriceMin(filters.priceMin ?? PRICE_MIN);
    setLocalPriceMax(filters.priceMax ?? PRICE_MAX);
  }, [filters.priceMin, filters.priceMax]);

  const handlePriceChange = (minVal: number, maxVal: number) => {
    setLocalPriceMin(minVal);
    setLocalPriceMax(maxVal);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      onFilterChange({
        priceMin: minVal > PRICE_MIN ? minVal : undefined,
        priceMax: maxVal < PRICE_MAX ? maxVal : undefined,
      });
    }, 400);
  };

  const toggleArrayFilter = (key: 'brand' | 'ram' | 'storage' | 'battery', value: string) => {
    const current = filters[key] || [];
    const updated = current.includes(value)
      ? current.filter((v) => v !== value)
      : [...current, value];
    onFilterChange({ [key]: updated });
  };

  const hasActiveFilters =
    (filters.brand?.length || 0) > 0 ||
    (filters.ram?.length || 0) > 0 ||
    (filters.storage?.length || 0) > 0 ||
    (filters.battery?.length || 0) > 0 ||
    filters.priceMin !== undefined ||
    filters.priceMax !== undefined ||
    filters.rating !== undefined;

  const activeFilterCount = [
    filters.brand?.length || 0,
    filters.ram?.length || 0,
    filters.storage?.length || 0,
    filters.battery?.length || 0,
    filters.priceMin !== undefined || filters.priceMax !== undefined ? 1 : 0,
    filters.rating !== undefined ? 1 : 0,
  ].reduce((a, b) => a + b, 0);

  const filteredBrands = brands.filter((b) =>
    b.toLowerCase().includes(brandSearch.toLowerCase()),
  );

  const filterContent = (
    <div className="space-y-5">
      {/* Active filter count & clear */}
      {hasActiveFilters && (
        <div className="flex items-center justify-between rounded-lg bg-primary-500/10 px-3 py-2.5">
          <span className="text-xs font-medium text-primary-300">
            {activeFilterCount} filter{activeFilterCount !== 1 ? 's' : ''} active
          </span>
          <button
            onClick={onClear}
            className="text-xs font-semibold text-primary-400 transition-colors hover:text-primary-300"
          >
            CLEAR ALL
          </button>
        </div>
      )}

      {/* Sort */}
      <FilterSection title="Sort By">
        <div className="space-y-1">
          {sortOptions.map((opt) => (
            <button
              key={opt.value}
              onClick={() => onFilterChange({ sort: opt.value })}
              className={`flex w-full items-center rounded-lg px-3 py-2 text-sm transition-all ${
                (filters.sort || 'newest') === opt.value
                  ? 'bg-primary-500/15 text-primary-300 font-medium'
                  : 'text-gray-400 hover:bg-white/5 hover:text-gray-200'
              }`}
            >
              <span className={`mr-3 h-1.5 w-1.5 rounded-full transition-colors ${
                (filters.sort || 'newest') === opt.value ? 'bg-primary-400' : 'bg-transparent'
              }`} />
              {opt.label}
            </button>
          ))}
        </div>
      </FilterSection>

      {/* Price Range */}
      <FilterSection title="Price Range">
        <PriceRangeSlider
          min={PRICE_MIN}
          max={PRICE_MAX}
          valueMin={localPriceMin}
          valueMax={localPriceMax}
          step={PRICE_STEP}
          onChange={handlePriceChange}
        />
        {/* Quick price presets */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {[
            { label: 'Under ₹10K', min: undefined, max: 10000 },
            { label: '₹10K - ₹20K', min: 10000, max: 20000 },
            { label: '₹20K - ₹40K', min: 20000, max: 40000 },
            { label: '₹40K - ₹80K', min: 40000, max: 80000 },
            { label: 'Above ₹80K', min: 80000, max: undefined },
          ].map((preset) => {
            const isActive = filters.priceMin === preset.min && filters.priceMax === preset.max;
            return (
              <button
                key={preset.label}
                onClick={() => {
                  onFilterChange({ priceMin: preset.min, priceMax: preset.max });
                  setLocalPriceMin(preset.min ?? PRICE_MIN);
                  setLocalPriceMax(preset.max ?? PRICE_MAX);
                }}
                className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-all ${
                  isActive
                    ? 'bg-primary-500/20 text-primary-300 ring-1 ring-primary-500/30'
                    : 'bg-white/5 text-gray-500 hover:bg-white/10 hover:text-gray-300'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </FilterSection>

      {/* Brands */}
      <FilterSection title="Brand">
        {brands.length > 6 && (
          <div className="mb-2">
            <input
              type="text"
              placeholder="Search brand..."
              value={brandSearch}
              onChange={(e) => setBrandSearch(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white placeholder-gray-600 outline-none transition-colors focus:border-primary-500/40 focus:bg-white/[0.08]"
            />
          </div>
        )}
        <div className="max-h-52 space-y-0.5 overflow-y-auto pr-1 scrollbar-hide">
          {filteredBrands.map((brand) => {
            const active = filters.brand?.includes(brand);
            return (
              <label
                key={brand}
                className={`flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-all hover:bg-white/5 ${
                  active ? 'text-white' : 'text-gray-400'
                }`}
              >
                <span
                  className={`flex h-4 w-4 flex-shrink-0 items-center justify-center rounded border transition-all ${
                    active
                      ? 'border-primary-500 bg-primary-500'
                      : 'border-white/20 bg-transparent'
                  }`}
                >
                  {active && (
                    <svg className="h-2.5 w-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </span>
                <span className="text-[13px]" onClick={() => toggleArrayFilter('brand', brand)}>{brand}</span>
              </label>
            );
          })}
        </div>
      </FilterSection>

      {/* Rating */}
      <FilterSection title="Customer Ratings">
        <div className="space-y-1">
          {[4, 3, 2, 1].map((rating) => {
            const active = filters.rating === rating;
            return (
              <button
                key={rating}
                onClick={() =>
                  onFilterChange({ rating: active ? undefined : rating })
                }
                className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm transition-all ${
                  active
                    ? 'bg-primary-500/15 text-white'
                    : 'text-gray-400 hover:bg-white/5 hover:text-gray-200'
                }`}
              >
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <HiStar
                      key={i}
                      className={`h-3.5 w-3.5 ${i < rating ? 'text-amber-400' : 'text-gray-700'}`}
                    />
                  ))}
                </div>
                <span className="text-xs">{rating}★ & above</span>
              </button>
            );
          })}
        </div>
      </FilterSection>

      {/* RAM */}
      <FilterSection title="RAM" defaultOpen={false}>
        <div className="flex flex-wrap gap-2">
          {ramOptions.map((ram) => {
            const active = filters.ram?.includes(ram);
            return (
              <button
                key={ram}
                onClick={() => toggleArrayFilter('ram', ram)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                  active
                    ? 'bg-primary-500/20 text-primary-300 ring-1 ring-primary-500/30'
                    : 'border border-white/10 bg-white/[0.03] text-gray-400 hover:border-white/20 hover:text-gray-200'
                }`}
              >
                {ram}
              </button>
            );
          })}
        </div>
      </FilterSection>

      {/* Storage */}
      <FilterSection title="Internal Storage" defaultOpen={false}>
        <div className="flex flex-wrap gap-2">
          {storageOptions.map((storage) => {
            const active = filters.storage?.includes(storage);
            return (
              <button
                key={storage}
                onClick={() => toggleArrayFilter('storage', storage)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                  active
                    ? 'bg-primary-500/20 text-primary-300 ring-1 ring-primary-500/30'
                    : 'border border-white/10 bg-white/[0.03] text-gray-400 hover:border-white/20 hover:text-gray-200'
                }`}
              >
                {storage}
              </button>
            );
          })}
        </div>
      </FilterSection>

      {/* Battery */}
      <FilterSection title="Battery" defaultOpen={false}>
        <div className="flex flex-wrap gap-2">
          {batteryOptions.map((battery) => {
            const active = filters.battery?.includes(battery);
            return (
              <button
                key={battery}
                onClick={() => toggleArrayFilter('battery', battery)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                  active
                    ? 'bg-primary-500/20 text-primary-300 ring-1 ring-primary-500/30'
                    : 'border border-white/10 bg-white/[0.03] text-gray-400 hover:border-white/20 hover:text-gray-200'
                }`}
              >
                {battery}
              </button>
            );
          })}
        </div>
      </FilterSection>
    </div>
  );

  return (
    <>
      {/* Mobile filter toggle */}
      <button
        onClick={() => setIsMobileOpen(true)}
        className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-white backdrop-blur-lg transition-all hover:border-white/20 hover:bg-white/10 lg:hidden"
      >
        <HiOutlineAdjustments className="h-4 w-4" />
        Filters
        {activeFilterCount > 0 && (
          <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-primary-500 px-1 text-[10px] font-bold text-white">
            {activeFilterCount}
          </span>
        )}
      </button>

      {/* Desktop sidebar */}
      <aside className="hidden lg:block">
        <div className="sticky top-24 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-5 backdrop-blur-xl">
          <h2 className="mb-5 flex items-center gap-2 text-base font-bold text-white">
            <HiOutlineAdjustments className="h-5 w-5 text-primary-400" />
            Filters
          </h2>
          {filterContent}
        </div>
      </aside>

      {/* Mobile drawer */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setIsMobileOpen(false)}
          />
          <div className="absolute bottom-0 left-0 right-0 max-h-[90vh] overflow-y-auto rounded-t-3xl border-t border-white/10 bg-surface-100 animate-slide-up">
            {/* Mobile header */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/[0.06] bg-surface-100/95 px-5 py-4 backdrop-blur-xl">
              <h2 className="flex items-center gap-2 text-lg font-bold text-white">
                <HiOutlineAdjustments className="h-5 w-5 text-primary-400" />
                Filters
              </h2>
              <button
                onClick={() => setIsMobileOpen(false)}
                className="rounded-full p-2 text-gray-400 transition-colors hover:bg-white/10 hover:text-white"
              >
                <HiOutlineX className="h-5 w-5" />
              </button>
            </div>
            <div className="p-5">{filterContent}</div>
            {/* Mobile apply button */}
            <div className="sticky bottom-0 border-t border-white/[0.06] bg-surface-100/95 p-4 backdrop-blur-xl">
              <button
                onClick={() => setIsMobileOpen(false)}
                className="w-full rounded-xl bg-gradient-to-r from-primary-600 to-primary-500 py-3.5 text-sm font-bold text-white shadow-glow transition-all hover:shadow-lg"
              >
                Show Results
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
