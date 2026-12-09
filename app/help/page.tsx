import type { Metadata } from "next";
import Link from "next/link";
import { ChevronDown, LifeBuoy } from "lucide-react";
import InfoPage from "../_components/InfoPage/InfoPage";
import { contact } from "@/lib/contact";
import { baseOpenGraph } from "../seo";

const description =
  "Answers to common questions about ordering, payment, delivery, returns and your Vendora account.";

export const metadata: Metadata = {
  title: "Help Center | Vendora",
  description,
  openGraph: { ...baseOpenGraph, title: "Help Center | Vendora", description },
};

const sections = [
  {
    title: "Orders & payment",
    faqs: [
      {
        q: "How do I place an order?",
        a: "Add products to your cart, open the cart and press Checkout. Enter your delivery address, choose how to pay and confirm.",
      },
      {
        q: "Which payment methods do you accept?",
        a: "Cash on delivery, or pay online by card (Visa or Mastercard) through our secure payment page.",
      },
      {
        q: "Do I need an account to order?",
        a: "Yes. An account keeps your cart, wishlist, addresses and order history in one place. Signing up takes under a minute.",
      },
      {
        q: "Can I change or cancel an order?",
        a: "Contact us as soon as possible. We can change or cancel an order until it leaves our warehouse.",
      },
    ],
  },
  {
    title: "Delivery",
    faqs: [
      {
        q: "How long does delivery take?",
        a: "1–2 working days in Cairo and Giza, 2–4 in Alexandria and the Delta, and 3–6 for Upper Egypt and the Canal cities.",
      },
      {
        q: "How much is shipping?",
        a: "Free on orders over 500 EGP. Below that, a flat fee depending on your area. See Shipping Info for details.",
      },
    ],
  },
  {
    title: "Returns",
    faqs: [
      {
        q: "Can I return a product?",
        a: "Yes, within 14 days of delivery, unused and in its original packaging. See Returns & Refunds.",
      },
      {
        q: "When do I get my money back?",
        a: "Within 5–10 working days after we receive and check the item, to the same payment method.",
      },
    ],
  },
  {
    title: "Your account",
    faqs: [
      {
        q: "I forgot my password",
        a: "Use “Forgot password?” on the sign-in page. We'll email you a code to set a new one.",
      },
      {
        q: "How do I save more than one address?",
        a: "Go to My Account → Addresses. You can add several and choose one at checkout.",
      },
    ],
  },
];

export default function HelpPage() {
  return (
    <InfoPage
      title="Help Center"
      intro="Quick answers to the questions we hear most."
      icon={LifeBuoy}
      current="/help"
    >
      {sections.map((section) => (
        <section key={section.title}>
          <h2>{section.title}</h2>
          <div className="mt-4 space-y-3">
            {section.faqs.map((faq) => (
              <details
                key={faq.q}
                className="group rounded-2xl border border-gray-200 transition-colors open:border-primary-200 open:bg-primary-50/40 hover:border-gray-300"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-4 font-semibold text-gray-900 [&::-webkit-details-marker]:hidden">
                  {faq.q}
                  <ChevronDown
                    className="size-4 shrink-0 text-gray-500 transition-transform duration-300 group-open:rotate-180 group-open:text-primary-600"
                    aria-hidden="true"
                  />
                </summary>
                <p className="px-4 pb-4 text-gray-600">{faq.a}</p>
              </details>
            ))}
          </div>
        </section>
      ))}

      <h2>Didn&apos;t find your answer?</h2>
      <p>
        <Link href="/contact">Contact us</Link> or call{" "}
        <a href={contact.phoneHref} dir="ltr">
          {contact.phoneDisplay}
        </a>
        . We&apos;re available {contact.hours}.
      </p>
    </InfoPage>
  );
}
