import type { Metadata } from "next";
import Link from "next/link";
import { Cookie } from "lucide-react";
import InfoPage from "../_components/InfoPage/InfoPage";
import { baseOpenGraph } from "../seo";

const description =
  "Vendora uses only the cookies it needs to work: no advertising or tracking cookies.";

export const metadata: Metadata = {
  title: "Cookie Policy | Vendora",
  description,
  openGraph: { ...baseOpenGraph, title: "Cookie Policy | Vendora", description },
};

const stored = [
  {
    name: "Session",
    what: "Keeps you signed in and links your cart, wishlist and orders to you.",
    kind: "Cookie",
    lasts: "Until you sign out (up to 30 days)",
  },
  {
    name: "Security (CSRF)",
    what: "Protects your sign-in from forged requests.",
    kind: "Cookie",
    lasts: "Browser session",
  },
  {
    name: "Compare list",
    what: "Remembers up to 4 products you're comparing.",
    kind: "Local storage",
    lasts: "Until you clear it",
  },
];

export default function CookiesPage() {
  return (
    <InfoPage
      title="Cookie Policy"
      intro="Short version: only what the site needs to work. No ads, no tracking."
      icon={Cookie}
      current="/cookies"
      updated="December 9, 2026"
    >
      <h2>What we store on your device</h2>
      <ul className="not-prose grid gap-3">
        {stored.map((item) => (
          <li
            key={item.name}
            className="rounded-2xl border border-gray-200 p-5 transition-colors hover:border-primary-200"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-heading font-semibold text-gray-900">{item.name}</span>
              <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-600">
                {item.kind}
              </span>
            </div>
            <p className="mt-1.5 text-sm text-gray-600">{item.what}</p>
            <p className="mt-1 text-xs text-gray-500">Lasts: {item.lasts}</p>
          </li>
        ))}
      </ul>

      <h2>What we don&apos;t use</h2>
      <ul>
        <li>No advertising cookies.</li>
        <li>No cross-site tracking or analytics cookies.</li>
      </ul>

      <h2>Turning cookies off</h2>
      <p>
        You can block or delete cookies in your browser settings. The site will
        still let you browse, but you won&apos;t be able to sign in, so your cart,
        wishlist and orders won&apos;t work.
      </p>
      <p>
        More about how we handle your data is in our{" "}
        <Link href="/privacy">Privacy Policy</Link>.
      </p>
    </InfoPage>
  );
}
