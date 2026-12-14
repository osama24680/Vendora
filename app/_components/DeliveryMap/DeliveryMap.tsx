"use client";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { CheckCircle2, PackageCheck, PackageOpen, Truck } from "lucide-react";
import { cn } from "@/lib/utils";
import { GOVERNORATES, SHIPPING_ZONES } from "@/lib/governorates";

// A stylised map of Egypt (simplified outline, the Nile, the capitals of all
// 27 governorates) with the Vendora box travelling from the Cairo hub to the
// chosen governorate. Delivery times come from the Shipping Info zones.
//
//  - Demo mode (no `progress`): pick a governorate and watch a whole trip.
//  - Order mode (`progress` 0..1 and a fixed governorate): the box waits where the
//    order is now (e.g. on the road, or at the door when delivered).

/** The governorate an address names (re-exported for OrderCard) */
export { findGovernorate as findCity } from "@/lib/governorates";

const HUB = { lon: 31.3, lat: 30.1 }; // Vendora hub, east Cairo

// lon/lat -> SVG (equirectangular, squeezed by cos 27°)
const X = (lon: number) => (lon - 24.6) * 36;
const Y = (lat: number) => (32 - lat) * 40;
const pt = (lon: number, lat: number) => `${X(lon).toFixed(1)},${Y(lat).toFixed(1)}`;

// Simplified outline, west -> along the coast -> Sinai -> Red Sea -> south
const OUTLINE = [
  [25, 31.6], [27.2, 31.4], [29.9, 31.25], [30.4, 31.5], [31.8, 31.55], [32.3, 31.3],
  [33.8, 31.15], [34.25, 31.3], [34.9, 29.5], [34.3, 27.9], [33.25, 28.85], [32.55, 29.95],
  [32.65, 29.1], [33.8, 27.2], [34.9, 25.1], [35.5, 23.9], [36.5, 22.3], [36.9, 22.0],
  [31.4, 22.0], [25, 22.0],
].map(([lon, lat]) => pt(lon, lat)).join(" ");

const NILE = [
  [31.4, 22.0], [32.9, 24.1], [32.6, 25.7], [32.73, 26.16], [32.25, 26.05], [31.7, 26.56], [31.2, 27.2], [30.75, 28.1],
  [31.1, 29.07], [31.24, 30.04],
].map(([lon, lat]) => pt(lon, lat)).join(" ");
const DELTA_W = `M${pt(31.24, 30.04)} Q${pt(30.7, 30.7)} ${pt(30.4, 31.45)}`;
const DELTA_E = `M${pt(31.24, 30.04)} Q${pt(31.5, 30.9)} ${pt(31.8, 31.5)}`;

const STAGES = [
  { icon: CheckCircle2, title: "Confirmed", until: 0.12 },
  { icon: PackageOpen, title: "Preparing", until: 0.3 },
  { icon: Truck, title: "On the way", until: 0.97 },
  { icon: PackageCheck, title: "Delivered", until: 1.01 },
];

// How the "trip" maps to the box's place on the road
const along = (t: number) => Math.min(1, Math.max(0, (t - 0.3) / 0.67));

