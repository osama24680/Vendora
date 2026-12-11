import type { ICatalogItem } from "@/services/products.service";
import { matchesSearch, type IProductFilters } from "./filters";

// "Facets" = the filter options that actually lead somewhere.
// Each option gets the number of products you'd see if you ticked it, counted
// with the OTHER filters already applied: pick Men's Fashion and the brand list
// shrinks to the brands Men's Fashion has.

export interface IFacetOption {
  _id: string;
  name: string;
  count: number;
}

export interface IFacets {
  categories: IFacetOption[];
  brands: IFacetOption[];
  priceCeiling: number; // right end of the price slider
}

interface INamed {
  _id: string;
  name: string;
}

const inPrice = (item: ICatalogItem, filters: IProductFilters) =>
  (!filters.minPrice || item.price >= filters.minPrice) &&
  (!filters.maxPrice || item.price <= filters.maxPrice) &&
  (!filters.onSale || item.onSale); // "On sale" narrows every count too

// Counts per id, then keeps an option if it has products OR is ticked
// (a ticked option must stay visible so it can be unticked)
const toOptions = (
  all: INamed[],
  items: ICatalogItem[],
  getId: (item: ICatalogItem) => string | undefined,
  selected: string[],
): IFacetOption[] => {
  const counts = new Map<string, number>();
  for (const item of items) {
    const id = getId(item);
    if (id) counts.set(id, (counts.get(id) ?? 0) + 1);
  }
  return all
    .map((option) => ({ ...option, count: counts.get(option._id) ?? 0 }))
    .filter((option) => option.count > 0 || selected.includes(option._id))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
};

export function getFacets(
  allItems: ICatalogItem[],
  filters: IProductFilters,
  categories: INamed[],
  brands: INamed[],
): IFacets {
  // A search narrows everything: only options that have matching products
  const catalog = allItems.filter((i) => matchesSearch(i.text, filters.q));
  const byCategory = (item: ICatalogItem) =>
    !filters.categories.length || filters.categories.includes(item.categoryId);
  const byBrand = (item: ICatalogItem) =>
    !filters.brands.length ||
    (item.brandId !== undefined && filters.brands.includes(item.brandId));

  // Category counts: brand + price applied, not category itself
  const forCategories = catalog.filter(
    (i) => byBrand(i) && inPrice(i, filters),
  );
  // Brand counts: category + price applied, not brand itself
  const forBrands = catalog.filter((i) => byCategory(i) && inPrice(i, filters));

  // Slider end: the most expensive product, rounded up to the next thousand
  // (from all products, so the slider doesn't jump while you search)
  const highest = Math.max(0, ...allItems.map((i) => i.price));
  const priceCeiling = highest ? Math.ceil(highest / 1000) * 1000 : 50000;

  return {
    categories: toOptions(
      categories,
      forCategories,
      (i) => i.categoryId,
      filters.categories,
    ),
    brands: toOptions(brands, forBrands, (i) => i.brandId, filters.brands),
    priceCeiling,
  };
}
