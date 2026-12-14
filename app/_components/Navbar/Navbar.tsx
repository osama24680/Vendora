import Link from "next/link";
import {
  ChevronDown,
  Heart,
  LayoutGrid,
  Package,
} from "lucide-react";
import Logo from "../Logo/Logo";
import CategoryMenu from "./CategoryMenu";
import MobileMenu from "./MobileMenu";
import { navLinks } from "./navLinks";
import NavUser from "./NavUser";
import NavDropdown from "./NavDropdown";
import SearchBar from "./SearchBar";
import WishlistCount from "./WishlistCount";
import CartCount from "./CartCount";
import CartBag from "./CartBag";
import SwingBag from "./SwingBag";
import OrdersCount from "./OrdersCount";
import { Suspense } from "react";

const iconLink =
  "group relative hidden size-11 items-center justify-center rounded-xl text-gray-600 transition-all duration-300 hover:bg-white/70 hover:text-gray-900 sm:flex over-hero:text-(--nav-ink) over-hero:hover:bg-white/15 over-hero:hover:text-(--nav-ink)";

// One floating glass pill: logo, search, main links, then actions. It sits
// 1.25rem below the window top (sticky); the home hero slides up under it.
const Navbar = () => {
  return (
    <header className="sticky top-5 z-40 mt-5 px-3 sm:px-4">
      <div className="relative mx-auto flex h-16 max-w-[96rem] items-center gap-3 rounded-2xl px-3 lg:gap-5 lg:px-4">
        {/* The glass lives on its own layer: blur on an ancestor of the mobile
            drawer would trap its position:fixed inside the pill. */}
        <span
          aria-hidden="true"
          className="absolute inset-0 -z-10 rounded-[inherit] border border-white/60 bg-white/85 shadow-[0_10px_40px_-12px_rgba(0,0,0,0.35)] backdrop-blur-xl backdrop-saturate-150 supports-backdrop-filter:bg-white/75 transition-colors duration-700 over-hero:border-white/20 over-hero:bg-(--nav-tint) over-hero:supports-backdrop-filter:bg-(--nav-tint)"
        />

        {/* Logo, then a long search right next to it, a wide gap, the links;
            the actions are pushed to the far right */}
        <div className="flex shrink-0 items-center">
          <Link href="/" aria-label="Vendora home" className="shrink-0">
            <Logo className="[&>span]:transition-colors over-hero:[&>span]:text-(--nav-ink)" />
          </Link>
        </div>

        <div className="hidden min-w-0 flex-1 items-center gap-6 lg:ml-4 lg:flex xl:ml-8 xl:gap-14">
          <SearchBar />

          <nav className="flex items-center gap-1" aria-label="Main">
            {navLinks.map((link) =>
              link.label === "Categories" ? (
                <NavDropdown
                  key={link.href}
                  className="order-first mr-1"
                  triggerClassName="flex h-10 items-center gap-2 rounded-xl bg-primary-50 px-3 xl:px-3.5 text-sm font-semibold whitespace-nowrap text-primary-700 transition-colors hover:bg-primary-100 over-hero:bg-white/15 over-hero:text-(--nav-ink) over-hero:hover:bg-white/25"
                  trigger={
                    <>
                      <LayoutGrid className="size-4" />
                      <span className="sr-only xl:not-sr-only">
                        Browse Categories
                      </span>
                      <ChevronDown className="size-3.5 transition-transform group-data-[open=true]:rotate-180" />
                    </>
                  }
                >
                  <CategoryMenu />
                </NavDropdown>
              ) : (
                <Link
                  key={link.href}
                  href={link.href}
                  className="group/nav relative hidden rounded-lg px-3 py-1.5 text-sm font-medium text-gray-700 transition-colors hover:bg-white/70 hover:text-gray-900 xl:block over-hero:text-(--nav-ink) over-hero:hover:bg-white/15 over-hero:hover:text-(--nav-ink)"
                >
                  {link.label}
                  {/* Coral dot that pops under the hovered link */}
                  <span className="absolute -bottom-0.5 left-1/2 size-1 -translate-x-1/2 scale-0 rounded-full bg-primary-500 transition-transform duration-300 motion-safe:group-hover/nav:scale-100" />
                </Link>
              ),
            )}
          </nav>
        </div>

        <div className="ml-auto flex shrink-0 items-center justify-end gap-1">
          <Link
            href="/wishlist"
            title="Wishlist"
            aria-label="Wishlist"
            className={iconLink}
          >
            <Heart className="size-5 transition-all group-hover:scale-110 group-hover:fill-primary-500 group-hover:text-primary-500" />
            {/* fallback null: the heart shows right away, the number joins when ready */}
            <Suspense fallback={null}>
              <WishlistCount />
            </Suspense>
          </Link>
          <Link
            href="/allorders"
            title="My Orders"
            aria-label="My Orders"
            className={iconLink}
          >
            <Package className="size-5 transition-all group-hover:-translate-y-0.5" />
            <Suspense fallback={null}>
              <OrdersCount />
            </Suspense>
          </Link>
          <Link
            href="/cart"
            title="Cart"
            aria-label="Cart"
            className="group relative ml-1 flex size-11 items-center justify-center rounded-xl bg-gray-900 text-white shadow-lg shadow-gray-900/20 transition-all duration-300 hover:-translate-y-0.5 hover:bg-primary-600 hover:shadow-primary-600/30 over-hero:bg-(--nav-accent) over-hero:text-(--nav-accent-ink) over-hero:shadow-black/20 over-hero:hover:bg-(--nav-accent)"
          >
            <Suspense fallback={<SwingBag />}>
              <CartBag />
            </Suspense>
            <Suspense fallback={null}>
              <CartCount />
            </Suspense>
          </Link>

          {/* Client component: rendered here, not called like a function */}
          <NavUser />

          {/* MobileMenu is a client component, so it can't call these server
              components itself: the Navbar renders them and passes them in */}
          <MobileMenu
            wishlistBadge={
              <Suspense fallback={null}>
                <WishlistCount />
              </Suspense>
            }
            cartBadge={
              <Suspense fallback={null}>
                <CartCount />
              </Suspense>
            }
            ordersBadge={
              <Suspense fallback={null}>
                <OrdersCount />
              </Suspense>
            }
          />
        </div>
      </div>
    </header>
  );
};

export default Navbar;
