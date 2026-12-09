import type { Metadata } from "next";
import Link from "next/link";
import { RotateCcw } from "lucide-react";
import InfoPage from "../_components/InfoPage/InfoPage";
import { baseOpenGraph } from "../seo";

const description =
  "Return most items within 14 days of delivery. How to start a return and when you get your refund.";

export const metadata: Metadata = {
  title: "Returns & Refunds | Vendora",
  description,
  openGraph: {
    ...baseOpenGraph,
    title: "Returns & Refunds | Vendora",
    description,
  },
};

const steps = [
  {
    title: "Contact us",
    text: "Send your order number and the item you want to return within 14 days of delivery.",
  },
  {
    title: "Pack it",
    text: "Put the item back in its original packaging with all tags and accessories.",
  },
  {
    title: "Hand it over",
    text: "Our courier picks it up from your address, at no cost if the item is faulty.",
  },
  {
    title: "Get refunded",
    text: "Once we check the item, the refund reaches you in 5–10 working days.",
  },
];

export default function ReturnsPage() {
  return (
    <InfoPage
      title="Returns & Refunds"
      intro="Changed your mind? You have 14 days to send it back."
      icon={RotateCcw}
      current="/returns"
    >
      <h2>How to return an item</h2>
      <ol className="not-prose grid gap-4 sm:grid-cols-2">
        {steps.map((step, i) => (
          <li
            key={step.title}
            className="group rounded-2xl border border-gray-200 p-5 transition-all duration-300 hover:border-primary-200 hover:shadow-soft"
          >
            <span className="mb-3 flex size-9 items-center justify-center rounded-full bg-gray-950 font-heading text-sm font-bold text-white transition-colors duration-300 group-hover:bg-primary-500">
              {i + 1}
            </span>
            <p className="font-heading font-semibold text-gray-900">{step.title}</p>
            <p className="mt-1 text-sm text-gray-600">{step.text}</p>
          </li>
        ))}
      </ol>

      <h2>What can be returned</h2>
      <ul>
        <li>Items returned within 14 days of delivery.</li>
        <li>Unused, unwashed and in the original packaging, with tags on.</li>
        <li>Faulty or wrong items: always, and we cover the pickup.</li>
      </ul>

      <h3>What can&apos;t be returned</h3>
      <ul>
        <li>Underwear, socks and swimwear, for hygiene reasons.</li>
        <li>Opened beauty and personal-care products.</li>
        <li>Items damaged after delivery.</li>
      </ul>

      <h2>Refunds</h2>
      <p>
        Card payments go back to the same card. Cash-on-delivery orders are
        refunded by bank transfer or mobile wallet. Shipping fees are refunded
        only when the item was faulty or wrong.
      </p>
      <p>
        Ready to start? <Link href="/contact">Contact us</Link> with your order
        number.
      </p>
    </InfoPage>
  );
}
