import "./setupNetwork";
import { cacheLife } from "next/cache";
import { IProduct, IProductDetails } from "../interfaces/index";
import { baseURL } from "./constants";
import { cleanPrice } from "./cleanPrice";
import getProductDetails from "./productDetails.service";
import { matchesSearch } from "../app/products/filters";

// Every product in the store (56 right now). Cached, so it's only fetched once an hour.
// The search and the filter counts both work from this copy.
const fetchAllProducts = async (): Promise<IProduct[]> => {
  "use cache";
  cacheLife("hours");

  const products: IProduct[] = [];
  let page = 1;
  let numberOfPages = 1;
  // The API gives at most 50 per page, so walk all pages (56 products = 2 pages)
  do {
    const res = await fetch(`${baseURL}/api/v1/products?limit=50&page=${page}`);
    if (!res.ok) throw new Error(`Products request failed: ${res.status}`);
    const json = await res.json();
    products.push(...json.data.map(cleanPrice));
    numberOfPages = json.metadata.numberOfPages;
    page++;
  } while (page <= numberOfPages);

  return products;
};

const getAllProducts = async (): Promise<IProduct[]> => {
  try {
    return await fetchAllProducts();
  } catch {
    return [];
  }
};

// What the customer actually pays: the sale price if there is one.
// 1000 → 800 on sale counts as 800 for "Low to High" and the price filter.
const finalPrice = (product: IProduct) =>
  product.priceAfterDiscount ?? product.price;

const isOnSale = (p: IProduct) =>
  !!p.priceAfterDiscount && p.priceAfterDiscount < p.price;

// The words a search looks in: "Men's Running Shoes Nike Men's Fashion"
const searchText = (product: IProduct) =>
  [product.title, product.brand?.name, product.category?.name].join(" ");

// A light copy of the whole catalog: category, brand, price and search text.
// The filters use it to show only options that have products, with counts.
export interface ICatalogItem {
  categoryId: string;
  brandId?: string;
  price: number;
  onSale: boolean;
  text: string;
}

export const getCatalog = async (): Promise<ICatalogItem[]> =>
  (await getAllProducts()).map((product) => ({
    categoryId: product.category?._id,
    brandId: product.brand?._id,
    price: finalPrice(product), // same price the filter and sort use
    onSale: isOnSale(product),
    text: searchText(product),
  }));

// How many products one page of /products shows (4 rows of 5 on desktop)
export const PRODUCTS_PER_PAGE = 20;

export interface IProductsPage {
  products: IProduct[];
  total: number; // all matching products, on every page
  currentPage: number;
  numberOfPages: number;
}

interface IProductsPageParams {
  page: number;
  // All optional: leave everything out for all products
  q?: string; // search text
  categoryIds?: string[];
  brandIds?: string[];
  minPrice?: number;
  maxPrice?: number;
  sort?: string; // e.g. "price", "-price", "-sold"
  onSale?: boolean; // only products with a sale price
}

// Sorting in code, by the price the customer pays (sale price first)
const sorters: Record<string, (a: IProduct, b: IProduct) => number> = {
  price: (a, b) => finalPrice(a) - finalPrice(b),
  "-price": (a, b) => finalPrice(b) - finalPrice(a),
  "-ratingsAverage": (a, b) => b.ratingsAverage - a.ratingsAverage,
  "-sold": (a, b) => b.sold - a.sold,
  "-createdAt": (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt),
};

// One page of products, for the /products page.
// The API can't search and sorts/filters by the ORIGINAL price, so we filter,
// sort and paginate the cached copy of all products ourselves (56 items: instant).
export const getProductsPage = async ({
  q,
  page,
  categoryIds = [],
  brandIds = [],
  minPrice,
  maxPrice,
  sort,
  onSale,
}: IProductsPageParams): Promise<IProductsPage> => {
  const matches = (await getAllProducts()).filter(
    (p) =>
      matchesSearch(searchText(p), q) &&
      (!categoryIds.length || categoryIds.includes(p.category?._id)) &&
      (!brandIds.length || brandIds.includes(p.brand?._id)) &&
      (!minPrice || finalPrice(p) >= minPrice) &&
      (!maxPrice || finalPrice(p) <= maxPrice) &&
      (!onSale || isOnSale(p)),
  );
  // No sort ("Relevance") keeps the API's own order
  if (sort && sorters[sort]) matches.sort(sorters[sort]);

  const numberOfPages = Math.ceil(matches.length / PRODUCTS_PER_PAGE);
  const start = (page - 1) * PRODUCTS_PER_PAGE;
  return {
    products: matches.slice(start, start + PRODUCTS_PER_PAGE),
    total: matches.length,
    currentPage: page,
    numberOfPages,
  };
};

