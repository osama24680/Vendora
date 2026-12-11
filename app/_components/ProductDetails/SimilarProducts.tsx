import { Suspense } from "react";
import { getProductsByCategory } from "@/services/products.service";
import { getWishlistIds } from "@/services/actions/wishlist.actions";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import ProductCard from "../ProductCard/ProductCard";
import Reveal from "../Reveal/Reveal";
import { RailSkeleton } from "../ProductCard/ProductCardSkeleton";
import SectionHeading from "../SectionHeading/SectionHeading";

interface IProps {
  productId: string;
}

const arrowClass =
  "static size-10 translate-y-0 border-gray-200 bg-white text-gray-700 shadow-sm transition-all hover:border-primary-600 hover:bg-primary-600 hover:text-white disabled:opacity-40";

const RenderDesign = async ({ productId }: IProps) => {
  const [products, wishlistIds] = await Promise.all([
    getProductsByCategory({ productId }),
    getWishlistIds(),
  ]);
  const similar = products.filter((product) => product._id !== productId);
  if (!similar.length) return null;

  const category = similar[0].category;

  return (
    <div className="container mx-auto px-4 py-10">
      <Carousel opts={{ align: "start" }}>
        <div className="flex items-start gap-6">
          <div className="flex-1">
            <SectionHeading
              title="You May Also"
              highlight="Like"
              link={{
                label: `More in ${category.name}`,
                href: `/products?category=${category._id}`,
              }}
            />
          </div>
          <div className="hidden shrink-0 gap-2 pt-0.5 sm:flex">
            <CarouselPrevious className={arrowClass} />
            <CarouselNext className={arrowClass} />
          </div>
        </div>

        <CarouselContent className="py-3">
          {similar.map((product, i) => (
            <CarouselItem
              key={product._id}
              className="basis-1/2! sm:basis-1/3! lg:basis-1/4! xl:basis-1/5!"
            >
              <Reveal delay={Math.min(i, 4) * 70} className="h-full">
                <ProductCard
                  product={product}
                  inWishlist={wishlistIds.includes(product._id)}
                />
              </Reveal>
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
    </div>
  );
};

const SimilarProducts = ({ productId }: IProps) => {
  return (
    <Suspense fallback={<RailSkeleton label="Loading similar products" />}>
      <RenderDesign productId={productId} />
    </Suspense>
  );
};

export default SimilarProducts;
