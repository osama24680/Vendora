// "Into the bag" add-to-cart effect.
//
// A paper Vendora shopping bag, drawn in 3D (front, side gusset, open top,
// rope handles), is set down on the "floor" at the bottom of the screen with
// a shadow under it. The product photo lifts off the page, shrinks and drops
// inside, "+N" pops (N = how many were added), then the bag is lifted away by
// its handles.
//
// It is plain DOM + Web Animations (no React state), so any AddButton can run
// it without a provider. The bag comes down at once on click; the product only
// drops in once the cart request has actually succeeded (success()). If the
// request fails, fail() lifts the bag away empty. If the product was already
// in the cart, rejected() flies the photo to the bag, the bag refuses it (a
// "no" shake) and the photo flies back to its place on the page.

import { clothFilter, cutOut } from "./cloth";

export interface IBagFlight {
  /** The add worked: drop the photo in, pop "+count", lift the bag away */
  success: (count?: number) => Promise<void>;
  /** The add did not happen: the bag is lifted away empty */
  fail: () => Promise<void>;
  /** Already in the cart: the photo comes to the bag, is refused, flies back */
  rejected: () => Promise<void>;
}

// Bag geometry, in px. The front face is W x H; the side gusset is D wide and
// rises T toward the back (that slant is what makes it read as 3D); HH is the
// room above the bag for the handles.
const W = 150;
const H = 176;
const D = 34;
const T = 17;
const HH = 64;
const BW = W + D; // whole drawing width
const BH = HH + T + H; // whole drawing height
const TOP = HH + T; // y of the front face's top edge (the bag mouth)
const FLOOR = 28; // the floor: gap between the bag's base and the screen bottom

const ink = "#1e1611";
const accent = "#b97753";
const rope = "#221f1b";

const noFlight: IBagFlight = {
  success: async () => {},
  fail: async () => {},
  rejected: async () => {},
};

// Only one bag on screen: a new click clears the previous one
let current: { remove: () => void } | null = null;

// The product photo to fly: tagged data-cart-image={productId}. If the same
// product is on screen more than once (hero card + grid), take the visible
// one closest to the button that was clicked.
function findImage(productId: string, button: HTMLElement) {
  const b = button.getBoundingClientRect();
  let best: HTMLImageElement | null = null;
  let bestDist = Infinity;
  document
    .querySelectorAll<HTMLImageElement>(
      `img[data-cart-image="${CSS.escape(productId)}"]`,
    )
    .forEach((img) => {
      const r = img.getBoundingClientRect();
      const visible =
        r.width > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0;
      if (!visible) return;
      const d = Math.hypot(
        r.left + r.width / 2 - (b.left + b.width / 2),
        r.top + r.height / 2 - (b.top + b.height / 2),
      );
      if (d < bestDist) {
        best = img;
        bestDist = d;
      }
    });
  return best as HTMLImageElement | null;
}

function el(tag: string, style: Partial<CSSStyleDeclaration>, html = "") {
  const node = document.createElement(tag);
  Object.assign(node.style, style);
  node.innerHTML = html;
  return node;
}

// A rope handle: a dark cord with a thin highlight on top, so it looks round
const cord = (d: string) =>
  `<path d="${d}" stroke="${rope}" stroke-width="3.4" stroke-linecap="round" fill="none"/>
   <path d="${d}" stroke="rgb(255 255 255 / 0.22)" stroke-width="1.1" stroke-linecap="round" fill="none" transform="translate(-0.9 -0.9)"/>`;

// Everything BEHIND the product: the dark inside of the bag seen through the
// open top, and the back handle.
const backSvg = `<svg width="${BW}" height="${BH}" viewBox="0 0 ${BW} ${BH}" fill="none">
  <defs>
    <linearGradient id="vb-inside" x1="0" y1="${HH}" x2="0" y2="${TOP}" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#7d7468"/>
      <stop offset="1" stop-color="#b3a999"/>
    </linearGradient>
  </defs>
  ${cord(`M${D + W * 0.3} ${HH + 2} C ${D + W * 0.3} 4, ${D + W * 0.7} 4, ${D + W * 0.7} ${HH + 2}`)}
  <polygon points="0,${TOP} ${D},${HH} ${BW},${HH} ${W},${TOP}" fill="url(#vb-inside)"/>
</svg>`;

