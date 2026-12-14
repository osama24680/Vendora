"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ShoppingBag, Star, X } from "lucide-react";
import type { IProduct } from "@/interfaces";
import { cn } from "@/lib/utils";
import { AddButton } from "../AddButtonCart";
import { AddButtonWishlist } from "../AddButtonWishlist";
import DepthTilt from "./DepthTilt";

// A product's essentials in a dialog over the page: photos, price, rating,
// and Add to cart, without leaving the grid. Esc, the backdrop or
// the X close it.
const QuickView = ({
  product,
  inWishlist,
  open,
  onClose,
}: {
  product: IProduct;
  inWishlist: boolean;
  open: boolean;
  onClose: () => void;
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [shown, setShown] = useState(0);

  useEffect(() => {
    const d = dialogRef.current!;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const photos = [
    product.imageCover,
    ...product.images.filter((src) => src !== product.imageCover),
  ].slice(0, 6);
  const { priceAfterDiscount: sale, price } = product;
  const discount = sale ? Math.round((1 - sale / price) * 100) : 0;
  const href = `/products/${product._id}`;

  return (
    <dialog
      ref={dialogRef}
      aria-label={`Quick view: ${product.title}`}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose(); // backdrop
      }}
      className="m-auto w-[min(56rem,calc(100vw-2rem))] max-w-none overflow-visible bg-transparent p-0 backdrop:bg-gray-950/55 backdrop:backdrop-blur-sm open:motion-safe:animate-[fitting-in_.3s_ease-out]"
    >
      <div className="relative grid max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-3xl bg-white shadow-2xl md:grid-cols-2">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close quick view"
          className="absolute top-3 right-3 z-10 flex size-9 items-center justify-center rounded-full bg-white/90 text-gray-700 shadow ring-1 ring-gray-200 transition hover:bg-gray-900 hover:text-white"
        >
          <X className="size-4" />
        </button>

        {/* Photos: the big one and its thumbnails */}
        <div className="bg-gray-50 p-4 sm:p-6">
          <div className="relative aspect-square">
            <DepthTilt
              productId={product._id}
              src={product.imageCover}
              active={open && (photos[shown] ?? product.imageCover) === product.imageCover}
            >
              <Image
                key={photos[shown]}
                src={photos[shown] ?? product.imageCover}
                data-cart-image={product._id}
                alt={product.title}
                fill
                sizes="(min-width: 768px) 28rem, 90vw"
                className="object-contain mix-blend-multiply motion-safe:animate-[fitting-in_.25s_ease-out]"
              />
            </DepthTilt>
          </div>
          {photos.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto p-1">
              {photos.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setShown(i)}
                  aria-label={`Photo ${i + 1}`}
                  aria-pressed={i === shown}
                  className={cn(
                    "relative size-14 shrink-0 overflow-hidden rounded-xl bg-white ring-offset-1 transition",
                    i === shown
                      ? "ring-2 ring-gray-900"
                      : "ring-1 ring-gray-200 hover:ring-gray-400",
                  )}
                >
                  <Image
                    src={src}
                    alt=""
                    fill
                    sizes="56px"
                    className="object-contain p-1"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div className="flex flex-col p-6 sm:p-8">
          <p className="text-xs font-semibold tracking-[0.16em] text-gray-500 uppercase">
            {product.category?.name}
            {product.brand?.name ? ` · ${product.brand.name}` : ""}
          </p>
          <h2 className="mt-2 pr-8 text-2xl leading-tight font-bold text-gray-900">
            {product.title}
          </h2>

          <div className="mt-3 flex items-center gap-2 text-sm">
            <span className="flex items-center gap-0.5" aria-hidden="true">
              {[1, 2, 3, 4, 5].map((n) => (
                <Star
                  key={n}
                  className={cn(
                    "size-4",
                    n <= Math.round(product.ratingsAverage)
                      ? "fill-amber-400 text-amber-400"
                      : "fill-gray-200 text-gray-200",
                  )}
                />
              ))}
            </span>
            <span className="font-semibold text-gray-800">
              {product.ratingsAverage}
            </span>
            <span className="text-gray-500">
              ({product.ratingsQuantity}{" "}
              {product.ratingsQuantity === 1 ? "review" : "reviews"})
            </span>
          </div>

          <div className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="font-heading text-3xl font-bold text-gray-900">
              {sale ?? price}
              <span className="ml-1 text-sm font-semibold text-gray-500">
                EGP
              </span>
            </span>
            {sale && (
              <>
                <span className="text-gray-400 line-through">{price} EGP</span>
                <span className="rounded-lg bg-primary-500 px-2 py-1 text-xs font-bold text-white">
                  Save {discount}%
                </span>
              </>
            )}
          </div>

          <p className="mt-5 line-clamp-4 text-sm leading-relaxed text-gray-600">
            {product.description}
          </p>

          <div className="mt-auto flex gap-2 pt-6">
            <AddButton
              type="button"
              title="Add to cart"
              ariaLabel={`Add ${product.title} to cart`}
              productId={product._id}
              disabled={product.quantity <= 0}
              className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-gray-900 font-semibold text-white transition hover:bg-primary-600 hover:shadow-lg hover:shadow-primary-600/30 disabled:bg-gray-300"
            >
              <ShoppingBag className="size-4" />
              {product.quantity > 0 ? "Add to cart" : "Out of stock"}
            </AddButton>
            <AddButtonWishlist
              type="button"
              title="Add to wishlist"
              ariaLabel={`Add ${product.title} to wishlist`}
              itemId={product._id}
              initialInWishlist={inWishlist}
              className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-gray-200 text-gray-700 transition hover:border-primary-500 hover:text-primary-500"
            />
          </div>
          <Link
            href={href}
            className="group/full mt-4 inline-flex items-center gap-1.5 self-start text-sm font-semibold text-gray-800 underline-offset-4 hover:underline"
          >
            View full details
            <ArrowRight className="size-4 transition-transform group-hover/full:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </dialog>
  );
};

export default QuickView;
