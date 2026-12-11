// Makes the flying product look like the real thing, not a photo cut out of
// its card:
//  - cutOut(): removes the plain studio backdrop around the product, so only
//    the T-shirt / shoe / bag itself flies (with soft, anti-aliased edges)
//  - clothFilter(): an SVG filter that ripples the product like fabric moving
//    through the air; its strength is driven frame by frame while it flies

const cache = new Map<string, Promise<string | null>>();

// The backdrop is found from the image border: at least half of it has to be
// one plain colour (white / light grey studio shots, gentle gradients are
// fine). The product may touch an edge (a shirt cropped at the bottom).
// Anything busier is left as it is.
const SOLID = 40; // colour distance that counts as backdrop
const SOFT = 72; // up to here the edge fades out instead of being cut hard

function load(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    // Same-origin (/_next/image) needs nothing; a remote URL must allow CORS
    if (!src.startsWith("/") && !src.startsWith(location.origin))
      image.crossOrigin = "anonymous";
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });
}

async function makeCutOut(src: string): Promise<string | null> {
  const image = await load(src);
  const k = Math.min(
    1,
    420 / Math.max(image.naturalWidth, image.naturalHeight),
  );
  const w = Math.max(1, Math.round(image.naturalWidth * k));
  const h = Math.max(1, Math.round(image.naturalHeight * k));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(image, 0, 0, w, h);
  const data = ctx.getImageData(0, 0, w, h); // throws if the image is tainted
  const px = data.data;

  // Backdrop colour = the median of the border, so a product touching the
  // edge doesn't pull it off; give up if less than half the border is plain
  const border: number[] = [];
  for (let x = 0; x < w; x++) border.push(x, (h - 1) * w + x);
  for (let y = 1; y < h - 1; y++) border.push(y * w, y * w + w - 1);
  const median = (c: number) => {
    const v = border.map((i) => px[i * 4 + c]).sort((x, y) => x - y);
    return v[v.length >> 1];
  };
  const r = median(0);
  const g = median(1);
  const b = median(2);
  const dist = (i: number) =>
    Math.hypot(px[i * 4] - r, px[i * 4 + 1] - g, px[i * 4 + 2] - b);
  const plain = border.filter((i) => dist(i) < SOLID).length / border.length;
  if (plain < 0.5) return null;

  // Flood-fill the backdrop inwards from the border, so a white logo inside
  // a black T-shirt is never touched: only what connects to the edge goes
  const alpha = new Uint8ClampedArray(w * h).fill(255);
  const seen = new Uint8Array(w * h);
  const stack = border.filter((i) => dist(i) < SOFT);
  stack.forEach((i) => (seen[i] = 1));
  let removed = 0;
  while (stack.length) {
    const i = stack.pop()!;
    const d = dist(i);
    alpha[i] =
      d <= SOLID ? 0 : Math.round(((d - SOLID) / (SOFT - SOLID)) * 255);
    removed++;
    if (d > SOLID) continue; // a soft edge pixel: don't spread past it
    const x = i % w;
    const y = (i - x) / w;
    const next = [
      x > 0 ? i - 1 : -1,
      x < w - 1 ? i + 1 : -1,
      y > 0 ? i - w : -1,
      y < h - 1 ? i + w : -1,
    ];
    for (const j of next)
      if (j >= 0 && !seen[j] && dist(j) < SOFT) {
        seen[j] = 1;
        stack.push(j);
      }
  }
  // Nearly everything removed (white shirt on white) or nearly nothing: the
  // cut would look wrong, so keep the photo
  const share = removed / (w * h);
  if (share > 0.9 || share < 0.04) return null;

  // Keep only the product: the biggest connected piece. Stray bits of the
  // studio's wall shadow left beside it are dropped.
  const label = new Int32Array(w * h);
  let best = 0;
  let bestSize = 0;
  let id = 0;
  for (let start = 0; start < w * h; start++) {
    if (alpha[start] === 0 || label[start]) continue;
    id++;
    let size = 0;
    const todo = [start];
    label[start] = id;
    while (todo.length) {
      const i = todo.pop()!;
      size++;
      const x = i % w;
      const y = (i - x) / w;
      const next = [
        x > 0 ? i - 1 : -1,
        x < w - 1 ? i + 1 : -1,
        y > 0 ? i - w : -1,
        y < h - 1 ? i + w : -1,
      ];
      for (const j of next)
        if (j >= 0 && alpha[j] > 0 && !label[j]) {
          label[j] = id;
          todo.push(j);
        }
    }
    if (size > bestSize) {
      bestSize = size;
      best = id;
    }
  }
  for (let i = 0; i < w * h; i++)
    px[i * 4 + 3] = label[i] === best ? alpha[i] : 0;
  ctx.putImageData(data, 0, 0);
  return canvas.toDataURL("image/png");
}