const DeliveryMap = ({
  initialCity = "Alexandria",
  progress,
  className,
}: {
  initialCity?: string;
  progress?: number;
  className?: string;
}) => {
  const [chosen, setChosen] = useState(initialCity);
  const [t, setT] = useState(progress ?? 1);
  const path = useRef<SVGPathElement>(null);
  const [box, setBox] = useState({ x: X(HUB.lon), y: Y(HUB.lat) });
  const id = useId();
  const target = GOVERNORATES.find((c) => c.name === chosen) ?? GOVERNORATES[0];
  const zone = SHIPPING_ZONES[target.zone];

  // the road: a gentle arc from the hub to the city
  const road = useMemo(() => {
    const a = { x: X(HUB.lon), y: Y(HUB.lat) };
    const b = { x: X(target.lon), y: Y(target.lat) };
    const mx = (a.x + b.x) / 2;
    const my = (a.y + b.y) / 2;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const bend = 0.22;
    return `M${a.x},${a.y} Q${mx - dy * bend},${my + dx * bend} ${b.x},${b.y}`;
  }, [target]);

  // demo trip: replay whenever the city changes (order mode stays put)
  useEffect(() => {
    if (progress !== undefined) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const k = Math.min(1, (now - start) / 5200);
      setT(k);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [chosen, progress]);

  // box position on the road
  useEffect(() => {
    const p = path.current;
    if (!p) return;
    const len = p.getTotalLength();
    const at = p.getPointAtLength(len * along(t));
    setBox({ x: at.x, y: at.y });
  }, [t, road]);

  const stage = STAGES.findIndex((s) => t < s.until);
  const delivered = t >= 0.97;

  return (
    <div className={cn("not-prose grid gap-6 rounded-3xl bg-gray-950 p-5 text-white sm:p-7 md:grid-cols-[1.3fr_1fr]", className)}>
      <svg viewBox="0 0 450 420" className="w-full" role="img" aria-labelledby={`${id}-t`}>
        <title id={`${id}-t`}>
          {`Map of Egypt: a parcel going from Cairo to ${target.capital}, ${target.name}`}
        </title>
        <defs>
          <radialGradient id={`${id}-glow`}>
            <stop offset="0" stopColor="#b97753" stopOpacity=".55" />
            <stop offset="1" stopColor="#b97753" stopOpacity="0" />
          </radialGradient>
        </defs>
        <polygon points={OUTLINE} fill="#2d231c" stroke="#5c4f45" strokeWidth="1.5" strokeLinejoin="round" />
        <polyline points={NILE} fill="none" stroke="#3d6f86" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d={DELTA_W} fill="none" stroke="#3d6f86" strokeWidth="2" />
        <path d={DELTA_E} fill="none" stroke="#3d6f86" strokeWidth="2" />

        {/* cities */}
        {GOVERNORATES.map((c) => (
          <g key={c.name} className="cursor-pointer" onClick={() => progress === undefined && setChosen(c.name)}>
            <circle cx={X(c.lon)} cy={Y(c.lat)} r={c.name === chosen ? 4.5 : 2.6} fill={c.name === chosen ? "#b97753" : "#a8998a"} />
          </g>
        ))}

        {/* the road, drawn as the box travels */}
        <path d={road} fill="none" stroke="#5c4f45" strokeWidth="2" strokeDasharray="4 5" />
        <path
          ref={path}
          d={road}
          fill="none"
          stroke="#b97753"
          strokeWidth="2.5"
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray="1"
          strokeDashoffset={1 - along(t)}
        />

        {/* hub */}
        <circle cx={X(HUB.lon)} cy={Y(HUB.lat)} r="18" fill={`url(#${id}-glow)`} />
        <text x={X(HUB.lon) + 10} y={Y(HUB.lat) + 22} fill="#a8998a" fontSize="10" fontWeight="600">
          Vendora hub
        </text>

        {/* destination pin */}
        <g transform={`translate(${X(target.lon)} ${Y(target.lat)})`}>
          <g className={cn(delivered && "motion-safe:animate-[pop_.4s_both]")}>
            <path d="M0 0 C-7 -9 -7 -18 0 -18 C7 -18 7 -9 0 0Z" fill={delivered ? "#b97753" : "#786a5e"} />
            <circle cy="-12" r="2.6" fill="#1e1611" />
          </g>
          <text x="9" y="-8" fill="#fff" fontSize="12" fontWeight="700">
            {target.name}
          </text>
        </g>

        {/* the box */}
        <g transform={`translate(${box.x} ${box.y})`}>
          <g className={cn(stage === 1 && "motion-safe:animate-[pulse_1s_ease-in-out_infinite]")}>
            <rect x="-8" y="-17" width="16" height="13" rx="2" fill="#c89b6d" stroke="#1e1611" strokeWidth="1" />
            <rect x="-2" y="-17" width="4" height="13" fill="#ecd6aa" />
          </g>
        </g>
      </svg>

      <div className="flex flex-col">
        {progress === undefined ? (
          <label className="text-sm text-gray-300">
            Deliver to
            <select
              value={chosen}
              onChange={(e) => setChosen(e.target.value)}
              className="mt-1.5 block w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-white"
            >
              {GOVERNORATES.map((c) => (
                <option key={c.name} value={c.name} className="text-gray-900">
                  {c.name}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <p className="text-sm text-gray-300">
            Delivering to <strong className="text-white">{target.name}</strong>
          </p>
        )}
        <p className="mt-3 text-sm text-gray-400">
          {zone.name}: <span className="font-semibold text-white">{zone.time}</span>
        </p>

        <ol className="mt-6 space-y-3" aria-live="polite">
          {STAGES.map(({ icon: Icon, title }, i) => {
            const done = i < stage || delivered;
            const now = i === stage && !delivered;
            return (
              <li key={title} className={cn("flex items-center gap-3 text-sm transition-colors", done || now ? "text-white" : "text-gray-500")}>
                <span
                  className={cn(
                    "flex size-8 items-center justify-center rounded-full ring-1 transition-colors",
                    done ? "bg-primary-500 ring-primary-500" : now ? "ring-primary-500 text-primary-500" : "ring-white/15",
                  )}
                >
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                {title}
                {now && <span className="sr-only">(current step)</span>}
              </li>
            );
          })}
        </ol>
        {progress === undefined && (
          <p className="mt-auto pt-6 text-xs text-gray-500">
            An example trip. Tap a governorate on the map or pick one above.
          </p>
        )}
      </div>
    </div>
  );
};

export default DeliveryMap;
