import type { Metadata } from "next";
import Link from "next/link";
import { Truck } from "lucide-react";
import InfoPage from "../_components/InfoPage/InfoPage";
import { baseOpenGraph } from "../seo";

const description =
  "Vendora delivery times and fees across Egypt. Free shipping on orders over 500 EGP.";

export const metadata: Metadata = {
  title: "Shipping Info | Vendora",
  description,
  openGraph: { ...baseOpenGraph, title: "Shipping Info | Vendora", description },
};

const zones = [
  { area: "Cairo & Giza", time: "1–2 working days", fee: "40 EGP" },
  { area: "Alexandria & the Delta", time: "2–4 working days", fee: "55 EGP" },
  { area: "Canal cities & Sinai", time: "3–5 working days", fee: "65 EGP" },
  { area: "Upper Egypt", time: "3–6 working days", fee: "70 EGP" },
];

export default function ShippingPage() {
  return (
    <InfoPage
      title="Shipping Info"
      intro="Where we deliver, how long it takes and what it costs."
      icon={Truck}
      current="/shipping"
    >
      <div className="not-prose flex flex-col gap-1 rounded-2xl bg-linear-to-r from-primary-500 to-iris-500 p-5 text-white sm:flex-row sm:items-center sm:justify-between">
        <p className="font-heading text-lg font-semibold">
          Free shipping on orders over 500 EGP
        </p>
        <p className="text-sm text-white/85">Anywhere in Egypt</p>
      </div>

      <h2>Delivery times and fees</h2>
      <p>
        Times start when your order is confirmed. Orders placed after 4 PM or on
        Friday are prepared the next working day.
      </p>
      <div className="overflow-x-auto rounded-2xl border border-gray-200">
        <table className="w-full min-w-md text-left text-sm">
          <thead className="bg-gray-50 text-gray-900">
            <tr>
              <th scope="col" className="px-4 py-3 font-semibold">Area</th>
              <th scope="col" className="px-4 py-3 font-semibold">Delivery time</th>
              <th scope="col" className="px-4 py-3 font-semibold">Fee (under 500 EGP)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {zones.map((zone) => (
              <tr key={zone.area} className="transition-colors hover:bg-primary-50/40">
                <th scope="row" className="px-4 py-3 font-medium text-gray-900">
                  {zone.area}
                </th>
                <td className="px-4 py-3">{zone.time}</td>
                <td className="px-4 py-3">{zone.fee}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>How delivery works</h2>
      <ul>
        <li>You get a confirmation as soon as your order is placed.</li>
        <li>
          The courier calls you before arriving. Please keep your phone close.
        </li>
        <li>
          Paying cash? Have the exact amount ready if you can. You can check the
          package before paying.
        </li>
        <li>
          If we can&apos;t reach you after two tries, the order comes back to us
          and we&apos;ll contact you to arrange a new date.
        </li>
      </ul>

      <h2>Questions</h2>
      <p>
        Follow your order on <Link href="/track-order">Track Order</Link>, or{" "}
        <Link href="/contact">contact us</Link> if something looks wrong.
      </p>
    </InfoPage>
  );
}
