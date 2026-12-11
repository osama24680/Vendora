"use client";
import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle, Search, SlidersHorizontal, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Slider } from "@/components/ui/slider";
import { filtersToHref, type IProductFilters } from "./filters";

interface IOption {
  _id: string;
  name: string;
  count: number; // products you would see with this option ticked
}

interface IProps {
  categories: IOption[];
  brands: IOption[];
  filters: IProductFilters;
  priceCeiling: number; // the right end of the price slider
  basePath?: string; // which page the filters change: "/products" or "/"
}

const formatEGP = (value: number) => `${value.toLocaleString()} EGP`;

const quickPrices = [
  { label: "Under 500", max: 500 },
  { label: "Under 1K", max: 1000 },
  { label: "Under 5K", max: 5000 },
  { label: "Under 10K", max: 10000 },
];

const sectionTitle = "mb-3 text-sm font-bold text-gray-800";

// A checkbox row, styled with the brand color
const CheckRow = ({
  label,
  count,
  checked,
  onChange,
}: {
  label: string;
  count: number;
  checked: boolean;
  onChange: () => void;
}) => (
  <label className="group flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1.5 text-sm text-gray-700 transition-colors hover:bg-gray-50">
    <input
      type="checkbox"
      checked={checked}
      onChange={onChange}
      className="size-4 shrink-0 accent-primary-600"
    />
    <span
      className={cn(
        "truncate transition-colors group-hover:text-gray-900",
        checked && "font-medium text-primary-700",
      )}
    >
      {label}
    </span>
    <span
      className={cn(
        "ms-auto rounded-full px-2 py-0.5 text-xs tabular-nums transition-colors",
        checked
          ? "bg-primary-100 text-primary-700"
          : "bg-gray-100 text-gray-500 group-hover:bg-gray-200",
      )}
    >
      {count}
    </span>
  </label>
);

