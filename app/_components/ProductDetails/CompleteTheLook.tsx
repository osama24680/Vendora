import { Suspense } from "react";
import type { IProductDetails } from "@/interfaces";
import { getCompleteTheLook } from "@/services/products.service";
import LookBundle, { type ILookItem } from "./LookBundle";

// "Complete the look" for fashion, "Pairs well with" for everything else:
// this item and two that go with it, added to the cart in one click.
const RenderDesign = async ({ product }: { product: IProductDetails }) => {
  const picks = await getCompleteTheLook(product._id);
  if (!picks.length) return null;

  const toItem = (p: {
    _id: string;
    title: string;
    imageCover: string;
    price: number;
    priceAfterDiscount?: number;
  }): ILookItem => ({
    _id: p._id,
    title: p.title,
    image: p.imageCover,
    price: p.priceAfterDiscount ?? p.price,
    was: p.priceAfterDiscount ? p.price : undefined,
  });
  const fashion = /fashion/i.test(product.category?.name ?? "");

  return (
    <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-gray-200/70 sm:p-7">
      <h2 className="text-xl font-bold text-gray-900 md:text-2xl">
        {fashion ? "Complete the look" : "Pairs well with"}
      </h2>
      <p className="mt-1 mb-5 text-sm text-gray-500">
        {fashion
          ? "Pieces our shoppers wear with this one"
          : "Picked to go with this one"}
      </p>
      <LookBundle items={[toItem(product), ...picks.map(toItem)]} />
    </div>
  );
};

const CompleteTheLook = ({ product }: { product: IProductDetails }) => (
  <Suspense fallback={null}>
    <RenderDesign product={product} />
  </Suspense>
);

export default CompleteTheLook;
