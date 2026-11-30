"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useDebounce } from "@/hooks/useDebounce";
import { cn } from "@/lib/utils";
import {
  getProducts,
  getPublicBrands,
  getPublicCategories,
} from "@/services/product.service";
import InnerBanner from "@/app/components/common/InnerBanner";
import { Button } from "@/app/components/ui/button";
import ProductCard from "../../_components/ProductCard";
import ShopFilterPanel from "../../_components/ShopFilterPanel";
import { SlidersHorizontal, ShoppingCart, X } from "lucide-react";
import { toast } from "sonner";

const SORT_OPTIONS = [
  { value: "", label: "Default" },
  { value: "newest", label: "Newest" },
  { value: "oldest", label: "Oldest" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "name_asc", label: "Name: A to Z" },
  { value: "name_desc", label: "Name: Z to A" },
  { value: "discount_desc", label: "Biggest Discount" },
];

const toList = (value) =>
  Array.isArray(value)
    ? value.filter(Boolean).map((item) => String(item).trim()).filter(Boolean)
    : String(value || "")
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);

export default function CategoryPage({ params }) {
  const [slug, setSlug] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categoryName, setCategoryName] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);

  const [searchInput, setSearchInput] = useState("");
  const [brandId, setBrandId] = useState("");
  const [gender, setGender] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [isDeal, setIsDeal] = useState(false);
  const [sizes, setSizes] = useState([]);
  const [colors, setColors] = useState([]);
  const [availableSizes, setAvailableSizes] = useState([]);
  const [availableColors, setAvailableColors] = useState([]);
  const [sort, setSort] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [showAllCategories, setShowAllCategories] = useState(false);
  const [sidebarElevated, setSidebarElevated] = useState(false);

  const search = useDebounce(searchInput, 400);
  const debouncedMinPrice = useDebounce(minPrice, 400);
  const debouncedMaxPrice = useDebounce(maxPrice, 400);
  const hydratedRef = useRef(false);
  const productRequestRef = useRef(0);
  const [hydrated, setHydrated] = useState(false);

  const applyParams = useCallback((params) => {
    setSearchInput(params.get("search") || "");
    setBrandId(params.get("brandId") || "");
    setGender(params.get("gender") || "");
    setMinPrice(params.get("minPrice") || "");
    setMaxPrice(params.get("maxPrice") || "");
    setIsDeal(params.get("isDeal") === "true");
    setSizes(params.getAll("size").map((value) => value.trim()).filter(Boolean));
    setColors(params.getAll("color").map((value) => value.trim()).filter(Boolean));
    setSort(params.get("sort") || "");
  }, []);

  useEffect(() => {
    if (hydratedRef.current) return;
    hydratedRef.current = true;
    applyParams(new URLSearchParams(window.location.search));
    setHydrated(true);
  }, [applyParams]);

  useEffect(() => {
    if (!hydrated) return;
    const params = new URLSearchParams();
    if (searchInput) params.set("search", searchInput);
    if (brandId) params.set("brandId", brandId);
    if (gender) params.set("gender", gender);
    if (minPrice) params.set("minPrice", minPrice);
    if (maxPrice) params.set("maxPrice", maxPrice);
    if (isDeal) params.set("isDeal", "true");
    sizes.forEach((value) => params.append("size", value));
    colors.forEach((value) => params.append("color", value));
    if (sort) params.set("sort", sort);
    const query = params.toString();
    const next = `${window.location.pathname}${query ? `?${query}` : ""}`;
    if (next !== `${window.location.pathname}${window.location.search}`) {
      window.history.replaceState(window.history.state, "", next);
    }
  }, [hydrated, searchInput, brandId, gender, minPrice, maxPrice, isDeal, sizes, colors, sort]);

  useEffect(() => {
    const onPopState = () => {
      applyParams(new URLSearchParams(window.location.search));
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [applyParams]);

  const activeFilterCount =
    (searchInput ? 1 : 0) +
    (brandId ? 1 : 0) +
    (gender ? 1 : 0) +
    (debouncedMinPrice ? 1 : 0) +
    (debouncedMaxPrice ? 1 : 0) +
    (isDeal ? 1 : 0) +
    sizes.length +
    colors.length;

  useEffect(() => {
    params.then((p) => setSlug(p.slug));
  }, [params]);

  useEffect(() => {
    const loadOptions = async () => {
      try {
        const [catRes, brandRes] = await Promise.all([
          getPublicCategories(),
          getPublicBrands(),
        ]);
        setCategories(catRes?.data || catRes?.data?.categories || []);
        const brandList = brandRes?.data?.brands || brandRes?.data || [];
        setBrands(Array.isArray(brandList) ? brandList : []);
      } catch (error) {
        console.error(error);
      }
    };
    loadOptions();
  }, []);

  useEffect(() => {
    if (!slug || categories.length === 0) return;
    const match = categories.find(
      (category) =>
        String(category.slug) === String(slug) ||
        String(category.id) === String(slug),
    );
    if (match) {
      setCategoryId(String(match.id));
      setCategoryName(match.name);
    } else {
      setCategoryName(slug);
    }
  }, [slug, categories]);

  const toggleMulti = (setter, value) => {
    setter((prev) => {
      const exists = prev.some((item) => item.toUpperCase() === value.toUpperCase());
      return exists
        ? prev.filter((item) => item.toUpperCase() !== value.toUpperCase())
        : [...prev, value];
    });
  };

  const collectFilterOptions = useCallback((items = []) => {
    const sizeMap = new Map();
    const colorMap = new Map();
    items.forEach((product) => {
      toList(product?.sizes).forEach((size) => {
        const key = size.toUpperCase();
        if (!sizeMap.has(key)) sizeMap.set(key, size);
      });
      toList(product?.colors).forEach((color) => {
        const key = color.toUpperCase();
        if (!colorMap.has(key)) colorMap.set(key, color);
      });
    });
    setAvailableSizes((prev) => {
      const merged = new Map(prev.map((value) => [value.toUpperCase(), value]));
      sizeMap.forEach((value, key) => {
        if (!merged.has(key)) merged.set(key, value);
      });
      return Array.from(merged.values());
    });
    setAvailableColors((prev) => {
      const merged = new Map(prev.map((value) => [value.toUpperCase(), value]));
      colorMap.forEach((value, key) => {
        if (!merged.has(key)) merged.set(key, value);
      });
      return Array.from(merged.values());
    });
  }, []);

  // Keep URL-provided values in the exact casing used by the API options.
  useEffect(() => {
    setSizes((prev) => {
      const next = prev.map(
        (value) =>
          availableSizes.find(
            (option) => option.toUpperCase() === value.toUpperCase(),
          ) || value,
      );
      return next.some((value, index) => value !== prev[index]) ? next : prev;
    });
    setColors((prev) => {
      const next = prev.map(
        (value) =>
          availableColors.find(
            (option) => option.toUpperCase() === value.toUpperCase(),
          ) || value,
      );
      return next.some((value, index) => value !== prev[index]) ? next : prev;
    });
  }, [availableSizes, availableColors]);

  const fetchProducts = useCallback(async () => {
    if (!slug) return;
    const requestId = ++productRequestRef.current;
    const isLatest = () => requestId === productRequestRef.current;
    try {
      setLoading(true);
      const query = { page: 1, limit: 100 };
      if (categoryId) query.categoryId = categoryId;
      if (search) query.search = search;
      if (!categoryId && !search) query.search = slug;
      if (brandId) query.brandId = brandId;
      if (gender) query.gender = gender;
      if (debouncedMinPrice) query.minPrice = debouncedMinPrice;
      if (debouncedMaxPrice) query.maxPrice = debouncedMaxPrice;
      if (isDeal) query.isDeal = true;
      if (sizes.length) query.size = sizes;
      if (colors.length) query.color = colors;
      if (sort) query.sort = sort;

      const res = await getProducts(query);
      if (!isLatest()) return;
      const items = res?.data?.products || [];
      setProducts(items);
      if (items.length > 0) {
        setCategoryName((prev) => prev || items[0].categoryName || slug);
      }
      collectFilterOptions(items);
    } catch (error) {
      if (!isLatest()) return;
      console.error(error);
      toast.error(
        error?.response?.data?.message ||
          error?.response?.data?.error ||
          error?.message ||
          "Something went wrong",
      );
      setProducts([]);
    } finally {
      if (isLatest()) setLoading(false);
    }
  }, [
    slug,
    categoryId,
    search,
    brandId,
    gender,
    debouncedMinPrice,
    debouncedMaxPrice,
    isDeal,
    sizes,
    colors,
    sort,
    collectFilterOptions,
  ]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  useEffect(() => {
    const onScroll = () => setSidebarElevated(window.scrollY > 320);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const clearFilters = () => {
    setSearchInput("");
    setBrandId("");
    setGender("");
    setMinPrice("");
    setMaxPrice("");
    setIsDeal(false);
    setSizes([]);
    setColors([]);
  };

  const filterPanel = (
    <ShopFilterPanel
      searchInput={searchInput}
      onSearchChange={setSearchInput}
      showCategories={false}
      categories={categories}
      selectedCategories={[]}
      onToggleCategory={() => {}}
      showAllCategories={showAllCategories}
      onToggleShowAllCategories={() => setShowAllCategories((value) => !value)}
      brands={brands}
      brandId={brandId}
      onBrandChange={setBrandId}
      gender={gender}
      onGenderChange={setGender}
      availableSizes={availableSizes}
      sizes={sizes}
      onToggleSize={(value) => toggleMulti(setSizes, value)}
      onClearSizes={() => setSizes([])}
      availableColors={availableColors}
      colors={colors}
      onToggleColor={(value) => toggleMulti(setColors, value)}
      onClearColors={() => setColors([])}
      minPrice={minPrice}
      onMinPriceChange={setMinPrice}
      maxPrice={maxPrice}
      onMaxPriceChange={setMaxPrice}
      isDeal={isDeal}
      onDealChange={setIsDeal}
      activeFilterCount={activeFilterCount}
      onClearFilters={clearFilters}
    />
  );

  return (
    <>
      <InnerBanner
        title={categoryName || "Category"}
        background="/dynamic/about/inner-banner.jpg"
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Shop", href: "/shop" },
          { label: categoryName || "Category" },
        ]}
      />

      <div className="container mx-auto px-4 py-8 md:py-12">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[280px_minmax(0,1fr)]">
          {/* Sidebar (desktop) */}
          <aside className="hidden lg:block">
            <div
              className={cn(
                "sticky top-28 overflow-hidden rounded-2xl border bg-white transition-shadow duration-300",
                sidebarElevated
                  ? "border-border shadow-xl shadow-black/5"
                  : "border-border/70 shadow-sm",
              )}
            >
              <div className="flex items-center justify-between border-b border-border/70 bg-gradient-to-r from-brand/[0.08] via-brand/[0.03] to-transparent px-5 py-4">
                <div className="flex items-center gap-2.5">
                  <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand/10 text-brand">
                    <SlidersHorizontal className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-dark">Filters</p>
                    <p className="text-[11px] text-gray">
                      {activeFilterCount > 0
                        ? `${activeFilterCount} active`
                        : "Refine your search"}
                    </p>
                  </div>
                </div>

                {activeFilterCount > 0 && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="rounded-full px-2.5 py-1 text-[11px] font-semibold text-brand transition-colors hover:bg-brand/10"
                  >
                    Reset
                  </button>
                )}
              </div>

              <div className="custom-scrollbar max-h-[calc(100vh-12rem)] overflow-y-auto p-5">
                {filterPanel}
              </div>
            </div>
          </aside>

          {/* Mobile filter drawer */}
          {filtersOpen && (
            <div className="fixed inset-0 z-50 lg:hidden">
              <div
                className="absolute inset-0 bg-black/40"
                onClick={() => setFiltersOpen(false)}
              />
              <div className="absolute left-0 top-0 flex h-full w-[85%] max-w-xs flex-col bg-white shadow-2xl">
                <div className="flex items-center justify-between border-b border-border px-5 py-4">
                  <div>
                    <span className="text-base font-semibold text-dark">Filters</span>
                    {activeFilterCount > 0 && (
                      <p className="text-[11px] text-gray">{activeFilterCount} active</p>
                    )}
                  </div>
                  <button
                    type="button"
                    aria-label="Close filters"
                    onClick={() => setFiltersOpen(false)}
                    className="rounded p-1 text-gray transition-colors hover:text-dark"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <div className="custom-scrollbar flex-1 overflow-y-auto p-5">
                  {filterPanel}
                </div>
              </div>
            </div>
          )}

          {/* Products */}
          <div className="min-w-0">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-dark">
                  {categoryName || "Category"}
                </h2>
                <p className="text-sm text-gray">
                  {loading
                    ? "Loading products..."
                    : `${products.length} product${products.length === 1 ? "" : "s"} found`}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex items-center gap-2">
                  <span className="hidden text-xs font-medium text-gray sm:inline">Sort by</span>
                  <select
                    aria-label="Sort products"
                    value={sort}
                    onChange={(e) => setSort(e.target.value)}
                    className="h-9 rounded-md border border-input bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand/30"
                  >
                    {SORT_OPTIONS.map((option) => (
                      <option key={option.value || "default"} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  className="lg:hidden"
                  onClick={() => setFiltersOpen(true)}
                >
                  <SlidersHorizontal className="mr-2 h-4 w-4" />
                  Filters
                  {activeFilterCount > 0 && (
                    <span className="ml-2 rounded-full bg-brand px-1.5 text-[11px] font-semibold text-white">
                      {activeFilterCount}
                    </span>
                  )}
                </Button>
              </div>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div
                    key={i}
                    className="overflow-hidden rounded-2xl border border-border/70 bg-white"
                  >
                    <div className="aspect-square w-full animate-pulse bg-neutral-100" />
                    <div className="space-y-3 p-4">
                      <div className="h-3 w-1/3 animate-pulse rounded bg-muted" />
                      <div className="h-4 w-5/6 animate-pulse rounded bg-muted" />
                      <div className="h-4 w-1/2 animate-pulse rounded bg-muted" />
                      <div className="h-10 w-full animate-pulse rounded-lg bg-muted" />
                    </div>
                  </div>
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border py-20 text-center text-muted-foreground">
                <ShoppingCart className="mx-auto mb-4 h-12 w-12 opacity-40" />
                <p className="text-lg font-medium">No products in this category</p>
                <p className="text-sm">Try clearing some filters or browse all products.</p>
                <Button variant="outline" size="sm" className="mt-4" asChild>
                  <Link href="/shop">Browse all products</Link>
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {products.map((product, index) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    priority={index < 3}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