interface IProductsByCategoryProps {
  productId?: string;
  categoryID?: string;
}

// Products of one category: pass the categoryID directly,
// or a productId to use that product's category
export const getProductsByCategory = async ({
  productId,
  categoryID,
}: IProductsByCategoryProps): Promise<IProductDetails[]> => {
  const categoryId = productId
    ? (await getProductDetails(productId))?.category._id
    : categoryID;
  const res = await fetch(
    `${baseURL}/api/v1/products?category[in]=${categoryId}`,
  );
  if (!res.ok) throw new Error(` request failed: ${res.status}`);
  const data = await res.json();
  return data.data.map(cleanPrice);
};

// What the home hero shows for one category: its best seller and real stats
export interface IHeroPick {
  categoryId: string;
  /** 0 = the category's best seller, 1 = the runner-up, ... */
  rank: number;
  product: Pick<
    IProduct,
    "_id" | "title" | "imageCover" | "price" | "priceAfterDiscount"
  >;
  avgRating: number;
  count: number;
}

// For the home hero: the Nth best seller of a category, plus real stats
export const getHeroPicks = async (
  wanted: { categoryId: string; rank: number }[],
): Promise<IHeroPick[]> => {
  const all = await getAllProducts();
  return wanted.flatMap(({ categoryId, rank }) => {
    const items = all.filter((p) => p.category?._id === categoryId);
    // Same-name variants (the API has four "Woman Shawl"s) count once,
    // so slide 2 of a category shows a different product than slide 1
    const seen = new Set<string>();
    const distinct = [...items]
      .sort((a, b) => b.sold - a.sold)
      .filter((p) => !seen.has(p.title) && !!seen.add(p.title));
    const pick = distinct[rank];
    if (!pick) return [];
    const avg =
      items.reduce((sum, p) => sum + (p.ratingsAverage ?? 0), 0) / items.length;
    return [
      {
        categoryId,
        rank,
        product: {
          _id: pick._id,
          title: pick.title,
          imageCover: pick.imageCover,
          price: pick.price,
          priceAfterDiscount: pick.priceAfterDiscount,
        },
        avgRating: Math.round(avg * 10) / 10,
        count: items.length,
      },
    ];
  });
};

// ===== Home campaigns: each one is a real slice of the catalog =====
export type CampaignKey = "tech" | "fits" | "steals" | "essentials";
export interface ICampaignPick {
  products: Pick<IProduct, "_id" | "title" | "imageCover">[]; // up to 3
  count: number;
  categoryIds: string[];
  maxOff: number; // biggest discount in %, 0 when none
}

export const getCampaignPicks = async (): Promise<
  Record<CampaignKey, ICampaignPick>
> => {
  const all = await getAllProducts();
  const newest = (a: IProduct, b: IProduct) =>
    Date.parse(b.createdAt) - Date.parse(a.createdAt);
  const off = (p: IProduct) =>
    isOnSale(p) ? Math.round((1 - p.priceAfterDiscount! / p.price) * 100) : 0;
  const inCategories = (names: string[]) =>
    all.filter((p) => names.includes(p.category?.name?.trim().toLowerCase()));
  // Same-name variants count once in the preview
  const top3 = (items: IProduct[]) => {
    const seen = new Set<string>();
    return items
      .filter((p) => !seen.has(p.title) && !!seen.add(p.title))
      .slice(0, 3)
      .map(({ _id, title, imageCover }) => ({ _id, title, imageCover }));
  };
  const pick = (items: IProduct[], order: typeof newest): ICampaignPick => {
    const sorted = [...items].sort(order);
    return {
      products: top3(sorted),
      count: items.length,
      categoryIds: [...new Set(items.map((p) => p.category?._id))],
      maxOff: Math.max(0, ...items.map(off)),
    };
  };
  return {
    tech: pick(inCategories(["electronics"]), newest),
    fits: pick(inCategories(["men's fashion", "women's fashion"]), newest),
    steals: pick(all.filter(isOnSale), (a, b) => off(b) - off(a)),
    essentials: pick(all, (a, b) => b.sold - a.sold),
  };
};

