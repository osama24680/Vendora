import { Suspense } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { IProduct } from "@/interfaces";
import ProductCard from "../ProductCard/ProductCard";
import Reveal from "../Reveal/Reveal";
import RailScroller from "./RailScroller";
import { getHomeRails } from "@/services/products.service";
import { RailSkeleton } from "../ProductCard/ProductCardSkeleton";
import { getWishlistIds } from "@/services/actions/wishlist.actions";

// The home page's products in three short rows instead of one long grid:
// Trending Now, New Arrivals and Handpicked For You. Each row is a sideways
// scroller of 8 cards with a "View all" link to the matching /products page.

interface IRail {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  products: IProduct[];
}

const Rail = ({
  rail,
  wishlistIds,
  first,
}: {
  rail: IRail;
  wishlistIds: string[];
  first: boolean;
}) => (
  <section
    id={rail.id}
    aria-labelledby={`${rail.id}-title`}
    className={first ? "pt-10 pb-6" : "border-t border-gray-200/70 py-6"}
  >
    <div className="container">
      <RailScroller
        label={rail.title}
        header={
          <div>
            <h2
              id={`${rail.id}-title`}
              className="text-2xl font-bold text-gray-900 md:text-3xl"
            >
              {rail.title}
            </h2>
            <p className="mt-1 text-sm text-gray-500">{rail.subtitle}</p>
          </div>
        }
        action={
          <Link
            href={rail.href}
            className="group/link flex items-center gap-1.5 text-sm font-semibold text-gray-800 underline-offset-4 hover:underline"
          >
            View all
            <ArrowUpRight className="size-4 transition-transform duration-300 motion-safe:group-hover/link:rotate-45" />
          </Link>
        }
      >
        {rail.products.map((product, i) => (
          <div
            key={product._id}
            className="w-[46%] shrink-0 snap-start sm:w-[31%] lg:w-[23%] xl:w-[18.5%]"
          >
            <Reveal delay={Math.min(i, 4) * 60} className="h-full">
              <ProductCard
                product={product}
                inWishlist={wishlistIds.includes(product._id)}
              />
            </Reveal>
          </div>
        ))}
      </RailScroller>
    </div>
  </section>
);

const RenderDesign = async () => {
  const wishlistIds = await getWishlistIds(); // [] when signed out
  const { trending, newest, handpicked, personal } =
    await getHomeRails(wishlistIds);

  const rails: IRail[] = [
    {
      id: "trending",
      title: "Trending Now",
      subtitle: "Products people are loving right now",
      href: "/products?sort=-sold",
      products: trending,
    },
    {
      id: "new-arrivals",
      title: "New Arrivals",
      subtitle: "The latest additions to Vendora",
      href: "/products?sort=-createdAt",
      products: newest,
    },
    {
      id: "handpicked",
      title: "Handpicked For You",
      subtitle: personal
        ? "Picked from the categories in your wishlist"
        : "Our best rated picks, chosen for you",
      href: "/products?sort=-ratingsAverage",
      products: handpicked,
    },
  ].filter((r) => r.products.length > 0);

  return (
    <div id="product-rails" className="scroll-mt-24">
      {rails.map((rail, i) => (
        <Rail
          key={rail.id}
          rail={rail}
          wishlistIds={wishlistIds}
          first={i === 0}
        />
      ))}
    </div>
  );
};

const ProductRails = () => (
  <Suspense
    fallback={
      <>
        <RailSkeleton />
        <RailSkeleton />
      </>
    }
  >
    <RenderDesign />
  </Suspense>
);

export default ProductRails;
