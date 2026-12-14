// "Shuffle look": dresses the mannequin in a whole outfit chosen by colour.
//
// Every wearable piece gets its average colour (from the cut-out, so the
// studio backdrop doesn't count). A few random outfits (one piece per slot)
// are scored on colour harmony, and the best one wins:
//   - neutrals (low saturation: black, grey, beige) go with anything
//   - close hues (analogous, < 40°) and opposite hues (complementary,
//     150°-210°) go well together; anything in between clashes a little.
// Not an AI model: plain colour theory, so it is honest about what it does.

import { baseURL } from "@/services/constants";
import { garmentImage } from "../BagFly/cloth";
import type { IWornItem } from "./FittingRoomContext";
import { WEARABLES, type Body, type Slot } from "./wearables";

interface IPiece extends IWornItem {
  slot: Slot;
  body: Body;
  hue: number;
  sat: number;
}

// Which slots an outfit fills, and how often (1 = always)
const RECIPE: Record<Body, [Slot, number][]> = {
  women: [["top", 1], ["outer", 0.5], ["neck", 0.7], ["socks", 0.8]],
  men: [["top", 1], ["shoes", 1]],
};

let catalog: Promise<IPiece[]> | undefined;

// same-origin copy, so the canvas may read it
const local = (src: string) =>
  `/_next/image?url=${encodeURIComponent(src)}&w=384&q=75`;

async function averageColour(src: string) {
  const url = await garmentImage(src);
  const img = new Image();
  img.src = url;
  await img.decode();
  const c = document.createElement("canvas");
  c.width = c.height = 32;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0, 32, 32);
  const px = ctx.getImageData(0, 0, 32, 32).data;
  let r = 0, g = 0, b = 0, n = 0;
  for (let i = 0; i < px.length; i += 4) {
    const a = px[i + 3] / 255;
    r += px[i] * a;
    g += px[i + 1] * a;
    b += px[i + 2] * a;
    n += a;
  }
  [r, g, b] = [r / n / 255, g / n / 255, b / n / 255];
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let hue = 0;
  if (d) {
    if (max === r) hue = ((g - b) / d) % 6;
    else if (max === g) hue = (b - r) / d + 2;
    else hue = (r - g) / d + 4;
    hue = (hue * 60 + 360) % 360;
  }
  return { hue, sat: max ? d / max : 0 };
}

function loadCatalog(): Promise<IPiece[]> {
  return (catalog ??= (async () => {
    const pages = await Promise.all(
      [1, 2].map((p) =>
        fetch(`${baseURL}/api/v1/products?limit=50&page=${p}`).then((r) => r.json()),
      ),
    );
    const products: { _id: string; title: string; imageCover: string }[] =
      pages.flatMap((p) => p.data ?? []);
    const pieces = await Promise.all(
      products
        .filter((p) => WEARABLES[p._id])
        .map(async (p) => {
          const image = local(p.imageCover);
          const colour = await averageColour(image).catch(() => ({ hue: 0, sat: 0 }));
          return { id: p._id, title: p.title, image, ...WEARABLES[p._id], ...colour };
        }),
    );
    return pieces;
  })().catch((e) => {
    catalog = undefined; // try again next time
    throw e;
  }));
}

function harmony(outfit: IPiece[]) {
  let score = 0;
  for (let i = 0; i < outfit.length; i++)
    for (let j = i + 1; j < outfit.length; j++) {
      const a = outfit[i];
      const b = outfit[j];
      if (a.sat < 0.18 || b.sat < 0.18) {
        score += 1; // a neutral goes with anything
        continue;
      }
      const d = Math.abs(a.hue - b.hue) % 360;
      const gap = Math.min(d, 360 - d);
      if (gap < 40) score += 1.2; // analogous
      else if (gap > 150) score += 1.1; // complementary
      else score -= 0.6; // clashes
    }
  return score;
}

/** The best of a dozen random outfits for this body */
export async function shuffleLook(
  body: Body,
  wornIds: string[],
): Promise<IWornItem[]> {
  const all = (await loadCatalog()).filter((p) => p.body === body);
  const draw = () =>
    RECIPE[body].flatMap(([slot, chance]) => {
      const options = all.filter((p) => p.slot === slot);
      if (!options.length || Math.random() > chance) return [];
      return [options[Math.floor(Math.random() * options.length)]];
    });
  let best: IPiece[] = [];
  let bestScore = -Infinity;
  for (let i = 0; i < 12; i++) {
    const outfit = draw();
    // a little randomness, and prefer something different from what's on
    const same = outfit.filter((p) => wornIds.includes(p.id)).length;
    const s = harmony(outfit) + Math.random() * 0.8 - same * 0.7;
    if (s > bestScore) {
      best = outfit;
      bestScore = s;
    }
  }
  return best.map(({ id, title, image }) => ({ id, title, image }));
}