// Everything IN FRONT of the product: the side gusset, the front face with
// its paper shading and the logo, and the front handle through two grommets.
const frontSvg = `<svg width="${BW}" height="${BH}" viewBox="0 0 ${BW} ${BH}" fill="none">
  <defs>
    <linearGradient id="vb-paper" x1="0" y1="${TOP}" x2="0" y2="${BH}" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#fdfcfa"/>
      <stop offset="1" stop-color="#ede9e2"/>
    </linearGradient>
    <linearGradient id="vb-light" x1="0" y1="0" x2="${W}" y2="0" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#fff" stop-opacity="0.55"/>
      <stop offset="0.6" stop-color="#fff" stop-opacity="0"/>
      <stop offset="1" stop-color="#000" stop-opacity="0.05"/>
    </linearGradient>
    <linearGradient id="vb-side" x1="${W}" y1="${HH}" x2="${BW}" y2="${BH}" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#e2dcd2"/>
      <stop offset="1" stop-color="#c4bcae"/>
    </linearGradient>
  </defs>

  <!-- side gusset, with the paper's folds -->
  <polygon points="${W},${TOP} ${BW},${HH} ${BW},${BH - T} ${W},${BH}" fill="url(#vb-side)"/>
  <path d="M${W + D / 2} ${TOP - T / 2} V ${TOP + H * 0.72} L ${W} ${BH} M${W + D / 2} ${TOP + H * 0.72} L ${BW} ${BH - T}"
    stroke="rgb(0 0 0 / 0.12)" stroke-width="1"/>
  <path d="M${W + D / 2 + 1.2} ${TOP - T / 2} V ${TOP + H * 0.72 - 1}"
    stroke="rgb(255 255 255 / 0.35)" stroke-width="1"/>

  <!-- front face: paper, light from the top left, folded lip, base fold -->
  <rect x="0" y="${TOP}" width="${W}" height="${H}" fill="url(#vb-paper)"/>
  <rect x="0" y="${TOP}" width="${W}" height="${H}" fill="url(#vb-light)"/>
  <rect x="0" y="${TOP}" width="${W}" height="13" fill="#f1ede6"/>
  <path d="M0 ${TOP + 13} H ${W}" stroke="rgb(0 0 0 / 0.07)"/>
  <rect x="0" y="${BH - 7}" width="${W}" height="7" fill="rgb(0 0 0 / 0.045)"/>
  <rect x="0.5" y="${TOP + 0.5}" width="${W - 1}" height="${H - 1}" stroke="rgb(0 0 0 / 0.08)"/>
  <path d="M0.9 ${TOP} V ${BH}" stroke="#fff" stroke-opacity="0.9"/>

  <!-- the Vendora mark and wordmark, same as the site logo -->
  <g transform="translate(${W / 2 - 19} ${TOP + 40}) scale(0.95)">
    <rect width="40" height="40" rx="12" fill="${ink}"/>
    <path d="M15 14v-2.5a5 5 0 0 1 10 0V14" stroke="#dfad7d" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M11.5 16.5h5.2L20 25.2l3.3-8.7h5.2L22.4 30a2.6 2.6 0 0 1-4.8 0Z" fill="${accent}"/>
  </g>
  <text x="${W / 2}" y="${TOP + 108}" text-anchor="middle" fill="${ink}"
    style="font: 700 21px var(--font-heading), sans-serif; letter-spacing: -0.02em">vendora<tspan fill="${accent}">.</tspan></text>
  <text x="${W / 2}" y="${TOP + 126}" text-anchor="middle" fill="#9b958c"
    style="font: 600 6.5px var(--font-heading), sans-serif; letter-spacing: 0.22em">EVERYTHING YOU LOVE</text>

  <!-- grommets, then the front rope coming out of them -->
  <circle cx="${W * 0.3}" cy="${TOP + 24}" r="3.4" fill="#ddd8cf" stroke="#8a8276" stroke-width="1.2"/>
  <circle cx="${W * 0.7}" cy="${TOP + 24}" r="3.4" fill="#ddd8cf" stroke="#8a8276" stroke-width="1.2"/>
  ${cord(`M${W * 0.3} ${TOP + 24} C ${W * 0.3} 14, ${W * 0.7} 14, ${W * 0.7} ${TOP + 24}`)}
</svg>`;

