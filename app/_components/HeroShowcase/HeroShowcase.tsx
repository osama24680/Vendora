"use client";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type FocusEvent,
} from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Star,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { IHeroPick } from "@/services/products.service";
import HeroHotspots from "./HeroHotspots";
import HeroProductCard from "./HeroProductCard";
import SubjectParticles from "./SubjectParticles";
import { heroSlides } from "./slides";

const SLIDE_MS = 6000;

// Small helpers so the browser settings can be read without an effect
const subscribeMotion = (onChange: () => void) => {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
};
const getReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const subscribeVisibility = (onChange: () => void) => {
  document.addEventListener("visibilitychange", onChange);
  return () => document.removeEventListener("visibilitychange", onChange);
};
const getHidden = () => document.hidden;

const pad = (n: number) => String(n).padStart(2, "0");

// Full-screen hero: the slides sit on top of each other and crossfade,
// like a fashion campaign. It pauses on hover/focus, when the tab is hidden,
// and never moves by itself if the visitor asked for reduced motion.
export default function HeroShowcase({ picks }: { picks: IHeroPick[] }) {
  const count = heroSlides.length;
  const [current, setCurrent] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  // true once the hero has scrolled out from under the Navbar pill
  const [pastHero, setPastHero] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  // On the server we assume "no reduced motion" and "visible"
  const reducedMotion = useSyncExternalStore(
    subscribeMotion,
    getReducedMotion,
    () => false,
  );
  const hidden = useSyncExternalStore(
    subscribeVisibility,
    getHidden,
    () => false,
  );

  const paused = hovered || focused || reducedMotion || hidden;

  // Moves from the latest index (not a stale one), so fast clicks all count
  const step = useCallback(
    (delta: number) => setCurrent((c) => (c + delta + count) % count),
    [count],
  );

  // One timer per slide: a click changes `current`, which restarts it
  useEffect(() => {
    if (paused) return;
    const id = window.setTimeout(() => step(1), SLIDE_MS);
    return () => window.clearTimeout(id);
  }, [current, paused, step]);

  // Pause only for keyboard focus: a mouse click on an arrow also focuses
  // the button, and that alone shouldn't stop the slider for good
  const handleFocus = (e: FocusEvent<HTMLElement>) => {
    if (e.target.matches(":focus-visible")) setFocused(true);
  };

  // Keep the pause while focus moves between buttons inside the hero
  const handleBlur = (e: FocusEvent<HTMLElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
      setFocused(false);
    }
  };

  // The Navbar reads data-hero-pos / data-hero-slide (CSS :has, see globals.css)
  // to take on the colours of the slide while it floats over the photo
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setPastHero(!entry.isIntersecting),
      // Shrink the viewport's top by the pill's bottom edge (1.25rem + 4rem)
      { rootMargin: "-84px 0px 0px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const slide = heroSlides[current];
  // Real best seller + stats of this slide's category (none if the API failed)
  const pick = picks.find(
    (p) => p.categoryId === slide.categoryId && p.rank === slide.rank,
  );

  return (
    <>
      <section
        aria-roledescription="carousel"
        aria-label="Featured collections"
        ref={sectionRef}
        data-hero-pos={pastHero ? "past" : "top"}
        data-hero-slide={slide.id}
        // Real mouse only: on phones a tap fakes a "hover" that never ends
        onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
        onPointerLeave={(e) => e.pointerType === "mouse" && setHovered(false)}
        onFocus={handleFocus}
        onBlur={handleBlur}
        // Full screen, pulled up under the floating Navbar pill (mt-5 + h-16 =
        // 5.25rem) so the photo starts at the window top. Update if the pill changes.
        // container-type: size lets the photo points use cq units (HeroHotspots)
        className="relative isolate -mt-[5.25rem] h-svh min-h-[36rem] overflow-hidden bg-gray-950 [container-type:size]"
      >
        {heroSlides.map((s, i) => {
          const active = i === current;
          return (
            <div
              key={s.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${count}`}
              aria-hidden={!active}
              inert={!active}
              className={cn(
                "absolute inset-0 motion-safe:transition-opacity motion-safe:duration-900 motion-safe:ease-out",
                active ? "z-10 opacity-100" : "z-0 opacity-0",
              )}
            >
              <Image
                src={s.image}
                alt={s.imageAlt}
                fill
                sizes="100vw"
                // Next 16: `preload` replaces the old `priority` (first slide only)
                preload={i === 0}
                style={{ objectPosition: s.objectPosition }}
                className={cn(
                  "-z-20 object-cover motion-safe:transition-transform motion-safe:duration-[7s] motion-safe:ease-out",
                  // Slow push-in on the visible slide for a bit of life
                  active ? "motion-safe:scale-105" : "scale-100",
                )}
              />
              <SubjectParticles
                image={s.image}
                mask={s.mask}
                objectPosition={s.objectPosition}
                active={active}
                enabled={!reducedMotion}
              />
              <div
                aria-hidden="true"
                className={cn("absolute inset-0 -z-10", s.tone.overlay)}
              />

              {/* Giant faint word behind the text */}
              <span
                aria-hidden="true"
                className={cn(
                  "pointer-events-none absolute top-1/2 left-1/2 -z-10 -translate-x-1/2 -translate-y-1/2 font-display text-[clamp(5rem,16vw,16rem)] leading-none font-medium tracking-[0.12em] whitespace-nowrap opacity-15 select-none",
                  s.tone.text,
                )}
              >
                {s.watermark}
              </span>

              {/* Same slow push-in as the photo, so the points stay on it */}
              <div
                className={cn(
                  "absolute inset-0 motion-safe:transition-transform motion-safe:duration-[7s] motion-safe:ease-out",
                  active ? "motion-safe:scale-105" : "scale-100",
                )}
              >
                <HeroHotspots slide={s} active={active} />
              </div>
            </div>
          );
        })}

        {/* Text of the visible slide; the key re-mounts it so it animates in */}
        <div className="relative z-20 container flex h-full items-center">
          <div
            key={slide.id}
            className={cn("max-w-xl pt-20 pb-16", slide.tone.text)}
          >
            <p className="flex items-center gap-3 text-xs font-semibold tracking-[0.2em] uppercase motion-safe:animate-hero-rise">
              <span className="rounded-full bg-current/15 px-2.5 py-1 tracking-[0.15em]">
                New
              </span>
              <span className="hidden opacity-80 sm:inline">
                Collection {pad(current + 1)}
              </span>
              <span
                aria-hidden="true"
                className="hidden h-px w-8 bg-current/50 sm:block"
              />
              <span className="opacity-80">{slide.eyebrow}</span>
            </p>
            <h2
              className="mt-4 font-display text-5xl leading-[1.02] font-semibold sm:text-6xl lg:text-7xl motion-safe:animate-hero-rise"
              style={{ animationDelay: "80ms" }}
            >
              {slide.title}
            </h2>
            <p
              className="mt-4 max-w-sm text-base opacity-90 sm:text-lg motion-safe:animate-hero-rise"
              style={{ animationDelay: "160ms" }}
            >
              {slide.text}
            </p>
            <Link
              href={slide.href}
              className={cn(
                "group/cta mt-8 inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold shadow-lg transition-colors motion-safe:animate-hero-rise",
                slide.tone.cta,
              )}
              style={{ animationDelay: "240ms" }}
            >
              Shop now
              <ArrowUpRight
                aria-hidden="true"
                className="size-4 transition-transform motion-safe:group-hover/cta:translate-x-0.5 motion-safe:group-hover/cta:-translate-y-0.5"
              />
            </Link>

            {/* Real numbers from the store, not made-up social proof */}
            {pick && (
              <p
                className="mt-6 flex items-center gap-3 text-sm motion-safe:animate-hero-rise"
                style={{ animationDelay: "320ms" }}
              >
                <span className="flex items-center gap-1.5 rounded-full border border-current/20 bg-black/15 px-3 py-1.5 font-semibold backdrop-blur-sm">
                  <Star aria-hidden="true" className="size-3.5 fill-current" />
                  {pick.avgRating.toFixed(1)}
                  <span className="font-normal opacity-75">average rating</span>
                </span>
                <span className="opacity-80">{pick.count} products</span>
              </p>
            )}
          </div>

          {/* Right side (wide screens): best seller card above the slide strip */}
          <div className="absolute right-0 bottom-8 hidden flex-col items-end gap-4 [padding-inline:inherit] lg:flex">
            {pick && (
              <HeroProductCard key={slide.id} pick={pick} slide={slide} />
            )}
            <div className={cn("flex gap-2", slide.tone.text)}>
              {heroSlides.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setCurrent(i)}
                  aria-label={`Go to slide ${i + 1}: ${s.title}`}
                  aria-current={i === current ? "true" : undefined}
                  className="group/thumb text-left"
                >
                  <span
                    className={cn(
                      "relative block aspect-video w-16 overflow-hidden rounded-lg ring-2 transition-all duration-300",
                      i === current
                        ? "ring-current"
                        : "opacity-60 ring-transparent group-hover/thumb:opacity-100",
                    )}
                  >
                    <Image
                      src={s.image}
                      alt=""
                      fill
                      sizes="64px"
                      style={{ objectPosition: s.objectPosition }}
                      className="object-cover"
                    />
                  </span>
                  <span className="mt-1 block text-center text-[10px] font-semibold tracking-wide tabular-nums">
                    {pad(i + 1)}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Scroll cue, centred at the bottom */}
          <a
            href="#hero-end"
            className={cn(
              "absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1 text-[11px] font-semibold tracking-[0.2em] uppercase opacity-80 transition-opacity hover:opacity-100 md:flex lg:hidden xl:flex",
              slide.tone.text,
            )}
          >
            Scroll to explore
            <ChevronDown
              aria-hidden="true"
              className="size-4 motion-safe:animate-bounce"
            />
          </a>

          {/* Controls: prev, counter, next */}
          <div
            className={cn(
              "absolute bottom-8 left-0 flex items-center gap-4 [padding-inline:inherit]",
              slide.tone.text,
            )}
          >
            <button
              type="button"
              aria-label="Previous slide"
              onClick={() => step(-1)}
              className="flex size-11 items-center justify-center rounded-full border border-current/30 transition-colors hover:bg-current/10"
            >
              <ChevronLeft aria-hidden="true" className="size-5" />
            </button>
            <span
              aria-live={paused ? "polite" : "off"}
              aria-atomic="true"
              className="font-display text-2xl tabular-nums"
            >
              {pad(current + 1)}
              <span className="mx-1.5 text-sm opacity-60">/</span>
              <span className="text-sm opacity-60">{pad(count)}</span>
            </span>
            <button
              type="button"
              aria-label="Next slide"
              onClick={() => step(1)}
              className="flex size-11 items-center justify-center rounded-full border border-current/30 transition-colors hover:bg-current/10"
            >
              <ChevronRight aria-hidden="true" className="size-5" />
            </button>

            {/* Autoplay progress: only while it is actually playing */}
            {!paused && (
              <span
                key={current}
                aria-hidden="true"
                className="ml-2 hidden h-px w-24 origin-left bg-current/70 sm:block motion-safe:animate-progress"
                style={{ "--slide-duration": `${SLIDE_MS}ms` } as CSSProperties}
              />
            )}
          </div>
        </div>
      </section>
      {/* Where "Scroll to explore" lands; scroll-mt keeps it clear of the Navbar */}
      <div id="hero-end" className="scroll-mt-28" />
    </>
  );
}
