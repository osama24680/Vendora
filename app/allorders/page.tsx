import { Suspense } from "react";
import type { Metadata } from "next";
import { privatePage } from "@/app/seo";
import Link from "next/link";
import { ChevronRight, Package, ShoppingBag } from "lucide-react";
import { getUserOrders } from "@/services/actions/order.actions";
import Loading from "../_components/Loading/Loading";
import NoItems from "../_components/NoItems/NoItems";
import OrderCard from "./OrderCard";
import OrderStory from "../_components/OrderStory/OrderStory";

export const metadata: Metadata = {
  title: "My Orders | Vendora",
  ...privatePage,
};

// This is also where Stripe sends the user back after paying online
const RenderDesign = async () => {
  const orders = await getUserOrders();
  const count = orders.length;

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
          <span className="font-medium text-gray-800">My Orders</span>
        </nav>

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="flex size-12 items-center justify-center rounded-xl bg-primary-600 text-white shadow-lg shadow-primary-600/25">
              <Package className="size-6" aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-2xl font-bold text-gray-800 sm:text-3xl">
                My Orders
              </h1>
              <p className="text-sm text-gray-500">
                Track and manage your {count} {count === 1 ? "order" : "orders"}
              </p>
            </div>
          </div>
          <Link
            href="/products"
            className="group flex items-center gap-1.5 text-sm font-medium text-primary-600 hover:text-primary-700"
          >
            <ShoppingBag className="size-4 transition-transform group-hover:-rotate-12" />
            Continue Shopping
          </Link>
        </div>

        <OrderStory order={orders[0]} />

        {!count ? (
          <NoItems
            icon={Package}
            title="No orders yet"
            description="When you place an order it will show up here, so you can follow it until it reaches your door."
            action={{ label: "Start Shopping", href: "/products" }}
          />
        ) : (
          <ul className="space-y-4">
            {orders.map((order, i) => (
              <li key={order._id}>
                {/* The newest order opens by default, like in Figma */}
                <OrderCard order={order} defaultOpen={i === 0} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
};

const OrdersPage = () => {
  return (
    <Suspense
      fallback={
        <Loading label="Loading your orders" className="min-h-screen" />
      }
    >
      <RenderDesign />
    </Suspense>
  );
};

export default OrdersPage;
