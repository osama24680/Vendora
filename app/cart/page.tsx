import { Suspense } from "react";
import type { Metadata } from "next";
import { privatePage } from "@/app/seo";
import Image from "next/image";
import Link from "next/link";
import CheckoutSteps from "@/app/_components/Cart/CheckoutSteps";
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Lock,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Tag,
  Truck,
} from "lucide-react";
import { getCartItems } from "@/services/actions/cart.actions";
import CartQuantity from "../_components/Cart/CartQuantity";
import CartRemove from "../_components/Cart/CartRemove";
import ClearCart from "../_components/Cart/ClearCart";
import Loading from "../_components/Loading/Loading";
import NoItems from "../_components/NoItems/NoItems";

export const metadata: Metadata = {
  title: "Shopping Cart | Vendora",
  ...privatePage,
};

const FREE_SHIPPING_FROM = 500;

interface ICartItem {
  _id: string;
  count: number;
  price: number;
  product: {
    _id: string;
    title: string;
    imageCover: string;
    quantity: number; // stock
    category: { name: string };
  };
}

const formatPrice = (value: number) => value.toLocaleString();

// ===== One product card (Figma: image, title, category, SKU, price, stepper, total) =====
const CartItem = ({ item }: { item: ICartItem }) => {
  const { product, count, price } = item;
  const inStock = product.quantity > 0;
  const href = `/products/${product._id}`;

  return (
    <li className="group flex gap-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition-all duration-300 hover:border-primary-100 hover:shadow-md sm:gap-6 sm:p-5">
      <div className="relative shrink-0">
        <Link
          href={href}
          className="relative block size-24 overflow-hidden rounded-xl border border-gray-100 bg-white sm:size-28"
        >
          <Image
            src={product.imageCover}
            alt={product.title}
            fill
            sizes="112px"
            className="object-contain p-2 transition-transform duration-500 group-hover:scale-110"
          />
        </Link>
        {inStock && (
          <span className="absolute -bottom-2 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full bg-primary-600 px-2 py-0.5 text-[10px] font-medium whitespace-nowrap text-white shadow-sm">
            <Check className="size-2.5" aria-hidden="true" />
            In Stock
          </span>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <h2 className="font-semibold text-gray-800 sm:text-lg">
          <Link
            href={href}
            className="line-clamp-2 transition-colors hover:text-primary-700"
          >
            {product.title}
          </Link>
        </h2>

        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
          <span className="rounded-full bg-primary-50 px-2.5 py-1 font-medium text-primary-700">
            {product.category.name}
          </span>
          {/* Short readable code from the id, like the SKU in Figma */}
          <span className="text-gray-500">
            SKU: {product._id.slice(-6).toUpperCase()}
          </span>
        </div>

        <p className="mt-2 flex items-baseline gap-1.5">
          <span className="text-lg font-bold text-primary-600">
            {formatPrice(price)} EGP
          </span>
          <span className="text-xs text-gray-500">per unit</span>
        </p>

        <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-3">
          {/* key: a fresh stepper when the server sends a new count */}
          <CartQuantity
            key={count}
            productId={product._id}
            count={count}
            stock={product.quantity}
          />

          <div className="flex items-center gap-3">
            <div className="text-right">
              <span className="block text-xs text-gray-500">Total</span>
              <span className="text-xl font-bold text-gray-800">
                {formatPrice(price * count)}
              </span>
              <span className="ms-1 text-xs text-gray-500">EGP</span>
            </div>
            <CartRemove productId={product._id} title={product.title} />
          </div>
        </div>
      </div>
    </li>
  );
};

// ===== Order summary card (ink header, free shipping, totals, checkout) =====
const OrderSummary = ({
  itemsCount,
  subtotal,
}: {
  itemsCount: number;
  subtotal: number;
}) => {
  const freeShipping = subtotal >= FREE_SHIPPING_FROM;
  const missing = FREE_SHIPPING_FROM - subtotal;
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_FROM) * 100);

  return (
    <aside className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm lg:sticky lg:top-24">
      <div className="bg-gray-950 px-6 py-5 text-white">
        <h2 className="flex items-center gap-2 text-lg font-bold">
          <ShoppingBag className="size-5" aria-hidden="true" />
          Order Summary
        </h2>
        <p className="mt-0.5 text-sm text-white/80">
          {itemsCount} {itemsCount === 1 ? "item" : "items"} in your cart
        </p>
      </div>

      <div className="space-y-5 p-6">
        {/* Free shipping: a reward when reached, a progress bar until then */}
        <div className="flex items-center gap-3 rounded-xl bg-primary-50 p-4">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white text-primary-600 shadow-sm">
            <Truck className="size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            {freeShipping ? (
              <>
                <p className="font-semibold text-primary-700">Free Shipping!</p>
                <p className="text-sm text-primary-600">
                  You qualify for free delivery
                </p>
              </>
            ) : (
              <>
                <p className="text-sm font-medium text-gray-700">
                  Add{" "}
                  <span className="font-bold text-primary-700">
                    {formatPrice(missing)} EGP
                  </span>{" "}
                  for free shipping
                </p>
                <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-white">
                  <span
                    style={{ width: `${progress}%` }}
                    className="block h-full rounded-full bg-primary-500 transition-all duration-500"
                  />
                </span>
              </>
            )}
          </div>
        </div>

        <dl className="space-y-3 text-sm">
          <div className="flex justify-between text-gray-600">
            <dt>Subtotal</dt>
            <dd className="font-medium text-gray-800">
              {formatPrice(subtotal)} EGP
            </dd>
          </div>
          <div className="flex justify-between text-gray-600">
            <dt>Shipping</dt>
            <dd
              className={
                freeShipping
                  ? "font-semibold text-primary-600"
                  : "text-gray-500"
              }
            >
              {freeShipping ? "FREE" : "Calculated at checkout"}
            </dd>
          </div>
          <div className="flex items-baseline justify-between border-t border-dashed border-gray-200 pt-4">
            <dt className="font-semibold text-gray-800">Total</dt>
            <dd>
              <span className="text-2xl font-bold text-gray-900">
                {formatPrice(subtotal)}
              </span>
              <span className="ms-1 text-sm text-gray-500">EGP</span>
            </dd>
          </div>
        </dl>

        {/* Design only for now: the API has no promo codes */}
        <button
          type="button"
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-gray-300 py-3 text-sm text-gray-600 transition-colors hover:border-primary-400 hover:text-primary-700"
        >
          <Tag className="size-4" aria-hidden="true" />
          Apply Promo Code
        </button>

        <Link
          href="/checkout"
          className="group flex w-full items-center justify-center gap-2 rounded-xl bg-primary-600 py-3.5 font-semibold text-white shadow-lg shadow-primary-600/25 transition-all hover:-translate-y-0.5 hover:bg-primary-700 hover:shadow-xl hover:shadow-primary-600/30"
        >
          <Lock className="size-4 transition-transform group-hover:scale-110" />
          Secure Checkout
        </Link>

        <div className="flex items-center justify-center gap-4 text-xs text-gray-500">
          <span className="flex items-center gap-1">
            <ShieldCheck
              className="size-3.5 text-primary-600"
              aria-hidden="true"
            />
            Secure Payment
          </span>
          <span className="h-3 w-px bg-gray-200" />
          <span className="flex items-center gap-1">
            <Truck className="size-3.5 text-blue-500" aria-hidden="true" />
            Fast Delivery
          </span>
        </div>

        <Link
          href="/products"
          className="group flex items-center justify-center gap-1.5 text-sm font-medium text-primary-600 hover:text-primary-700"
        >
          <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
          Continue Shopping
        </Link>
      </div>
    </aside>
  );
};

