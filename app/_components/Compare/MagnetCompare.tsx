"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowRight, Crown, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCompare } from "./CompareContext";
import type { ICompareItem } from "./compareItem";

// "Magnetic compare": drag a product photo (any element with data-magnet =
// its ICompareItem as JSON) toward another product. Close enough, the other
// card pulls it in like a magnet; let go and the two clack together and a
// head-to-head opens, built row by row with the winner of each row marked.
//
// Pointer-fine only (mouse / pen); touch keeps scrolling normally. A drag
// starts after 8px, so a plain click still opens the product.

const PULL = 140; // px from a card's centre where the magnet catches

interface IDuel {
  a: ICompareItem;
  b: ICompareItem;
}

const finalPrice = (i: ICompareItem) => i.priceAfterDiscount ?? i.price;
const off = (i: ICompareItem) =>
  i.priceAfterDiscount ? Math.round((1 - i.priceAfterDiscount / i.price) * 100) : 0;

const ROWS: {
  label: string;
  show: (i: ICompareItem) => string;
  score: (i: ICompareItem) => number;
}[] = [
  { label: "Price", show: (i) => `${finalPrice(i).toLocaleString()} EGP`, score: (i) => -finalPrice(i) },
  { label: "Discount", show: (i) => (off(i) ? `-${off(i)}%` : "—"), score: off },
  { label: "Rating", show: (i) => `${i.ratingsAverage} ★ (${i.ratingsQuantity})`, score: (i) => i.ratingsAverage },
  { label: "Sold", show: (i) => i.sold.toLocaleString(), score: (i) => i.sold },
  { label: "In stock", show: (i) => (i.quantity > 0 ? `${i.quantity}` : "Sold out"), score: (i) => i.quantity },
];

function readItem(el: Element): ICompareItem | null {
  try {
    return JSON.parse((el as HTMLElement).dataset.magnet ?? "");
  } catch {
    return null;
  }
}

