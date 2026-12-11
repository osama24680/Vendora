"use client";
import type { MouseEvent } from "react";
import { useFittingRoom } from "./FittingRoomContext";
import { WEARABLES } from "./wearables";

// A coat hanger, like the one in the reference (lucide has none)
function Hanger({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 7.5V6.8a2.2 2.2 0 1 0-2.2-2.2" />
      <path d="M12 7.5 3.2 14.6A1.6 1.6 0 0 0 4.2 17.5h15.6a1.6 1.6 0 0 0 1-2.9Z" />
    </svg>
  );
}

interface IProps {
  productId: string;
  title: string;
  /** fallback when the card's photo can't be found */
  image: string;
  className: string;
}

// The "try it on" hanger: only on pieces that can be laid on the mannequin
export default function TryOnButton({
  productId,
  title,
  image,
  className,
}: IProps) {
  const { worn, tryOn } = useFittingRoom();
  if (!WEARABLES[productId]) return null;
  const isWorn = Object.values(worn).some((item) => item?.id === productId);

  function handleClick(e: MouseEvent<HTMLButtonElement>) {
    // Use the photo the card already shows: it is served from this site, so
    // the fitting room can cut it out of its backdrop
    const shown = e.currentTarget
      .closest("article")
      ?.querySelector<HTMLImageElement>(`img[data-cart-image="${productId}"]`);
    tryOn({ id: productId, title, image: shown?.currentSrc || image });
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      title={isWorn ? "Wearing it" : "Try it on"}
      aria-label={`Try on ${title}`}
      aria-pressed={isWorn}
      className={`${className} ${isWorn ? "bg-primary-500! text-white!" : ""}`}
    >
      <Hanger className="size-4" />
    </button>
  );
}