export function startBagFlight(
  productId: string,
  button: HTMLElement,
): IBagFlight {
  if (
    typeof window === "undefined" ||
    !("animate" in HTMLElement.prototype) ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return noFlight;

  current?.remove();

  const img = findImage(productId, button);
  // Cut the product out of its backdrop while the bag is landing
  const cut = img ? cutOut(img.currentSrc || img.src) : Promise.resolve(null);
  const source = (img ?? button).getBoundingClientRect();
  // The bag is set down right under the product, kept inside the screen
  const centre = source.left + source.width / 2;
  const left = Math.min(Math.max(centre - BW / 2, 16), innerWidth - BW - 16);
  const top = innerHeight - FLOOR - BH;

  // The shadow lies on the floor and never moves; only its size and
  // darkness change with how high the bag is
  const shadow = el("div", {
    position: "fixed",
    left: `${left - 10}px`,
    bottom: `${FLOOR - 12}px`,
    width: `${BW + 26}px`,
    height: "26px",
    zIndex: "69",
    pointerEvents: "none",
    opacity: "0",
    background: [
      // tight, dark contact shadow right under the base
      "radial-gradient(closest-side at 46% 50%, rgb(17 24 39 / 0.45), transparent 70%)",
      // soft, wide shadow around it
      "radial-gradient(closest-side, rgb(17 24 39 / 0.22), transparent)",
    ].join(","),
  });
  shadow.setAttribute("aria-hidden", "true");

  const cloth = clothFilter();

  // The bag: back layer < product photo < front layer
  const wrap = el("div", {
    position: "fixed",
    left: `${left}px`,
    bottom: `${FLOOR}px`,
    width: `${BW}px`,
    height: `${BH}px`,
    zIndex: "70",
    pointerEvents: "none",
    opacity: "0",
    transformOrigin: "50% 100%", // squash and tilt from the base
    filter: "drop-shadow(0 10px 14px rgb(17 24 39 / 0.18))",
  });
  wrap.setAttribute("aria-hidden", "true");
  const layer = (z: string, svg: string) =>
    el("div", { position: "absolute", inset: "0", zIndex: z }, svg);
  wrap.append(layer("1", backSvg), layer("3", frontSvg));

  document.body.append(shadow, wrap);

  let removed = false;
  const remove = () => {
    if (removed) return;
    removed = true;
    wrap.remove();
    shadow.remove();
    if (img) {
      img.style.transition = "opacity 300ms ease";
      img.style.opacity = "";
    }
    if (current?.remove === remove) current = null;
  };
  current = { remove };

  // 1. Set down: falls (speeding up, like gravity), lands, squashes a little
  //    under its weight and settles. The shadow grows and darkens as it nears
  //    the floor.
  const LAND = 720;
  const fall = "cubic-bezier(0.55, 0, 1, 0.45)";
  const land = wrap.animate(
    [
      {
        transform: "translateY(-170px) rotate(-3deg)",
        opacity: 0,
        easing: fall,
      },
      {
        transform: "translateY(-130px) rotate(-2deg)",
        opacity: 1,
        offset: 0.12,
        easing: fall,
      },
      {
        transform: "translateY(0) rotate(0deg) scale(1, 1)",
        opacity: 1,
        offset: 0.6,
        easing: "ease-out",
      },
      {
        transform: "translateY(0) scale(1.05, 0.93)",
        opacity: 1,
        offset: 0.73,
        easing: "ease-in-out",
      },
      {
        transform: "translateY(-3px) scale(0.985, 1.025)",
        opacity: 1,
        offset: 0.86,
        easing: "ease-in-out",
      },
      { transform: "translateY(0) scale(1, 1)", opacity: 1 },
    ],
    { duration: LAND, fill: "forwards" },
  );
  shadow.animate(
    [
      { transform: "scale(0.3)", opacity: 0, easing: fall },
      { transform: "scale(1, 1)", opacity: 1, offset: 0.6 },
      { transform: "scale(1.1, 1)", opacity: 1, offset: 0.73 },
      { transform: "scale(1, 1)", opacity: 1 },
    ],
    { duration: LAND, fill: "forwards" },
  );

  // 4. Lifted away by the handles: a small tug with a tilt, then up and out,
  //    while the shadow shrinks and fades as the bag leaves the floor
  const lift = async (delay: number) => {
    if (removed) return;
    const opts = { duration: 640, delay, fill: "forwards" as const };
    shadow.animate(
      [
        { transform: "scale(1)", opacity: 1, easing: "ease-in" },
        {
          transform: "scale(0.85)",
          opacity: 0.7,
          offset: 0.25,
          easing: "ease-in",
        },
        { transform: "scale(0.3)", opacity: 0 },
      ],
      opts,
    );
    await wrap
      .animate(
        [
          {
            transform: "translateY(0) rotate(0deg)",
            opacity: 1,
            easing: "ease-out",
          },
          {
            transform: "translateY(-12px) rotate(-2deg)",
            opacity: 1,
            offset: 0.25,
            easing: "cubic-bezier(0.5, 0, 0.9, 0.4)",
          },
          { transform: "translateY(-230px) rotate(3deg)", opacity: 0 },
        ],
        opts,
      )
      .finished.catch(() => {});
    remove();
  };

  // A copy of the photo, placed exactly over the original, inside the bag's
  // layer stack, plus where "just above the open top" is for it
  const makeClone = async (z: string) => {
    if (!img) return null;
    // the cut-out is normally ready long before; never wait more than 250ms
    const cutSrc = await Promise.race([
      cut,
      new Promise<null>((r) => setTimeout(() => r(null), 250)),
    ]);
    if (removed) return null;
    const r = img.getBoundingClientRect();
    const cs = getComputedStyle(img);
    const x0 = r.left - left;
    const y0 = r.top - top;
    const clone = el("img", {
      position: "absolute",
      left: `${x0}px`,
      top: `${y0}px`,
      width: `${r.width}px`,
      height: `${r.height}px`,
      // the site sets img { max-width: 100% }: without this the copy would be
      // squeezed to the bag's width instead of matching the original
      maxWidth: "none",
      maxHeight: "none",
      objectFit: "contain",
      padding: cs.padding,
      boxSizing: "border-box",
      // Cut out: the product itself, with a shadow that follows its shape and
      // the fabric ripple. Not cut out (busy backdrop): blend the photo in.
      mixBlendMode: cutSrc ? "normal" : "multiply",
      filter: cutSrc
        ? `${cloth.css} drop-shadow(0 10px 9px rgb(17 24 39 / 0.28))`
        : "",
      transformOrigin: "0 0",
      zIndex: z,
    }) as HTMLImageElement;
    clone.src = cutSrc ?? (img.currentSrc || img.src);
    clone.alt = "";
    wrap.append(clone);
    img.style.transition = "none";
    img.style.opacity = "0";
    const s = Math.min(110 / r.width, 110 / r.height);
    return {
      clone,
      s,
      y0,
      dx: BW / 2 - (r.width * s) / 2 - x0,
      above: TOP + 8 - r.height * s - y0,
    };
  };

  // Drives the fabric ripple from an animation's progress: strength(p) says
  // how much the cloth flaps at each point of the flight (0..1)
  const ripple = (anim: Animation, strength: (p: number) => number) => {
    const total = Number(anim.effect?.getComputedTiming().endTime) || 1;
    const t0 = performance.now();
    const frame = () => {
      if (anim.playState === "finished" || removed) {
        cloth.set(0, 0);
        return;
      }
      const p = Math.min(1, Number(anim.currentTime ?? 0) / total);
      cloth.set(strength(p), (performance.now() - t0) / 1000);
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  };

  return {
    rejected: async () => {
      await land.finished.catch(() => {});
      if (removed) return;
      // In front of the bag (z 4): it never goes inside
      const c = await makeClone("4");
      if (c && img) {
        const { clone, s, dx, above } = c;
        const at = (rot: number, lift = 0) =>
          `translate(${dx}px, ${above - 14 - lift}px) scale(${s}) rotate(${rot}deg)`;
        const back = clone.animate(
          [
            {
              transform: "translate(0, 0) scale(1) rotate(0deg)",
              easing: "cubic-bezier(0.45, 0, 0.2, 1)",
            },
            { transform: at(0), offset: 0.32 },
            // the bag says no: a quick head-shake over the mouth
            { transform: at(-9), offset: 0.4 },
            { transform: at(9), offset: 0.48 },
            { transform: at(-6), offset: 0.55 },
            {
              transform: at(0, 6),
              offset: 0.62,
              easing: "cubic-bezier(0.45, 0, 0.2, 1)",
            },
            // and it flies back to exactly where it was
            { transform: "translate(0, 0) scale(1) rotate(0deg)" },
          ],
          { duration: 1500, fill: "forwards" },
        );
        // flaps on the way there, shakes, flaps on the way back, lies still
        ripple(back, (p) => Math.sin(Math.min(1, p / 0.95) * Math.PI) * 0.9);
        await back.finished.catch(() => {});
        img.style.opacity = "";
        clone.remove();
      }
      // the bag shakes "no" too, then is lifted away empty
      wrap.animate(
        [
          { transform: "rotate(0deg)" },
          { transform: "rotate(-3deg)" },
          { transform: "rotate(3deg)" },
          { transform: "rotate(0deg)" },
        ],
        { duration: 260, composite: "add" },
      );
      await lift(200);
    },

    fail: async () => {
      await land.finished.catch(() => {});
      await lift(150);
    },

    success: async (count = 1) => {
      await land.finished.catch(() => {});
      if (removed) return;

      // 2. The photo flies to the bag, between its back and front layers
      const c = await makeClone("2");
      if (c) {
        const { clone, s, y0, dx, above } = c;
        // Lifts off the page, flutters like loose fabric on its way, hangs
        // over the mouth, then drops in and slumps into the bag (squashed,
        // as cloth settles) behind the front face
        const inside = TOP + 26 - y0;
        // hang fully above the opening (not half-hidden behind the front)
        const hang = above - 30;
        const at = (
          y: number,
          sx: number,
          sy: number,
          rot: number,
          skew: number,
        ) =>
          `translate(${dx}px, ${y}px) scale(${sx}, ${sy}) rotate(${rot}deg) skewX(${skew}deg)`;
        const drop = clone.animate(
          [
            // each step has its own easing, so the offsets are real time:
            // lift off and travel, hang over the opening, then fall in
            {
              transform: "translate(0, 0) scale(1, 1) rotate(0deg) skewX(0deg)",
              easing: "cubic-bezier(0.3, 0, 0.4, 1)",
            },
            {
              transform: `translate(${dx * 0.55}px, ${hang * 0.6}px) scale(${(1 + s) / 2}, ${((1 + s) / 2) * 0.94}) rotate(-7deg) skewX(5deg)`,
              offset: 0.3,
              easing: "ease-out",
            },
            {
              transform: at(hang, s, s * 1.04, -4, -4),
              offset: 0.55,
              easing: "ease-in-out",
            },
            {
              transform: at(hang - 4, s * 0.98, s, 2, 3),
              offset: 0.66,
              // falls into the bag, speeding up like gravity
              easing: "cubic-bezier(0.55, 0, 1, 0.45)",
            },
            { transform: at(inside, s * 0.95, s * 0.8, 0, 6) },
          ],
          { duration: 980, fill: "forwards" },
        );
        // strongest mid-air, calming as it falls into the bag
        ripple(drop, (p) =>
          p < 0.66
            ? Math.sin((p / 0.66) * Math.PI * 0.5 + 0.35)
            : (1 - p) * 2.5,
        );
        await drop.finished.catch(() => {});
        clone.remove();
      }
      if (removed) return;

      // 3. The bag gives a little under the new weight, and "+count" floats up
      wrap.animate(
        [
          { transform: "scale(1, 1)" },
          { transform: "scale(1.035, 0.955)" },
          { transform: "scale(1, 1)" },
        ],
        { duration: 300, easing: "ease-out", composite: "add" },
      );
      const plus = el(
        "span",
        {
          position: "absolute",
          left: "50%",
          top: "-10px",
          zIndex: "5",
          padding: "5px 11px",
          borderRadius: "999px",
          background: accent,
          color: "#fff",
          font: "700 14px/1 var(--font-heading), sans-serif",
          boxShadow: "0 8px 20px -6px rgb(185 119 83 / 0.6)",
        },
        `+${count}`,
      );
      wrap.append(plus);
      plus.animate(
        [
          { transform: "translate(-50%, 10px) scale(0.4)", opacity: 0 },
          {
            transform: "translate(-50%, 0) scale(1.1)",
            opacity: 1,
            offset: 0.35,
          },
          { transform: "translate(-50%, -26px) scale(1)", opacity: 0 },
        ],
        { duration: 900, easing: "ease-out", fill: "forwards" },
      );

      await lift(420);
    },
  };
}
