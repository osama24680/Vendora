import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, PackageOpen, Search, SearchX, X } from "lucide-react";
import getCategories from "@/services/categories.service";
import getBrands from "@/services/brands.service";
import { getWishlistIds } from "@/services/actions/wishlist.actions";
import {
  getCatalog,
  getProductsPage,
  PRODUCTS_PER_PAGE,
} from "@/services/products.service";
import Pagination from "../_components/Pagination/Pagination";
import ProductCard from "../_components/ProductCard/ProductCard";
import ProductListItem from "../_components/ProductCard/ProductListItem";
import ViewToggle from "./ViewToggle";
import Reveal from "../_components/Reveal/Reveal";
import ProductFilters from "./ProductFilters";
import { getFacets } from "./facets";
import SortSelect from "./SortSelect";
import { GridSkeleton } from "../_components/ProductCard/ProductCardSkeleton";
import {
  filtersToHref,
  hasActiveFilters,
  parseFilters,
  type IProductFilters,
  type RawSearchParams,
} from "./filters";

interface IProps {
  searchParams: Promise<RawSearchParams>;
}

export async function generateMetadata({
  searchParams,
}: IProps): Promise<Metadata> {
  const { q, categories } = parseFilters(await searchParams);
  // Search results change all the time: show them, but don't let Google index them
  if (q)
    return {
      title: `Search: ${q} | Vendora`,
      robots: { index: false, follow: true },
    };
  // Exactly one category: its name in the tab. Otherwise "All Products"
  if (categories.length !== 1)
    return {
      title: "All Products | Vendora",
      description:
        "Browse every product on Vendora: filter by category, brand and price, and sort by price, rating or best sellers.",
    };

  const category = (await getCategories()).find((c) => c._id === categories[0]);
  return {
    title: `${category?.name ?? "Category Not Found"} | Vendora`,
    description: category
      ? `Shop ${category.name} on Vendora: top brands, great prices and fast delivery.`
      : undefined,
  };
}

// ===== Chips for the active filters: each one is a link without that filter =====
interface IChip {
  label: string;
  href: string;
}

const getChips = (
  filters: IProductFilters,
  names: Map<string, string>,
): IChip[] => {
  const without = (changes: Partial<IProductFilters>) =>
    filtersToHref({ ...filters, ...changes, page: 1 });
  const chips: IChip[] = [
    ...(filters.q
      ? [{ label: `“${filters.q}”`, href: without({ q: undefined }) }]
      : []),
    ...filters.categories.map((id) => ({
      label: names.get(id) ?? "Category",
      href: without({ categories: filters.categories.filter((x) => x !== id) }),
    })),
    ...filters.brands.map((id) => ({
      label: names.get(id) ?? "Brand",
      href: without({ brands: filters.brands.filter((x) => x !== id) }),
    })),
  ];
  if (filters.minPrice || filters.maxPrice) {
    const price =
      filters.minPrice && filters.maxPrice
        ? `${filters.minPrice}–${filters.maxPrice} EGP`
        : filters.minPrice
          ? `From ${filters.minPrice} EGP`
          : `Under ${filters.maxPrice} EGP`;
    chips.push({
      label: price,
      href: without({ minPrice: undefined, maxPrice: undefined }),
    });
  }
  if (filters.onSale)
    chips.push({ label: "On sale", href: without({ onSale: undefined }) });
  return chips;
};

