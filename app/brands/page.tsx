import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Sparkles, Star, Tags } from "lucide-react";
import getBrands from "@/services/brands.service";
import { getCatalog } from "@/services/products.service";
import Loading from "../_components/Loading/Loading";
import Reveal from "../_components/Reveal/Reveal";

export const metadata: Metadata = {
  title: "Top Brands | Vendora",
  description: "Shop from your favorite brands",
};

const imageSizes =
  "(min-width: 1280px) 14vw, (min-width: 1024px) 18vw, (min-width: 768px) 22vw, (min-width: 640px) 30vw, 45vw";

const BrandsGrid = async () => {
  const [brands, catalog] = await Promise.all([getBrands(), getCatalog()]);

  if (!brands.length) {
    return (
      <p className="py-20 text-center text-gray-500">
        We couldn&apos;t load the brands right now. Please try again soon.
      </p>
    );
  }

  // How many products each brand has (catalog is empty if its request failed)
  const counts = new Map<string, number>();
  for (const item of catalog)
    if (item.brandId)
      counts.set(item.brandId, (counts.get(item.brandId) ?? 0) + 1);
  const countsLoaded = catalog.length > 0;

  // Only brands that have products, most products first, then A–Z
  // (if the counts failed to load, show every brand)
  const sorted = [...brands]
    .filter((brand) => !countsLoaded || (counts.get(brand._id) ?? 0) > 0)
    .sort(
      (a, b) =>
        (counts.get(b._id) ?? 0) - (counts.get(a._id) ?? 0) ||
        a.name.localeCompare(b.name),
    );

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
      {sorted.map((brand, i) => {
        const count = counts.get(brand._id) ?? 0;

        return (
          <Reveal key={brand._id} delay={(i % 6) * 60} className="h-full">
              <Link
                href={`/products?brand=${brand._id}`}
                className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white p-3 shadow-sm transition-all duration-300 hover:border-violet-200 hover:shadow-xl hover:shadow-violet-600/10 motion-safe:hover:-translate-y-1.5 sm:p-4"
              >
                <div className="relative mb-3 aspect-square overflow-hidden rounded-xl bg-gray-50 transition-colors duration-300 group-hover:bg-violet-50/60">
                  <Image
                    src={brand.image}
                    alt={brand.name}
                    fill
                    sizes={imageSizes}
                    className="object-contain p-4 transition-transform duration-500 motion-safe:group-hover:scale-110"
                  />
                  {/* "Shop" pill slides up on hover */}
                  <span className="absolute inset-x-2 bottom-2 flex translate-y-[150%] items-center justify-center gap-1 rounded-full bg-violet-600 py-1.5 text-xs font-semibold text-white shadow-lg transition-transform duration-300 group-hover:translate-y-0 group-focus-visible:translate-y-0">
                    Shop
                    <ArrowRight
                      className="size-3.5 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </div>

                <h2 className="text-center text-sm font-semibold text-gray-800 transition-colors group-hover:text-violet-600">
                  {brand.name}
                </h2>
                {count > 0 && (
                  <p className="mt-0.5 text-center text-xs text-gray-500">
                    {count} {count === 1 ? "Product" : "Products"}
                  </p>
                )}

                <span className="absolute bottom-0 left-0 h-0.5 w-0 bg-linear-to-r from-violet-500 to-fuchsia-500 transition-all duration-500 group-hover:w-full" />
              </Link>
          </Reveal>
        );
      })}
    </div>
  );
};

export default function BrandsPage() {
  return (
    <main className="min-h-screen bg-gray-50/50">
      {/* ===== Header (ink page-hero card, breadcrumb, tag icon + title) ===== */}
      <section className="page-hero relative overflow-hidden text-white">
        {/* Decorative background, hidden from screen readers */}
        <div className="absolute inset-0" aria-hidden="true">
          <span className="absolute -top-20 -right-16 size-72 rounded-full bg-white/10" />
          <span className="absolute -bottom-24 left-1/3 size-56 rounded-full bg-white/5" />
          <Star className="absolute top-8 right-[12%] hidden size-12 text-white/15 motion-safe:animate-float sm:block" />
          <Sparkles className="absolute right-[30%] bottom-8 hidden size-10 text-white/15 motion-safe:animate-[float_8s_ease-in-out_1s_infinite] sm:block" />
          <Tags className="absolute right-[5%] bottom-6 hidden size-11 text-white/15 motion-safe:animate-[float_7s_ease-in-out_0.5s_infinite] sm:block" />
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
            <span className="font-medium text-white" aria-current="page">
              Brands
            </span>
          </nav>

          <div className="flex items-center gap-5">
            <div className="group flex size-16 shrink-0 items-center justify-center rounded-2xl bg-white/20 shadow-xl ring-1 ring-white/30 backdrop-blur-sm">
              <Tags
                className="size-8 transition-transform duration-500 motion-safe:group-hover:-rotate-12"
                aria-hidden="true"
              />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Top Brands
              </h1>
              <p className="mt-1 text-white/80">
                Shop from your favorite brands
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-10">
        <Suspense fallback={<Loading label="Loading brands" />}>
          <BrandsGrid />
        </Suspense>
      </section>
    </main>
  );
}
