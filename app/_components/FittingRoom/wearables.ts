// Which products can be tried on, where they sit on the mannequin, and in
// what order the layers stack.
//
// Only pieces photographed on their own are listed: the API has no garment
// type, and a shirt already worn by a model can't be laid on the mannequin.
// To add a product, add one line: its id, which body, which slot.

export type Body = "women" | "men";
export type Slot = "socks" | "shoes" | "top" | "outer" | "neck";

// Bottom layer first: shoes go over socks, a cardigan over a blouse, a shawl
// over everything
export const SLOT_ORDER: Slot[] = ["socks", "shoes", "top", "outer", "neck"];

export const SLOT_LABEL: Record<Slot, string> = {
  socks: "Socks",
  shoes: "Shoes",
  top: "Top",
  outer: "Layer",
  neck: "Scarf",
};

export const WEARABLES: Record<string, { body: Body; slot: Slot }> = {
  // Women's Fashion
  "6428e7ecdc1175abc65ca090": { body: "women", slot: "top" }, // Bordeaux blouse
  "6428e778dc1175abc65ca08a": { body: "women", slot: "top" }, // camel tunic shirt
  "6428e5e6dc1175abc65ca084": { body: "women", slot: "outer" }, // knitted cardigan
  "6428e479dc1175abc65ca078": { body: "women", slot: "socks" }, // fluffy socks
  "6428e319dc1175abc65ca06d": { body: "women", slot: "socks" }, // Karma socks
  "6428ebc6dc1175abc65ca0b9": { body: "women", slot: "neck" }, // shawl
  "6428eb43dc1175abc65ca0b3": { body: "women", slot: "neck" }, // shawl
  "6428ead5dc1175abc65ca0ad": { body: "women", slot: "neck" }, // shawl
  "6428e997dc1175abc65ca0a1": { body: "women", slot: "neck" }, // shawl
  "6428e884dc1175abc65ca096": { body: "women", slot: "neck" }, // shawl
  // Men's Fashion
  "6428cb19dc1175abc65ca031": { body: "men", slot: "top" }, // Salah track top
  "6428def9dc1175abc65ca061": { body: "men", slot: "shoes" }, // Orca boots
  "6428de2adc1175abc65ca05b": { body: "men", slot: "shoes" }, // Softride Enzo
  "6428cd70dc1175abc65ca03d": { body: "men", slot: "shoes" }, // React Live
  "6428c962dc1175abc65ca025": { body: "men", slot: "shoes" }, // Duramo 10
  "6428c6a9dc1175abc65ca01f": { body: "men", slot: "shoes" }, // Hoops 3.0
  "6428c5b7dc1175abc65ca019": { body: "men", slot: "shoes" }, // Galaxy 6
};

export const isWearable = (productId: string) => productId in WEARABLES;

/** A box on the mannequin, in % of the stage (the SVG is 200 x 500) */
export interface IZone {
  x: number;
  y: number;
  w: number;
  h: number;
  /** where the piece sits inside its box */
  align: "top" | "bottom";
}

const pct = (
  x: number,
  y: number,
  w: number,
  h: number,
  align: IZone["align"],
) => ({
  x: (x / 200) * 100,
  y: (y / 500) * 100,
  w: (w / 200) * 100,
  h: (h / 500) * 100,
  align,
});

// Shoes and socks are one box per foot (the photo shows one shoe from the
// side: the right foot gets a mirrored copy)
export const ZONES: Record<Body, Record<Slot, IZone[]>> = {
  women: {
    top: [pct(36, 86, 128, 178, "top")],
    outer: [pct(30, 82, 140, 196, "top")],
    neck: [pct(66, 70, 68, 96, "top")],
    socks: [pct(64, 404, 36, 84, "bottom"), pct(100, 404, 36, 84, "bottom")],
    shoes: [pct(56, 446, 46, 46, "bottom"), pct(98, 446, 46, 46, "bottom")],
  },
  men: {
    top: [pct(28, 86, 144, 186, "top")],
    outer: [pct(22, 82, 156, 204, "top")],
    neck: [pct(64, 70, 72, 96, "top")],
    socks: [pct(62, 404, 38, 84, "bottom"), pct(100, 404, 38, 84, "bottom")],
    shoes: [pct(50, 444, 52, 50, "bottom"), pct(98, 444, 52, 50, "bottom")],
  },
};
