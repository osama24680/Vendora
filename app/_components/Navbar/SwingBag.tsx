"use client";
import { useEffect, useRef } from "react";
import { ShoppingBag } from "lucide-react";

// The Navbar cart icon as a bag that hangs from its handles: the more is in
// the cart, the lower it hangs; every add makes it swing (a damped pendulum,
// harder for more pieces). Adds announce themselves with the
// "vendora:cart-add" window event (detail = how many were added).

export const CART_ADD_EVENT = "vendora:cart-add";

export const announceCartAdd = (count = 1) =>
  dispatchEvent(new CustomEvent(CART_ADD_EVENT, { detail: count }));

const SwingBag = ({ count = 0 }: { count?: number }) => {
  const bag = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const swing = (e: Event) => {
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const added = Math.max(1, Number((e as CustomEvent).detail) || 1);
      const k = Math.min(1.6, 0.7 + added * 0.18); // heavier = wider swing
      const a = [0, 18, -13, 8, -4.5, 2, 0].map((d) => d * k);
      bag.current?.animate(
        a.map((deg, i) => ({
          transform: `rotate(${deg}deg) translateY(${i === 1 ? 2.5 * k : 0}px)`,
        })),
        { duration: 1100, easing: "ease-out" },
      );
    };
    addEventListener(CART_ADD_EVENT, swing);
    return () => removeEventListener(CART_ADD_EVENT, swing);
  }, []);

  // up to 3px lower and a touch rounder when full
  const load = Math.min(count, 12) / 12;
  return (
    <span
      ref={bag}
      aria-hidden="true"
      className="block origin-top transition-transform duration-500 group-hover:-rotate-8"
      style={{
        translate: `0 ${load * 3}px`,
        scale: `${1 + load * 0.06} ${1 - load * 0.03}`,
      }}
    >
      <ShoppingBag className="size-5" />
    </span>
  );
};

export default SwingBag;
