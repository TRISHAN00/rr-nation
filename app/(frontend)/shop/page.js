"use client";

import InnerBanner from "@/app/components/common/InnerBanner";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { useDebounce } from "@/hooks/useDebounce";
import { cn } from "@/lib/utils";
import { getProducts, getPublicBrands, getPublicCategories } from "@/services/product.service";
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Search,
  ShoppingCart,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import ProductCard from "./_components/ProductCard";
import { toast } from "sonner";

const PAGE_SIZE = 12;
// The products endpoint filters by a single category at a time, so when
// several categories are selected we fetch each one and merge the results.
const CATEGORY_FETCH_LIMIT = 100;
const MAX_CATEGORY_PAGES = 10;
const CATEGORY_PREVIEW_COUNT = 6;

const GENDERS = ["Unisex", "Men", "Women", "Kids"];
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

export default function ShopPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [availableSizes, setAvailableSizes] = useState([]);
  const [availableColors, setAvailableColors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [searchInput, setSearchInput] = useState("");
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [brandId, setBrandId] = useState("");
  const [gender, setGender] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [isDeal, setIsDeal] = useState(false);
  const [sizes, setSizes] = useState([]);
  const [colors, setColors] = useState([]);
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
    setSelectedCategories(params.getAll("categoryId"));
    setBrandId(params.get("brandId") || "");
    setGender(params.get("gender") || "");
    setMinPrice(params.get("minPrice") || "");
    setMaxPrice(params.get("maxPrice") || "");
    setIsDeal(params.get("isDeal") === "true");
    setSizes(params.getAll("size").map((value) => value.trim()).filter(Boolean));
    setColors(params.getAll("color").map((value) => value.trim()).filter(Boolean));
    setSort(params.get("sort") || "");
    const parsedPage = Number.parseInt(params.get("page") || "1", 10);
    setPage(Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1);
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
    selectedCategories.forEach((id) => params.append("categoryId", id));
    if (brandId) params.set("brandId", brandId);
    if (gender) params.set("gender", gender);
    if (minPrice) params.set("minPrice", minPrice);
    if (maxPrice) params.set("maxPrice", maxPrice);
    if (isDeal) params.set("isDeal", "true");
    sizes.forEach((value) => params.append("size", value));
    colors.forEach((value) => params.append("color", value));
    if (sort) params.set("sort", sort);
    if (page > 1) params.set("page", String(page));
    const query = params.toString();
    const next = `${window.location.pathname}${query ? `?${query}` : ""}`;
    if (next !== `${window.location.pathname}${window.location.search}`) {
      window.history.replaceState(window.history.state, "", next);
    }
  }, [hydrated, searchInput, selectedCategories, brandId, gender, minPrice, maxPrice, isDeal, sizes, colors, sort, page]);

  useEffect(() => {
    const onPopState = () => {
      applyParams(new URLSearchParams(window.location.search));
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [applyParams]);

  const totalPages = Math.ceil(totalItems / PAGE_SIZE);
  const activeFilterCount =
    selectedCategories.length +
    (searchInput ? 1 : 0) +
    (brandId ? 1 : 0) +
    (gender ? 1 : 0) +
    (debouncedMinPrice ? 1 : 0) +
    (debouncedMaxPrice ? 1 : 0) +
    (isDeal ? 1 : 0) +
    sizes.length +
    colors.length;
  const visibleCategories = showAllCategories
    ? categories
    : categories.slice(0, CATEGORY_PREVIEW_COUNT);

  const toList = (value) =>
    Array.isArray(value)
      ? value.filter(Boolean).map((item) => String(item).trim()).filter(Boolean)
      : String(value || "")
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean);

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

  const fetchCategories = useCallback(async () => {
    try {
      const [catRes, brandRes] = await Promise.all([getPublicCategories(), getPublicBrands()]);
      setCategories(catRes?.data || catRes?.data?.categories || []);
      const brandList = brandRes?.data?.brands || brandRes?.data || [];
      setBrands(Array.isArray(brandList) ? brandList : []);
    } catch (error) {
      console.error(error);
      toast.error(error?.response?.data?.message || error?.response?.data?.error || error?.message || "Something went wrong");
    }
  }, []);

  const fetchFilterOptions = useCallback(async () => {
    try {
      const res = await getProducts({ page: 1, limit: CATEGORY_FETCH_LIMIT });
      const items = res?.data?.products || [];
      const totalPages = Math.min(res?.data?.meta?.totalPages || 1, MAX_CATEGORY_PAGES);
      const rest = [];
      for (let nextPage = 2; nextPage <= totalPages; nextPage++) {
        rest.push(getProducts({ page: nextPage, limit: CATEGORY_FETCH_LIMIT }).then((r) => r?.data?.products || []));
      }
      const more = (await Promise.all(rest)).flat();
      collectFilterOptions([...items, ...more]);
    } catch (error) {
      console.error(error);
    }
  }, [collectFilterOptions]);

  const buildParams = useCallback((extra = {}) => {
    const params = { ...extra };
    if (search) params.search = search;
    if (brandId) params.brandId = brandId;
    if (gender) params.gender = gender;
    if (debouncedMinPrice) params.minPrice = debouncedMinPrice;
    if (debouncedMaxPrice) params.maxPrice = debouncedMaxPrice;
    if (isDeal) params.isDeal = true;
    if (sizes.length) params.size = sizes;
    if (colors.length) params.color = colors;
    if (sort) params.sort = sort;
    return params;
  }, [search, brandId, gender, debouncedMinPrice, debouncedMaxPrice, isDeal, sizes, colors, sort]);

  const sortProducts = useCallback((items = []) => {
    const list = [...items];
    const price = (item) =>
      Number(item.salePrice) > 0 ? Number(item.salePrice) : Number(item.basePrice) || Number(item.price) || 0;
    switch (sort) {
      case "price_asc":
        return list.sort((a, b) => price(a) - price(b));
      case "price_desc":
        return list.sort((a, b) => price(b) - price(a));
      case "name_asc":
        return list.sort((a, b) => String(a.name || "").localeCompare(String(b.name || "")));
      case "name_desc":
        return list.sort((a, b) => String(b.name || "").localeCompare(String(a.name || "")));
      case "discount_desc":
        return list.sort((a, b) => (Number(b.discountPercent) || 0) - (Number(a.discountPercent) || 0));
      case "newest":
        return list.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
      case "oldest":
        return list.sort((a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0));
      default:
        return list;
    }
  }, [sort]);

  const fetchProducts = useCallback(async () => {
    const requestId = ++productRequestRef.current;
    const isLatest = () => requestId === productRequestRef.current;
    try {
      setLoading(true);

      if (selectedCategories.length === 0) {
        const params = buildParams({ page, limit: PAGE_SIZE });
        const res = await getProducts(params);
        if (!isLatest()) return;
        const items = res?.data?.products || [];
        setProducts(items);
        setTotalItems(res?.data?.meta?.total || 0);
        if (availableSizes.length === 0 && availableColors.length === 0) collectFilterOptions(items);
        return;
      }

      const categoryItems = await Promise.all(
        selectedCategories.map(async (categoryId) => {
          const params = buildParams({ page: 1, limit: CATEGORY_FETCH_LIMIT, categoryId });
          const first = await getProducts(params);
          const items = [...(first?.data?.products || [])];
          const pages = Math.min(first?.data?.meta?.totalPages || 1, MAX_CATEGORY_PAGES);

          for (let nextPage = 2; nextPage <= pages; nextPage++) {
            const res = await getProducts({ ...params, page: nextPage });
            items.push(...(res?.data?.products || []));
          }
          return items;
        }),
      );

      if (!isLatest()) return;
      const merged = new Map();
      categoryItems.flat().forEach((product) => merged.set(product.id, product));
      const allProducts = sortProducts(Array.from(merged.values()));
      setTotalItems(allProducts.length);
      setProducts(allProducts.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE));
      if (availableSizes.length === 0 && availableColors.length === 0) collectFilterOptions(allProducts);
    } catch (error) {
      if (!isLatest()) return;
      console.error(error);
      toast.error(error?.response?.data?.message || error?.response?.data?.error || error?.message || "Something went wrong");
      setProducts([]);
      setTotalItems(0);
    } finally {
      if (isLatest()) setLoading(false);
    }
  }, [page, selectedCategories, buildParams, sortProducts, availableSizes.length, availableColors.length, collectFilterOptions]);

  useEffect(() => {
    fetchCategories();
    fetchFilterOptions();
  }, [fetchCategories, fetchFilterOptions]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  useEffect(() => {
    setPage(1);
  }, [search, selectedCategories, brandId, gender, debouncedMinPrice, debouncedMaxPrice, isDeal, sizes, colors, sort]);

  // Subtle elevation once the page scrolls, so the sticky panel reads as floating.
  useEffect(() => {
    const onScroll = () => setSidebarElevated(window.scrollY > 320);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const toggleCategory = (categoryId) => {
    setSelectedCategories((prev) =>
      prev.includes(categoryId)
        ? prev.filter((id) => id !== categoryId)
        : [...prev, categoryId],
    );
  };

  const toggleCaseInsensitive = (setter, value) => {
    setter((prev) => {
      const exists = prev.some((item) => item.toUpperCase() === value.toUpperCase());
      return exists
        ? prev.filter((item) => item.toUpperCase() !== value.toUpperCase())
        : [...prev, value];
    });
  };

  useEffect(() => {
    if (availableSizes.length === 0) return;
    setSizes((prev) => {
      const next = prev.map(
        (value) => availableSizes.find((size) => size.toUpperCase() === value.toUpperCase()) || value,
      );
      return next.length === prev.length && next.every((value, index) => value === prev[index]) ? prev : next;
    });
  }, [availableSizes]);

  useEffect(() => {
    if (availableColors.length === 0) return;
    setColors((prev) => {
      const next = prev.map(
        (value) => availableColors.find((color) => color.toUpperCase() === value.toUpperCase()) || value,
      );
      return next.length === prev.length && next.every((value, index) => value === prev[index]) ? prev : next;
    });
  }, [availableColors]);

  const clearFilters = () => {
    setSelectedCategories([]);
    setSearchInput("");
    setBrandId("");
    setGender("");
    setMinPrice("");
    setMaxPrice("");
    setIsDeal(false);
    setSizes([]);
    setColors([]);
  };

  const filters = (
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
            onChange={(e) => setSearchInput(e.target.value)}
          />
          {searchInput && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setSearchInput("")}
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
      <div>
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-gray">Categories</h3>
          {selectedCategories.length > 0 && (
            <button type="button" onClick={() => setSelectedCategories([])} className="text-xs font-medium text-brand transition-opacity hover:opacity-80">Clear</button>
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
                <label key={category.id} className={cn("group/cat flex cursor-pointer items-center gap-3 rounded-lg px-2.5 py-2 text-sm transition-all duration-200 focus-within:ring-2 focus-within:ring-brand/25", checked ? "bg-brand/[0.08] text-dark" : "text-dark hover:bg-neutral-50")}>
                  <input type="checkbox" className="sr-only" checked={checked} onChange={() => toggleCategory(id)} />
                  <span className={cn("grid h-[18px] w-[18px] shrink-0 place-items-center rounded-[5px] border transition-all duration-200", checked ? "border-brand bg-brand text-white shadow-sm shadow-brand/30" : "border-neutral-300 bg-white text-transparent group-hover/cat:border-brand/50")}>
                    <Check className="h-3 w-3" strokeWidth={3} />
                  </span>
                  <span className={cn("flex-1 truncate transition-colors", checked && "font-medium")}>{category.name}</span>
                </label>
              );
            })}
            {categories.length > CATEGORY_PREVIEW_COUNT && (
              <button type="button" onClick={() => setShowAllCategories((value) => !value)} className="mt-1 flex w-full items-center justify-center gap-1 rounded-lg py-1.5 text-xs font-medium text-brand transition-colors hover:bg-brand/5">
                {showAllCategories ? "Show less" : `Show all ${categories.length}`}
                <ChevronDown className={cn("h-3.5 w-3.5 transition-transform duration-200", showAllCategories && "rotate-180")} />
              </button>
            )}
          </div>
        )}
      </div>

      <div>
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray">Brand</h3>
        <select value={brandId} onChange={(e) => setBrandId(e.target.value)} className="h-10 w-full rounded-md border border-input bg-neutral-50/70 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand/30">
          <option value="">All brands</option>
          {brands.map((b) => <option key={b.id} value={String(b.id)}>{b.name}</option>)}
        </select>
      </div>

      <div>
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray">Gender</h3>
        <select value={gender} onChange={(e) => setGender(e.target.value)} className="h-10 w-full rounded-md border border-input bg-neutral-50/70 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand/30">
          <option value="">All</option>
          {GENDERS.map((g) => <option key={g} value={g}>{g}</option>)}
        </select>
      </div>

      {availableSizes.length > 0 && (
        <div>
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-gray">Size</h3>
            {sizes.length > 0 && <button type="button" onClick={() => setSizes([])} className="text-xs font-medium text-brand">Clear</button>}
          </div>
          <div className="flex flex-wrap gap-2">
            {availableSizes.map((size) => {
              const active = sizes.some((value) => value.toUpperCase() === size.toUpperCase());
              return (
                <button
                  key={size}
                  type="button"
                  onClick={() => toggleCaseInsensitive(setSizes, size)}
                  className={cn(
                    "rounded-md border px-2.5 py-1.5 text-xs font-medium uppercase transition-colors",
                    active ? "border-brand bg-brand text-white" : "border-border bg-neutral-50/70 text-dark hover:border-brand/40",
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
            {colors.length > 0 && <button type="button" onClick={() => setColors([])} className="text-xs font-medium text-brand">Clear</button>}
          </div>
          <div className="space-y-1">
            {availableColors.map((color) => {
              const checked = colors.some((value) => value.toUpperCase() === color.toUpperCase());
              return (
                <label key={color} className="flex cursor-pointer items-center gap-3 rounded-lg px-2.5 py-2 text-sm text-dark hover:bg-neutral-50">
                  <input type="checkbox" className="h-4 w-4 accent-[var(--brand,#00a19a)]" checked={checked} onChange={() => toggleCaseInsensitive(setColors, color)} />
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
          <Input type="number" min="0" placeholder="Min" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} className="h-10 bg-neutral-50/70" />
          <Input type="number" min="0" placeholder="Max" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} className="h-10 bg-neutral-50/70" />
        </div>
      </div>

      <div>
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray">Flags</h3>
        <div className="space-y-1">
          {[["Deal for you", isDeal, setIsDeal]].map(([label, checked, setter]) => (
            <label key={label} className="flex cursor-pointer items-center gap-3 rounded-lg px-2.5 py-2 text-sm text-dark hover:bg-neutral-50">
              <input type="checkbox" className="h-4 w-4 accent-[var(--brand,#00a19a)]" checked={checked} onChange={(e) => setter(e.target.checked)} />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </div>

      {activeFilterCount > 0 && (
        <Button
          variant="outline"
          className="w-full border-brand/30 text-brand hover:bg-brand/5 hover:text-brand"
          onClick={clearFilters}
        >
          <X className="mr-2 h-4 w-4" /> Clear all filters
        </Button>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Inner Banner */}
      <InnerBanner
        title="Shop"
        background="/dynamic/about/inner-banner.jpg"
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Shop" },
        ]}
      />

      <div className="container mx-auto px-4 py-8">

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[280px_minmax(0,1fr)]">
          {/* Left sidebar (desktop) — sticky while the product grid scrolls */}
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
                {filters}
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
                    <span className="text-base font-semibold text-dark">
                      Filters
                    </span>
                    {activeFilterCount > 0 && (
                      <p className="text-[11px] text-gray">
                        {activeFilterCount} active
                      </p>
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
                  {filters}
                </div>
              </div>
            </div>
          )}

          {/* Products */}
          <div className="min-w-0">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-dark">Products</h2>
                <p className="text-sm text-gray">
                  {loading
                    ? "Loading products..."
                    : `${totalItems} product${totalItems === 1 ? "" : "s"} found`}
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

            {/* Active category chips */}
            {selectedCategories.length > 0 && (
              <div className="mb-5 flex flex-wrap items-center gap-2">
                {selectedCategories.map((id) => {
                  const category = categories.find(
                    (item) => String(item.id) === id,
                  );
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => toggleCategory(id)}
                      className="flex items-center gap-1.5 rounded-full bg-brand/10 px-3 py-1 text-xs font-medium text-brand transition-colors hover:bg-brand/15"
                    >
                      {category?.name || "Category"}
                      <X className="h-3 w-3" />
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => setSelectedCategories([])}
                  className="text-xs font-medium text-gray underline-offset-2 hover:text-dark hover:underline"
                >
                  Clear all
                </button>
              </div>
            )}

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
                <p className="text-lg font-medium">No products found</p>
                <p className="text-sm">
                  Try a different search or clear some category filters.
                </p>
                {(selectedCategories.length > 0 || searchInput) && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-4"
                    onClick={clearFilters}
                  >
                    Clear all filters
                  </Button>
                )}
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

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-10 flex items-center justify-center gap-3">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page === 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  <ChevronLeft className="mr-1 h-4 w-4" /> Prev
                </Button>
                <span className="text-sm font-medium">
                  Page {page} of {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page === totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next <ChevronRight className="ml-1 h-4 w-4" />
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
