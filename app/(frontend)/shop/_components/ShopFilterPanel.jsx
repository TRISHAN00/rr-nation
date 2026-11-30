"use client";

import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { cn } from "@/lib/utils";
import { Check, ChevronDown, Search, X } from "lucide-react";

export const GENDER_OPTIONS = ["Unisex", "Men", "Women", "Kids"];

export default function ShopFilterPanel({
  searchInput,
  onSearchChange,
  showCategories = true,
  categories = [],
  selectedCategories = [],
  onToggleCategory,
  onClearCategories,
  showAllCategories = false,
  onToggleShowAllCategories,
  categoryPreviewCount = 6,
  brands = [],
  brandId,
  onBrandChange,
  gender,
  onGenderChange,
  availableSizes = [],
  sizes = [],
  onToggleSize,
  onClearSizes,
  availableColors = [],
  colors = [],
  onToggleColor,
  onClearColors,
  minPrice,
  onMinPriceChange,
  maxPrice,
  onMaxPriceChange,
  isDeal,
  onDealChange,
  activeFilterCount = 0,
  onClearFilters,
}) {
  const visibleCategories = showAllCategories
    ? categories
    : categories.slice(0, categoryPreviewCount);

  return (
    <div className="space-y-6">
      {/* Search */}
      <div>
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray">
          Search
        </h3>
        <div className="group relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray transition-colors group-focus-within:text-brand" />
          <Input
            aria-label="Search products"
            placeholder="Search products..."
            className="h-10 bg-neutral-50/70 pl-9 pr-9 transition-colors focus-visible:bg-white"
            value={searchInput}
            onChange={(e) => onSearchChange?.(e.target.value)}
          />
          {searchInput && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => onSearchChange?.("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-gray transition-colors hover:bg-neutral-100 hover:text-dark"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <p className="mt-2 text-[11px] leading-relaxed text-gray">
          Tip: search by product name, event, category, medal type, model, product code, material, or tags.
        </p>
      </div>

      {/* Categories */}
      {showCategories && (
        <div>
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-gray">Categories</h3>
            {selectedCategories.length > 0 && (
              <button
                type="button"
                onClick={() => onClearCategories?.()}
                className="text-xs font-medium text-brand transition-opacity hover:opacity-80"
              >
                Clear
              </button>
            )}
          </div>
          {categories.length === 0 ? (
            <p className="text-sm text-gray">Loading categories...</p>
          ) : (
            <div className="space-y-1">
              {visibleCategories.map((category) => {
                const id = String(category.id);
                const checked = selectedCategories.includes(id);
                return (
                  <label
                    key={category.id}
                    className={cn(
                      "group/cat flex cursor-pointer items-center gap-3 rounded-lg px-2.5 py-2 text-sm transition-all duration-200 focus-within:ring-2 focus-within:ring-brand/25",
                      checked ? "bg-brand/[0.08] text-dark" : "text-dark hover:bg-neutral-50",
                    )}
                  >
                    <input
                      type="checkbox"
                      className="sr-only"
                      checked={checked}
                      onChange={() => onToggleCategory?.(id)}
                    />
                    <span
                      className={cn(
                        "grid h-[18px] w-[18px] shrink-0 place-items-center rounded-[5px] border transition-all duration-200",
                        checked
                          ? "border-brand bg-brand text-white shadow-sm shadow-brand/30"
                          : "border-neutral-300 bg-white text-transparent group-hover/cat:border-brand/50",
                      )}
                    >
                      <Check className="h-3 w-3" strokeWidth={3} />
                    </span>
                    <span className={cn("flex-1 truncate transition-colors", checked && "font-medium")}>
                      {category.name}
                    </span>
                  </label>
                );
              })}
              {categories.length > categoryPreviewCount && (
                <button
                  type="button"
                  onClick={() => onToggleShowAllCategories?.()}
                  className="mt-1 flex w-full items-center justify-center gap-1 rounded-lg py-1.5 text-xs font-medium text-brand transition-colors hover:bg-brand/5"
                >
                  {showAllCategories ? "Show less" : `Show all ${categories.length}`}
                  <ChevronDown
                    className={cn(
                      "h-3.5 w-3.5 transition-transform duration-200",
                      showAllCategories && "rotate-180",
                    )}
                  />
                </button>
              )}
            </div>
          )}
        </div>
      )}

      <div>
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray">Brand</h3>
        <select
          value={brandId}
          onChange={(e) => onBrandChange?.(e.target.value)}
          className="h-10 w-full rounded-md border border-input bg-neutral-50/70 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand/30"
        >
          <option value="">All brands</option>
          {brands.map((brand) => (
            <option key={brand.id} value={String(brand.id)}>
              {brand.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray">Gender</h3>
        <select
          value={gender}
          onChange={(e) => onGenderChange?.(e.target.value)}
          className="h-10 w-full rounded-md border border-input bg-neutral-50/70 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand/30"
        >
          <option value="">All</option>
          {GENDER_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </div>

      {availableSizes.length > 0 && (
        <div>
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-gray">Size</h3>
            {sizes.length > 0 && (
              <button type="button" onClick={() => onClearSizes?.()} className="text-xs font-medium text-brand">
                Clear
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {availableSizes.map((size) => {
              const active = sizes.some((value) => value.toUpperCase() === size.toUpperCase());
              return (
                <button
                  key={size}
                  type="button"
                  onClick={() => onToggleSize?.(size)}
                  className={cn(
                    "rounded-md border px-2.5 py-1.5 text-xs font-medium uppercase transition-colors",
                    active
                      ? "border-brand bg-brand text-white"
                      : "border-border bg-neutral-50/70 text-dark hover:border-brand/40",
                  )}
                >
                  {size}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {availableColors.length > 0 && (
        <div>
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-gray">Color</h3>
            {colors.length > 0 && (
              <button type="button" onClick={() => onClearColors?.()} className="text-xs font-medium text-brand">
                Clear
              </button>
            )}
          </div>
          <div className="space-y-1">
            {availableColors.map((color) => {
              const checked = colors.some((value) => value.toUpperCase() === color.toUpperCase());
              return (
                <label
                  key={color}
                  className="flex cursor-pointer items-center gap-3 rounded-lg px-2.5 py-2 text-sm text-dark hover:bg-neutral-50"
                >
                  <input
                    type="checkbox"
                    className="h-4 w-4 accent-[var(--brand,#00a19a)]"
                    checked={checked}
                    onChange={() => onToggleColor?.(color)}
                  />
                  <span className="uppercase">{color}</span>
                </label>
              );
            })}
          </div>
        </div>
      )}

      <div>
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray">Price Range</h3>
        <div className="grid grid-cols-2 gap-2">
          <Input
            type="number"
            min="0"
            placeholder="Min"
            value={minPrice}
            onChange={(e) => onMinPriceChange?.(e.target.value)}
            className="h-10 bg-neutral-50/70"
          />
          <Input
            type="number"
            min="0"
            placeholder="Max"
            value={maxPrice}
            onChange={(e) => onMaxPriceChange?.(e.target.value)}
            className="h-10 bg-neutral-50/70"
          />
        </div>
      </div>

      <div>
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray">Flags</h3>
        <div className="space-y-1">
          <label className="flex cursor-pointer items-center gap-3 rounded-lg px-2.5 py-2 text-sm text-dark hover:bg-neutral-50">
            <input
              type="checkbox"
              className="h-4 w-4 accent-[var(--brand,#00a19a)]"
              checked={Boolean(isDeal)}
              onChange={(e) => onDealChange?.(e.target.checked)}
            />
            <span>Deal for you</span>
          </label>
        </div>
      </div>

      {activeFilterCount > 0 && (
        <Button
          variant="outline"
          className="w-full border-brand/30 text-brand hover:bg-brand/5 hover:text-brand"
          onClick={() => onClearFilters?.()}
        >
          <X className="mr-2 h-4 w-4" /> Clear all filters
        </Button>
      )}
    </div>
  );
}
