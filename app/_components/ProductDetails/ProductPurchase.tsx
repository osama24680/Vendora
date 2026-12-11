"use client";
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { Check, Minus, Plus, Share2, ShoppingCart, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import { AddButton } from "../AddButtonCart";
import { AddButtonWishlist } from "../AddButtonWishlist";

interface IProps {
  title: string;
  unitPrice: number;
  stock: number;
  productId: string;
  initialInWishlist?: boolean;
}

const stepClass =
  "flex size-11 items-center justify-center text-gray-600 transition hover:bg-gray-100 hover:text-primary-600 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-gray-600";

const ProductPurchase = ({
  title,
  unitPrice,
  stock,
  productId,
  initialInWishlist = false,
}: IProps) => {
  const inStock = stock > 0;
  const [quantity, setQuantity] = useState(1);
  const [shared, setShared] = useState(false);
  // Phones: a bar with Add to cart sits at the bottom of the screen while
  // the page's own buttons are out of view (they're far down on a phone)
  const buttonsRef = useRef<HTMLDivElement>(null);
  const [buttonsInView, setButtonsInView] = useState(true);

  useEffect(() => {
    const io = new IntersectionObserver(([entry]) =>
      setButtonsInView(entry.isIntersecting),
    );
    io.observe(buttonsRef.current!);
    return () => io.disconnect();
  }, []);

  const handleInput = (e: ChangeEvent<HTMLInputElement>) => {
    const value = Math.floor(Number(e.target.value)) || 0;
    setQuantity(Math.min(Math.max(value, 0), stock));
  };

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
      } else {
        await navigator.clipboard.writeText(url);
        setShared(true);
        setTimeout(() => setShared(false), 2000);
      }
    } catch {}
  };

  const total = unitPrice * Math.max(quantity, 1);

  return (
    <>
      <div className="mb-6">
        <label
          htmlFor="quantity"
          className="mb-2 block text-sm font-medium text-gray-700"
        >
          Quantity
        </label>
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center overflow-hidden rounded-lg border-2 border-gray-200 transition-colors focus-within:border-primary-500">
            <button
              type="button"
              aria-label="Decrease quantity"
              disabled={!inStock || quantity <= 1}
              onClick={() => setQuantity(quantity - 1)}
              className={stepClass}
            >
              <Minus className="size-4" />
            </button>
            <input
              id="quantity"
              type="number"
              inputMode="numeric"
              min={1}
              max={stock}
              disabled={!inStock}
              value={quantity || ""}
              onChange={handleInput}
              onBlur={() => setQuantity(Math.max(quantity, 1))}
              className="w-14 bg-transparent text-center text-lg font-medium [appearance:textfield] focus:outline-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            />
            <button
              type="button"
              aria-label="Increase quantity"
              disabled={!inStock || quantity >= stock}
              onClick={() => setQuantity(quantity + 1)}
              className={stepClass}
            >
              <Plus className="size-4" />
            </button>
          </div>
          <span className="text-sm text-gray-500">{stock} available</span>
        </div>
      </div>

      <div className="mb-6 flex items-center justify-between gap-3 rounded-lg bg-gray-50 p-4">
        <span className="text-gray-600">Total Price:</span>
        <span
          aria-live="polite"
          className="text-2xl font-bold text-primary-600"
        >
          {total.toFixed(2)} EGP
        </span>
      </div>

      {/* TODO: connect cart, buy now and wishlist once auth and context exist */}
      <div ref={buttonsRef} className="mb-3 flex flex-col gap-3 sm:flex-row">
        <AddButton
          type="button"
          disabled={!inStock}
          title="Add to cart"
          ariaLabel={`Add ${quantity} to cart`}
          productId={productId}
          quantity={quantity}
          className="group flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary-600 px-6 py-3.5 font-medium text-white shadow-lg shadow-primary-600/25 transition-all hover:-translate-y-0.5 hover:bg-primary-700 hover:shadow-xl hover:shadow-primary-600/30 active:scale-[0.98] disabled:translate-y-0 disabled:cursor-not-allowed disabled:bg-gray-300 disabled:shadow-none"
        >
          <ShoppingCart className="size-5 transition-transform group-hover:-rotate-12" />
          Add to Cart
        </AddButton>
        <button
          type="button"
          disabled={!inStock}
          className="group flex flex-1 items-center justify-center gap-2 rounded-xl bg-gray-900 px-6 py-3.5 font-medium text-white transition-all hover:-translate-y-0.5 hover:bg-gray-800 hover:shadow-xl active:scale-[0.98] disabled:translate-y-0 disabled:cursor-not-allowed disabled:bg-gray-300"
        >
          <Zap className="size-5 transition-transform group-hover:scale-110 group-hover:fill-current" />
          Buy Now
        </button>
      </div>

      <div className="mb-6 flex gap-3">
        <AddButtonWishlist
          type="button"
          title="Wishlist"
          ariaLabel={`Add ${title} to wishlist`}
          itemId={productId}
          initialInWishlist={initialInWishlist}
          label={{ add: "Add to Wishlist", added: "In Your Wishlist" }}
          iconClassName="size-5 group-hover:scale-110 group-hover:fill-current"
          className="group flex flex-1 items-center justify-center gap-2 rounded-xl border-2 border-primary-200 px-4 py-3 font-medium text-primary-700 transition hover:border-primary-400 hover:bg-primary-50 aria-pressed:border-red-200 aria-pressed:bg-red-50 aria-pressed:text-red-600 aria-pressed:hover:border-red-300"
        />
        <button
          type="button"
          onClick={share}
          aria-label={shared ? "Link copied" : "Share this product"}
          title={shared ? "Link copied" : "Share"}
          className="rounded-xl border-2 border-gray-200 px-4 py-3 text-gray-700 transition hover:border-primary-300 hover:text-primary-600"
        >
          {shared ? (
            <Check className="size-5 text-primary-600" />
          ) : (
            <Share2 className="size-5" />
          )}
        </button>
      </div>

      {/* The sticky bar (phones and tablets only) */}
      <div
        aria-hidden={buttonsInView}
        inert={buttonsInView}
        className={cn(
          "fixed inset-x-3 bottom-3 z-30 flex items-center gap-3 rounded-2xl bg-white/95 p-2.5 pl-4 shadow-2xl ring-1 shadow-gray-900/15 ring-gray-200/80 backdrop-blur-md transition-all duration-300 lg:hidden",
          "mb-[env(safe-area-inset-bottom)]",
          buttonsInView
            ? "pointer-events-none translate-y-[calc(100%+1rem)] opacity-0"
            : "translate-y-0 opacity-100",
        )}
      >
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs text-gray-500">
            {quantity > 1 ? `${quantity} × ${unitPrice} EGP` : title}
          </p>
          <p className="font-heading text-lg leading-tight font-bold text-gray-900">
            {total.toFixed(0)}
            <span className="ml-1 text-xs font-semibold text-gray-500">
              EGP
            </span>
          </p>
        </div>
        <AddButton
          type="button"
          disabled={!inStock}
          title="Add to cart"
          ariaLabel={`Add ${quantity} to cart`}
          productId={productId}
          quantity={quantity}
          className="flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-primary-600 px-5 font-semibold text-white shadow-lg shadow-primary-600/25 transition active:scale-[0.98] disabled:bg-gray-300 disabled:shadow-none"
        >
          <ShoppingCart className="size-5" />
          {inStock ? "Add to Cart" : "Out of stock"}
        </AddButton>
      </div>
    </>
  );
};

export default ProductPurchase;
