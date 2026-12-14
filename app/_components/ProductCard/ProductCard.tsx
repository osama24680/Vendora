"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Eye, ShoppingBag, Star } from "lucide-react";
import { AddButtonWishlist } from "../AddButtonWishlist";
import { IProduct } from "@/interfaces";
import { cn } from "@/lib/utils";
import CompareButton from "../Compare/CompareButton";
import { toCompareItem } from "../Compare/compareItem";
import { AddButton } from "../AddButtonCart";
import TryOnButton from "../FittingRoom/TryOnButton";
import PriceRadar from "./PriceRadar";
import QuickView from "./QuickView";

const actionClass =
  "flex size-8 items-center justify-center rounded-xl bg-white/95 text-gray-600 shadow-soft backdrop-blur-sm transition-all duration-200 hover:scale-110";

interface IProps {
  product: IProduct;
  inWishlist?: boolean; // the page passes it, so the heart starts filled
}

// The store's product card, used by every grid and row:
//  - the photo swaps to a second photo on hover (mouse only)
//  - the heart is always there; compare / try on / quick view slide in
//  - "Quick view" opens the product in a dialog, without leaving the page
//  - the discount is a clear badge, the rating shows its review count
//  - a full-width "Add to cart" button that's always visible
const ProductCard = ({ product, inWishlist = false }: IProps) => {
  const [quickView, setQuickView] = useState(false);

  const { priceAfterDiscount: salePrice, price } = product;
  const discount = salePrice ? Math.round((1 - salePrice / price) * 100) : 0;
  const href = `/products/${product._id}`;
  const inStock = product.quantity > 0;
  // A different photo to show on hover, if the item has one
  const second = product.images.find((src) => src !== product.imageCover);
  const reviews = product.ratingsQuantity;

  return (
    <article className="group relative flex h-full flex-col rounded-3xl bg-white p-2 ring-1 ring-gray-200/70 transition-all duration-300 hover:shadow-lift hover:ring-gray-300 motion-safe:hover:-translate-y-1">
      <div className="relative overflow-hidden rounded-2xl bg-gray-50">
        <Link
          href={href}
          data-magnet={JSON.stringify(toCompareItem(product))}
          className="relative block aspect-square pointer-fine:cursor-grab"
        >
          <Image
            src={product.imageCover}
            data-cart-image={product._id}
            alt={product.title}
            fill
            sizes="(min-width: 1280px) 20vw, (min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
            className={cn(
              "object-contain p-3 mix-blend-multiply transition-all duration-500 motion-safe:group-hover:scale-105",
              second && "pointer-fine:group-hover:opacity-0",
            )}
          />
          {second && (
            <Image
              src={second}
              alt=""
              aria-hidden="true"
              fill
              sizes="(min-width: 1280px) 20vw, (min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
              className="hidden object-contain p-3 opacity-0 mix-blend-multiply transition-all duration-500 pointer-fine:block pointer-fine:group-hover:opacity-100 motion-safe:pointer-fine:group-hover:scale-105"
            />
          )}
        </Link>

        {discount > 0 && (
          <PriceRadar discount={discount} className="absolute top-2.5 left-2.5" />
        )}

        <div className="absolute top-2.5 right-2.5 flex flex-col gap-1.5">
          {/* The heart: always visible */}
          <AddButtonWishlist
            type="button"
            title="Add to wishlist"
            ariaLabel={`Add ${product.title} to wishlist`}
            itemId={product._id}
            initialInWishlist={inWishlist}
            className={`${actionClass} hover:text-primary-500 [&:hover>svg]:fill-current`}
          />
          {/* The rest slide in on hover for mouse users, always shown on touch */}
          <div className="flex flex-col gap-1.5 transition-all duration-300 pointer-fine:translate-x-3 pointer-fine:opacity-0 pointer-fine:group-focus-within:translate-x-0 pointer-fine:group-focus-within:opacity-100 pointer-fine:group-hover:translate-x-0 pointer-fine:group-hover:opacity-100">
            <CompareButton
              item={toCompareItem(product)}
              className={`${actionClass} hover:text-iris-600 max-sm:hidden`}
            />
            {/* only shows on pieces that can go on the fitting-room mannequin */}
            <TryOnButton
              productId={product._id}
              title={product.title}
              image={product.imageCover}
              className={`${actionClass} hover:text-primary-600 max-sm:hidden`}
            />
            {/* on touch the quick view lives here (no hover bar) */}
            <button
              type="button"
              onClick={() => setQuickView(true)}
              title="Quick view"
              aria-label={`Quick view: ${product.title}`}
              className={`${actionClass} hover:text-gray-900 pointer-fine:hidden`}
            >
              <Eye className="size-4" />
            </button>
          </div>
        </div>

        {/* Quick view: a bar that rises from the bottom of the photo on hover */}
        <button
          type="button"
          onClick={() => setQuickView(true)}
          aria-label={`Quick view: ${product.title}`}
          className="absolute inset-x-2.5 bottom-2.5 hidden items-center justify-center gap-1.5 rounded-xl bg-white/95 py-2 text-xs font-semibold text-gray-900 shadow-soft backdrop-blur-sm transition-all duration-300 pointer-fine:flex pointer-fine:translate-y-3 pointer-fine:opacity-0 hover:bg-gray-900 hover:text-white pointer-fine:group-focus-within:translate-y-0 pointer-fine:group-focus-within:opacity-100 pointer-fine:group-hover:translate-y-0 pointer-fine:group-hover:opacity-100"
        >
          <Eye className="size-3.5" />
          Quick view
        </button>
      </div>

      <div className="flex flex-1 flex-col px-2 pt-3 pb-1 sm:px-3">
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <p className="hidden truncate text-xs font-medium text-gray-500 sm:block">
            {product.category.name}
          </p>
          <span
            className="flex shrink-0 items-center gap-1 text-xs text-gray-500"
            aria-label={`Rated ${product.ratingsAverage} out of 5 from ${reviews} ${reviews === 1 ? "review" : "reviews"}`}
          >
            <Star
              aria-hidden="true"
              className="size-3.5 fill-amber-400 text-amber-400"
            />
            <span aria-hidden="true" className="font-semibold text-gray-700">
              {product.ratingsAverage}
            </span>
            <span aria-hidden="true" className="text-gray-500">
              ({reviews})
            </span>
          </span>
        </div>
        <h3 className="text-sm font-medium text-gray-800 sm:text-[15px]">
          <Link
            href={href}
            title={product.title}
            className="line-clamp-2 bg-linear-to-r from-gray-900 to-gray-900 bg-size-[0%_1px] bg-left-bottom bg-no-repeat transition-[background-size] duration-500 group-hover:bg-size-[100%_1px]"
          >
            {product.title}
          </Link>
        </h3>

        <div className="mt-auto pt-3">
          <div className="mb-2.5 flex flex-wrap items-baseline gap-x-2">
            <span className="font-heading text-base font-bold text-gray-900 sm:text-lg">
              {salePrice ?? price}
              <span className="ml-1 text-xs font-semibold text-gray-500">
                EGP
              </span>
            </span>
            {salePrice && (
              <span className="text-xs text-gray-400 line-through">
                {price} EGP
              </span>
            )}
          </div>

          <AddButton
            type="button"
            title={inStock ? "Add to cart" : "Out of stock"}
            ariaLabel={`Add ${product.title} to cart`}
            productId={product._id}
            disabled={!inStock}
            className="flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-gray-900 text-sm font-semibold text-white transition-all duration-300 hover:bg-primary-600 hover:shadow-lg hover:shadow-primary-600/30 active:scale-[0.98] disabled:bg-gray-200 disabled:text-gray-500 aria-busy:opacity-80"
          >
            <ShoppingBag className="size-4" />
            {inStock ? "Add to cart" : "Out of stock"}
          </AddButton>
        </div>
      </div>

      {quickView && (
        <QuickView
          product={product}
          inWishlist={inWishlist}
          open={quickView}
          onClose={() => setQuickView(false)}
        />
      )}
    </article>
  );
};

export default ProductCard;