// ===== Home product rows: Trending Now, New Arrivals, Handpicked For You =====
export interface IHomeRails {
  trending: IProduct[];
  newest: IProduct[];
  handpicked: IProduct[];
  /** true when Handpicked is built from the visitor's wishlist */
  personal: boolean;
}

const RAIL_SIZE = 8;

// Each row skips what an earlier row already shows, and same-name variants
// (the API has four "Woman Shawl"s) count once
export const getHomeRails = async (
  wishlistIds: string[] = [],
): Promise<IHomeRails> => {
  const all = await getAllProducts();
  const usedIds = new Set<string>();
  const usedTitles = new Set<string>();
  const take = (items: IProduct[]) => {
    const out: IProduct[] = [];
    for (const p of items) {
      if (out.length === RAIL_SIZE) break;
      if (usedIds.has(p._id) || usedTitles.has(p.title)) continue;
      usedIds.add(p._id);
      usedTitles.add(p.title);
      out.push(p);
    }
    return out;
  };
  // Trending: sold a lot, weighted a little by how well it's rated
  const heat = (p: IProduct) => p.sold * (0.6 + (p.ratingsAverage ?? 0) / 12.5);
  const trending = take([...all].sort((a, b) => heat(b) - heat(a)));
  const newest = take([...all].sort(sorters["-createdAt"]));

  // Handpicked: the categories in the visitor's wishlist (not the wishlisted
  // items themselves), best rated first; no wishlist: the best rated overall
  const liked = new Set(
    all.filter((p) => wishlistIds.includes(p._id)).map((p) => p.category?._id),
  );
  const rated = (a: IProduct, b: IProduct) =>
    b.ratingsAverage - a.ratingsAverage ||
    b.ratingsQuantity - a.ratingsQuantity;
  const pool = liked.size
    ? all.filter(
        (p) => liked.has(p.category?._id) && !wishlistIds.includes(p._id),
      )
    : all;
  let handpicked = take([...pool].sort(rated));
  const personal = liked.size > 0 && handpicked.length >= 4;
  // Too few to show from the wishlist's categories: fill from the rest
  if (handpicked.length < RAIL_SIZE)
    handpicked = [...handpicked, ...take([...all].sort(rated))].slice(
      0,
      RAIL_SIZE,
    );

  return { trending, newest, handpicked, personal };
};

// "Complete the look": two pieces that go with this one. Same department
// (fashion with fashion, tech with tech), a different kind of piece where
// possible (another subcategory or brand), best sellers first. One of each
// title, and never the item itself or another colour of it.
export const getCompleteTheLook = async (
  productId: string,
): Promise<IProduct[]> => {
  const all = await getAllProducts();
  const self = all.find((p) => p._id === productId);
  if (!self) return [];
  const subs = new Set(self.subcategory?.map((s) => s._id));
  const candidates = all.filter(
    (p) =>
      p.category?._id === self.category?._id &&
      p.title.trim() !== self.title.trim() &&
      p.quantity > 0,
  );
  const differs = (p: IProduct) =>
    (p.subcategory?.some((s) => !subs.has(s._id)) ? 2 : 0) +
    (p.brand?._id !== self.brand?._id ? 1 : 0);
  const ranked = candidates.sort(
    (a, b) => differs(b) - differs(a) || b.sold - a.sold,
  );
  const seen = new Set<string>();
  const picks: IProduct[] = [];
  for (const p of ranked) {
    if (picks.length === 2) break;
    if (seen.has(p.title)) continue;
    seen.add(p.title);
    picks.push(p);
  }
  return picks;
};
