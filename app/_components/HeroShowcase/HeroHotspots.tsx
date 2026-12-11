import Link from "next/link";
import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import type { HeroSlide } from "./slides";

// The photos are 16:9 and drawn with object-fit: cover. This box has the exact
// size and offset of the drawn photo (cq units = the hero section's size), so
// a point at x/y % of the photo lands on the same spot of the subject on every
// screen. The hero section must have container-type: size.
const coverBox = (objectPosition: string): CSSProperties => {
  const fx = parseFloat(objectPosition) / 100 || 0.5; // "55% center" -> 0.55
  const width = "max(100cqw, 100cqh * 16 / 9)";
  const height = "max(100cqh, 100cqw * 9 / 16)";
  return {
    width,
    height,
    left: `calc((100cqw - ${width}) * ${fx})`,
    top: `calc((100cqh - ${height}) * 0.5)`,
  };
};

interface IProps {
  slide: HeroSlide;
  /** The slide is showing: the labels slide in */
  active: boolean;
}

// "Every detail tells a story": pulsing dots on the photo, each with a label
// that leads to the category. xl+ only: below 1280px the labels collide with
// the text and the slide strip.
const HeroHotspots = ({ slide, active }: IProps) => (
  <div
    className="pointer-events-none absolute hidden xl:block"
    style={coverBox(slide.objectPosition)}
  >
    {slide.hotspots.map((spot, i) => (
      <Link
        key={spot.label}
        href={slide.href}
        className={cn(
          "group/spot pointer-events-auto absolute flex -translate-x-[0.6rem] -translate-y-1/2 items-center gap-2",
          slide.tone.text,
        )}
        style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
      >
        {/* The dot, with a soft ring that keeps pulsing */}
        <span className="relative flex size-5 shrink-0 items-center justify-center">
          <span className="absolute inset-0 rounded-full bg-current/40 motion-safe:animate-ping" />
          <span className="relative size-2.5 rounded-full bg-current ring-4 ring-current/25" />
        </span>
        <span
          aria-hidden="true"
          className={cn(
            "h-px w-8 origin-left bg-current/60 transition-transform duration-500",
            active ? "scale-x-100" : "scale-x-0",
          )}
          style={{ transitionDelay: `${400 + i * 150}ms` }}
        />
        <span
          className={cn(
            "rounded-full border border-current/25 bg-black/25 px-3 py-1.5 text-xs font-semibold whitespace-nowrap backdrop-blur-md transition-all duration-500 group-hover/spot:bg-black/40",
            active ? "translate-x-0 opacity-100" : "-translate-x-2 opacity-0",
          )}
          style={{ transitionDelay: `${550 + i * 150}ms` }}
        >
          {spot.label}
          <span aria-hidden="true" className="ml-1.5 opacity-70">
            →
          </span>
        </span>
      </Link>
    ))}
  </div>
);

export default HeroHotspots;
