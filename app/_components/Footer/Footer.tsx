import Link from "next/link";
import { CreditCard, Mail, MapPin, Phone } from "lucide-react";
import { contact } from "@/lib/contact";
import CurrentYear from "./CurrentYear";
import Logo from "../Logo/Logo";
import { FacebookIcon, InstagramIcon } from "./SocialIcons";

const columns = [
  {
    title: "Shop",
    links: [
      { label: "All Products", href: "/products" },
      { label: "Categories", href: "/categories" },
      { label: "Brands", href: "/brands" },
      { label: "Electronics", href: "/products?category=6439d2d167d9aa4ca970649f" },
      { label: "Men's Fashion", href: "/products?category=6439d5b90049ad0b52b90048" },
      { label: "Women's Fashion", href: "/products?category=6439d58a0049ad0b52b9003f" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "My Account", href: "/profile" },
      { label: "Order History", href: "/allorders" },
      { label: "Wishlist", href: "/wishlist" },
      { label: "Shopping Cart", href: "/cart" },
      { label: "Sign In", href: "/login" },
      { label: "Create Account", href: "/signup" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Contact Us", href: "/contact" },
      { label: "Help Center", href: "/help" },
      { label: "Shipping Info", href: "/shipping" },
      { label: "Returns & Refunds", href: "/returns" },
      { label: "Track Order", href: "/track-order" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Terms of Service", href: "/terms" },
      { label: "Cookie Policy", href: "/cookies" },
    ],
  },
];

const socials = [
  { label: "Facebook", href: contact.facebook, Icon: FacebookIcon },
  { label: "Instagram", href: contact.instagram, Icon: InstagramIcon },
];

const payments = ["Visa", "Mastercard", "PayPal"];

const linkClass = "text-sm text-gray-400 transition-colors hover:text-white";

const Footer = () => {
  return (
    <footer className="relative overflow-hidden bg-gray-950 text-white">
      <div className="container pt-16 pb-10">
        {/* Top band: logo + promise on the left, contact cards on the right */}
        <div className="mb-14 flex flex-col justify-between gap-8 border-b border-white/10 pb-12 lg:flex-row lg:items-end">
          <div className="max-w-md">
            <Link href="/" aria-label="Vendora home" className="mb-5 inline-block">
              <Logo tone="light" />
            </Link>
            <p className="text-sm leading-relaxed text-gray-400">
              Vendora brings fashion, electronics and everyday essentials from
              the brands you love together in one cart, with honest prices and
              fast delivery across Egypt.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <a
              href={contact.phoneHref}
              className="group rounded-2xl border border-white/10 p-4 transition-colors hover:border-primary-400/50 hover:bg-white/5"
            >
              <Phone className="mb-3 size-4 text-primary-400" />
              <span className="block text-xs text-gray-400">Call us</span>
              <span className="text-sm font-semibold" dir="ltr">
                {contact.phoneDisplay}
              </span>
            </a>
            <a
              href={contact.emailHref}
              className="group min-w-0 rounded-2xl border border-white/10 p-4 transition-colors hover:border-primary-400/50 hover:bg-white/5"
            >
              <Mail className="mb-3 size-4 text-primary-400" />
              <span className="block text-xs text-gray-400">Email</span>
              <span className="block truncate text-sm font-semibold">
                {contact.email}
              </span>
            </a>
            <div className="rounded-2xl border border-white/10 p-4">
              <MapPin className="mb-3 size-4 text-primary-400" />
              <span className="block text-xs text-gray-400">Visit</span>
              <span className="text-sm font-semibold">{contact.city}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-8 md:grid-cols-4 lg:grid-cols-[repeat(4,1fr)_auto]">
          {columns.map((col) => (
            <div key={col.title}>
              <h2 className="mb-5 text-xs font-semibold tracking-[0.2em] text-gray-400 uppercase">
                {col.title}
              </h2>
              <ul className="space-y-3">
                {col.links.map((link) => (
                  <li key={link.href}>
                    {/* A small coral dash slides in before the text on hover */}
                    <Link
                      href={link.href}
                      className={`group/link inline-flex items-center ${linkClass}`}
                    >
                      <span className="mr-0 h-px w-0 bg-primary-400 transition-all duration-300 group-hover/link:mr-2 group-hover/link:w-3" />
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className="col-span-2 md:col-span-4 lg:col-span-1">
            <h2 className="mb-5 text-xs font-semibold tracking-[0.2em] text-gray-400 uppercase">
              Follow
            </h2>
            <div className="flex items-center gap-2">
              {socials.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Vendora on ${label}`}
                  className="flex size-10 items-center justify-center rounded-xl border border-white/10 text-gray-400 transition-all duration-300 hover:border-primary-500 hover:bg-primary-500 hover:text-white motion-safe:hover:-translate-y-1 [&>svg]:size-4"
                >
                  <Icon />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Giant outlined wordmark as a backdrop */}
      <p
        aria-hidden="true"
        className="pointer-events-none -mb-[0.22em] text-center font-heading text-[22vw] leading-none font-extrabold tracking-tighter text-transparent select-none [-webkit-text-stroke:1px_rgb(255_255_255/0.08)] lg:text-[17rem]"
      >
        vendora
      </p>

      <div className="relative border-t border-white/10 bg-gray-950">
        <div className="container py-6">
          <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
            <p className="text-center text-sm text-gray-400 md:text-left">
              © <CurrentYear /> Vendora. All rights reserved.
            </p>
            <div className="flex items-center gap-2">
              {payments.map((p) => (
                <span
                  key={p}
                  className="flex items-center gap-1.5 rounded-lg border border-white/10 px-2.5 py-1 text-xs text-gray-400"
                >
                  <CreditCard className="size-3.5" />
                  {p}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
