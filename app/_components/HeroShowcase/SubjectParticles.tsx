"use client";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

// Hovering the main subject of a slide (the person, the headphones...)
// turns the whole subject into a cloud of glowing specks in the photo's
// own colours; the backdrop stays still. Leaving it brings them home.
//
// How it works:
//  - Each slide has a mask: a small grey image, white where the subject is
//    (made once with a background-removal model, see the spec).
//  - The subject is cut into small blocks. Each block shows its patch of
//    the photo until a wave from the cursor reaches it; then it becomes a
//    speck of its colour that swirls around its place, and the backdrop
//    (the photo with the subject blurred away, plus a soft haze of the
//    subject's colours) shows where it was.
//  - Every speck has a depth: near ones are bigger, brighter, swing wider
//    and are drawn on top; far ones are small and dim. Specks deep inside
//    the subject are a little bigger, a few at the edge stream off on a
//    breeze, and all of them carry a soft bloom.

interface IProps {
  image: string;
  mask: string;
  /** the photo's CSS object-position, e.g. "60% center" */
  objectPosition: string;
  active: boolean;
  /** off on touch-only use and with reduced motion */
  enabled: boolean;
}

const STEP = 4; // px between particles (and their size)
const MAX_PARTICLES = 22000;
const REPEL_RADIUS = 130;

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });

const axis = (v: string | undefined) => {
  if (!v || v === "center") return 0.5;
  if (v === "left" || v === "top") return 0;
  if (v === "right" || v === "bottom") return 1;
  return parseFloat(v) / 100;
};

interface IScene {
  photo: ImageData; // the photo at its own size
  mask: Uint8ClampedArray; // 0..255 per mask pixel
  near: Uint8Array; // the mask grown a little, for a steadier hover
  mw: number;
  mh: number;
  plate: HTMLCanvasElement; // photo with the subject replaced by backdrop
  core: Uint8ClampedArray; // the mask blurred: high deep inside the subject
}

