// Two slides for each category that actually has products in the API
// (Women's, Electronics, Men's), alternating so no category shows twice in a row.
// Apricot Noir opens the show (it is the default slide on page load). Each slide is its own colour world:
// the stock photo (colour-graded to match), the text and the button.
export type HeroSlide = {
  id: string;
  eyebrow: string;
  title: string;
  text: string;
  /** Giant faint word behind the image */
  watermark: string;
  /** API category id: "Shop now" and the product card come from it */
  categoryId: string;
  /** Which best seller the product card shows: 0 = top, 1 = runner-up */
  rank: number;
  href: string;
  image: string;
  /** White where the main subject is: hovering it turns it into particles
      (made once with a background-removal model) */
  mask: string;
  imageAlt: string;
  /** Keeps the subject in frame when the image is cropped on phones */
  objectPosition: string;
  /** Labelled points on the photo, in % of the 1920x1080 image itself
      (not of the screen), so they stay on the subject however it is cropped */
  hotspots: { label: string; x: number; y: number }[];
  tone: {
    text: string;
    cta: string;
    /** Gradient behind the text: strong on phones, soft on wide screens */
    overlay: string;
  };
};

export const heroSlides: HeroSlide[] = [
  {
    id: "apricot",
    eyebrow: "Women's Fashion",
    title: "Apricot Noir",
    text: "Sharp black tailoring, pearls and warm light.",
    watermark: "ICONIC",
    categoryId: "6439d58a0049ad0b52b9003f",
    rank: 1,
    href: "/products?category=6439d58a0049ad0b52b9003f",
    image: "/images/hero/apricot-womens.webp",
    mask: "/images/hero/apricot-womens-mask.webp",
    imageAlt:
      "A woman in a black blazer and pearl necklace against a warm apricot wall",
    objectPosition: "60% center",
    hotspots: [
      { label: "Black beret", x: 66, y: 47 },
      { label: "Pearl layers", x: 56, y: 82 },
    ],
    tone: {
      text: "text-[#fff6ec]",
      cta: "bg-[#fff6ec] text-[#5a3416] hover:bg-white",
      overlay:
        "bg-linear-to-r from-[#3d2210]/90 via-[#3d2210]/60 to-transparent lg:from-[#3d2210]/70 lg:via-[#3d2210]/20",
    },
  },
  {
    id: "midnight",
    eyebrow: "Electronics",
    title: "Midnight Tech",
    text: "Headphones, laptops and TVs from the brands you trust.",
    watermark: "SOUND",
    categoryId: "6439d2d167d9aa4ca970649f",
    rank: 0,
    href: "/products?category=6439d2d167d9aa4ca970649f",
    image: "/images/hero/midnight-headphones-v2.webp",
    mask: "/images/hero/midnight-headphones-v2-mask.webp",
    imageAlt: "Black wireless gaming headphones on a dark reflective surface",
    objectPosition: "70% center",
    hotspots: [
      { label: "Over-ear headphones", x: 60, y: 52 },
      { label: "Wireless freedom", x: 81, y: 52 },
    ],
    tone: {
      text: "text-[#e3ecff]",
      cta: "bg-[#8fb8ff] text-[#0a1220] hover:bg-[#a9c8ff]",
      overlay:
        "bg-linear-to-r from-[#060a14]/95 via-[#060a14]/70 to-transparent lg:from-[#060a14]/70 lg:via-[#060a14]/20",
    },
  },
  {
    id: "emerald",
    eyebrow: "Men's Fashion",
    title: "Emerald Hour",
    text: "Sharp layers and leather that lasts.",
    watermark: "TAILORED",
    categoryId: "6439d5b90049ad0b52b90048",
    rank: 0,
    href: "/products?category=6439d5b90049ad0b52b90048",
    image: "/images/hero/emerald-leather.webp",
    mask: "/images/hero/emerald-leather-mask.webp",
    imageAlt:
      "A man in sunglasses and a black leather coat under deep green light",
    objectPosition: "60% center",
    hotspots: [
      { label: "Bold frames", x: 52.5, y: 30.5 },
      { label: "Leather coat", x: 64, y: 67 },
    ],
    tone: {
      text: "text-[#eef5ef]",
      cta: "bg-[#d8b45a] text-[#0d1f17] hover:bg-[#e6c674]",
      overlay:
        "bg-linear-to-r from-[#0b2419]/95 via-[#0b2419]/70 to-transparent lg:from-[#0b2419]/70 lg:via-[#0b2419]/20",
    },
  },
  {
    id: "crimson",
    eyebrow: "Women's Fashion",
    title: "Crimson Edit",
    text: "Bold colour, easy fits, up to 30% off.",
    watermark: "FASHION",
    categoryId: "6439d58a0049ad0b52b9003f",
    rank: 0,
    href: "/products?category=6439d58a0049ad0b52b9003f",
    image: "/images/hero/crimson-womens-v2.webp",
    mask: "/images/hero/crimson-womens-v2-mask.webp",
    imageAlt:
      "A woman in a red outfit and denim jacket against a bright red wall",
    objectPosition: "55% center",
    hotspots: [
      { label: "Denim jacket", x: 47, y: 84 },
      { label: "Red knit set", x: 60, y: 64 },
    ],
    tone: {
      text: "text-[#fff4ee]",
      cta: "bg-[#fff4ee] text-[#7a1a10] hover:bg-white",
      overlay:
        "bg-linear-to-r from-[#5a0f08]/85 via-[#5a0f08]/45 to-transparent lg:from-[#5a0f08]/60 lg:via-[#5a0f08]/15",
    },
  },
  {
    id: "aurora",
    eyebrow: "Electronics",
    title: "Aurora Glow",
    text: "Laptops that look as good as they perform.",
    watermark: "POWER",
    categoryId: "6439d2d167d9aa4ca970649f",
    rank: 1,
    href: "/products?category=6439d2d167d9aa4ca970649f",
    image: "/images/hero/aurora-laptop.webp",
    mask: "/images/hero/aurora-laptop-mask.webp",
    imageAlt: "A laptop with a glowing pink and green keyboard in the dark",
    objectPosition: "65% center",
    hotspots: [
      { label: "Backlit keyboard", x: 66, y: 38 },
      { label: "Ultra-thin build", x: 74, y: 58 },
    ],
    tone: {
      text: "text-[#fbe9ff]",
      cta: "bg-[#f07bd8] text-[#1a0616] hover:bg-[#f59ae2]",
      overlay:
        "bg-linear-to-r from-[#0a0410]/90 via-[#0a0410]/60 to-transparent lg:from-[#0a0410]/70 lg:via-[#0a0410]/20",
    },
  },
  {
    id: "lagoon",
    eyebrow: "Men's Fashion",
    title: "Lagoon Street",
    text: "Everyday jackets with a pop of colour.",
    watermark: "STREET",
    categoryId: "6439d5b90049ad0b52b90048",
    rank: 1,
    href: "/products?category=6439d5b90049ad0b52b90048",
    image: "/images/hero/lagoon-mens.webp",
    mask: "/images/hero/lagoon-mens-mask.webp",
    imageAlt:
      "A man in a black jacket and red T-shirt against a bright teal wall",
    objectPosition: "60% center",
    hotspots: [
      { label: "Statement hair", x: 58, y: 34 },
      { label: "Puffer jacket", x: 40, y: 86 },
    ],
    tone: {
      text: "text-[#e9fbfb]",
      cta: "bg-[#ff4d6d] text-[#2a0710] hover:bg-[#ff6b85]",
      overlay:
        "bg-linear-to-r from-[#052a30]/90 via-[#052a30]/60 to-transparent lg:from-[#052a30]/70 lg:via-[#052a30]/20",
    },
  },
];
