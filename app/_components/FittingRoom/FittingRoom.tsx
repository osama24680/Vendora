"use client";
import { useEffect, useRef, useState } from "react";
import { Shuffle, X } from "lucide-react";
import toast from "react-hot-toast";
import { shuffleLook } from "./shuffleLook";
import { garmentImage } from "../BagFly/cloth";
import { useFittingRoom, type IWornItem } from "./FittingRoomContext";
import Mannequin from "./Mannequin";
import {
  SLOT_LABEL,
  SLOT_ORDER,
  ZONES,
  type IZone,
  type Slot,
} from "./wearables";

// One piece on the mannequin: the product cut out of its photo and laid in
// its slot's box (or boxes: one per foot for shoes and socks)
function Garment({
  item,
  zones,
  slot,
  layer,
  justPut,
}: {
  item: IWornItem;
  zones: IZone[];
  slot: Slot;
  layer: number;
  justPut: boolean;
}) {
  const [src, setSrc] = useState<string>();
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let alive = true;
    garmentImage(item.image).then((url) => alive && setSrc(url));
    return () => {
      alive = false;
    };
  }, [item.image]);

  // The piece settles onto the body like fabric: drops a little, stretches,
  // then relaxes into place
  useEffect(() => {
    if (!src || !justPut || !wrap.current) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    wrap.current
      .querySelectorAll<HTMLElement>("[data-piece]")
      .forEach((el, i) =>
        el.animate(
          [
            {
              transform: "translateY(-16%) scaleY(1.06) skewX(-4deg)",
              opacity: 0,
            },
            {
              transform: "translateY(2%) scaleY(0.97) skewX(1.5deg)",
              opacity: 1,
              offset: 0.62,
            },
            { transform: "none", opacity: 1 },
          ],
          {
            duration: 640,
            delay: i * 70,
            easing: "cubic-bezier(0.2, 0.8, 0.3, 1)",
            fill: "backwards",
          },
        ),
      );
  }, [src, justPut]);

  if (!src) return null;
  // Shoes and socks are one photo per foot: the second foot is mirrored
  const mirrorSecond = slot === "shoes" || slot === "socks";
  return (
    <div ref={wrap} className="absolute inset-0" style={{ zIndex: 10 + layer }}>
      {zones.map((zone, i) => (
        <div
          key={i}
          data-piece
          className="absolute"
          style={{
            left: `${zone.x}%`,
            top: `${zone.y}%`,
            width: `${zone.w}%`,
            height: `${zone.h}%`,
            transformOrigin: zone.align === "top" ? "50% 0" : "50% 100%",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- a data: URL cut out in the browser */}
          <img
            src={src}
            alt=""
            className="size-full object-contain drop-shadow-[0_4px_5px_rgb(17_24_39/0.22)]"
            style={{
              objectPosition: zone.align === "top" ? "50% 0" : "50% 100%",
              transform: mirrorSecond && i === 1 ? "scaleX(-1)" : undefined,
            }}
          />
        </div>
      ))}
    </div>
  );
}

