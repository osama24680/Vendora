import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import Reveal from "../Reveal/Reveal";
import {
  getCampaignPicks,
  type CampaignKey,
  type ICampaignPick,
} from "@/services/products.service";
import { filtersToHref } from "@/app/products/filters";

// The home banners as named campaigns: each one sells a collection (a real
// slice of the catalog, with three of its products fanned out on the right)
// rather than a bare discount.

interface ICampaign {
  key: CampaignKey;
  eyebrow: string;
  name: string;
  story: string;
  cta: string;
  bg: string;
  btn: string;
  /** what the small line under the story says, from the real data */
  meta: (pick: ICampaignPick) => string;
  href: (pick: ICampaignPick) => string;
}

const pieces = (n: number) => `${n} ${n === 1 ? "piece" : "pieces"}`;

const CAMPAIGNS: ICampaign[] = [
  {
    key: "tech",
    eyebrow: "Just landed",
    name: "Tech Drop",
    story: "The newest gear in electronics, from sound to everyday tech.",
    cta: "Shop the drop",
    bg: "from-gray-950 via-gray-900 to-iris-600",
    btn: "text-gray-900",
    meta: (p) => `${pieces(p.count)} in the drop`,
    href: (p) =>
      filtersToHref({ categories: p.categoryIds, brands: [], page: 1 }),
  },
  {
    key: "fits",
    eyebrow: "New season",
    name: "Fresh Fits",
    story: "Just-in pieces for him and her, ready to wear this week.",
    cta: "See the fits",
    bg: "from-primary-500 via-primary-600 to-primary-800",
    btn: "text-primary-700",
    meta: (p) => `${pieces(p.count)} for him and her`,
    href: (p) =>
      filtersToHref({ categories: p.categoryIds, brands: [], page: 1 }),
  },
  {
    key: "steals",
    eyebrow: "Friday to Sunday",
    name: "Weekend Steals",
    story: "Our deepest price cuts, gathered in one place for the weekend.",
    cta: "Grab the steals",
    bg: "from-primary-700 via-primary-500 to-primary-400",
    btn: "text-primary-800",
    meta: (p) =>
      p.maxOff > 0
        ? `Up to ${p.maxOff}% off · ${pieces(p.count)}`
        : pieces(p.count),
    href: () =>
      filtersToHref({
        categories: [],
        brands: [],
        onSale: true,
        sort: "price",
        page: 1,
      }),
  },
  {
    key: "essentials",
    eyebrow: "Everyday",
    name: "The Essentials",
    story: "The best sellers people reach for again and again.",
    cta: "Stock up",
    bg: "from-gray-950 via-gray-800 to-primary-800",
    btn: "text-gray-900",
    meta: () => "Our best sellers",
    href: () =>
      filtersToHref({ categories: [], brands: [], sort: "-sold", page: 1 }),
  },
];

// Three products fanned out like cards in a hand; they spread on hover
const Fan = ({ products }: { products: ICampaignPick["products"] }) => (
  <div
    aria-hidden="true"
    className="relative hidden h-44 w-48 shrink-0 sm:block"
  >
    {products.map((p, i) => (
      <div
        key={p._id}
        className={cn(
          "absolute top-1/2 left-1/2 size-28 -translate-1/2 overflow-hidden rounded-2xl bg-white p-2 shadow-xl ring-1 ring-black/5 transition-transform duration-500 ease-out",
          i === 0 && "z-10 -rotate-3",
          i === 1 &&
            "-translate-x-[95%] -rotate-12 group-hover:-translate-x-[115%] group-hover:-rotate-[16deg]",
          i === 2 &&
            "-translate-x-[5%] rotate-12 group-hover:translate-x-[15%] group-hover:rotate-[16deg]",
        )}
      >
        <div className="relative size-full">
          <Image
            src={p.imageCover}
            alt=""
            fill
            sizes="112px"
            className="object-contain"
          />
        </div>
      </div>
    ))}
  </div>
);

const RenderDesign = async () => {
  const picks = await getCampaignPicks();
  const campaigns = CAMPAIGNS.filter((c) => picks[c.key].count > 0);
  if (!campaigns.length) return null;

  return (
    // overflow-x-clip: banners start off to the side, which must not widen the page
    <section aria-label="Campaigns" className="overflow-x-clip py-10">
      <div className="container">
        {/* 2x2, asymmetric: wide-narrow, then narrow-wide */}
        <div className="grid gap-4 lg:grid-cols-12">
          {campaigns.map((c, i) => {
            const pick = picks[c.key];
            const wide = i % 4 === 0 || i % 4 === 3;
            return (
              <Reveal
                key={c.key}
                from={i % 2 === 0 ? "left" : "right"}
                delay={(i % 2) * 90}
                className={cn(
                  "h-full",
                  wide ? "lg:col-span-7" : "lg:col-span-5",
                )}
              >
                <Link
                  href={c.href(pick)}
                  className={cn(
                    "group relative flex h-full items-center justify-between gap-6 overflow-hidden rounded-3xl bg-linear-to-br p-8 text-white transition-shadow duration-500 hover:shadow-lift focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 focus-visible:outline-none sm:p-10",
                    c.bg,
                  )}
                >
                  {/* Soft light in the corner that grows on hover */}
                  <span
                    aria-hidden="true"
                    className="absolute -top-16 -right-16 size-56 rounded-full bg-white/10 blur-2xl transition-transform duration-700 group-hover:scale-125"
                  />

                  <div className="relative z-10 min-w-0">
                    <p className="mb-3 text-[0.7rem] font-semibold tracking-[0.2em] text-white/75 uppercase">
                      Campaign · {c.eyebrow}
                    </p>
                    <h3 className="font-display text-4xl leading-[1.02] font-semibold md:text-5xl">
                      {c.name}
                    </h3>
                    <p className="mt-3 max-w-sm text-white/90">{c.story}</p>
                    <p className="mt-2 text-sm font-semibold text-white/75">
                      {c.meta(pick)}
                    </p>

                    <span
                      className={cn(
                        "mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold shadow-md transition-all duration-300 group-hover:gap-3 group-hover:shadow-lg",
                        c.btn,
                      )}
                    >
                      {c.cta}
                      <ArrowRight className="size-4" />
                    </span>
                  </div>

                  <Fan products={pick.products} />
                </Link>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
};

const CampaignBanners = () => (
  <Suspense fallback={null}>
    <RenderDesign />
  </Suspense>
);

export default CampaignBanners;