async function buildScene(image: string, maskSrc: string): Promise<IScene> {
  const [img, maskImg] = await Promise.all([
    loadImage(image),
    loadImage(maskSrc),
  ]);
  const iw = img.naturalWidth;
  const ih = img.naturalHeight;
  const full = document.createElement("canvas");
  full.width = iw;
  full.height = ih;
  const fctx = full.getContext("2d", { willReadFrequently: true })!;
  fctx.drawImage(img, 0, 0);
  const photo = fctx.getImageData(0, 0, iw, ih);

  const mw = maskImg.naturalWidth;
  const mh = maskImg.naturalHeight;
  const mc = document.createElement("canvas");
  mc.width = mw;
  mc.height = mh;
  const mctx = mc.getContext("2d", { willReadFrequently: true })!;
  mctx.drawImage(maskImg, 0, 0);
  const md = mctx.getImageData(0, 0, mw, mh);
  const mask = new Uint8ClampedArray(mw * mh);
  for (let i = 0; i < mask.length; i++) mask[i] = md.data[i * 4];

  // "near": the subject grown by a few mask pixels (separable max filter)
  const R = 6;
  const rows = new Uint8Array(mw * mh);
  for (let y = 0; y < mh; y++)
    for (let x = 0; x < mw; x++) {
      let on = 0;
      for (let k = Math.max(0, x - R); k <= Math.min(mw - 1, x + R) && !on; k++)
        if (mask[y * mw + k] > 110) on = 1;
      rows[y * mw + x] = on;
    }
  const near = new Uint8Array(mw * mh);
  for (let x = 0; x < mw; x++)
    for (let y = 0; y < mh; y++) {
      let on = 0;
      for (let k = Math.max(0, y - R); k <= Math.min(mh - 1, y + R) && !on; k++)
        if (rows[k * mw + x]) on = 1;
      near[y * mw + x] = on;
    }

  // The plate, at half size: the photo with a hole where the subject is
  // (the mask, grown and softened), then the hole filled with the blurred
  // backdrop around it. A blur of a picture with a hole averages only the
  // pixels that are there, so the fill takes the backdrop's colours.
  const pw = Math.round(iw / 2);
  const ph = Math.round(ih / 2);
  const cut = document.createElement("canvas");
  cut.width = mw;
  cut.height = mh;
  const cctx = cut.getContext("2d")!;
  const alpha = cctx.createImageData(mw, mh);
  for (let i = 0; i < mask.length; i++) alpha.data[i * 4 + 3] = mask[i];
  cctx.putImageData(alpha, 0, 0);

  const holed = document.createElement("canvas");
  holed.width = pw;
  holed.height = ph;
  const hctx = holed.getContext("2d")!;
  hctx.drawImage(img, 0, 0, pw, ph);
  hctx.globalCompositeOperation = "destination-out";
  hctx.filter = "blur(3px)";
  for (const d of [-4, 4]) hctx.drawImage(cut, d, d, pw, ph);
  hctx.drawImage(cut, 0, 0, pw, ph);

  const plate = document.createElement("canvas");
  plate.width = pw;
  plate.height = ph;
  const pctx = plate.getContext("2d")!;
  // Base: the backdrop's average colour, so the middle of a large hole
  // (a face filling the frame) never shows the subject through
  const probe = document.createElement("canvas");
  probe.width = 64;
  probe.height = 36;
  const prx = probe.getContext("2d", { willReadFrequently: true })!;
  prx.drawImage(holed, 0, 0, 64, 36);
  const pd = prx.getImageData(0, 0, 64, 36).data;
  let r = 0;
  let g = 0;
  let b = 0;
  let wsum = 0;
  for (let i = 0; i < pd.length; i += 4) {
    const w = pd[i + 3] / 255;
    r += pd[i] * w;
    g += pd[i + 1] * w;
    b += pd[i + 2] * w;
    wsum += w;
  }
  wsum ||= 1;
  pctx.fillStyle = `rgb(${r / wsum} ${g / wsum} ${b / wsum})`;
  pctx.fillRect(0, 0, pw, ph);
  // then the backdrop itself, spread inwards: wide first, finer on top
  pctx.filter = "blur(90px)";
  for (let i = 0; i < 4; i++) pctx.drawImage(holed, 0, 0);
  pctx.filter = "blur(36px)";
  for (let i = 0; i < 6; i++) pctx.drawImage(holed, 0, 0);
  pctx.filter = "blur(12px)";
  pctx.drawImage(holed, 0, 0);
  pctx.filter = "none";
  pctx.drawImage(holed, 0, 0);

  // A haze in the subject's own colours, where the subject was: the
  // subject alone, blurred and brightened, laid over the plate as light
  const only = document.createElement("canvas");
  only.width = pw;
  only.height = ph;
  const octx = only.getContext("2d")!;
  octx.drawImage(img, 0, 0, pw, ph);
  octx.globalCompositeOperation = "destination-in";
  octx.drawImage(cut, 0, 0, pw, ph);
  pctx.globalCompositeOperation = "screen";
  pctx.globalAlpha = 0.45;
  pctx.filter = "blur(26px) brightness(1.3)";
  pctx.drawImage(only, 0, 0);
  pctx.globalAlpha = 1;
  pctx.globalCompositeOperation = "source-over";
  pctx.filter = "none";

  // How deep inside the subject each point is (for bigger core specks)
  const cc = document.createElement("canvas");
  cc.width = mw;
  cc.height = mh;
  const ccx = cc.getContext("2d", { willReadFrequently: true })!;
  ccx.filter = "blur(10px)";
  ccx.drawImage(cut, 0, 0);
  const cd = ccx.getImageData(0, 0, mw, mh).data;
  const core = new Uint8ClampedArray(mw * mh);
  for (let i = 0; i < core.length; i++) core[i] = cd[i * 4 + 3];

  return { photo, mask, near, mw, mh, plate, core };
}

// The specks are drawn on the GPU as soft round points: thousands of them,
// each with its own colour, size and strength, every frame
const VERT = `
attribute vec2 p;
attribute vec3 c;
attribute vec2 sa;
uniform vec2 res;
varying vec3 vc;
varying float va;
void main() {
  gl_Position = vec4(p / res * vec2(2.0, -2.0) + vec2(-1.0, 1.0), 0.0, 1.0);
  gl_PointSize = sa.x * 2.0 + 1.0;
  vc = c;
  va = sa.y;
}`;
const FRAG = `
precision mediump float;
varying vec3 vc;
varying float va;
void main() {
  float r = length(gl_PointCoord - 0.5) * 2.0;
  float a = va * (1.0 - smoothstep(0.55, 1.0, r));
  gl_FragColor = vec4(vc * a, a);
}`;

