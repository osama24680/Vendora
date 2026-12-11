import { Suspense } from "react";
import type { Metadata } from "next";
import { privatePage } from "@/app/seo";
import Link from "next/link";
import CheckoutSteps from "@/app/_components/Cart/CheckoutSteps";
import {
  ArrowLeft,
  ChevronRight,
  ClipboardList,
  ShoppingCart,
} from "lucide-react";
import { getCartItems } from "@/services/actions/cart.actions";
import { getSavedAddresses } from "@/services/actions/order.actions";
import Loading from "../_components/Loading/Loading";
import NoItems from "../_components/NoItems/NoItems";
import CheckoutForm, { type ISummaryItem } from "./CheckoutForm";

export const metadata: Metadata = {
  title: "Checkout | Vendora",
  ...privatePage,
};

interface ICartLine {
  count: number;
  price: number;
  product: { _id: string; title: string; imageCover: string };
}

const RenderDesign = async () => {
  // Both at the same time
  const [cart, addresses] = await Promise.all([
    getCartItems(),
    getSavedAddresses(),
  ]);
  const lines: ICartLine[] = (cart.ok && cart.data?.data?.products) || [];
  const cartId: string | undefined = cart.data?.cartId;

  // Only what the summary needs crosses to the client component
  const items: ISummaryItem[] = lines.map((line) => ({
    id: line.product._id,
    title: line.product.title,
    image: line.product.imageCover,
    count: line.count,
    price: line.price,
  }));
  const subtotal: number = cart.data?.data?.totalCartPrice ?? 0;

  return (
    <main className="min-h-screen bg-gray-50/60">
      <div className="container mx-auto px-4 py-8">
        <nav
          aria-label="Breadcrumb"
          className="mb-4 flex items-center gap-2 text-sm text-gray-500"
        >
          <Link href="/" className="transition-colors hover:text-primary-600">
            Home
          </Link>
          <ChevronRight className="size-3.5" aria-hidden="true" />
          <Link
            href="/cart"
            className="transition-colors hover:text-primary-600"
          >
            Cart
          </Link>
          <ChevronRight className="size-3.5" aria-hidden="true" />
          <span className="font-medium text-gray-800">Checkout</span>
        </nav>

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="flex size-12 items-center justify-center rounded-xl bg-primary-600 text-white shadow-lg shadow-primary-600/25">
              <ClipboardList className="size-6" aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-2xl font-bold text-gray-800 sm:text-3xl">
                Complete Your Order
              </h1>
              <p className="text-sm text-gray-500">
                Review your items and complete your purchase
              </p>
            </div>
          </div>
          <Link
            href="/cart"
            className="group flex items-center gap-1.5 text-sm font-medium text-primary-600 hover:text-primary-700"
          >
            <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
            Back to Cart
          </Link>
        </div>

        {!items.length || !cartId ? (
          <NoItems
            icon={ShoppingCart}
            title="Nothing to check out"
            description="Your cart is empty. Add some products first, then come back to place your order."
            action={{ label: "Start Shopping", href: "/products" }}
          />
        ) : (
          <>
            <CheckoutSteps current={1} />
            <CheckoutForm
              cartId={cartId}
              addresses={addresses}
              items={items}
              subtotal={subtotal}
            />
          </>
        )}
      </div>
    </main>
  );
};

const CheckoutPage = () => {
  return (
    <Suspense
      fallback={<Loading label="Preparing checkout" className="min-h-screen" />}
    >
      <RenderDesign />
    </Suspense>
  );
};

export default CheckoutPage;
