import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import Reveal from "../Reveal/Reveal";
import Loading from "../Loading/Loading";
import SectionHeading from "../SectionHeading/SectionHeading";
import getCategories from "@/services/categories.service";
import getProductCountsByCategory from "@/services/getProductCounts.service";
import type { categoryData } from "@/interfaces";

// Shop by category as editorial cards: a large photo per category, its
// name set in the display serif and a small "Explore" button. The first
// (biggest) category leads as a tall feature card. On hover the photo
// pushes in slowly and a dark veil fades in over it.

// Editorial photos for the categories we sell most (free Unsplash stock;
// the API's own category image is a product on white). Any other category
// falls back to the API image.
//  electronics: unsplash.com/photos/xR4JHzr69Og
//  mens:        unsplash.com/photos/qNF8jx8ZsFY
//  womens:      unsplash.com/photos/1tjMpBTvFAA
const PHOTOS: Record<string, { src: string; position: string }> = {
  electronics: {
    src: "/images/categories/electronics.webp",
    position: "50% 45%",
  },
  "men's fashion": { src: "/images/categories/mens.webp", position: "40% 15%" },
  "women's fashion": {
    src: "/images/categories/womens.webp",
    position: "50% 35%",
  },
};

interface ICardProps {
  id: string;
  name: string;
  image: string;
  position?: string;
  count: number;
  feature: boolean;
  sizes: string;
}

const EditorialCard = ({
  id,
  name,
  image,
  position,
  count,
  feature,
  sizes,
}: ICardProps) => (
  <Link
    href={`/products?category=${id}`}
    className="group relative isolate flex size-full min-h-64 flex-col justify-end overflow-hidden rounded-3xl bg-gray-900 p-5 text-white ring-1 ring-gray-200/70 focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:outline-none sm:p-7"
  >
    <Image
      src={image}
      alt=""
      fill
      sizes={sizes}
      style={position ? { objectPosition: position } : undefined}
      className="-z-20 object-cover transition-transform duration-[1200ms] ease-out motion-safe:group-hover:scale-[1.06]"
    />
    {/* Always there: a soft shade at the bottom so the name reads */}
    <span
      aria-hidden="true"
      className="absolute inset-0 -z-10 bg-linear-to-t from-gray-950/80 via-gray-950/20 to-transparent"
    />
    {/* On hover: a darker veil that fades in */}
    <span
      aria-hidden="true"
      className="absolute inset-0 -z-10 bg-gray-950/35 opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100"
    />

    {count > 0 && (
      <span className="absolute top-5 left-5 rounded-full bg-gray-950/45 px-3 py-1 text-[0.68rem] font-semibold tracking-[0.18em] uppercase ring-1 ring-white/20 backdrop-blur-md sm:top-7 sm:left-7">
        {count} {count === 1 ? "Product" : "Products"}
      </span>
    )}

    <h3
      className={cn(
        "font-display leading-[1.05] font-semibold",
        feature ? "text-4xl sm:text-5xl" : "text-3xl sm:text-4xl",
      )}
    >
      {name}
    </h3>

    <span className="mt-4 inline-flex items-center gap-2 self-start rounded-full bg-white/15 py-2 pr-3 pl-4 text-xs font-semibold ring-1 ring-white/30 backdrop-blur-md transition-colors duration-300 group-hover:bg-white group-hover:text-gray-900">
      Explore
      <ArrowRight className="size-3.5 transition-transform duration-300 motion-safe:group-hover:translate-x-0.5" />
    </span>
  </Link>
);

// The grid of editorial cards, also used by the All Categories page.
// Up to 3: the feature card on the left, the rest stacked beside it.
// More: the feature card takes 2x2 cells of a 4-column grid.
export const EditorialGrid = ({
  categories: withProducts,
  counts,
}: {
  categories: categoryData[];
  counts: Record<string, number> | null;
}) => {
  const few = withProducts.length <= 3;
  return (
    <div
      className={cn(
        "grid gap-3 sm:gap-4",
        few
          ? "grid-cols-1 sm:grid-cols-2 sm:grid-rows-2 lg:grid-cols-12 sm:[grid-auto-rows:minmax(16rem,1fr)]"
          : "grid-cols-2 lg:grid-cols-4 [grid-auto-rows:minmax(15rem,1fr)]",
      )}
    >
      {withProducts.map((cat, i) => {
        const feature = i === 0;
        const photo = PHOTOS[cat.name.trim().toLowerCase()];
        return (
          <Reveal
            key={cat._id}
            from="scale"
            delay={i * 80}
            className={cn(
              "h-full",
              feature && few && "sm:row-span-2 lg:col-span-7 min-h-96",
              !feature && few && "lg:col-span-5",
              feature && !few && "col-span-2 row-span-2 min-h-96",
              // a lone second card on phones/tablets spans the row
              few && withProducts.length === 2 && !feature && "sm:row-span-2",
            )}
          >
            <EditorialCard
              id={cat._id}
              name={cat.name}
              image={photo?.src ?? cat.image}
              position={photo?.position}
              count={counts?.[cat._id] ?? 0}
              feature={feature}
              sizes={
                feature
                  ? "(min-width: 1024px) 58vw, (min-width: 640px) 50vw, 100vw"
                  : "(min-width: 1024px) 42vw, (min-width: 640px) 50vw, 100vw"
              }
            />
          </Reveal>
        );
      })}
    </div>
  );
};

const RenderDesign = async () => {
  const [categories, counts] = await Promise.all([
    getCategories(),
    getProductCountsByCategory(),
  ]);

  // Only categories that have products, biggest first (counts is null when
  // its request failed: then show them all rather than an empty section)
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

        <EditorialGrid categories={withProducts} counts={counts} />
      </div>
    </section>
  );
};

const EditorialCategories = () => (
  <Suspense fallback={<Loading label="Loading categories" />}>
    <RenderDesign />
  </Suspense>
);

export default EditorialCategories;
