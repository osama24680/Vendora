import { Suspense } from "react";
import type { Metadata } from "next";
import { privatePage } from "@/app/seo";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ChevronRight, Heart, ShoppingCart } from "lucide-react";
import { getWishlistItems } from "@/services/actions/wishlist.actions";
import { IProduct } from "@/interfaces";
import { AddButton } from "../_components/AddButtonCart";
import Loading from "../_components/Loading/Loading";
import NoItems from "../_components/NoItems/NoItems";
import RemoveFromWishlist from "../_components/Wishlist/RemoveFromWishlist";
import Wardrobe from "../_components/Wishlist/Wardrobe";

export const metadata: Metadata = {
  title: "My Wishlist | Vendora",
  ...privatePage,
};

const addToCartClass =
  "group flex h-10 items-center justify-center gap-2 rounded-lg bg-primary-600 px-4 text-sm font-medium text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-primary-700 hover:shadow-lg hover:shadow-primary-600/30 disabled:translate-y-0 disabled:cursor-not-allowed disabled:bg-gray-300 disabled:shadow-none";

// ===== Small pieces shared by the desktop row and the mobile card =====

const ProductInfo = ({ product }: { product: IProduct }) => (
  <Link
    href={`/products/${product._id}`}
    className="group/item flex min-w-0 items-center gap-4"
  >
    <span className="relative size-16 shrink-0 overflow-hidden rounded-xl border border-gray-100 bg-white">
      <Image
        src={product.imageCover}
        data-cart-image={product._id}
        alt=""
        fill
        sizes="64px"
        className="object-contain p-1 transition-transform duration-300 group-hover/item:scale-110"
      />
    </span>
    <span className="min-w-0">
      <span className="line-clamp-2 font-medium text-gray-800 transition-colors group-hover/item:text-primary-700">
        {product.title}
      </span>
      <span className="mt-0.5 block text-sm text-gray-500">
        {product.category.name}
      </span>
    </span>
  </Link>
);

const Price = ({ product }: { product: IProduct }) => (
  <span className="flex flex-col md:items-center">
    <span className="font-semibold text-gray-800">
      {(product.priceAfterDiscount ?? product.price).toLocaleString()} EGP
    </span>
    {product.priceAfterDiscount && (
      <span className="text-xs text-gray-500 line-through">
        {product.price.toLocaleString()} EGP
      </span>
    )}
  </span>
);

const Status = ({ inStock }: { inStock: boolean }) => (
  <span
    className={
      inStock
        ? "inline-flex items-center gap-1.5 rounded-full bg-primary-50 px-2.5 py-1 text-xs font-medium text-primary-700"
        : "inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-500"
    }
  >
    <span
      className={
        inStock
          ? "size-1.5 rounded-full bg-primary-500"
          : "size-1.5 rounded-full bg-gray-400"
      }
    />
    {inStock ? "In Stock" : "Out of Stock"}
  </span>
);

const Actions = ({ product }: { product: IProduct }) => {
  const inStock = product.quantity > 0;
  return (
    <div className="flex items-center gap-2">
      <AddButton
        type="button"
        title="Add to cart"
        ariaLabel={`Add ${product.title} to cart`}
        productId={product._id}
        disabled={!inStock}
        className={`${addToCartClass} flex-1 md:flex-none`}
      >
        <ShoppingCart className="size-4 transition-transform group-hover:-rotate-12" />
        Add to Cart
      </AddButton>
      <RemoveFromWishlist itemId={product._id} title={product.title} />
    </div>
  );
};

// ===== Page =====

const RenderDesign = async () => {
  const items = await getWishlistItems();
  const count = items?.length ?? 0;

  return (
    <main className="min-h-screen bg-gray-50/60">
      {/* Header (Figma: breadcrumb, red heart badge, title + count) */}
      <section className="border-b border-gray-100 bg-white">
        <div className="container mx-auto px-4 py-8">
          <nav
            aria-label="Breadcrumb"
            className="mb-4 flex items-center gap-2 text-sm text-gray-500"
          >
            <Link href="/" className="transition-colors hover:text-primary-600">
              Home
            </Link>
            <ChevronRight className="size-3.5" aria-hidden="true" />
            <span className="font-medium text-gray-800">Wishlist</span>
          </nav>

          <div className="flex items-center gap-4">
            <span className="flex size-12 items-center justify-center rounded-xl bg-red-50 text-red-500 shadow-sm ring-1 ring-red-100">
              <Heart className="size-6 fill-current" aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-2xl font-bold text-gray-800 sm:text-3xl">
                My Wishlist
              </h1>
              <p className="text-sm text-gray-500">
                {count} {count === 1 ? "item" : "items"} saved
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-8">
        {!count ? (
          <NoItems
            icon={Heart}
            tone="red"
            title="Your wishlist is empty"
            description="Tap the heart on any product you love and it'll wait for you here."
            action={{ label: "Explore Products", href: "/products" }}
          />
        ) : (
          <>
            {/* New: the wardrobe view. The table below stays until Osama
                has seen it (then decide which one to keep) */}
            <div className="mb-10">
              <Wardrobe
                items={items.map((p) => ({
                  id: p._id,
                  title: p.title,
                  image: p.imageCover,
                  price: p.priceAfterDiscount ?? p.price,
                  fashion: /fashion/i.test(p.category?.name ?? ""),
                }))}
              />
            </div>

            <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
              {/* Column titles: desktop only */}
              <div className="hidden grid-cols-[1fr_9rem_9rem_14rem] gap-4 bg-gray-50 px-6 py-4 text-sm font-medium text-gray-500 md:grid">
                <span>Product</span>
                <span className="text-center">Price</span>
                <span className="text-center">Status</span>
                <span className="text-center">Actions</span>
              </div>

              <ul className="divide-y divide-gray-100">
                {items.map((product) => {
                  const inStock = product.quantity > 0;
                  return (
                    <li
                      key={product._id}
                      className="px-4 py-5 transition-colors hover:bg-gray-50/70 md:grid md:grid-cols-[1fr_9rem_9rem_14rem] md:items-center md:gap-4 md:px-6"
                    >
                      <ProductInfo product={product} />

                      {/* Desktop: one cell each. Mobile: labelled lines under the product */}
                      <div className="mt-4 flex items-center gap-2 text-sm md:mt-0 md:justify-center">
                        <span className="text-gray-500 md:hidden">Price:</span>
                        <Price product={product} />
                      </div>
                      <div className="mt-2 flex items-center gap-2 text-sm md:mt-0 md:justify-center">
                        <span className="text-gray-500 md:hidden">Status:</span>
                        <Status inStock={inStock} />
                      </div>
                      <div className="mt-4 md:mt-0 md:flex md:justify-center">
                        <Actions product={product} />
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            <Link
              href="/products"
              className="group mt-6 inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition-colors hover:text-primary-600"
            >
              <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
              Continue Shopping
            </Link>
          </>
        )}
      </section>
    </main>
  );
};

const WishlistPage = () => {
  return (
    <Suspense
      fallback={<Loading label="Loading wishlist" className="min-h-screen" />}
    >
      <RenderDesign />
    </Suspense>
  );
};

export default WishlistPage;
