import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, MapPinned, PackageCheck, PackageOpen, Truck } from "lucide-react";
import InfoPage from "../_components/InfoPage/InfoPage";
import DeliveryMap from "../_components/DeliveryMap/DeliveryMap";
import { baseOpenGraph } from "../seo";

const description =
  "See where your Vendora order is: every order and its status is in your order history.";

export const metadata: Metadata = {
  title: "Track Order | Vendora",
  description,
  openGraph: { ...baseOpenGraph, title: "Track Order | Vendora", description },
};

const stages = [
  { icon: CheckCircle2, title: "Confirmed", text: "We received your order." },
  { icon: PackageOpen, title: "Preparing", text: "Your items are being packed." },
  { icon: Truck, title: "On the way", text: "The courier has your package." },
  { icon: PackageCheck, title: "Delivered", text: "Enjoy your new things!" },
];

export default function TrackOrderPage() {
  return (
    <InfoPage
      title="Track Order"
      intro="Every order you place, and where it is now, lives in your order history."
      icon={MapPinned}
      current="/track-order"
    >
      <div className="not-prose flex flex-col items-start gap-4 rounded-2xl bg-gray-950 p-6 text-white sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-heading text-lg font-semibold">Check your orders</p>
          <p className="mt-1 text-sm text-gray-400">
            Sign in to see the status and items of each order.
          </p>
        </div>
        <Link
          href="/allorders"
          className="group inline-flex shrink-0 items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-gray-900 transition-colors hover:bg-primary-500 hover:text-white"
        >
          Order History
          <ArrowRight
            className="size-4 transition-transform motion-safe:group-hover:translate-x-1"
            aria-hidden="true"
          />
        </Link>
      </div>

      <h2>How a parcel travels</h2>
      <DeliveryMap />

      <h2>What each status means</h2>
      <ol className="not-prose relative grid gap-6 sm:grid-cols-4 sm:gap-4">
        {/* Line linking the steps on wider screens */}
        <span
          aria-hidden="true"
          className="absolute top-5 right-[12.5%] left-[12.5%] hidden h-0.5 bg-linear-to-r from-primary-500 to-iris-500 sm:block"
        />
        {stages.map(({ icon: Icon, title, text }) => (
          <li key={title} className="group relative flex gap-4 sm:flex-col sm:items-center sm:text-center">
            <span className="relative flex size-10 shrink-0 items-center justify-center rounded-full bg-white text-primary-600 ring-2 ring-primary-200 transition-transform duration-300 motion-safe:group-hover:scale-110">
              <Icon className="size-5" aria-hidden="true" />
            </span>
            <span>
              <span className="block font-heading font-semibold text-gray-900">{title}</span>
              <span className="mt-0.5 block text-sm text-gray-600">{text}</span>
            </span>
          </li>
        ))}
      </ol>

      <h2>Order running late?</h2>
      <p>
        Check the delivery times on <Link href="/shipping">Shipping Info</Link>.
        If your order is past that window, <Link href="/contact">contact us</Link>{" "}
        with your order number and we&apos;ll chase it for you.
      </p>
    </InfoPage>
  );
}
