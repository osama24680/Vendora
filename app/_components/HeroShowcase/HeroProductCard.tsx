import Image from "next/image";
import Link from "next/link";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { AddButton } from "../AddButtonCart";
import type { IHeroPick } from "@/services/products.service";
import type { HeroSlide } from "./slides";

interface IProps {
  pick: IHeroPick;
  slide: HeroSlide;
}

// Floating glass card: the category's real best seller, ready to add to cart
const HeroProductCard = ({ pick, slide }: IProps) => {
  const { product } = pick;
  const href = `/products/${product._id}`;
  const onSale =
    product.priceAfterDiscount !== undefined &&
    product.priceAfterDiscount < product.price;

  return (
    <div
      className={cn(
        "flex w-80 items-center gap-3 rounded-2xl border border-white/20 bg-black/25 p-2.5 shadow-2xl shadow-black/30 backdrop-blur-xl motion-safe:animate-hero-rise",
        slide.tone.text,
      )}
      style={{ animationDelay: "320ms" }}
    >
      <Link
        href={href}
        className="relative size-18 shrink-0 overflow-hidden rounded-xl bg-white"
        tabIndex={-1}
        aria-hidden="true"
      >
        <Image
          src={product.imageCover}
          data-cart-image={product._id}
          alt=""
          fill
          sizes="72px"
          className="object-contain p-1"
        />
      </Link>
      <div className="min-w-0 flex-1">
        <p className="text-[10px] font-semibold tracking-[0.18em] uppercase opacity-70">
          {pick.rank === 0 ? "Best seller" : "Popular pick"}
        </p>
        <Link
          href={href}
          className="mt-0.5 line-clamp-1 text-sm font-semibold hover:underline"
        >
          {product.title}
        </Link>
        <p className="mt-1 flex items-baseline gap-2 text-sm font-bold">
          {(onSale
            ? product.priceAfterDiscount!
            : product.price
          ).toLocaleString()}{" "}
          EGP
          {onSale && (
            <span className="text-xs font-medium line-through opacity-60">
              {product.price.toLocaleString()}
            </span>
          )}
        </p>
      </div>
      <AddButton
        type="button"
        productId={product._id}
        title="Add to cart"
        ariaLabel={`Add ${product.title} to cart`}
        className={cn(
          "flex size-10 shrink-0 items-center justify-center rounded-xl transition-transform hover:scale-105",
          slide.tone.cta,
        )}
      >
        <Plus aria-hidden="true" className="size-4.5" />
      </AddButton>
    </div>
  );
};

export default HeroProductCard;
