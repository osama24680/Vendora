import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import InfoPage from "../_components/InfoPage/InfoPage";
import { contact } from "@/lib/contact";
import { baseOpenGraph } from "../seo";

const description =
  "What personal data Vendora collects, why, who it is shared with and the choices you have.";

export const metadata: Metadata = {
  title: "Privacy Policy | Vendora",
  description,
  openGraph: { ...baseOpenGraph, title: "Privacy Policy | Vendora", description },
};

export default function PrivacyPage() {
  return (
    <InfoPage
      title="Privacy Policy"
      intro="What we collect, why we need it, and how you stay in control."
      icon={ShieldCheck}
      current="/privacy"
      updated="December 9, 2026"
    >
      <h2>What we collect</h2>
      <ul>
        <li>
          <strong>Account details:</strong> your name, email address, phone
          number and password (stored encrypted, never visible to us).
        </li>
        <li>
          <strong>Delivery addresses</strong> you save in your account.
        </li>
        <li>
          <strong>Shopping activity:</strong> your cart, wishlist and order
          history.
        </li>
      </ul>
      <p>
        We never see or store your card number. Card payments are handled
        entirely by our payment provider, Stripe.
      </p>

      <h2>Why we use it</h2>
      <ul>
        <li>To create your account and keep you signed in.</li>
        <li>To prepare, deliver and support your orders.</li>
        <li>To reset your password when you ask us to.</li>
      </ul>
      <p>We don&apos;t sell your data, and we don&apos;t send marketing you didn&apos;t ask for.</p>

      <h2>Who we share it with</h2>
      <ul>
        <li>
          <strong>Our store platform,</strong> which stores your account, cart
          and orders.
        </li>
        <li>
          <strong>Stripe,</strong> only when you choose to pay by card.
        </li>
        <li>
          <strong>Delivery partners,</strong> who get your name, phone and
          address for your order only.
        </li>
      </ul>

      <h2>Cookies</h2>
      <p>
        We use only the cookies the site needs to work, such as keeping you
        signed in. Details are in our <Link href="/cookies">Cookie Policy</Link>.
      </p>

      <h2>Your choices</h2>
      <ul>
        <li>See and edit your details any time in My Account.</li>
        <li>Delete saved addresses whenever you like.</li>
        <li>Ask us to delete your account and the data linked to it.</li>
      </ul>

      <h2>Contact</h2>
      <p>
        Questions about your data? Email{" "}
        <a href={contact.emailHref}>{contact.email}</a>.
      </p>
    </InfoPage>
  );
}
