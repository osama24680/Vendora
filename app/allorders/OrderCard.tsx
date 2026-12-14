"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Banknote,
  CalendarDays,
  ChevronDown,
  CircleCheck,
  Clock,
  CreditCard,
  MapPin,
  Package,
  Phone,
  Receipt,
  Truck,
} from "lucide-react";
import type { IOrder } from "@/services/actions/order.actions";
import { cn } from "@/lib/utils";
import DeliveryMap, { findCity } from "../_components/DeliveryMap/DeliveryMap";

// Delivered → green, paid online (on its way) → blue, cash not delivered → amber
const getStatus = (order: IOrder) => {
  if (order.isDelivered)
    return {
      label: "Delivered",
      Icon: CircleCheck,
      className: "bg-primary-50 text-primary-700",
    };
  if (order.isPaid)
    return {
      label: "On the way",
      Icon: Truck,
      className: "bg-blue-50 text-blue-700",
    };
  return {
    label: "Processing",
    Icon: Clock,
    className: "bg-amber-50 text-amber-700",
  };
};

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

interface IProps {
  order: IOrder;
  defaultOpen?: boolean;
}

const OrderCard = ({ order, defaultOpen = false }: IProps) => {
  const [open, setOpen] = useState(defaultOpen);
  const status = getStatus(order);
  const city = findCity(order.shippingAddress?.city);
  const items = order.cartItems;
  const itemsCount = items.reduce((sum, item) => sum + item.count, 0);
  const subtotal = order.totalOrderPrice - (order.shippingPrice ?? 0);
  const isCard = order.paymentMethodType === "card";
  const detailsId = `order-${order._id}`;

  return (
    <article
      className={cn(
        "overflow-hidden rounded-2xl border bg-white shadow-sm transition-all duration-300",
        open
          ? "border-primary-200 shadow-md"
          : "border-gray-100 hover:-translate-y-0.5 hover:border-primary-100 hover:shadow-md",
      )}
    >
      {/* ===== Summary row ===== */}
      <div className="flex gap-4 p-4 sm:gap-5 sm:p-5">
        <div className="relative shrink-0">
          <span className="relative block size-20 overflow-hidden rounded-xl border border-gray-100 bg-white sm:size-24">
            <Image
              src={items[0]?.product.imageCover}
              alt=""
              fill
              sizes="96px"
              className="object-contain p-2"
            />
          </span>
          {/* "+3": how many other products are in this order */}
          {items.length > 1 && (
            <span className="absolute -top-2 -right-2 flex size-7 items-center justify-center rounded-full bg-gray-900 text-xs font-bold text-white ring-2 ring-white">
              +{items.length - 1}
            </span>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium",
              status.className,
            )}
          >
            <status.Icon className="size-3.5" aria-hidden="true" />
            {status.label}
          </span>

          <h2 className="mt-1.5 text-lg font-bold text-gray-800">
            <span className="text-gray-500">#</span> {order.id}
          </h2>

          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500">
            <span className="flex items-center gap-1">
              <CalendarDays className="size-3.5" aria-hidden="true" />
              {formatDate(order.createdAt)}
            </span>
            <span className="flex items-center gap-1">
              <Package className="size-3.5" aria-hidden="true" />
              {itemsCount} {itemsCount === 1 ? "item" : "items"}
            </span>
            {order.shippingAddress?.city && (
              <span className="flex items-center gap-1">
                <MapPin className="size-3.5" aria-hidden="true" />
                {order.shippingAddress.city}
              </span>
            )}
          </p>

          <p className="mt-2">
            <span className="text-2xl font-bold text-gray-900">
              {order.totalOrderPrice.toLocaleString()}
            </span>
            <span className="ms-1 text-sm text-gray-500">EGP</span>
          </p>
        </div>

        <div className="flex shrink-0 flex-col items-end justify-between gap-3">
          <span
            title={isCard ? "Paid by card" : "Cash on delivery"}
            className={cn(
              "flex size-9 items-center justify-center rounded-lg",
              isCard
                ? "bg-purple-50 text-purple-600"
                : "bg-gray-100 text-gray-500",
            )}
          >
            {isCard ? (
              <CreditCard className="size-4" aria-label="Paid by card" />
            ) : (
              <Banknote className="size-4" aria-label="Cash on delivery" />
            )}
          </span>

          <button
            type="button"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-controls={detailsId}
            className={cn(
              "flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium transition-all",
              open
                ? "bg-primary-600 text-white shadow-md shadow-primary-600/25 hover:bg-primary-700"
                : "border border-gray-200 text-gray-700 hover:border-primary-300 hover:text-primary-700",
            )}
          >
            {open ? "Hide" : "Details"}
            <ChevronDown
              className={cn(
                "size-4 transition-transform duration-300",
                open && "rotate-180",
              )}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      {/* ===== Details (slides open: grid rows 0fr → 1fr) ===== */}
      <div
        id={detailsId}
        className={cn(
          "grid transition-[grid-template-rows] duration-300 ease-out",
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
        )}
      >
        <div className="overflow-hidden">
          <div className="space-y-4 border-t border-gray-100 bg-gray-50/60 p-4 sm:p-5">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-gray-700">
              <Receipt className="size-4 text-primary-600" aria-hidden="true" />
              Order Items
            </h3>

            <ul className="space-y-2">
              {items.map((item) => (
                <li
                  key={item._id}
                  className="flex items-center gap-3 rounded-xl bg-white p-3 shadow-sm"
                >
                  <span className="relative size-12 shrink-0 overflow-hidden rounded-lg border border-gray-100">
                    <Image
                      src={item.product.imageCover}
                      alt=""
                      fill
                      sizes="48px"
                      className="object-contain p-1"
                    />
                  </span>
                  <span className="min-w-0 flex-1">
                    <Link
                      href={`/products/${item.product._id}`}
                      className="line-clamp-1 text-sm font-medium text-gray-800 hover:text-primary-700"
                    >
                      {item.product.title}
                    </Link>
                    <span className="text-xs text-gray-500">
                      {item.count} × {item.price.toLocaleString()} EGP
                    </span>
                  </span>
                  <span className="text-right">
                    <span className="block font-bold text-gray-800">
                      {(item.count * item.price).toLocaleString()}
                    </span>
                    <span className="text-xs text-gray-500">EGP</span>
                  </span>
                </li>
              ))}
            </ul>

            {/* Where the parcel is now, when we know the city on the map */}
            {city && (
              <DeliveryMap
                initialCity={city.name}
                progress={order.isDelivered ? 1 : 0.65}
                className="mb-4"
              />
            )}

            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-xl bg-white p-4 shadow-sm">
                <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-700">
                  <span className="flex size-6 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                    <MapPin className="size-3.5" aria-hidden="true" />
                  </span>
                  Delivery Address
                </h3>
                <p className="font-medium text-gray-800">
                  {order.shippingAddress?.city ?? "—"}
                </p>
                <p className="text-sm text-gray-500">
                  {order.shippingAddress?.details}
                </p>
                {order.shippingAddress?.phone && (
                  <p className="mt-2 flex items-center gap-1.5 text-sm text-gray-500">
                    <Phone className="size-3.5" aria-hidden="true" />
                    {order.shippingAddress.phone}
                  </p>
                )}
              </div>

              <div className="rounded-xl bg-amber-50 p-4 ring-1 ring-amber-100">
                <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-700">
                  <span className="flex size-6 items-center justify-center rounded-full bg-amber-400 text-white">
                    <Receipt className="size-3.5" aria-hidden="true" />
                  </span>
                  Order Summary
                </h3>
                <dl className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-gray-600">
                    <dt>Subtotal</dt>
                    <dd>{subtotal.toLocaleString()} EGP</dd>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <dt>Shipping</dt>
                    <dd>
                      {order.shippingPrice
                        ? `${order.shippingPrice.toLocaleString()} EGP`
                        : "Free"}
                    </dd>
                  </div>
                  <div className="flex justify-between border-t border-amber-200 pt-2 font-semibold text-gray-900">
                    <dt>Total</dt>
                    <dd>{order.totalOrderPrice.toLocaleString()} EGP</dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
};

export default OrderCard;
