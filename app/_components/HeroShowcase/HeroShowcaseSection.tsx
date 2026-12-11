import { getHeroPicks } from "@/services/products.service";
import HeroShowcase from "./HeroShowcase";
import { heroSlides } from "./slides";

// Server side of the hero: looks up each slide's best seller and real stats
// (from the cached product list), then hands them to the client slider.
const HeroShowcaseSection = async () => {
  const picks = await getHeroPicks(
    heroSlides.map(({ categoryId, rank }) => ({ categoryId, rank })),
  );
  return <HeroShowcase picks={picks} />;
};

export default HeroShowcaseSection;
