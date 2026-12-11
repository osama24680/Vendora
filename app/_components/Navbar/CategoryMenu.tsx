import { Suspense } from "react";
import Link from "next/link";
import getProductCountsByCategory from "@/services/getProductCounts.service";
import { productCounts } from "@/types";
import { navCategories } from "./navLinks";

const MenuItems = ({ counts }: { counts: productCounts | null }) => {
  return (
    navCategories
      // Hide a category once we know it has no products
      .filter(
        (cat) => counts === null || !cat.categoryId || counts[cat.categoryId],
      )
      .map((cat) => (
        <Link
          key={cat.href}
          href={cat.href}
          className="block rounded-xl px-4 py-2.5 whitespace-nowrap text-gray-600 transition-all hover:bg-gray-50 hover:pl-5 hover:text-gray-900"
        >
          {cat.label}
        </Link>
      ))
  );
};

const MenuItemsWithCounts = async () => {
  const counts = await getProductCountsByCategory();
  return <MenuItems counts={counts} />;
};

// Shows every link right away, then drops any empty one once counts arrive
const CategoryMenu = () => {
  return (
    <Suspense fallback={<MenuItems counts={null} />}>
      <MenuItemsWithCounts />
    </Suspense>
  );
};

export default CategoryMenu;
