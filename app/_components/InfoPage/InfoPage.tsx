import type { ReactNode } from "react";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { Mail, MessageCircle, Phone } from "lucide-react";
import { contact } from "@/lib/contact";
import { cn } from "@/lib/utils";

// Every Support + Legal page, used for the side menu
const groups = [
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

interface InfoPageProps {
  title: string;
  intro: string;
  icon: LucideIcon;
  /** This page's path, to highlight it in the side menu */
  current: string;
  /** "Last updated" line, for the legal pages */
  updated?: string;
  children: ReactNode;
}

/**
 * Shared layout for the help and legal pages:
 * ink page-hero, sticky side menu, and a white content card.
 */
export default function InfoPage({
  title,
  intro,
  icon: Icon,
  current,
  updated,
  children,
}: InfoPageProps) {
  const groupTitle =
    groups.find((g) => g.links.some((l) => l.href === current))?.title ??
    "Help";

  return (
    <main className="min-h-screen bg-gray-50/50">
      <section className="page-hero relative overflow-hidden text-white">
        {/* Decorative background, hidden from screen readers */}
        <div className="absolute inset-0" aria-hidden="true">
          <span className="absolute -top-20 -right-16 size-72 rounded-full bg-white/10" />
          <span className="absolute -bottom-24 left-1/3 size-56 rounded-full bg-white/5" />
          <Icon className="absolute top-8 right-[10%] hidden size-16 text-white/15 motion-safe:animate-float sm:block" />
        </div>

        <div className="relative container mx-auto px-4 py-12 sm:py-16">
          <nav
            aria-label="Breadcrumb"
            className="mb-6 flex items-center gap-2 text-sm text-white/70"
          >
            <Link href="/" className="transition-colors hover:text-white">
              Home
            </Link>
            <span className="text-white/40" aria-hidden="true">
              /
            </span>
            <span>{groupTitle}</span>
            <span className="text-white/40" aria-hidden="true">
              /
            </span>
            <span className="font-medium text-white" aria-current="page">
              {title}
            </span>
          </nav>

          <div className="flex items-center gap-5">
            <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-white/20 shadow-xl ring-1 ring-white/30 backdrop-blur-sm">
              <Icon className="size-8" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                {title}
              </h1>
              <p className="mt-1 max-w-2xl text-white/80">{intro}</p>
            </div>
          </div>
        </div>
      </section>

      <div className="container mx-auto grid gap-8 px-4 py-10 lg:grid-cols-[16rem_1fr]">
        {/* Side menu: horizontal scroll on phones, sticky column on desktop */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <nav aria-label="Help and legal pages" className="space-y-6">
            {groups.map((group) => (
              <div key={group.title}>
                <h2 className="mb-2 px-3 text-xs font-semibold tracking-[0.2em] text-gray-500 uppercase">
                  {group.title}
                </h2>
                <ul className="flex gap-1 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
                  {group.links.map((link) => {
                    const active = link.href === current;
                    return (
                      <li key={link.href} className="shrink-0">
                        <Link
                          href={link.href}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "group/side relative flex items-center rounded-xl px-3 py-2 text-sm whitespace-nowrap transition-colors",
                            active
                              ? "bg-white font-semibold text-gray-900 shadow-soft ring-1 ring-gray-200/70"
                              : "text-gray-600 hover:bg-white hover:text-gray-900",
                          )}
                        >
                          {/* Coral bar: full on the current page, grows on hover */}
                          <span
                            aria-hidden="true"
                            className={cn(
                              "mr-0 h-4 w-0.5 rounded-full bg-primary-500 transition-all duration-300",
                              active
                                ? "mr-2.5"
                                : "scale-y-0 group-hover/side:mr-2.5 group-hover/side:scale-y-100",
                            )}
                          />
                          {link.label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}

            {/* Quick contact card */}
            <div className="hidden rounded-2xl bg-gray-950 p-5 text-white lg:block">
              <p className="font-heading font-semibold">Still need help?</p>
              <p className="mt-1 text-sm text-gray-400">{contact.hours}</p>
              <div className="mt-4 space-y-2 text-sm">
                <a
                  href={contact.phoneHref}
                  className="flex items-center gap-2 text-gray-300 transition-colors hover:text-primary-400"
                >
                  <Phone className="size-4" aria-hidden="true" />
                  <span dir="ltr">{contact.phoneDisplay}</span>
                </a>
                <a
                  href={contact.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-gray-300 transition-colors hover:text-primary-400"
                >
                  <MessageCircle className="size-4" aria-hidden="true" />
                  WhatsApp
                </a>
                <a
                  href={contact.emailHref}
                  className="flex min-w-0 items-center gap-2 text-gray-300 transition-colors hover:text-primary-400"
                >
                  <Mail className="size-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{contact.email}</span>
                </a>
              </div>
            </div>
          </nav>
        </aside>

        <article className="min-w-0 rounded-3xl bg-white p-6 ring-1 ring-gray-200/70 sm:p-10">
          {updated && (
            <p className="mb-6 inline-flex rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
              Last updated: {updated}
            </p>
          )}
          <div className="info-prose">{children}</div>
        </article>
      </div>
    </main>
  );
}