// ===== Page =====
const RenderDesign = async () => {
  const { data, ok } = await getCartItems();
  // Not signed in, a failed request or an empty cart all end in the empty state
  const items: ICartItem[] = (ok && data?.data?.products) || [];
  const itemsCount: number = data?.numOfCartItems ?? items.length;
  const subtotal: number = data?.data?.totalCartPrice ?? 0;

  return (
    <main className="min-h-screen bg-gray-50/60">
      <div className="container mx-auto px-4 py-8">
        {/* Header (Figma: breadcrumb, green cart badge, title, items count) */}
        <nav
          aria-label="Breadcrumb"
          className="mb-4 flex items-center gap-2 text-sm text-gray-500"
        >
          <Link href="/" className="transition-colors hover:text-primary-600">
            Home
          </Link>
          <ChevronRight className="size-3.5" aria-hidden="true" />
          <span className="font-medium text-gray-800">Shopping Cart</span>
        </nav>
        <div className="mb-8 flex items-center gap-4">
          <span className="flex size-12 items-center justify-center rounded-xl bg-primary-600 text-white shadow-lg shadow-primary-600/25">
            <ShoppingCart className="size-6" aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-2xl font-bold text-gray-800 sm:text-3xl">
              Shopping Cart
            </h1>
            <p className="text-sm text-gray-500">
              You have{" "}
              <span className="font-semibold text-primary-600">
                {itemsCount} {itemsCount === 1 ? "item" : "items"}
              </span>{" "}
              in your cart
            </p>
          </div>
        </div>

        {!items.length ? (
          <NoItems
            icon={ShoppingCart}
            title="Your cart is empty"
            description="Looks like you haven't added anything yet. Great finds are waiting for you."
            action={{ label: "Start Shopping", href: "/products" }}
          />
        ) : (
          <>
            <CheckoutSteps current={0} />
            <div className="grid items-start gap-8 lg:grid-cols-[1fr_24rem]">
              <div>
                <ul className="space-y-4">
                  {items.map((item) => (
                    <CartItem key={item._id} item={item} />
                  ))}
                </ul>

                <div className="mt-6 flex items-center justify-between border-t border-gray-200 pt-5">
                  <Link
                    href="/products"
                    className="group flex items-center gap-1.5 text-sm font-medium text-primary-600 hover:text-primary-700"
                  >
                    <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
                    Continue Shopping
                  </Link>
                  <ClearCart />
                </div>
              </div>

              <OrderSummary itemsCount={itemsCount} subtotal={subtotal} />
            </div>
          </>
        )}
      </div>
    </main>
  );
};

const CartPage = () => {
  return (
    <Suspense
      fallback={<Loading label="Loading your cart" className="min-h-screen" />}
    >
      <RenderDesign />
    </Suspense>
  );
};

export default CartPage;