const RenderDesign = async ({ searchParams }: IProps) => {
  const filters = parseFilters(await searchParams);

  const [categories, brands, catalog, wishlistIds] = await Promise.all([
    getCategories(),
    getBrands(),
    getCatalog(),
    getWishlistIds(), // [] when signed out: the hearts start empty
  ]);
  // Only the options that have products (with counts), for the sidebar
  const facets = getFacets(catalog, filters, categories, brands);
  // A category id that doesn't exist (old or typed link) → 404
  if (filters.categories.some((id) => !categories.some((c) => c._id === id)))
    notFound();

  const { products, total, currentPage, numberOfPages } = await getProductsPage(
    {
      q: filters.q,
      page: filters.page,
      categoryIds: filters.categories,
      brandIds: filters.brands,
      minPrice: filters.minPrice,
      maxPrice: filters.maxPrice,
      sort: filters.sort,
      onSale: filters.onSale,
    },
  );
  // ?page=99 when there are only 3 pages → 404 instead of an empty grid
  if (!products.length && currentPage > 1) notFound();

  // Exactly one category picked: the header shows it (like before the filters)
  const category =
    filters.categories.length === 1
      ? categories.find((c) => c._id === filters.categories[0])
      : undefined;
  const filtered = hasActiveFilters(filters);

  const names = new Map<string, string>([
    ...categories.map((c) => [c._id, c.name] as [string, string]),
    ...brands.map((b) => [b._id, b.name] as [string, string]),
  ]);
  const chips = getChips(filters, names);

  // "Showing 21–40 of 56"
  const from = (currentPage - 1) * PRODUCTS_PER_PAGE + 1;
  const to = from + products.length - 1;

  const title = filters.q
    ? `Results for “${filters.q}”`
    : (category?.name ?? "All Products");

  return (
    <main className="min-h-screen bg-gray-50/60">
      {/* ===== Header: ink "page-hero" card with breadcrumb, icon + title ===== */}
      <section className="page-hero relative overflow-hidden text-white">
        {/* Soft light circles for depth */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-[10%] size-72 rounded-full bg-white/10 blur-3xl"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 left-[30%] size-80 rounded-full bg-primary-300/20 blur-3xl"
        />

        <div className="relative container mx-auto px-4 py-10 sm:py-14">
          <nav
            aria-label="Breadcrumb"
            className="mb-6 flex flex-wrap items-center gap-2 text-sm"
          >
            <Link
              href="/"
              className="text-white/70 transition-colors hover:text-white"
            >
              Home
            </Link>
            <ChevronRight
              className="size-3.5 text-white/50"
              aria-hidden="true"
            />
            {filters.q ? (
              <>
                <Link
                  href="/products"
                  className="text-white/70 transition-colors hover:text-white"
                >
                  All Products
                </Link>
                <ChevronRight
                  className="size-3.5 text-white/50"
                  aria-hidden="true"
                />
                <span className="font-medium">Search</span>
              </>
            ) : category ? (
              <>
                <Link
                  href="/categories"
                  className="text-white/70 transition-colors hover:text-white"
                >
                  Categories
                </Link>
                <ChevronRight
                  className="size-3.5 text-white/50"
                  aria-hidden="true"
                />
                <span className="font-medium">{category.name}</span>
              </>
            ) : (
              <span className="font-medium">All Products</span>
            )}
          </nav>

          <div className="flex items-center gap-5">
            <span className="group flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white/20 shadow-lg ring-1 ring-white/30 backdrop-blur-sm">
              {filters.q ? (
                <Search
                  className="size-7 transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-12"
                  aria-hidden="true"
                />
              ) : category ? (
                <Image
                  src={category.image}
                  alt=""
                  width={64}
                  height={64}
                  className="size-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
              ) : (
                <PackageOpen className="size-7" aria-hidden="true" />
              )}
            </span>
            <div>
              <h1 className="text-3xl font-bold sm:text-4xl">{title}</h1>
              <p className="mt-1 text-white/80">
                {filters.q
                  ? `${total} ${total === 1 ? "product" : "products"} found`
                  : category
                    ? `Browse our ${category.name} collection`
                    : "Explore our complete product collection"}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ===== Filters + products ===== */}
      <div className="container mx-auto grid items-start gap-6 px-4 py-8 lg:grid-cols-[16rem_1fr]">
        <ProductFilters
          // key: when the price changes from outside (a chip), the boxes start fresh
          key={`${filters.minPrice ?? ""}-${filters.maxPrice ?? ""}`}
          categories={facets.categories}
          brands={facets.brands}
          filters={filters}
          priceCeiling={facets.priceCeiling}
        />

        <section className="min-w-0">
          {/* Toolbar: view toggle + count + sort */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-4">
              <ViewToggle filters={filters} />
              <p className="text-sm text-gray-500">
                {products.length ? (
                  <>
                    Showing{" "}
                    <span className="font-semibold text-gray-800">
                      {from}–{to}
                    </span>{" "}
                    of{" "}
                    <span className="font-semibold text-gray-800">{total}</span>{" "}
                    products
                  </>
                ) : (
                  "No products"
                )}
              </p>
            </div>
            <SortSelect filters={filters} />
          </div>

          {/* Active filters: click a chip to remove it */}
          {chips.length > 0 && (
            <div className="mb-6 flex flex-wrap items-center gap-2">
              {chips.map((chip) => (
                <Link
                  key={chip.href + chip.label}
                  href={chip.href}
                  scroll={false}
                  className="group flex items-center gap-1.5 rounded-full border border-primary-200 bg-primary-50 py-1 ps-3 pe-2 text-xs font-medium text-primary-700 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                >
                  {chip.label}
                  <X
                    className="size-3.5 transition-transform group-hover:rotate-90"
                    aria-label="Remove filter"
                  />
                </Link>
              ))}
              <Link
                href={filtersToHref({
                  categories: [],
                  brands: [],
                  sort: filters.sort,
                  view: filters.view,
                  page: 1,
                })}
                scroll={false}
                className="text-xs font-medium text-gray-500 underline-offset-2 hover:text-red-600 hover:underline"
              >
                Clear all
              </Link>
            </div>
          )}

          {products.length ? (
            <>
              {filters.view === "list" ? (
                <div className="flex flex-col gap-3 sm:gap-4">
                  {products.map((product, i) => (
                    <Reveal key={product._id} delay={(i % 5) * 50}>
                      <ProductListItem
                        product={product}
                        inWishlist={wishlistIds.includes(product._id)}
                      />
                    </Reveal>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
                  {products.map((product, i) => (
                    <Reveal
                      key={product._id}
                      delay={(i % 4) * 70}
                      className="h-full"
                    >
                      <ProductCard
                        product={product}
                        inWishlist={wishlistIds.includes(product._id)}
                      />
                    </Reveal>
                  ))}
                </div>
              )}

              <Pagination
                currentPage={currentPage}
                numberOfPages={numberOfPages}
                getHref={(page) => filtersToHref({ ...filters, page })}
              />
            </>
          ) : (
            // Nothing matched (or the API failed): a friendly dead end with a way out
            <div className="mx-auto flex max-w-md flex-col items-center rounded-2xl bg-white py-20 text-center">
              <span className="mb-5 flex size-20 items-center justify-center rounded-full bg-primary-50 text-primary-600 motion-safe:animate-float">
                <SearchX className="size-9" aria-hidden="true" />
              </span>
              <h2 className="mb-2 text-2xl font-bold text-gray-800">
                {filters.q
                  ? `No results for “${filters.q}”`
                  : filtered
                    ? "No matching products"
                    : "No products here yet"}
              </h2>
              <p className="mb-6 px-6 text-gray-500">
                {filters.q
                  ? "Check the spelling, try a shorter word, or search by brand or category."
                  : category && chips.length === 1
                    ? `We're restocking ${category.name}. Check back soon or explore other products.`
                    : filtered
                      ? "Try removing a filter or widening the price range."
                      : "We couldn't load the products. Please try again in a moment."}
              </p>
              <Link
                href={filtered ? "/products" : "/"}
                className="rounded-xl bg-primary-600 px-6 py-3 font-semibold text-white shadow-lg shadow-primary-600/25 transition-all hover:-translate-y-0.5 hover:bg-primary-700"
              >
                {filtered ? "Clear Filters" : "Back to Home"}
              </Link>
            </div>
          )}
        </section>
      </div>
    </main>
  );
};

const ProductsPage = ({ searchParams }: IProps) => {
  return (
    <Suspense
      fallback={
        <div className="container mx-auto grid min-h-screen items-start gap-6 px-4 py-8 lg:grid-cols-[16rem_1fr]">
          <div
            aria-hidden="true"
            className="hidden h-[32rem] rounded-3xl bg-white ring-1 ring-gray-200/70 motion-safe:animate-pulse lg:block"
          />
          <GridSkeleton />
        </div>
      }
    >
      <RenderDesign searchParams={searchParams} />
    </Suspense>
  );
};

export default ProductsPage;
