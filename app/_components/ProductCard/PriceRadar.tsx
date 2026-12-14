"use client";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

// The discount as a little radar: when the card scrolls into view a beam
// sweeps round, the dial fills up to the discount (30% off = 30% of the
// circle) while the number counts up, then a ping rings out where it stopped.
// Reduced motion: it simply shows the final dial.

const PriceRadar = ({
  discount,
  size = 46,
  className,
}: {
  discount: number;
  size?: number;
  className?: string;
}) => {
  const ref = useRef<HTMLSpanElement>(null);
  const [p, setP] = useState(discount); // shown percentage (SSR: final)
  const [done, setDone] = useState(true);
  const [ran, setRan] = useState(false); // ping only after a real sweep

  useEffect(() => {
    const node = ref.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        setDone(false);
        const start = performance.now();
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / 1300);
          const ease = 1 - Math.pow(1 - t, 3);
          setP(Math.round(discount * ease));
          if (t < 1) raf = requestAnimationFrame(tick);
          else {
            setDone(true);
            setRan(true);
          }
        };
        setP(0);
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.6 },
    );
    io.observe(node);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [discount]);

  return (
    <span
      ref={ref}
      className={cn(
        "relative grid place-items-center rounded-full bg-gray-900 text-white shadow-md shadow-gray-900/25",
        className,
      )}
      style={{ width: size, height: size }}
      title={`${discount}% off`}
    >
      {/* the filled share of the dial */}
      <span
        aria-hidden="true"
        className="absolute inset-0.5 rounded-full"
        style={{
          background: `conic-gradient(var(--color-primary-500) ${p * 3.6}deg, rgb(255 255 255 / .1) 0)`,
          mask: "radial-gradient(farthest-side, transparent 68%, #000 70%)",
        }}
      />
      {/* the sweeping beam, only while it counts */}
      {!done && (
        <span
          aria-hidden="true"
          className="absolute inset-0.5 rounded-full"
          style={{
            background: `conic-gradient(from ${p * 3.6 - 50}deg, transparent, rgb(255 255 255 / .35) 50deg, transparent 51deg)`,
          }}
        />
      )}
      {/* ping where the beam stopped */}
      {ran && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full ring-2 ring-primary-500 motion-safe:animate-[radar-ping_1.2s_ease-out_1]"
          style={{ opacity: 0 }}
        />
      )}
      <span className="relative text-[11px] leading-none font-extrabold tabular-nums">
        -{p}%
      </span>
    </span>
  );
};

export default PriceRadar;
