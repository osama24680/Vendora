"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Plus, ShoppingBag } from "lucide-react";
import toast from "react-hot-toast";
import { addProductToCart } from "@/services/actions/cart.actions";
import { cn } from "@/lib/utils";
import { useCartDrawer } from "../CartDrawer/CartDrawerContext";
import { announceCartAdd } from "../Navbar/SwingBag";

export interface ILookItem {
  _id: string;
  title: string;
  image: string;
  price: number; // what it costs now (the sale price when on sale)
  was?: number; // the price before the sale
}

// This item plus two that go with it. Each can be ticked off; one button
// adds the ticked ones to the cart. The item on the page is always in.
const LookBundle = ({ items }: { items: ILookItem[] }) => {
  const router = useRouter();
  const drawer = useCartDrawer();
  const [picked, setPicked] = useState(() => new Set(items.map((i) => i._id)));
  const [busy, setBusy] = useState(false);

  const chosen = items.filter((i) => picked.has(i._id));
  const total = chosen.reduce((sum, i) => sum + i.price, 0);
  const saved = chosen.reduce(
    (sum, i) => sum + ((i.was ?? i.price) - i.price),
    0,
  );

  const toggle = (id: string) =>
    setPicked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const addAll = async () => {
    setBusy(true);
    try {
      // One at a time: the cart API takes one product per request
      let added = 0;
      let already = 0;
      for (const item of chosen) {
        const result = await addProductToCart(item._id);
        if (result.ok) added++;
        else if ("alreadyInCart" in result && result.alreadyInCart) already++;
        else {
          toast.error(result.message ?? "Could not add to cart");
          return;
        }
      }
      router.refresh();
      if (added) {
        toast.success(
          `${added} ${added === 1 ? "item" : "items"} added to your cart` +
            (already ? ` (${already} already there)` : ""),
        );
        announceCartAdd(added);
        drawer.open(chosen[0]._id);
      } else toast("These are already in your cart", { icon: "🛒" });
    } catch {
      toast.error("Could not add to cart");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-center">
      <ul className="flex flex-wrap items-stretch gap-3 sm:flex-nowrap">
        {items.map((item, i) => {
          const on = picked.has(item._id);
          const self = i === 0;
          return (
            <li
              key={item._id}
              className="flex items-center gap-3 max-sm:w-full"
            >
              {i > 0 && (
                <Plus
                  aria-hidden="true"
                  className="size-5 shrink-0 text-gray-400 max-sm:hidden"
                />
              )}
              <div
                className={cn(
                  "relative flex flex-1 items-center gap-3 rounded-2xl p-2.5 ring-1 transition sm:w-52 sm:flex-col sm:items-stretch",
                  on
                    ? "bg-white ring-gray-200"
                    : "bg-gray-50 opacity-60 ring-gray-100",
                )}
              >
                <Link
                  href={`/products/${item._id}`}
                  className="relative block size-20 shrink-0 overflow-hidden rounded-xl bg-gray-50 sm:aspect-square sm:size-auto"
                  tabIndex={self ? -1 : undefined}
                >
                  <Image
                    src={item.image}
                    data-cart-image={self ? undefined : item._id}
                    alt={item.title}
                    fill
                    sizes="(min-width: 640px) 13rem, 5rem"
                    className="object-contain p-2 mix-blend-multiply"
                  />
                </Link>
                <div className="min-w-0 flex-1 sm:px-1">
                  <p className="text-xs font-semibold text-primary-700">
                    {self ? "This item" : "Goes with it"}
                  </p>
                  <p className="line-clamp-2 text-sm font-medium text-gray-800">
                    {item.title}
                  </p>
                  <p className="mt-1 font-heading text-sm font-bold text-gray-900">
                    {item.price} EGP
                    {item.was && (
                      <span className="ml-1.5 text-xs font-normal text-gray-400 line-through">
                        {item.was}
                      </span>
                    )}
                  </p>
                </div>
                {!self && (
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={on}
                    aria-label={`Include ${item.title}`}
                    onClick={() => toggle(item._id)}
                    className={cn(
                      "flex size-7 shrink-0 items-center justify-center rounded-lg border-2 transition sm:absolute sm:top-4 sm:right-4",
                      on
                        ? "border-primary-600 bg-primary-600 text-white"
                        : "border-gray-300 bg-white text-transparent hover:border-gray-500",
                    )}
                  >
                    <Check className="size-4" />
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      <div className="rounded-2xl bg-gray-50 p-5 lg:w-64">
        <p className="text-sm text-gray-600">
          Total for {chosen.length} {chosen.length === 1 ? "item" : "items"}
        </p>
        <p
          className="font-heading text-2xl font-bold text-gray-900"
          aria-live="polite"
        >
          {total}{" "}
          <span className="text-sm font-semibold text-gray-500">EGP</span>
        </p>
        {saved > 0 && (
          <p className="text-sm font-medium text-primary-700">
            You save {saved} EGP
          </p>
        )}
        <button
          type="button"
          onClick={addAll}
          disabled={busy}
          aria-busy={busy}
          className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gray-900 text-sm font-semibold text-white transition hover:bg-primary-600 disabled:opacity-70"
        >
          <ShoppingBag className="size-4" />
          {busy
            ? "Adding..."
            : chosen.length === 1
              ? "Add to cart"
              : `Add all ${chosen.length} to cart`}
        </button>
      </div>
    </div>
  );
};

export default LookBundle;
