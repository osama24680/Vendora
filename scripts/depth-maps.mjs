// Makes a depth map for every product's cover photo, once, on this machine.
//
//   npm run depth
//
// Visitors never download the AI model: the maps are small grayscale WebP
// files in public/depth/<productId>.webp (white = near, black = far) that the
// Quick View tilt reads. public/depth/index.json lists the ids that have one.
// Products that already have a map are skipped, so re-running only adds the
// new ones (run it again if the Route catalogue gains products).

import { mkdir, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { pipeline, RawImage } from "@huggingface/transformers";

const API = "https://ecommerce.routemisr.com/api/v1/products";
const OUT = path.join(process.cwd(), "public", "depth");
const SIZE = 256;

async function allProducts() {
  const products = [];
  for (let page = 1; ; page++) {
    const res = await fetch(`${API}?limit=50&page=${page}`);
    const json = await res.json();
    products.push(...json.data);
    if (!json.metadata?.nextPage) return products;
  }
}

await mkdir(OUT, { recursive: true });
const have = new Set(
  (await readdir(OUT)).filter((f) => f.endsWith(".webp")).map((f) => f.slice(0, -5)),
);
const products = await allProducts();
const todo = products.filter((p) => !have.has(p._id));
console.log(`${products.length} products, ${todo.length} need a depth map`);

if (todo.length) {
  const estimate = await pipeline(
    "depth-estimation",
    "onnx-community/depth-anything-v2-small",
  );
  for (const [i, p] of todo.entries()) {
    try {
      const image = await RawImage.fromURL(p.imageCover);
      const { depth } = await estimate(image);
      // depth is a 1-channel RawImage at the photo's size, near = bright
      await sharp(Buffer.from(depth.data), {
        raw: { width: depth.width, height: depth.height, channels: 1 },
      })
        .resize(SIZE, SIZE, { fit: "inside" })
        .webp({ quality: 80 })
        .toFile(path.join(OUT, `${p._id}.webp`));
      have.add(p._id);
      console.log(`${i + 1}/${todo.length} ${p.title}`);
    } catch (e) {
      console.warn(`skip ${p._id}: ${e.message}`);
    }
  }
}

await writeFile(
  path.join(OUT, "index.json"),
  JSON.stringify([...have].sort()),
);
console.log(`index.json: ${have.size} maps`);
