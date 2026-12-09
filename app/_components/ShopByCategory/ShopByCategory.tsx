import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Reveal from "../Reveal/Reveal";
import SectionHeading from "../SectionHeading/SectionHeading";
import getCategories from "@/services/categories.service";
import getProductCountsByCategory from "@/services/getProductCounts.service";
import { Suspense } from "react";
import Loading from "../Loading/Loading";

const RenderDesign = async () => {
  const [categories, counts] = await Promise.all([
    getCategories(),
    getProductCountsByCategory(),
  ]);

  // Only show categories that have products (counts is null when its request
  // failed: then show them all rather than an empty section)
  const withProducts =
    counts === null
      ? (categories ?? [])
      : (categories ?? [])
          .filter((cat) => (counts[cat._id] ?? 0) > 0)
          .sort((a, b) => counts[b._id] - counts[a._id]);

  if (!withProducts.length) return null;

  return (
    <section id="categories" className="py-10">
      <div className="container">
        <SectionHeading
          title="Shop By"
          highlight="Category"
          link={{ label: "View All Categories", href: "/categories" }}
        />

        <div
          className={
            withProducts.length <= 3
              ? "grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4"
              : "grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 sm:gap-4"
          }
        >
          {withProducts.map((cat, i: number) => {
            const count = counts?.[cat._id] ?? 0;

            return (
              <Reveal
                key={cat._id}
                from="scale"
                delay={(i % 5) * 70}
                className="h-full"
              >
                  <Link
                    href={`/products?category=${cat._id}`}
                    className="group relative flex h-full flex-col overflow-hidden rounded-3xl bg-white p-2 ring-1 ring-gray-200/70 transition-all duration-300 hover:shadow-lift hover:ring-gray-300 motion-safe:hover:-translate-y-1"
                  >
                    <div className="relative mb-3 aspect-[4/3] overflow-hidden rounded-2xl bg-gray-100">
                      {/* Ink overlay with an arrow that slides up on hover */}
                      <span className="absolute inset-0 z-10 flex items-end justify-end bg-linear-to-t from-gray-950/60 to-transparent p-3 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                        <span className="flex size-9 translate-y-2 items-center justify-center rounded-xl bg-white text-gray-900 transition-transform duration-300 group-hover:translate-y-0">
                          <ArrowUpRight className="size-4" />
                        </span>
                      </span>
                      <div className="size-full">
                        <Image
                          src={cat.image}
                          alt={cat.name}
                          width={400}
                          height={300}
                          className="size-full object-cover transition-transform duration-700 motion-safe:group-hover:scale-110"
                        />
                      </div>
                    </div>

                    <h3 className="relative px-2 font-semibold text-gray-900">
                      {cat.name}
                    </h3>
                    {count > 0 && (
                      <p className="relative mt-0.5 px-2 pb-2 text-xs text-gray-500">
                        {count} {count === 1 ? "Product" : "Products"}
                      </p>
                    )}
                  </Link>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
};

const ShopByCategory = async () => {
  return (
    <Suspense fallback={<Loading label="Loading categories" />}>
      {<RenderDesign />}
    </Suspense>
  );
};

export default ShopByCategory;
