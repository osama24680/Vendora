// The product filters live in the URL, so refresh, back and shared links keep them:
// /products?category=a&category=b&brand=x&minPrice=100&maxPrice=500&sort=-price&page=2
// This file turns that URL into an object and back. No server or browser code,
// so both the page (server) and the sidebar (client) use it.

export interface IProductFilters {
  q?: string; // search text from the navbar (?q=)
  categories: string[];
  brands: string[];
  minPrice?: number;
  maxPrice?: number;
  sort?: string;
  onSale?: true; // ?sale=1: only discounted products
  page: number;
  view?: "list"; // grid is the default, so only list goes in the URL
}

export type RawSearchParams = Record<string, string | string[] | undefined>;

export const sortOptions = [
  { value: "", label: "Relevance" },
  { value: "price", label: "Price: Low to High" },
  { value: "-price", label: "Price: High to Low" },
  { value: "-ratingsAverage", label: "Top Rated" },
  { value: "-sold", label: "Best Selling" },
  { value: "-createdAt", label: "Newest" },
];

// ?category=a&category=b comes as ["a","b"], ?category=a as "a": always an array
const toArray = (value: string | string[] | undefined) =>
  value === undefined ? [] : Array.isArray(value) ? value : [value];

// Anything that isn't a positive number is ignored
const toPrice = (value: string | string[] | undefined) => {
  const number = Number(toArray(value)[0]);
  return Number.isFinite(number) && number > 0 ? number : undefined;
};

export function parseFilters(params: RawSearchParams): IProductFilters {
  const page = Number(toArray(params.page)[0]);
  const sort = toArray(params.sort)[0];
  const q = toArray(params.q)[0]?.trim().slice(0, 100);
  return {
    q: q || undefined,
    categories: toArray(params.category),
    brands: toArray(params.brand),
    minPrice: toPrice(params.minPrice),
    maxPrice: toPrice(params.maxPrice),
    // only sorts we offer, so the URL can't send anything else to the API
    sort: sortOptions.some((o) => o.value && o.value === sort)
      ? sort
      : undefined,
    onSale: toArray(params.sale)[0] === "1" ? true : undefined,
    page: Number.isInteger(page) && page >= 1 ? page : 1,
    view: toArray(params.view)[0] === "list" ? "list" : undefined,
  };
}

// Builds the /products link for a set of filters (page 1 has no ?page=)
export function filtersToHref(
  filters: IProductFilters,
  basePath = "/products", // the home page passes "/"
) {
  const query = new URLSearchParams();
  if (filters.q) query.set("q", filters.q);
  filters.categories.forEach((id) => query.append("category", id));
  filters.brands.forEach((id) => query.append("brand", id));
  if (filters.minPrice) query.set("minPrice", String(filters.minPrice));
  if (filters.maxPrice) query.set("maxPrice", String(filters.maxPrice));
  if (filters.onSale) query.set("sale", "1");
  if (filters.sort) query.set("sort", filters.sort);
  if (filters.page > 1) query.set("page", String(filters.page));
  if (filters.view) query.set("view", filters.view);
  const queryString = query.toString();
  return queryString ? `${basePath}?${queryString}` : basePath;
}

export const hasActiveFilters = (filters: IProductFilters) =>
  Boolean(filters.q) ||
  filters.categories.length > 0 ||
  filters.brands.length > 0 ||
  Boolean(filters.minPrice || filters.maxPrice) ||
  Boolean(filters.onSale);

// The API's keyword search is broken, so we search in code.
// Every word must appear somewhere in the text (title + brand + category):
// "men shoes" matches "Men's Running Shoes", case doesn't matter.
export const matchesSearch = (text: string, q?: string) => {
  if (!q) return true;
  const haystack = text.toLowerCase();
  return q
    .toLowerCase()
    .split(/\s+/)
    .every((word) => haystack.includes(word));
};
