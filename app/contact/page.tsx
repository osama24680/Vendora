import type { Metadata } from "next";
import Link from "next/link";
import { Clock, Headset, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import InfoPage from "../_components/InfoPage/InfoPage";
import { contact } from "@/lib/contact";
import { baseOpenGraph } from "../seo";

const description =
  "Call, WhatsApp or email the Vendora team about orders, delivery, returns or anything else.";

export const metadata: Metadata = {
  title: "Contact Us | Vendora",
  description,
  openGraph: { ...baseOpenGraph, title: "Contact Us | Vendora", description },
};

const channels = [
  {
    icon: Phone,
    label: "Call us",
    value: contact.phoneDisplay,
    href: contact.phoneHref,
    note: contact.hours,
    ltr: true,
  },
  {
    icon: MessageCircle,
    label: "WhatsApp",
    value: contact.phoneDisplay,
    href: contact.whatsappHref,
    note: "Usually replies within an hour",
    external: true,
    ltr: true,
  },
  {
    icon: Mail,
    label: "Email",
    value: contact.email,
    href: contact.emailHref,
    note: "We answer within one working day",
  },
  {
    icon: MapPin,
    label: "Based in",
    value: contact.city,
    note: "Online store, delivering across Egypt",
  },
];

export default function ContactPage() {
  return (
    <InfoPage
      title="Contact Us"
      intro="Questions about an order, a product or a return? We're happy to help."
      icon={Headset}
      current="/contact"
    >
      <ul className="not-prose grid gap-4 sm:grid-cols-2">
        {channels.map(({ icon: Icon, label, value, href, note, external, ltr }) => {
          const body = (
            <>
              <span className="mb-4 flex size-11 items-center justify-center rounded-xl bg-primary-50 text-primary-600 transition-transform duration-300 motion-safe:group-hover:-rotate-6 motion-safe:group-hover:scale-110">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <span className="block text-xs font-medium text-gray-500">
                {label}
              </span>
              <span
                className="mt-0.5 block truncate font-heading font-semibold text-gray-900"
                dir={ltr ? "ltr" : undefined}
              >
                {value}
              </span>
              <span className="mt-1 block text-sm text-gray-500">{note}</span>
            </>
          );
          const box =
            "group block h-full rounded-2xl border border-gray-200 p-5 transition-all duration-300";

          return (
            <li key={label} className="min-w-0">
              {href ? (
                <a
                  href={href}
                  {...(external
                    ? { target: "_blank", rel: "noopener noreferrer" }
                    : {})}
                  className={`not-prose ${box} hover:border-primary-200 hover:shadow-lift motion-safe:hover:-translate-y-1`}
                >
                  {body}
                </a>
              ) : (
                <div className={box}>{body}</div>
              )}
            </li>
          );
        })}
      </ul>

      <h2>Before you reach out</h2>
      <p>Many answers are only a click away:</p>
      <ul>
        <li>
          Where is my order? See <Link href="/track-order">Track Order</Link>.
        </li>
        <li>
          Delivery times and fees are on the{" "}
          <Link href="/shipping">Shipping Info</Link> page.
        </li>
        <li>
          Want to send something back? Read{" "}
          <Link href="/returns">Returns &amp; Refunds</Link>.
        </li>
        <li>
          Everything else is in the <Link href="/help">Help Center</Link>.
        </li>
      </ul>

      <p className="flex items-center gap-2 text-sm">
        <Clock className="size-4 text-primary-500" aria-hidden="true" />
        Working hours: {contact.hours} (Cairo time).
      </p>
    </InfoPage>
  );
}