function speckRenderer(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl", {
    premultipliedAlpha: true,
    preserveDrawingBuffer: true, // the bloom copies it after drawing
    antialias: false,
  });
  if (!gl) return null;
  const shader = (type: number, src: string) => {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    return sh;
  };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, shader(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  const STRIDE = 7 * 4; // x, y, r, g, b, radius, alpha
  const attr = (name: string, size: number, offset: number) => {
    const loc = gl.getAttribLocation(prog, name);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, size, gl.FLOAT, false, STRIDE, offset * 4);
  };
  attr("p", 2, 0);
  attr("c", 3, 2);
  attr("sa", 2, 5);
  const res = gl.getUniformLocation(prog, "res");
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  return {
    draw(data: Float32Array, count: number) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(res, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        data.subarray(0, count * 7),
        gl.DYNAMIC_DRAW,
      );
      gl.drawArrays(gl.POINTS, 0, count);
    },
  };
}

export default function SubjectParticles({
  image,
  mask,
  objectPosition,
  active,
  enabled,
}: IProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const plateRef = useRef<HTMLCanvasElement>(null);
  const patchRef = useRef<HTMLCanvasElement>(null);
  const dotsRef = useRef<HTMLCanvasElement>(null);
  const glowRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!active || !enabled) return;
    // Phones and tablets can't hover, so the effect would never show:
    // skip all the work there
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const wrap = wrapRef.current!;
    const plateCanvas = plateRef.current!;
    const patchCanvas = patchRef.current!;
    const dots = dotsRef.current!;
    const glow = glowRef.current!;
    const patchCtx = patchCanvas.getContext("2d")!;
    const specks = speckRenderer(dots);
    let speckData = new Float32Array(0);
    const glowCtx = glow.getContext("2d")!;
    let scene: IScene | null = null;
    let disposed = false;

    // Layout: the same object-cover crop as the photo
    let W = 0;
    let H = 0;
    let s = 1;
    let ox = 0;
    let oy = 0;
    const [posX, posY] = objectPosition.split(/\s+/);

    // The photo as it sits on screen (each block's patch comes from it)
    let shot = new Uint32Array(0);
    let patchFrame: ImageData | null = null;
    let patchBuf = new Uint32Array(0);
    let step = STEP;

    // Particles
    let n = 0;
    let hx = new Float32Array(0); // block's top-left at home
    let hy = new Float32Array(0);
    let px = new Float32Array(0); // speck's position now
    let py = new Float32Array(0);
    let vx = new Float32Array(0);
    let vy = new Float32Array(0);
    let delay = new Float32Array(0); // when it turns (scatter) or returns (gather)
    let born = new Float32Array(0); // when it became a speck (for the flash)
    let phase = new Float32Array(0); // its own swirl
    let speed = new Float32Array(0);
    let reach = new Float32Array(0); // how far it may swirl from home
    let tone = new Uint8ClampedArray(0); // r, g, b of the speck
    let size = new Uint8Array(0); // 1..3 px: bigger in the core
    let z = new Float32Array(0); // depth: 0 far .. 1 near
    let order = new Uint32Array(0); // far to near, for drawing
    let drifter = new Uint8Array(0); // 1 = streams off on the breeze
    let shown = new Uint8Array(0); // only some blocks leave a visible speck
    let state = new Uint8Array(0); // 0 home (photo patch), 1 speck, 2 returning

    let mode: "off" | "scatter" | "gather" = "off";
    let start = 0;
    let raf = 0;
    let mouse = { x: -1e4, y: -1e4 };
    const mouseV = { x: 0, y: 0 };
    let lastMove = 0;
    let outSince = 0;

    const layout = () => {
      if (!scene) return;
      W = wrap.offsetWidth;
      H = wrap.offsetHeight;
      const iw = scene.photo.width;
      const ih = scene.photo.height;
      s = Math.max(W / iw, H / ih);
      ox = (W - iw * s) * axis(posX);
      oy = (H - ih * s) * axis(posY ?? posX);

      plateCanvas.width = W;
      plateCanvas.height = H;
      plateCanvas
        .getContext("2d")!
        .drawImage(scene.plate, ox, oy, iw * s, ih * s);

      const tmp = document.createElement("canvas");
      tmp.width = iw;
      tmp.height = ih;
      tmp.getContext("2d")!.putImageData(scene.photo, 0, 0);
      const sc = document.createElement("canvas");
      sc.width = W;
      sc.height = H;
      const sctx = sc.getContext("2d", { willReadFrequently: true })!;
      sctx.drawImage(tmp, ox, oy, iw * s, ih * s);
      shot = new Uint32Array(sctx.getImageData(0, 0, W, H).data.buffer);

      patchCanvas.width = dots.width = W;
      patchCanvas.height = dots.height = H;
      patchFrame = patchCtx.createImageData(W, H);
      patchBuf = new Uint32Array(patchFrame.data.buffer);
      glow.width = Math.ceil(W / 3);
      glow.height = Math.ceil(H / 3);

      // One block per step x step px of the subject; the low threshold
      // lets the soft edge (hair) be carried by blocks too
      const { mask: m, core, mw, mh } = scene;
      const at = (u: number, v: number) =>
        Math.floor((v * mh) / ih) * mw + Math.floor((u * mw) / iw);
      step = STEP;
      const collect = () => {
        const out: number[] = [];
        for (let y = 0; y + step <= H; y += step)
          for (let x = 0; x + step <= W; x += step) {
            const u = (x + step / 2 - ox) / s;
            const v = (y + step / 2 - oy) / s;
            if (u < 0 || v < 0 || u >= iw || v >= ih) continue;
            if (m[at(u, v)] > 48) out.push(x, y, core[at(u, v)]);
          }
        return out;
      };
      let found = collect();
      while (found.length / 3 > MAX_PARTICLES) {
        step += 1;
        found = collect();
      }
      n = found.length / 3;
      hx = new Float32Array(n);
      hy = new Float32Array(n);
      px = new Float32Array(n);
      py = new Float32Array(n);
      vx = new Float32Array(n);
      vy = new Float32Array(n);
      delay = new Float32Array(n);
      born = new Float32Array(n);
      phase = new Float32Array(n);
      speed = new Float32Array(n);
      reach = new Float32Array(n);
      tone = new Uint8ClampedArray(n * 3);
      size = new Uint8Array(n);
      z = new Float32Array(n);
      drifter = new Uint8Array(n);
      shown = new Uint8Array(n);
      state = new Uint8Array(n);
      const rgba = new Uint8ClampedArray(shot.buffer);
      for (let i = 0; i < n; i++) {
        hx[i] = found[i * 3];
        hy[i] = found[i * 3 + 1];
        px[i] = hx[i] + step / 2;
        py[i] = hy[i] + step / 2;
        const depth = found[i * 3 + 2] / 255; // 0 at the edge, 1 deep inside
        // the block's own colour, a touch brighter
        const c = ((hy[i] + (step >> 1)) * W + hx[i] + (step >> 1)) * 4;
        for (let k = 0; k < 3; k++) tone[i * 3 + k] = rgba[c + k] * 1.06 + 6;
        z[i] = Math.random() ** 0.8;
        // radius in tenths of a px: 1.2..3.4 by depth, +0.5 in the core
        size[i] = Math.round((1.2 + z[i] * 2.2 + depth * 0.5) * 10);
        // far specks sit back in the haze, near ones catch the light
        const lit = 0.72 + z[i] * 0.4;
        for (let k = 0; k < 3; k++) tone[i * 3 + k] *= lit;
        drifter[i] = depth < 0.55 && Math.random() < 0.09 ? 1 : 0;
        // Fewer specks than blocks, so the cloud reads as particles and not
        // as a dotted copy of the photo (denser in the core)
        shown[i] = Math.random() < 0.5 + depth * 0.4 || drifter[i] ? 1 : 0;
        phase[i] = Math.random() * Math.PI * 2;
        speed[i] = 0.0006 + Math.random() * 0.0011;
        reach[i] =
          (3 + (1 - depth) * (6 + Math.random() * 16) + Math.random() * 4) *
          (0.6 + z[i] * 0.9);
      }
      order = Uint32Array.from({ length: n }, (_, i) => i).sort(
        (a, b) => z[a] - z[b],
      );
    };

    const onSubject = (x: number, y: number, grown: boolean) => {
      if (!scene) return false;
      const iw = scene.photo.width;
      const ih = scene.photo.height;
      const u = (x - ox) / s;
      const v = (y - oy) / s;
      if (u < 0 || v < 0 || u >= iw || v >= ih) return false;
      const i =
        Math.floor((v * scene.mh) / ih) * scene.mw +
        Math.floor((u * scene.mw) / iw);
      return grown ? scene.near[i] === 1 : scene.mask[i] > 128;
    };

    const draw = () => {
      if (!patchFrame || !specks) return;
      if (speckData.length < n * 7) speckData = new Float32Array(n * 7);
      let count = 0;
      // Blocks at home: their exact patch of the photo
      patchBuf.fill(0);
      for (let j = 0; j < n; j++) {
        const i = order[j];
        if (state[i] === 0) {
          for (let yy = 0; yy < step; yy++) {
            const row = (hy[i] + yy) * W + hx[i];
            for (let xx = 0; xx < step; xx++)
              patchBuf[row + xx] = shot[row + xx];
          }
          continue;
        }
        if (!shown[i]) continue;
        // Specks: small round dots, fading as a drifter streams away
        let a = 1;
        if (drifter[i] && state[i] === 1) {
          const far = Math.hypot(px[i] - hx[i], py[i] - hy[i]);
          a *= Math.max(0, 1 - far / 240);
        }
        // a soft round point, its size and strength set by its depth
        const o = count++ * 7;
        speckData[o] = px[i];
        speckData[o + 1] = py[i];
        speckData[o + 2] = tone[i * 3] / 255;
        speckData[o + 3] = tone[i * 3 + 1] / 255;
        speckData[o + 4] = tone[i * 3 + 2] / 255;
        speckData[o + 5] = size[i] / 10;
        speckData[o + 6] = a * (0.65 + z[i] * 0.35);
      }
      patchCtx.putImageData(patchFrame, 0, 0);
      specks.draw(speckData, count);
      // Bloom: the same light, small and blurred (by CSS), screened on top
      glowCtx.clearRect(0, 0, glow.width, glow.height);
      glowCtx.drawImage(dots, 0, 0, glow.width, glow.height);
    };

    const tick = (now: number) => {
      raf = 0;
      // Off the subject for a moment (the mouse may have stopped): gather
      if (mode === "scatter" && outSince && now - outSince > 120) gather(now);
      if (now - lastMove > 60) {
        mouseV.x *= 0.85;
        mouseV.y *= 0.85;
      }
      const t = now - start;
      let busy = false;
      for (let i = 0; i < n; i++) {
        const cx = hx[i] + step / 2;
        const cy = hy[i] + step / 2;
        if (mode === "scatter") {
          if (state[i] === 0) {
            if (t < delay[i]) {
              busy = true;
              continue;
            }
            // Its turn: a small puff outwards, then it joins the swirl
            state[i] = 1;
            born[i] = now;
            px[i] = cx;
            py[i] = cy;
            const ang = Math.random() * Math.PI * 2;
            vx[i] = Math.cos(ang) * 1.6 + mouseV.x * 0.25;
            vy[i] = Math.sin(ang) * 1.6 + mouseV.y * 0.25 - 0.4;
          }
          busy = true;
          if (state[i] === 2) state[i] = 1;
          if (drifter[i]) {
            // carried off on a breeze, then back to start again
            vx[i] = vx[i] * 0.97 + 0.07 + (Math.random() - 0.5) * 0.12;
            vy[i] = vy[i] * 0.97 - 0.03 + (Math.random() - 0.5) * 0.12;
            if (Math.hypot(px[i] - cx, py[i] - cy) > 240) {
              px[i] = cx;
              py[i] = cy;
              vx[i] = vy[i] = 0;
              born[i] = now;
            }
          } else {
            // Swirl around home: the shape holds, the surface breathes
            const w = now * speed[i] + phase[i];
            const tx = cx + Math.cos(w) * reach[i];
            const ty =
              cy + Math.sin(w * 1.3) * reach[i] * 0.7 - reach[i] * 0.25;
            vx[i] = (vx[i] + (tx - px[i]) * 0.025) * 0.91;
            vy[i] = (vy[i] + (ty - py[i]) * 0.025) * 0.91;
          }
          // The cursor parts the cloud and drags it along its way
          const mx = px[i] - mouse.x;
          const my = py[i] - mouse.y;
          const md = Math.hypot(mx, my);
          if (md < REPEL_RADIUS && md > 0.01) {
            const f = (1 - md / REPEL_RADIUS) ** 2;
            vx[i] += (mx / md) * f * 1.6 + mouseV.x * f * 0.25;
            vy[i] += (my / md) * f * 1.6 + mouseV.y * f * 0.25;
          }
          px[i] += vx[i];
          py[i] += vy[i];
        } else if (state[i] !== 0) {
          busy = true;
          if (t < delay[i]) {
            vx[i] *= 0.95;
            vy[i] *= 0.95;
          } else {
            // Return: a soft spring onto its block
            state[i] = 2;
            vx[i] = (vx[i] + (cx - px[i]) * 0.085) * 0.74;
            vy[i] = (vy[i] + (cy - py[i]) * 0.085) * 0.74;
          }
          px[i] += vx[i];
          py[i] += vy[i];
          if (
            state[i] === 2 &&
            Math.abs(px[i] - cx) < 0.7 &&
            Math.abs(py[i] - cy) < 0.7 &&
            Math.abs(vx[i]) + Math.abs(vy[i]) < 0.4
          )
            state[i] = 0; // home: the patch of photo is back
        }
      }
      draw();
      if (mode === "gather" && !busy) {
        // Every block is home and the canvas matches the photo exactly
        mode = "off";
        wrap.style.opacity = "0";
        return;
      }
      raf = requestAnimationFrame(tick);
    };

    const gather = (now: number) => {
      mode = "gather";
      start = now;
      outSince = 0;
      // back over ~a third of a second, not all at once
      for (let i = 0; i < n; i++) delay[i] = Math.random() * 320;
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const scatter = (x: number, y: number) => {
      const now = performance.now();
      mode = "scatter";
      start = now;
      for (let i = 0; i < n; i++) {
        // A wave from the cursor across the subject; specks still on their
        // way home simply rejoin the cloud
        delay[i] =
          state[i] === 0
            ? Math.hypot(hx[i] - x, hy[i] - y) * 0.75 + Math.random() * 80
            : 0;
      }
      draw();
      wrap.style.opacity = "1";
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !scene) return;
      const r = wrap.getBoundingClientRect();
      // The wrapper is scaled by the push-in: back to its own pixels
      const x = ((e.clientX - r.left) / r.width) * W;
      const y = ((e.clientY - r.top) / r.height) * H;
      const now = performance.now();
      if (mouse.x > -1e3) {
        const frames = Math.max(1, (now - lastMove) / 16.7);
        mouseV.x = mouseV.x * 0.6 + ((x - mouse.x) / frames) * 0.4;
        mouseV.y = mouseV.y * 0.6 + ((y - mouse.y) / frames) * 0.4;
      }
      lastMove = now;
      mouse = { x, y };
      const inside =
        e.clientX >= r.left &&
        e.clientX <= r.right &&
        e.clientY >= r.top &&
        e.clientY <= r.bottom;
      // While scattered the subject is gone, so a grown mask keeps it steady
      const hit = inside && onSubject(x, y, mode === "scatter");
      if (hit) {
        outSince = 0;
        if (mode !== "scatter") scatter(x, y);
      } else if (mode === "scatter") {
        outSince ||= now;
      }
    };
    const onLeave = () => {
      mouse = { x: -1e4, y: -1e4 };
      if (mode === "scatter") gather(performance.now());
    };

    // Building the scene decodes two images and walks every pixel. It waits
    // until the page has loaded and gone quiet (or the mouse moves, since
    // that's when it's needed), so it never slows down the first paint.
    let sceneStarted = false;
    const buildNow = () => {
      if (sceneStarted || disposed) return;
      sceneStarted = true;
      window.removeEventListener("pointermove", buildNow);
      buildScene(image, mask)
        .then((built) => {
          if (disposed) return;
          scene = built;
          layout();
        })
        .catch(() => {
          // no mask or photo: the hero simply has no particles
        });
    };
    const idle = (cb: () => void) =>
      "requestIdleCallback" in window
        ? requestIdleCallback(cb, { timeout: 3000 })
        : setTimeout(cb, 1200);
    const onLoaded = () => idle(buildNow);
    if (document.readyState === "complete") onLoaded();
    else window.addEventListener("load", onLoaded, { once: true });
    window.addEventListener("pointermove", buildNow, { passive: true });

    const ro = new ResizeObserver(() => {
      if (!scene) return;
      mode = "off";
      wrap.style.opacity = "0";
      layout();
    });
    ro.observe(wrap);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointermove", buildNow);
      window.removeEventListener("load", onLoaded);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      wrap.style.opacity = "0";
    };
  }, [active, enabled, image, mask, objectPosition]);

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      style={{ opacity: 0 }}
      className={cn(
        // Same push-in as the photo, so the particles stay on the subject
        "pointer-events-none absolute inset-0 -z-20 motion-safe:transition-transform motion-safe:duration-[7s] motion-safe:ease-out",
        active ? "motion-safe:scale-105" : "scale-100",
      )}
    >
      <canvas ref={plateRef} className="absolute inset-0 size-full" />
      <canvas ref={patchRef} className="absolute inset-0 size-full" />
      {/* the specks, with a soft bloom of their own colours on top */}
      <canvas ref={dotsRef} className="absolute inset-0 size-full" />
      <canvas
        ref={glowRef}
        className="absolute inset-0 size-full opacity-75 mix-blend-screen blur-[4px]"
      />
    </div>
  );
}
