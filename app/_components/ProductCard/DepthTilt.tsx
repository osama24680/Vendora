"use client";
import { useEffect, useRef, type ReactNode } from "react";

// The Quick View cover photo, tilting with the pointer like a real object:
// near parts of the product shift more than far ones. The depth comes from a
// map made once by scripts/depth-maps.mjs (AI, Depth Anything) and served
// from /depth/<id>.webp; a WebGL canvas draws the photo displaced by it.
//
// The real <Image> (children) stays underneath, untouched, so the bag-fly can
// still find it. Without a map or WebGL the wrapper just tilts in CSS 3D.
// Nothing moves for reduced motion or on touch-only screens.

let index: Promise<Set<string>> | undefined;
const hasMap = (id: string) =>
  (index ??= fetch("/depth/index.json")
    .then((r) => (r.ok ? r.json() : []))
    .then((ids: string[]) => new Set(ids))
    .catch(() => new Set<string>())).then((s) => s.has(id));

const load = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });

const VERT = `
attribute vec2 p;
varying vec2 v;
void main() { v = p * 0.5 + 0.5; v.y = 1.0 - v.y; gl_Position = vec4(p, 0.0, 1.0); }`;

// u_box: the photo's rect inside the square (object-contain), in 0..1
const FRAG = `
precision mediump float;
varying vec2 v;
uniform sampler2D u_img, u_depth;
uniform vec2 u_tilt;
uniform vec4 u_box;
uniform vec3 u_bg;
vec2 inBox(vec2 q) { return (q - u_box.xy) / u_box.zw; }
float depthAt(vec2 uv) {
  vec3 c = texture2D(u_img, uv).rgb;
  // the plain studio backdrop (its colour taken from the photo's corner) is
  // "far", whatever the model thought of it
  vec3 corner = texture2D(u_img, vec2(0.02)).rgb;
  float bg = 1.0 - smoothstep(0.05, 0.14, distance(c, corner));
  return texture2D(u_depth, uv).r * (1.0 - bg);
}
void main() {
  vec2 uv = inBox(v);
  vec2 shift = u_tilt * 0.04;
  // two passes find roughly where this pixel came from
  float d = depthAt(clamp(uv, 0.0, 1.0));
  uv -= shift * (d - 0.35);
  d = depthAt(clamp(uv, 0.0, 1.0));
  uv = inBox(v) - shift * (d - 0.35);
  vec2 inside = inBox(v);
  vec3 col = vec3(1.0); // around the photo: the panel colour (x u_bg)
  if (inside.x >= 0.0 && inside.x <= 1.0 && inside.y >= 0.0 && inside.y <= 1.0)
    col = texture2D(u_img, clamp(uv, 0.0, 1.0)).rgb;
  // soft light from the tilt side
  col *= 1.0 + dot(u_tilt, vec2(-0.06, -0.06)) * d;
  gl_FragColor = vec4(col * u_bg, 1.0); // like mix-blend-multiply on the panel
}`;

function startGL(
  canvas: HTMLCanvasElement,
  photo: HTMLImageElement,
  depth: HTMLImageElement,
  bg: [number, number, number],
) {
  const gl = canvas.getContext("webgl", { premultipliedAlpha: false });
  if (!gl) return null;
  const shader = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, shader(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
    gl.STATIC_DRAW,
  );
  const p = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(p);
  gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);

  [photo, depth].forEach((img, unit) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  });
  gl.uniform1i(gl.getUniformLocation(prog, "u_img"), 0);
  gl.uniform1i(gl.getUniformLocation(prog, "u_depth"), 1);
  gl.uniform3f(gl.getUniformLocation(prog, "u_bg"), ...bg);

  // object-contain box of the photo inside the square canvas
  const a = photo.naturalWidth / photo.naturalHeight;
  const [w, h] = a >= 1 ? [1, 1 / a] : [a, 1];
  gl.uniform4f(
    gl.getUniformLocation(prog, "u_box"),
    (1 - w) / 2,
    (1 - h) / 2,
    w,
    h,
  );
  const tilt = gl.getUniformLocation(prog, "u_tilt");

  return (x: number, y: number) => {
    const px = canvas.clientWidth * Math.min(devicePixelRatio, 2);
    if (canvas.width !== Math.round(px)) {
      canvas.width = canvas.height = Math.round(px);
      gl.viewport(0, 0, canvas.width, canvas.height);
    }
    gl.uniform2f(tilt, x, y);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
}

const DepthTilt = ({
  productId,
  src,
  active,
  children,
}: {
  productId: string;
  src: string;
  active: boolean;
  children: ReactNode;
}) => {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const box = wrap.current!;
    const cv = canvas.current!;
    const still =
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      matchMedia("(hover: none)").matches;
    if (!active || still) return;

    let alive = true;
    let draw: ((x: number, y: number) => void) | null = null;
    let raf = 0;
    const target = { x: 0, y: 0 };
    const now = { x: 0, y: 0 };

    const frame = () => {
      now.x += (target.x - now.x) * 0.12;
      now.y += (target.y - now.y) * 0.12;
      // the whole photo turns a little; with a depth map the product inside
      // also shifts by its depth (the 3D part)
      const deg = draw ? 4 : 8;
      box.style.transform = `perspective(900px) rotateY(${now.x * deg}deg) rotateX(${-now.y * deg}deg)`;
      draw?.(now.x, now.y);
      if (Math.abs(target.x - now.x) + Math.abs(target.y - now.y) > 0.001)
        raf = requestAnimationFrame(frame);
      else raf = 0;
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const move = (e: PointerEvent) => {
      const r = box.getBoundingClientRect();
      target.x = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
      target.y = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
      kick();
    };
    const leave = () => {
      target.x = target.y = 0;
      kick();
    };
    // the whole photo panel reacts, not only the image
    const panel = box.parentElement ?? box;
    panel.addEventListener("pointermove", move);
    panel.addEventListener("pointerleave", leave);

    (async () => {
      try {
        if (!(await hasMap(productId))) return;
        // same-origin copy of the photo, so WebGL may read it
        const [photo, depth] = await Promise.all([
          load(`/_next/image?url=${encodeURIComponent(src)}&w=640&q=75`),
          load(`/depth/${productId}.webp`),
        ]);
        if (!alive) return;
        // the first opaque background behind the photo (the gray panel)
        let bg: [number, number, number] | undefined;
        for (let el: Element | null = box; el && !bg; el = el.parentElement) {
          const c = getComputedStyle(el).backgroundColor.match(/[\d.]+/g);
          if (c && (c.length < 4 || Number(c[3]) > 0))
            bg = c.slice(0, 3).map((n) => Number(n) / 255) as [
              number,
              number,
              number,
            ];
        }
        draw = startGL(cv, photo, depth, bg ?? [1, 1, 1]);
        if (!draw) return;
        cv.hidden = false; // shown first, so it has a size to draw at
        draw(now.x, now.y);
        cv.addEventListener("webglcontextlost", () => {
          draw = null;
          cv.hidden = true;
        });
      } catch {
        /* no map / image failed: the CSS tilt stays */
      }
    })();

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      panel.removeEventListener("pointermove", move);
      panel.removeEventListener("pointerleave", leave);
      box.style.transform = "";
      cv.hidden = true;
    };
  }, [active, productId, src]);

  return (
    <div ref={wrap} className="relative size-full will-change-transform">
      {children}
      <canvas
        ref={canvas}
        hidden
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 size-full"
      />
    </div>
  );
};

export default DepthTilt;
