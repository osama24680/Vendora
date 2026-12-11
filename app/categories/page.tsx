import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Headphones, Layers, Shirt, Watch } from "lucide-react";
import getCategories from "@/services/categories.service";
import getProductCountsByCategory from "@/services/getProductCounts.service";
import Loading from "../_components/Loading/Loading";
import { EditorialGrid } from "../_components/ShopByCategory/EditorialCategories";

export const metadata: Metadata = {
  title: "All Categories | Vendora",
  description: "Browse our wide range of product categories",
};

const CategoriesGrid = async () => {
  const [categories, counts] = await Promise.all([
    getCategories(),
    getProductCountsByCategory(),
  ]);

  if (!categories?.length) {
    return (
      <p className="py-20 text-center text-gray-500">
        We couldn&apos;t load the categories right now. Please try again soon.
      </p>
    );
  }

  // Only categories that have products (counts is null when its request
  // failed: then show them all)
  const withProducts =
    counts === null
      ? categories
      : categories
          .filter((category) => (counts[category._id] ?? 0) > 0)
          .sort((a, b) => counts[b._id] - counts[a._id]);

  return <EditorialGrid categories={withProducts} counts={counts} />;
};

export default function CategoriesPage() {
  return (
    <main className="min-h-screen bg-gray-50/50">
      <section className="page-hero relative overflow-hidden text-white">
        {/* Decorative background, hidden from screen readers */}
        <div className="absolute inset-0" aria-hidden="true">
          <span className="absolute -top-20 -right-16 size-72 rounded-full bg-white/10" />
          <span className="absolute -bottom-24 left-1/3 size-56 rounded-full bg-white/5" />
          <Shirt className="absolute top-8 right-[12%] hidden size-14 text-white/15 motion-safe:animate-float sm:block" />
          <Headphones className="absolute right-[30%] bottom-8 hidden size-10 text-white/15 motion-safe:animate-[float_8s_ease-in-out_1s_infinite] sm:block" />
          <Watch className="absolute right-[5%] bottom-6 hidden size-11 text-white/15 motion-safe:animate-[float_7s_ease-in-out_0.5s_infinite] sm:block" />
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
              Categories
            </span>
          </nav>

          <div className="flex items-center gap-5">
            <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-white/20 shadow-xl ring-1 ring-white/30 backdrop-blur-sm">
              <Layers className="size-8" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                All Categories
              </h1>
              <p className="mt-1 text-white/80">
                Browse our wide range of product categories
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-10">
        <Suspense fallback={<Loading label="Loading categories" />}>
          <CategoriesGrid />
        </Suspense>
      </section>
    </main>
  );
}
