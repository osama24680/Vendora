"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { garmentImage } from "../BagFly/cloth";
import { cn } from "@/lib/utils";

// The wishlist as a wardrobe: two wooden doors swing open, clothes hang on a
// rail (cut out of their photos, on hangers) and sway as the pointer brushes
// past them; everything that isn't clothing stands on the shelf below.
// Each piece links to its product. Reduced motion: doors start open, no sway.

export interface IWardrobeItem {
  id: string;
  title: string;
  image: string;
  price: number;
  fashion: boolean;
}

const Cutout = ({ src, alt, className }: { src: string; alt: string; className?: string }) => {
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    let alive = true;
    garmentImage(src).then((u) => alive && setUrl(u));
    return () => {
      alive = false;
    };
  }, [src]);
  // eslint-disable-next-line @next/next/no-img-element -- a data: URL made in the browser
  return url ? <img src={url} alt={alt} draggable={false} className={className} /> : <span className={cn(className, "block")} />;
};

const Hanger = () => (
  <svg viewBox="0 0 80 34" className="relative z-10 mx-auto -mb-1 w-20" aria-hidden="true">
    <path d="M40 2 C34 2 34 10 40 11 L40 14" fill="none" stroke="#8a7b6d" strokeWidth="2.4" strokeLinecap="round" />
    <path d="M40 14 L6 30 H74 Z" fill="none" stroke="#5c4f45" strokeWidth="3" strokeLinejoin="round" />
  </svg>
);

const Wardrobe = ({ items }: { items: IWardrobeItem[] }) => {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const hangers = useRef<(HTMLLIElement | null)[]>([]);
  const clothes = items.filter((i) => i.fashion);
  const shelf = items.filter((i) => !i.fashion);

  // doors open once the wardrobe is in view
  useEffect(() => {
    // (reduced motion: the doors' transition is off, so they just aren't there)
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setTimeout(() => setOpen(true), 250);
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(root.current!);
    return () => io.disconnect();
  }, []);

  // hangers swing like pendulums when the pointer brushes past
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const n = clothes.length;
    const angle = new Float32Array(n);
    const speed = new Float32Array(n);
    let lastX = 0;
    let raf = 0;
    let running = false;

    const loop = () => {
      let moving = false;
      for (let i = 0; i < n; i++) {
        speed[i] += -angle[i] * 0.045; // gravity back to rest
        speed[i] *= 0.94; // air
        angle[i] += speed[i];
        if (Math.abs(angle[i]) > 0.05 || Math.abs(speed[i]) > 0.05) moving = true;
        const el = hangers.current[i];
        if (el) el.style.rotate = `${angle[i]}deg`;
      }
      if (moving) raf = requestAnimationFrame(loop);
      else running = false;
    };
    const move = (e: PointerEvent) => {
      const vx = e.clientX - lastX;
      lastX = e.clientX;
      hangers.current.forEach((el, i) => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        if (e.clientY < r.top || e.clientY > r.bottom) return;
        const d = Math.abs(r.left + r.width / 2 - e.clientX);
        if (d < r.width * 0.7) speed[i] += Math.max(-3, Math.min(3, vx * 0.12)) * (1 - d / (r.width * 0.7));
      });
      if (!running) {
        running = true;
        raf = requestAnimationFrame(loop);
      }
    };
    const rail = root.current!;
    rail.addEventListener("pointermove", move);
    return () => {
      rail.removeEventListener("pointermove", move);
      cancelAnimationFrame(raf);
    };
  }, [clothes.length]);

  const door = (side: "left" | "right") => (
    <div
      aria-hidden="true"
      className={cn(
        "absolute inset-y-0 z-20 w-1/2 rounded-sm transition-transform duration-[1400ms] motion-reduce:hidden ease-[cubic-bezier(.6,.05,.2,1)] [backface-visibility:hidden]",
        side === "left" ? "left-0 origin-left" : "right-0 origin-right",
      )}
      style={{
        transform: open ? `rotateY(${side === "left" ? -112 : 112}deg)` : "none",
        background:
          "repeating-linear-gradient(92deg, rgb(255 255 255 / .04) 0 2px, transparent 2px 9px), linear-gradient(160deg, #8a5a3b, #5e3a24)",
        boxShadow: "inset 0 0 0 10px rgb(0 0 0 / .08), inset 0 0 0 11px rgb(255 255 255 / .06)",
      }}
    >
      <span
        className={cn(
          "absolute top-1/2 h-16 w-2 -translate-y-1/2 rounded-full bg-linear-to-b from-[#e9d3a4] to-[#a8875a] shadow",
          side === "left" ? "right-4" : "left-4",
        )}
      />
    </div>
  );

  return (
    <div ref={root} className="mx-auto max-w-5xl [perspective:1600px]">
      {/* cornice */}
      <div className="mx-auto h-4 w-[calc(100%+1rem)] -translate-x-2 rounded-t-lg bg-[#4a2e1c]" aria-hidden="true" />
      <div className="relative rounded-b-lg bg-[#4a2e1c] p-3 shadow-2xl shadow-gray-900/30">
        <div className="relative overflow-hidden rounded-sm bg-linear-to-b from-[#f4ead9] to-[#e4d3b8] shadow-[inset_0_12px_30px_rgb(0_0_0/.25)]">
          {/* rail with hanging clothes */}
          <div className="relative px-4 pt-6">
            <div className="absolute inset-x-3 top-7 h-2 rounded-full bg-linear-to-b from-[#d9d4cc] via-[#9b948a] to-[#6f6960] shadow" aria-hidden="true" />
            {clothes.length ? (
              <ul className="relative flex gap-1 overflow-x-auto pb-6">
                {clothes.map((item, i) => (
                  <li
                    key={item.id}
                    ref={(el) => {
                      hangers.current[i] = el;
                    }}
                    className="w-32 shrink-0 origin-top sm:w-36"
                  >
                    <Link href={`/products/${item.id}`} className="group block rounded-lg focus-visible:outline-2 focus-visible:outline-primary-600">
                      <Hanger />
                      <Cutout
                        src={item.image}
                        alt={item.title}
                        className="mx-auto h-40 w-full object-contain object-top drop-shadow-[0_10px_8px_rgb(0_0_0/.25)] transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-105"
                      />
                      <span className="mt-2 block truncate px-1 text-center text-xs font-medium text-gray-700">{item.title}</span>
                      <span className="block text-center text-xs font-bold text-gray-900">{item.price.toLocaleString()} EGP</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="py-14 text-center text-sm text-gray-500">No clothes hanging yet.</p>
            )}
          </div>

          {/* the shelf: everything else */}
          {shelf.length > 0 && (
            <div className="relative px-4 pt-2">
              <ul className="flex gap-4 overflow-x-auto pb-1">
                {shelf.map((item) => (
                  <li key={item.id} className="w-28 shrink-0">
                    <Link href={`/products/${item.id}`} className="group block">
                      <Cutout
                        src={item.image}
                        alt={item.title}
                        className="mx-auto h-24 w-full object-contain object-bottom drop-shadow-[0_8px_6px_rgb(0_0_0/.3)] transition-transform duration-300 group-hover:-translate-y-1"
                      />
                      <span className="mt-1 block truncate text-center text-xs text-gray-700">{item.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="h-3 rounded-sm bg-linear-to-b from-[#8a5a3b] to-[#5e3a24] shadow-md" aria-hidden="true" />
              <div className="h-4" />
            </div>
          )}

          {door("left")}
          {door("right")}
        </div>
      </div>
    </div>
  );
};

export default Wardrobe;