const ProductFilters = ({
  categories,
  brands,
  filters,
  priceCeiling,
  basePath = "/products",
}: IProps) => {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [open, setOpen] = useState(false); // the mobile drawer
  const [brandQuery, setBrandQuery] = useState("");
  // The slider's two handles. They move freely; the page only reloads on release
  const [range, setRange] = useState<number[]>([
    filters.minPrice ?? 0,
    filters.maxPrice ?? priceCeiling,
  ]);

  // Any change → new URL. Back to page 1: page 3 may not exist with fewer results
  function apply(changes: Partial<IProductFilters>) {
    const href = filtersToHref({ ...filters, ...changes, page: 1 }, basePath);
    startTransition(() => router.push(href, { scroll: false }));
  }

  // Adds the id if it's missing, removes it if it's there
  const toggle = (list: string[], id: string) =>
    list.includes(id) ? list.filter((x) => x !== id) : [...list, id];

  // Handles at the very ends mean "no limit" on that side
  function applyPrice([min, max]: number[]) {
    apply({
      minPrice: min > 0 ? min : undefined,
      maxPrice: max < priceCeiling ? max : undefined,
    });
  }

  // Lock page scroll while the mobile drawer is open
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const shownBrands = brands.filter((b) =>
    b.name.toLowerCase().includes(brandQuery.trim().toLowerCase()),
  );
  const activeCount =
    filters.categories.length +
    filters.brands.length +
    (filters.minPrice || filters.maxPrice ? 1 : 0);

  return (
    <>
      {/* Mobile: a button opens the filters as a drawer */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 shadow-sm lg:hidden"
      >
        <SlidersHorizontal className="size-4" aria-hidden="true" />
        Filters
        {activeCount > 0 && (
          <span className="flex size-5 items-center justify-center rounded-full bg-primary-600 text-xs text-white">
            {activeCount}
          </span>
        )}
      </button>

      {/* Mobile backdrop */}
      <div
        onClick={() => setOpen(false)}
        aria-hidden="true"
        className={cn(
          "fixed inset-0 z-40 bg-black/50 transition-opacity lg:hidden",
          open ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      />

      {/* Desktop: a sticky sidebar. Mobile: the drawer itself */}
      <aside
        aria-label="Filters"
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-80 max-w-[85vw] overflow-y-auto bg-white p-5 shadow-2xl transition-transform duration-300",
          "lg:sticky lg:top-24 lg:z-auto lg:w-auto lg:max-w-none lg:translate-x-0 lg:overflow-visible lg:rounded-2xl lg:border lg:border-gray-100 lg:shadow-sm",
          open ? "translate-x-0" : "-translate-x-full",
          isPending && "pointer-events-none",
        )}
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-bold text-gray-800">
            <SlidersHorizontal
              className="size-4 text-primary-600"
              aria-hidden="true"
            />
            Filters
            {isPending && (
              <LoaderCircle
                className="size-4 animate-spin text-primary-600"
                aria-label="Updating"
              />
            )}
          </h2>
          <div className="flex items-center gap-2">
            {/* Only the sidebar's own filters: the search stays (it has its chip) */}
            {activeCount > 0 && (
              <button
                type="button"
                onClick={() => {
                  setRange([0, priceCeiling]);
                  apply({
                    categories: [],
                    brands: [],
                    minPrice: undefined,
                    maxPrice: undefined,
                  });
                }}
                className="text-xs font-medium text-red-500 hover:text-red-600"
              >
                Clear all
              </button>
            )}
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close filters"
              className="flex size-8 items-center justify-center rounded-full bg-gray-100 text-gray-600 lg:hidden"
            >
              <X className="size-4" />
            </button>
          </div>
        </div>

        <div
          className={cn(
            "space-y-6 transition-opacity",
            isPending && "opacity-60",
          )}
        >
          {/* On sale only: a switch, since it's yes or no */}
          <section>
            <button
              type="button"
              role="switch"
              aria-checked={!!filters.onSale}
              onClick={() =>
                apply({ onSale: filters.onSale ? undefined : true })
              }
              className="flex w-full items-center justify-between gap-3 rounded-xl bg-primary-50 px-3 py-2.5 text-left transition hover:bg-primary-100"
            >
              <span>
                <span className="block text-sm font-bold text-gray-800">
                  On sale only
                </span>
                <span className="block text-xs text-gray-500">
                  Show discounted pieces
                </span>
              </span>
              <span
                aria-hidden="true"
                className={cn(
                  "relative h-6 w-11 shrink-0 rounded-full transition-colors",
                  filters.onSale ? "bg-primary-600" : "bg-gray-300",
                )}
              >
                <span
                  className={cn(
                    "absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow transition-transform",
                    filters.onSale && "translate-x-5",
                  )}
                />
              </span>
            </button>
          </section>

          {/* Categories */}
          <section className="border-t border-gray-100 pt-5">
            <h3 className={sectionTitle}>Categories</h3>
            <div className="max-h-56 space-y-0.5 overflow-y-auto pe-1">
              {categories.map((category) => (
                <CheckRow
                  key={category._id}
                  label={category.name}
                  count={category.count}
                  checked={filters.categories.includes(category._id)}
                  onChange={() =>
                    apply({
                      categories: toggle(filters.categories, category._id),
                    })
                  }
                />
              ))}
            </div>
          </section>

          {/* Price */}
          <section className="border-t border-gray-100 pt-5">
            <h3 className={sectionTitle}>Price Range</h3>
            {/* The two numbers follow the handles live */}
            <div className="mb-4 flex items-center justify-between gap-2 text-sm">
              <span className="rounded-lg bg-primary-50 px-2.5 py-1 font-semibold text-primary-700 tabular-nums">
                {formatEGP(range[0])}
              </span>
              <span className="h-px flex-1 bg-gray-200" />
              <span className="rounded-lg bg-primary-50 px-2.5 py-1 font-semibold text-primary-700 tabular-nums">
                {range[1] >= priceCeiling ? "No limit" : formatEGP(range[1])}
              </span>
            </div>
            <Slider
              min={0}
              max={priceCeiling}
              step={50}
              value={range}
              onValueChange={(value) => setRange(value as number[])}
              // Only when the handle is let go: no reload on every pixel
              onValueCommitted={(value) => applyPrice(value as number[])}
              minStepsBetweenValues={1}
              aria-label="Price range"
              className="px-1 [&_[data-slot=slider-range]]:bg-primary-500 [&_[data-slot=slider-thumb]]:size-5 [&_[data-slot=slider-thumb]]:cursor-grab [&_[data-slot=slider-thumb]]:border-2 [&_[data-slot=slider-thumb]]:border-primary-600 [&_[data-slot=slider-thumb]]:shadow-md [&_[data-slot=slider-thumb]]:ring-primary-500/25 [&_[data-slot=slider-thumb]]:hover:scale-110 [&_[data-slot=slider-thumb]]:active:cursor-grabbing [&_[data-slot=slider-thumb]]:transition-transform [&_[data-slot=slider-track]]:h-1.5 [&_[data-slot=slider-track]]:bg-gray-200"
            />
            <div className="mt-4 flex flex-wrap gap-2">
              {quickPrices.map(({ label, max }) => {
                const selected = !filters.minPrice && filters.maxPrice === max;
                return (
                  <button
                    key={max}
                    type="button"
                    onClick={() => {
                      setRange([0, max]);
                      apply({ minPrice: undefined, maxPrice: max });
                    }}
                    className={cn(
                      "rounded-full px-3 py-1 text-xs font-medium transition-colors",
                      selected
                        ? "bg-primary-600 text-white"
                        : "bg-gray-100 text-gray-600 hover:bg-primary-50 hover:text-primary-700",
                    )}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Brands: a small search only when the list is long */}
          <section className="border-t border-gray-100 pt-5">
            <h3 className={sectionTitle}>Brands</h3>
            {brands.length > 8 && (
              <div className="relative mb-2">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-gray-500"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={brandQuery}
                  onChange={(e) => setBrandQuery(e.target.value)}
                  placeholder="Find a brand..."
                  aria-label="Find a brand"
                  className="h-9 w-full rounded-lg border border-gray-200 pr-3 pl-8 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
                />
              </div>
            )}
            <div className="max-h-56 space-y-0.5 overflow-y-auto pe-1">
              {shownBrands.map((brand) => (
                <CheckRow
                  key={brand._id}
                  label={brand.name}
                  count={brand.count}
                  checked={filters.brands.includes(brand._id)}
                  onChange={() =>
                    apply({ brands: toggle(filters.brands, brand._id) })
                  }
                />
              ))}
              {!shownBrands.length && (
                <p className="px-2 py-1.5 text-sm text-gray-500">
                  No brand found
                </p>
              )}
            </div>
          </section>
        </div>

        {/* Mobile: close and see the results */}
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="mt-6 w-full rounded-xl bg-primary-600 py-3 font-semibold text-white lg:hidden"
        >
          Show Results
        </button>
      </aside>
    </>
  );
};

export default ProductFilters;
