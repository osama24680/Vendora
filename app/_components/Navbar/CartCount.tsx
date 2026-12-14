import { cache } from "react";
import { getCartItems } from "@/services/actions/cart.actions";
import { getApiToken } from "../utilities";

// How many items are in the cart (0 signed out or on error). Cached per
// request, so the badge and the hanging bag (CartBag) share one API call.
export const getCartCount = cache(async (): Promise<number> => {
  // Signed out: no request to the API
  if (!(await getApiToken())) return 0;
  try {
    const { data, ok } = await getCartItems();
    return ok ? (data?.numOfCartItems ?? 0) : 0;
  } catch {
    return 0; // a failed request just hides the badge
  }
});

// The small green number on the Navbar cart (same idea as WishlistCount).
// Rendered inside <Suspense> so the rest of the Navbar doesn't wait for it.
const CartCount = async () => {
  const count = await getCartCount();
  if (!count) return null;

  return (
    <span
      aria-hidden="true"
      className="absolute -top-0.5 -right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary-500 px-1 text-[11px] leading-none font-bold text-white ring-2 ring-white motion-safe:animate-pop"
    >
      {count > 99 ? "99+" : count}
    </span>
  );
};

export default CartCount;