/** The product without its backdrop (a PNG data URL), or null to keep the photo */
export function cutOut(src: string): Promise<string | null> {
  let job = cache.get(src);
  if (!job) {
    job = makeCutOut(src).catch(() => null);
    cache.set(src, job);
  }
  return job;
}

const FILTER_ID = "vb-cloth";

/**
 * The fabric ripple filter (made once). Returns its CSS url() and a setter for
 * how strong the ripple is right now (0 = still, ~1 = flapping in the air).
 */
export function clothFilter() {
  let svg = document.getElementById(FILTER_ID + "-svg") as SVGSVGElement | null;
  if (!svg) {
    svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.id = FILTER_ID + "-svg";
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("width", "0");
    svg.setAttribute("height", "0");
    svg.style.position = "absolute";
    svg.innerHTML = `<filter id="${FILTER_ID}" x="-8%" y="-8%" width="116%" height="116%" color-interpolation-filters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.006 0.02" numOctaves="2" seed="7" result="folds"/>
      <feDisplacementMap in="SourceGraphic" in2="folds" scale="0" xChannelSelector="R" yChannelSelector="G"/>
    </filter>`;
    document.body.append(svg);
  }
  const noise = svg.querySelector("feTurbulence")!;
  const map = svg.querySelector("feDisplacementMap")!;
  return {
    css: `url(#${FILTER_ID})`,
    /** strength 0..1, t = seconds: the folds drift so the cloth "moves" */
    set(strength: number, t: number) {
      const fx = 0.006 + Math.sin(t * 2.1) * 0.0015;
      const fy = 0.02 + Math.cos(t * 2.7) * 0.004;
      noise.setAttribute("baseFrequency", `${fx.toFixed(4)} ${fy.toFixed(4)}`);
      map.setAttribute("scale", (strength * 22).toFixed(1));
    },
  };
}

const trimmedCache = new Map<string, Promise<string>>();

/** Crops a cut-out to its visible pixels; also says how much was see-through */
async function trim(cut: string): Promise<{ url: string; clear: number }> {
  const image = await load(cut);
  const w = image.naturalWidth;
  const h = image.naturalHeight;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return { url: cut, clear: 1 };
  ctx.drawImage(image, 0, 0);
  const px = ctx.getImageData(0, 0, w, h).data;
  let x0 = w;
  let y0 = h;
  let x1 = -1;
  let y1 = -1;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (px[(y * w + x) * 4 + 3] > 24) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
  if (x1 < 0) return { url: cut, clear: 1 };
  let clear = 0;
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++) if (px[(y * w + x) * 4 + 3] < 24) clear++;
  const out = document.createElement("canvas");
  out.width = x1 - x0 + 1;
  out.height = y1 - y0 + 1;
  out.getContext("2d")?.drawImage(canvas, -x0, -y0);
  return {
    url: out.toDataURL("image/png"),
    clear: clear / (out.width * out.height),
  };
}

/**
 * The product alone, trimmed tight to its own edges, for laying it on the
 * fitting-room mannequin. Falls back to the original photo when its backdrop
 * can't be removed cleanly.
 */
export function garmentImage(src: string): Promise<string> {
  let job = trimmedCache.get(src);
  if (!job) {
    job = (async () => {
      const cut = await cutOut(src);
      if (!cut) return src;
      const first = await trim(cut);
      // Some photos are a grey studio shot inside a white margin: the first
      // cut only removes the margin and leaves a solid grey box. Cut that box
      // again from its own (grey) edge.
      if (first.clear > 0.02) return first.url;
      const again = await cutOut(first.url);
      return again ? (await trim(again)).url : first.url;
    })().catch(() => src);
    trimmedCache.set(src, job);
  }
  return job;
}
