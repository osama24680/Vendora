import { cn } from "@/lib/utils";

// Grey shapes the size of a product card, shown while products load, so
// the page keeps its layout instead of jumping when they arrive.
const bar = "rounded-md bg-gray-200/80";

export const ProductCardSkeleton = ({ className }: { className?: string }) => (
  <div
    aria-hidden="true"
    className={cn(
      "flex h-full flex-col rounded-3xl bg-white p-2 ring-1 ring-gray-200/70 motion-safe:animate-pulse",
      className,
    )}
  >
    <div className="aspect-square rounded-2xl bg-gray-100" />
    <div className="flex flex-1 flex-col gap-2 px-2 pt-3 pb-1 sm:px-3">
      <div className={cn(bar, "h-3 w-1/2")} />
      <div className={cn(bar, "h-4 w-11/12")} />
      <div className={cn(bar, "h-4 w-2/3")} />
      <div className={cn(bar, "mt-2 h-5 w-1/3")} />
      <div className="mt-1 h-10 rounded-xl bg-gray-200/80" />
    </div>
  </div>
);

// A row heading plus cards, for the homepage rows and "You may also like"
export const RailSkeleton = ({
  label = "Loading products",
  cards = 5,
}: {
  label?: string;
  cards?: number;
}) => (
  <div role="status" className="container py-10">
    <span className="sr-only">{label}</span>
    <div
      className="mb-6 space-y-2 motion-safe:animate-pulse"
      aria-hidden="true"
    >
      <div className={cn(bar, "h-7 w-48")} />
      <div className={cn(bar, "h-4 w-64")} />
    </div>
    <div className="flex gap-3 overflow-hidden sm:gap-5">
      {Array.from({ length: cards }, (_, i) => (
        <ProductCardSkeleton
          key={i}
          className="w-[46%] shrink-0 sm:w-[31%] lg:w-[23%] xl:w-[18.5%]"
        />
      ))}
    </div>
  </div>
);

// A grid of cards, for /products
export const GridSkeleton = ({ cards = 8 }: { cards?: number }) => (
  <div
    role="status"
    className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4"
  >
    <span className="sr-only">Loading products</span>
    {Array.from({ length: cards }, (_, i) => (
      <ProductCardSkeleton key={i} />
    ))}
  </div>
);