export default function FittingRoom() {
  const { isOpen, body, worn, lastId, takeOff, wearOutfit, close } =
    useFittingRoom();
  const [shuffling, setShuffling] = useState(false);

  // A whole colour-matched outfit for the current model
  const shuffle = async () => {
    setShuffling(true);
    try {
      const ids = Object.values(worn).map((item) => item!.id);
      const outfit = await shuffleLook(body, ids);
      if (outfit.length) wearOutfit(outfit);
      else toast.error("No pieces to build a look from");
    } catch {
      toast.error("Could not build a look right now");
    } finally {
      setShuffling(false);
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, close]);

  if (!isOpen) return null;
  const pieces = SLOT_ORDER.filter((slot) => worn[slot]);

  return (
    <aside
      aria-label="Fitting room"
      className="fixed top-24 left-4 z-40 flex w-64 flex-col rounded-3xl bg-white/90 p-3 shadow-lift ring-1 ring-gray-200/80 backdrop-blur-md motion-safe:animate-[fitting-in_420ms_cubic-bezier(0.2,0.8,0.3,1)] max-sm:inset-x-3 max-sm:top-auto max-sm:bottom-3 max-sm:w-auto max-sm:flex-row max-sm:gap-3"
    >
      <div className="flex items-start justify-between gap-2 px-1 pb-2 max-sm:hidden">
        <div>
          <h2 className="font-heading text-base font-bold text-gray-900">
            Fitting room
          </h2>
          <p className="text-xs text-gray-500">
            Tap the hanger on a piece to wear it
          </p>
        </div>
        <button
          type="button"
          onClick={close}
          aria-label="Close fitting room"
          className="flex size-8 shrink-0 items-center justify-center rounded-xl text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900"
        >
          <X className="size-4" />
        </button>
      </div>

      {/* The stage: mannequin with the pieces layered on it */}
      <div className="relative mx-auto aspect-2/5 h-[min(46vh,380px)] shrink-0 rounded-2xl bg-radial-[at_50%_30%] from-white to-gray-100 max-sm:h-56 max-sm:mx-0">
        <Mannequin body={body} />
        {SLOT_ORDER.map((slot, layer) => {
          const item = worn[slot];
          return item ? (
            <Garment
              key={`${slot}-${item.id}`}
              item={item}
              slot={slot}
              zones={ZONES[body][slot]}
              layer={layer}
              justPut={item.id === lastId}
            />
          ) : null;
        })}
      </div>

      <div className="flex min-w-0 flex-1 flex-col pt-3 max-sm:pt-0">
        <div className="mb-2 hidden items-start justify-between gap-2 max-sm:flex">
          <h2 className="font-heading text-sm font-bold text-gray-900">
            Fitting room
          </h2>
          <button
            type="button"
            onClick={close}
            aria-label="Close fitting room"
            className="-mt-1 -mr-1 flex size-8 shrink-0 items-center justify-center rounded-xl text-gray-500 hover:bg-gray-100"
          >
            <X className="size-4" />
          </button>
        </div>
        <button
          type="button"
          onClick={shuffle}
          disabled={shuffling}
          className="group mb-2 flex items-center justify-center gap-2 rounded-xl bg-gray-900 px-3 py-2 text-xs font-semibold text-white transition hover:bg-primary-600 disabled:opacity-60"
        >
          <Shuffle
            className={`size-3.5 transition-transform group-hover:rotate-180 ${shuffling ? "animate-spin" : ""}`}
            aria-hidden="true"
          />
          {shuffling ? "Matching colours..." : "Shuffle a look"}
        </button>
        <p className="mb-1.5 px-1 text-[11px] font-semibold tracking-wider text-gray-400 uppercase">
          {body === "men" ? "Men's" : "Women's"} model · wearing {pieces.length}
        </p>
        {pieces.length === 0 ? (
          <p className="px-1 text-xs text-gray-500">Nothing on yet.</p>
        ) : (
          <ul className="flex flex-col gap-1.5 overflow-y-auto max-sm:max-h-40">
            {pieces.map((slot) => {
              const item = worn[slot]!;
              return (
                <li
                  key={slot}
                  className="flex items-center gap-2 rounded-xl bg-gray-50 p-1.5 pr-1"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- already loaded by the card */}
                  <img
                    src={item.image}
                    alt=""
                    className="size-9 shrink-0 rounded-lg bg-white object-contain mix-blend-multiply"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[10px] font-semibold tracking-wide text-gray-400 uppercase">
                      {SLOT_LABEL[slot]}
                    </span>
                    <span className="block truncate text-xs font-medium text-gray-800">
                      {item.title}
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => takeOff(slot)}
                    aria-label={`Take off ${item.title}`}
                    className="flex size-7 shrink-0 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-white hover:text-gray-900"
                  >
                    <X className="size-3.5" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </aside>
  );
}