const MagnetCompare = () => {
  const [duel, setDuel] = useState<IDuel | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const compare = useCompare();
  const router = useRouter();

  // ---- the drag (plain DOM: it follows the pointer every frame) ----
  useEffect(() => {
    if (!matchMedia("(pointer: fine)").matches) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

    let from: HTMLElement | null = null;
    let item: ICompareItem | null = null;
    let start = { x: 0, y: 0 };
    let ghost: HTMLElement | null = null;
    let target: HTMLElement | null = null;
    let justDragged = false;

    const others = () =>
      [...document.querySelectorAll<HTMLElement>("[data-magnet]")].filter(
        (el) => el !== from && readItem(el)?._id !== item?._id,
      );

    const setTarget = (next: HTMLElement | null) => {
      if (next === target) return;
      target?.classList.remove("magnet-hot");
      next?.classList.add("magnet-hot");
      target = next;
    };

    const down = (e: PointerEvent) => {
      if (e.button !== 0) return;
      const el = (e.target as Element).closest<HTMLElement>("[data-magnet]");
      if (!el) return;
      from = el;
      item = readItem(el);
      start = { x: e.clientX, y: e.clientY };
    };

    const move = (e: PointerEvent) => {
      if (!from || !item) return;
      if (!ghost) {
        if (Math.hypot(e.clientX - start.x, e.clientY - start.y) < 8) return;
        // lift a copy of the photo
        const img = from.querySelector("img");
        ghost = document.createElement("div");
        Object.assign(ghost.style, {
          position: "fixed",
          left: "0",
          top: "0",
          width: "120px",
          height: "120px",
          zIndex: "90",
          pointerEvents: "none",
          borderRadius: "22px",
          background: "#fff",
          boxShadow: "0 24px 40px -12px rgb(30 22 17 / .45)",
          padding: "10px",
          rotate: "-6deg",
        });
        if (img) {
          const copy = document.createElement("img");
          copy.src = img.currentSrc || img.src;
          Object.assign(copy.style, { width: "100%", height: "100%", objectFit: "contain" });
          ghost.append(copy);
        }
        document.body.append(ghost);
        document.body.classList.add("magnet-dragging");
        from.classList.add("magnet-from");
      }
      // nearest other product inside the pull radius
      let best: HTMLElement | null = null;
      let bestD = PULL;
      let bestC = { x: 0, y: 0 };
      for (const el of others()) {
        const r = el.getBoundingClientRect();
        const c = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
        const d = Math.hypot(c.x - e.clientX, c.y - e.clientY);
        if (d < bestD) {
          best = el;
          bestD = d;
          bestC = c;
        }
      }
      setTarget(best);
      // the magnet: the closer, the harder it pulls the photo to the centre
      const pull = best ? Math.pow(1 - bestD / PULL, 0.6) * 0.75 : 0;
      const x = e.clientX + (bestC.x - e.clientX) * pull - 60;
      const y = e.clientY + (bestC.y - e.clientY) * pull - 60;
      ghost.style.transform = `translate(${x}px, ${y}px) scale(${best ? 0.9 : 1})`;
    };

    const end = async () => {
      const g = ghost;
      const a = item;
      const hit = target;
      const fromEl = from;
      from = null;
      item = null;
      ghost = null;
      if (!g) return;
      justDragged = true;
      setTimeout(() => (justDragged = false), 0);
      document.body.classList.remove("magnet-dragging");
      fromEl?.classList.remove("magnet-from");
      setTarget(null);

      const b = hit && readItem(hit);
      if (hit && a && b) {
        // clack: snap onto the card, both cards jolt
        const r = hit.getBoundingClientRect();
        if (!still) {
          await g.animate(
            [{}, { transform: `translate(${r.left + r.width / 2 - 60}px, ${r.top + r.height / 2 - 60}px) scale(.7)`, opacity: 0.2 }],
            { duration: 160, easing: "cubic-bezier(.6,0,.9,.4)", fill: "forwards" },
          ).finished;
          const jolt = [
            { translate: "0 0" },
            { translate: "-5px 0" },
            { translate: "4px 0" },
            { translate: "0 0" },
          ];
          hit.animate(jolt, { duration: 260 });
        }
        g.remove();
        setDuel({ a, b });
      } else {
        // no partner: the photo goes back where it came from
        const r = fromEl?.getBoundingClientRect();
        if (r && !still)
          await g.animate(
            [{}, { transform: `translate(${r.left + r.width / 2 - 60}px, ${r.top + r.height / 2 - 60}px) scale(.5)`, opacity: 0 }],
            { duration: 280, easing: "ease-in", fill: "forwards" },
          ).finished;
        g.remove();
      }
    };

    // a drag must not also count as a click on the product link
    const click = (e: MouseEvent) => {
      if (justDragged) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    const dragstart = (e: DragEvent) => {
      if ((e.target as Element).closest?.("[data-magnet]")) e.preventDefault();
    };

    addEventListener("pointerdown", down);
    addEventListener("pointermove", move);
    addEventListener("pointerup", end);
    addEventListener("pointercancel", end);
    addEventListener("click", click, true);
    addEventListener("dragstart", dragstart);
    return () => {
      removeEventListener("pointerdown", down);
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", end);
      removeEventListener("pointercancel", end);
      removeEventListener("click", click, true);
      removeEventListener("dragstart", dragstart);
      ghost?.remove();
    };
  }, []);

  useEffect(() => {
    const d = dialog.current;
    if (duel && d && !d.open) d.showModal();
  }, [duel]);

  const close = () => {
    dialog.current?.close();
    setDuel(null);
  };

  const fullCompare = () => {
    if (!duel) return;
    for (const i of [duel.a, duel.b]) if (!compare.has(i._id)) compare.toggle(i);
    close();
    router.push("/compare");
  };

  if (!duel) return null;
  const { a, b } = duel;
  const wins = ROWS.map((r) => Math.sign(r.score(a) - r.score(b)));
  const score = wins.reduce((s, w) => s + w, 0);

  return (
    <dialog
      ref={dialog}
      aria-label={`${a.title} versus ${b.title}`}
      onClose={() => setDuel(null)}
      onClick={(e) => e.target === e.currentTarget && close()}
      className="m-auto w-[min(40rem,calc(100vw-2rem))] max-w-none overflow-visible bg-transparent p-0 backdrop:bg-gray-950/55 backdrop:backdrop-blur-sm"
    >
      <div className="relative rounded-3xl bg-white p-5 shadow-2xl sm:p-7">
        <button
          type="button"
          onClick={close}
          aria-label="Close comparison"
          className="absolute top-3 right-3 flex size-9 items-center justify-center rounded-full text-gray-600 ring-1 ring-gray-200 transition hover:bg-gray-900 hover:text-white"
        >
          <X className="size-4" />
        </button>

        {/* the two, slamming together */}
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
          {[a, b].map((p, side) => (
            <div
              key={p._id}
              className={cn(
                "flex flex-col items-center text-center",
                side ? "order-3 motion-safe:animate-[duel-right_.5s_cubic-bezier(.3,1.4,.5,1)]" : "motion-safe:animate-[duel-left_.5s_cubic-bezier(.3,1.4,.5,1)]",
              )}
            >
              <div className="relative size-24 rounded-2xl bg-gray-50 sm:size-28">
                <Image src={p.imageCover} alt="" fill sizes="112px" className="object-contain p-2 mix-blend-multiply" />
              </div>
              <p className="mt-2 line-clamp-2 text-sm font-semibold text-gray-900">{p.title}</p>
            </div>
          ))}
          <span className="order-2 flex size-11 items-center justify-center rounded-full bg-gray-900 font-heading text-sm font-bold text-white motion-safe:animate-[pop_.4s_.35s_both]">
            VS
          </span>
        </div>

        <dl className="mt-6 divide-y divide-gray-100 text-sm">
          {ROWS.map((row, i) => (
            <div
              key={row.label}
              className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 py-2.5 motion-safe:animate-[fitting-in_.3s_both]"
              style={{ animationDelay: `${450 + i * 120}ms` }}
            >
              {[a, b].map((p, side) => {
                const won = side ? wins[i] < 0 : wins[i] > 0;
                return (
                  <dd
                    key={p._id}
                    className={cn(
                      "flex items-center gap-1.5",
                      side ? "order-3 justify-end" : "justify-start",
                      won ? "font-bold text-gray-900" : "text-gray-500",
                    )}
                  >
                    {won && !side && <Crown className="size-3.5 text-primary-500" aria-label="better" />}
                    {row.show(p)}
                    {won && !!side && <Crown className="size-3.5 text-primary-500" aria-label="better" />}
                  </dd>
                );
              })}
              <dt className="order-2 text-xs font-semibold tracking-wide text-gray-500 uppercase">
                {row.label}
              </dt>
            </div>
          ))}
        </dl>

        <p
          className="mt-4 text-center text-sm text-gray-600 motion-safe:animate-[fitting-in_.3s_both]"
          style={{ animationDelay: `${450 + ROWS.length * 120}ms` }}
        >
          {score === 0 ? (
            "Too close to call: it comes down to taste."
          ) : (
            <>
              <strong className="text-gray-900">{(score > 0 ? a : b).title}</strong> wins{" "}
              {Math.max(...[1, -1].map((s) => wins.filter((w) => w === s).length))} of {ROWS.length} rows.
            </>
          )}
        </p>

        <button
          type="button"
          onClick={fullCompare}
          className="group mx-auto mt-5 flex items-center gap-1.5 rounded-xl bg-gray-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-600"
        >
          Open the full comparison
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
        </button>
      </div>
    </dialog>
  );
};

export default MagnetCompare;
