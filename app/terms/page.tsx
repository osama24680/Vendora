import type { Metadata } from "next";
import Link from "next/link";
import { FileText } from "lucide-react";
import InfoPage from "../_components/InfoPage/InfoPage";
import { contact } from "@/lib/contact";
import { baseOpenGraph } from "../seo";

const description =
  "The terms for using Vendora: your account, orders, prices, payment, delivery and returns.";

export const metadata: Metadata = {
  title: "Terms of Service | Vendora",
  description,
  openGraph: { ...baseOpenGraph, title: "Terms of Service | Vendora", description },
};

export default function TermsPage() {
  return (
    <InfoPage
      title="Terms of Service"
      intro="The simple rules for shopping with us."
      icon={FileText}
      current="/terms"
      updated="December 9, 2026"
    >
      <p>
        By creating an account or placing an order on Vendora you agree to
        these terms. Please read them along with our{" "}
        <Link href="/privacy">Privacy Policy</Link>.
      </p>

      <h2>1. Your account</h2>
      <ul>
        <li>Give us accurate details, especially your phone and address.</li>
        <li>Keep your password private. You&apos;re responsible for activity on your account.</li>
        <li>We may suspend accounts used for fraud or abuse.</li>
      </ul>

      <h2>2. Products and prices</h2>
      <ul>
        <li>All prices are in Egyptian pounds (EGP) and include VAT.</li>
        <li>
          We try to show every product accurately, but colours can look slightly
          different on your screen.
        </li>
        <li>
          If a price is clearly wrong, we&apos;ll contact you before shipping and
          you can cancel for free.
        </li>
      </ul>

      <h2>3. Orders and payment</h2>
      <p>
        An order is confirmed once you receive our confirmation. You can pay
        cash on delivery or by card through Stripe. We may cancel an order if
        an item is out of stock, and we&apos;ll refund anything you already paid.
      </p>

      <h2>4. Delivery</h2>
      <p>
        Delivery times are estimates. See <Link href="/shipping">Shipping Info</Link>{" "}
        for areas, times and fees.
      </p>

      <h2>5. Returns</h2>
      <p>
        You can return most items within 14 days. The full rules are on{" "}
        <Link href="/returns">Returns &amp; Refunds</Link>.
      </p>

      <h2>6. Changes to these terms</h2>
      <p>
        We may update these terms. The date at the top always shows the latest
        version, and changes never affect orders already placed.
      </p>

      <h2>7. Contact</h2>
      <p>
        Questions? Email <a href={contact.emailHref}>{contact.email}</a> or
        call{" "}
        <a href={contact.phoneHref} dir="ltr">
          {contact.phoneDisplay}
        </a>
        .
      </p>
    </InfoPage>
  );
}
