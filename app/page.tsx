import HeroShowcaseSection from "./_components/HeroShowcase/HeroShowcaseSection";
import CampaignBanners from "./_components/DealBanners/CampaignBanners";
import ProductRails from "./_components/ProductRails/ProductRails";
import Newsletter from "./_components/Newsletter/Newsletter";
import EditorialCategories from "./_components/ShopByCategory/EditorialCategories";

export default function Home() {
  return (
    <main>
      <h1 className="sr-only">
        Vendora: fashion, electronics and everyday essentials
      </h1>
      <HeroShowcaseSection />
      <EditorialCategories />
      <CampaignBanners />
      <ProductRails />
      <Newsletter />
    </main>
  );
}
