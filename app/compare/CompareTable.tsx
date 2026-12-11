"use client";
import Image from "next/image";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { Crown, GitCompareArrows, ShoppingCart, Trash2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { AddButton } from "../_components/AddButtonCart";
import Loading from "../_components/Loading/Loading";
import Rating from "../_components/Rating/Rating";
import { useCompare } from "../_components/Compare/CompareContext";
import type { ICompareItem } from "../_components/Compare/compareItem";

const finalPrice = (item: ICompareItem) =>
  item.priceAfterDiscount ?? item.price;
const discountOf = (item: ICompareItem) =>
  item.priceAfterDiscount
    ? Math.round((1 - item.priceAfterDiscount / item.price) * 100)
    : 0;

// One row per feature. `best` says which value wins, so we can crown it 👑
interface IRow {
  label: string;
  render: (item: ICompareItem) => React.ReactNode;
  score?: (item: ICompareItem) => number; // higher = better
}

const rows: IRow[] = [
  {
    label: "Price",
    render: (item) => (
      <div>
        <span className="text-lg font-bold text-gray-900">
          {finalPrice(item).toLocaleString()} EGP
        </span>
        {item.priceAfterDiscount && (
          <span className="ms-2 text-xs text-gray-500 line-through">
            {item.price.toLocaleString()}
          </span>
        )}
      </div>
    ),
    score: (item) => -finalPrice(item), // cheaper wins
  },
  {
    label: "Discount",
    render: (item) =>
      discountOf(item) ? (
        <span className="rounded-full bg-linear-to-r from-primary-700 to-primary-500 px-2.5 py-1 text-xs font-bold text-white">
          -{discountOf(item)}%
        </span>
      ) : (
        <span className="text-gray-500">—</span>
      ),
    score: discountOf,
  },
  {
    label: "Rating",
    render: (item) => (
      <div className="flex flex-wrap items-center gap-2">
        <Rating value={item.ratingsAverage} />
        <span className="text-xs text-gray-500">
          {item.ratingsAverage} ({item.ratingsQuantity})
        </span>
      </div>
    ),
    score: (item) => item.ratingsAverage,
  },
  {
    label: "Sold",
    render: (item) => `${item.sold.toLocaleString()} sold`,
    score: (item) => item.sold,
  },
  {
    label: "Stock",
    render: (item) =>
      item.quantity > 0 ? (
        <span className="text-primary-700">{item.quantity} in stock</span>
      ) : (
        <span className="text-red-500">Out of stock</span>
      ),
  },
  { label: "Brand", render: (item) => item.brand ?? "—" },
  { label: "Category", render: (item) => item.category ?? "—" },
];

// The ids that have the best score in a row (ties all win; no crown if all equal)
const winners = (items: ICompareItem[], score?: IRow["score"]) => {
  if (!score || items.length < 2) return new Set<string>();
  const scores = items.map(score);
  const best = Math.max(...scores);
  if (scores.every((s) => s === best)) return new Set<string>();
  return new Set(items.filter((_, i) => scores[i] === best).map((x) => x._id));
};

// false on the server and during hydration, true in the browser after that
const noop = () => () => {};
const useIsClient = () =>
  useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );

const CompareTable = () => {
  const { items, remove, clear } = useCompare();
  const isClient = useIsClient();

  // The list lives in localStorage: wait for the browser before deciding it's empty
  if (!isClient) return <Loading label="Loading your compare list" />;

  if (!items.length)
    return (
      <div className="mx-auto flex max-w-md flex-col items-center rounded-2xl bg-white px-6 py-20 text-center shadow-sm">
        <span className="mb-5 flex size-20 items-center justify-center rounded-full bg-primary-50 text-primary-600 motion-safe:animate-float">
          <GitCompareArrows className="size-9" aria-hidden="true" />
        </span>
        <h2 className="mb-2 text-2xl font-bold text-gray-800">
          Nothing to compare yet
        </h2>
        <p className="mb-6 text-gray-500">
          Tap the ⇄ button on any product card to add it here. You can compare
          up to 4 products side by side.
        </p>
        <Link
          href="/products"
          className="rounded-xl bg-primary-600 px-6 py-3 font-semibold text-white shadow-lg shadow-primary-600/25 transition-all hover:bg-primary-700 motion-safe:hover:-translate-y-0.5"
        >
          Browse Products
        </Link>
      </div>
    );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-gray-500">
          Comparing{" "}
          <span className="font-semibold text-gray-800">{items.length}</span>{" "}
          {items.length === 1 ? "product" : "products"}
          {items.length === 1 && " · add one more to compare"}
        </p>
        <button
          type="button"
          onClick={clear}
          className="group flex items-center gap-1.5 text-sm font-medium text-gray-500 transition-colors hover:text-red-500"
        >
          <Trash2
            className="size-4 transition-transform motion-safe:group-hover:rotate-12"
            aria-hidden="true"
          />
          Clear all
        </button>
      </div>

      {/* Wide table: scrolls sideways on small screens, first column stays put */}
      <div className="overflow-x-auto rounded-2xl border border-gray-100 bg-white shadow-sm">
        <table className="w-full min-w-[40rem] table-fixed border-collapse text-sm">
          <colgroup>
            <col className="w-32 sm:w-40" />
            {items.map((item) => (
              <col key={item._id} />
            ))}
          </colgroup>

          <thead>
            <tr>
              <th className="sticky left-0 z-10 bg-white p-4 text-left align-bottom text-xs font-semibold tracking-wide text-gray-500 uppercase">
                Product
              </th>
              {items.map((item, i) => (
                <th
                  key={item._id}
                  scope="col"
                  style={{ animationDelay: `${i * 80}ms` }}
                  className="border-l border-gray-100 p-4 text-left align-top font-normal motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-3 motion-safe:fill-mode-both"
                >
                  <div className="group relative">
                    <button
                      type="button"
                      onClick={() => remove(item._id)}
                      aria-label={`Remove ${item.title} from compare`}
                      className="absolute -top-1 -right-1 z-10 flex size-7 items-center justify-center rounded-full bg-gray-100 text-gray-500 transition-colors hover:bg-red-500 hover:text-white"
                    >
                      <X className="size-3.5" />
                    </button>
                    <Link
                      href={`/products/${item._id}`}
                      className="relative mb-3 block aspect-square overflow-hidden rounded-xl bg-gray-50"
                    >
                      <Image
                        src={item.imageCover}
                        data-cart-image={item._id}
                        alt={item.title}
                        fill
                        sizes="(min-width: 1024px) 20vw, 40vw"
                        className="object-contain p-2 transition-transform duration-500 motion-safe:group-hover:scale-105"
                      />
                    </Link>
                    <Link
                      href={`/products/${item._id}`}
                      title={item.title}
                      className="line-clamp-2 font-semibold text-gray-800 transition-colors hover:text-primary-600"
                    >
                      {item.title}
                    </Link>
                  </div>
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {rows.map((row) => {
              const best = winners(items, row.score);
              return (
                <tr
                  key={row.label}
                  className="group/row border-t border-gray-100"
                >
                  <th
                    scope="row"
                    className="sticky left-0 z-10 bg-white p-4 text-left font-semibold text-gray-500 transition-colors group-hover/row:bg-gray-50"
                  >
                    {row.label}
                  </th>
                  {items.map((item) => {
                    const isBest = best.has(item._id);
                    return (
                      <td
                        key={item._id}
                        className={cn(
                          "border-l border-gray-100 p-4 text-gray-700 transition-colors group-hover/row:bg-gray-50",
                          isBest &&
                            "bg-primary-50/60 group-hover/row:bg-primary-50",
                        )}
                      >
                        <div className="flex items-center gap-2">
                          <div className="min-w-0">{row.render(item)}</div>
                          {isBest && (
                            <span
                              title={`Best ${row.label.toLowerCase()}`}
                              className="ms-auto flex shrink-0 items-center gap-1 rounded-full bg-primary-600 px-2 py-0.5 text-[11px] font-bold text-white motion-safe:animate-in motion-safe:zoom-in-50"
                            >
                              <Crown className="size-3" aria-hidden="true" />
                              Best
                            </span>
                          )}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              );
            })}

            <tr className="border-t border-gray-100">
              <th scope="row" className="sticky left-0 z-10 bg-white p-4" />
              {items.map((item) => (
                <td key={item._id} className="border-l border-gray-100 p-4">
                  <AddButton
                    type="button"
                    title="Add to cart"
                    ariaLabel={`Add ${item.title} to cart`}
                    productId={item._id}
                    disabled={item.quantity === 0}
                    className="group flex w-full items-center justify-center gap-2 rounded-xl bg-primary-600 py-2.5 font-semibold text-white shadow-lg shadow-primary-600/20 transition-all hover:bg-primary-700 motion-safe:hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <ShoppingCart
                      className="size-4 transition-transform motion-safe:group-hover:-rotate-12"
                      aria-hidden="true"
                    />
                    Add to Cart
                  </AddButton>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CompareTable;
