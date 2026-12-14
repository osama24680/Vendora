"use client";
import {
  addProductToCart,
  addProductWithQuantity,
} from "@/services/actions/cart.actions";
import { useRouter } from "next/navigation";
import { ReactNode, useState, type MouseEvent } from "react";
import toast from "react-hot-toast";
import { useCartDrawer } from "./CartDrawer/CartDrawerContext";
import { startBagFlight } from "./BagFly/bagFlight";
import { announceCartAdd } from "./Navbar/SwingBag";

interface IProductProps {
  type: "button";
  title: string;
  ariaLabel: string;
  className: string;
  productId: string;
  quantity?: number;
  disabled?: boolean;
  children: ReactNode;
}
export function AddButton({
  type,
  title,
  ariaLabel,
  className,
  productId,
  quantity,
  children,
  disabled,
}: IProductProps) {
  const router = useRouter();
  const drawer = useCartDrawer();
  const [busy, setBusy] = useState(false);

  async function handleCart(e: MouseEvent<HTMLButtonElement>) {
    setBusy(true);
    // The Vendora bag rises at once: it is the "adding..." feedback.
    // The product only drops in if the request really succeeds.
    const flight = startBagFlight(productId, e.currentTarget);
    try {
      const result = quantity
        ? await addProductWithQuantity(productId, quantity)
        : await addProductToCart(productId);

      // Already in the cart (checked by product id on the server): the photo
      // goes to the bag, gets refused and flies back to its place
      if ("alreadyInCart" in result && result.alreadyInCart) {
        await flight.rejected();
        toast(result.message, { icon: "🛒" });
        return;
      }
      if (!result.ok) {
        await flight.fail();
        toast.error(result.message ?? "Could not add to cart");
        return;
      }
      router.refresh(); // update the Navbar cart count meanwhile
      // "+5" when 5 were added from the product page, "+1" from a card
      await flight.success(quantity ?? 1);
      announceCartAdd(quantity ?? 1); // the Navbar bag swings with the weight
      // Then the drawer slides in with the item, as if the bag went into it
      drawer.open(productId);
    } catch {
      await flight.fail();
      toast.error("Could not add to cart");
    } finally {
      setBusy(false);
    }
  }
  return (
    <button
      onClick={handleCart}
      className={className}
      aria-label={ariaLabel}
      title={title}
      type={type}
      disabled={disabled || busy}
      aria-busy={busy}
    >
      {children}
    </button>
  );
}
