"use client";
import { navigateWithToast } from "@/app/_components/AppToaster/flashToast";
import Link from "next/link";
import NavDropdown from "./NavDropdown";
import { signOut, useSession } from "next-auth/react";
import { ChevronDown, LogOut, Settings, User } from "lucide-react";

const NavUser = () => {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return (
      <span
        aria-hidden="true"
        className="ml-2 hidden h-11 w-28 animate-pulse rounded-xl bg-gray-100 lg:block over-hero:bg-white/15"
      />
    );
  }

  if (status === "unauthenticated" || !session) {
    return (
      <Link
        href="/login"
        className="ml-2 hidden items-center gap-2 whitespace-nowrap rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-800 transition-all hover:-translate-y-0.5 hover:border-gray-900 hover:shadow-soft lg:flex over-hero:border-white/30 over-hero:text-(--nav-ink) over-hero:hover:border-(--nav-ink)"
      >
        <User className="size-3" />
        Sign In
      </Link>
    );
  }

  const name = session.user.name ?? "Account";
  const firstName = name.split(" ")[0];

  async function handleSignOut() {
    await signOut({ redirect: false });
    // Full page load: the layout (Navbar counts) must redraw for the new user
    navigateWithToast("/", { message: "Signed out. See you soon 👋" });
  }

  return (
    <NavDropdown
      align="right"
      className="ml-2 hidden lg:block"
      triggerClassName="flex items-center gap-2 rounded-xl border border-gray-200 py-1 pr-3 pl-1 text-sm font-semibold text-gray-700 transition-all hover:border-primary-300 hover:bg-primary-50 over-hero:border-white/30 over-hero:text-(--nav-ink) over-hero:hover:bg-white/15"
      trigger={
        <>
          <span className="flex size-8 items-center justify-center rounded-lg bg-linear-to-br from-primary-500 to-primary-700 font-heading text-white uppercase transition-transform group-data-[open=true]:scale-105">
            {name[0]}
          </span>
          {firstName}
          <ChevronDown className="size-3 transition-transform group-data-[open=true]:rotate-180" />
        </>
      }
    >
      <div className="border-b border-gray-100 px-3 pt-1 pb-3">
        <p className="font-semibold text-gray-800">{name}</p>
        <p className="truncate text-xs text-gray-500">{session.user.email}</p>
      </div>
      <Link
        href="/profile"
        className="group/item mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-700 transition-colors hover:bg-primary-50 hover:text-primary-700"
      >
        <Settings className="size-4 transition-transform duration-300 group-hover/item:rotate-90" />
        My Account
      </Link>
      <button
        type="button"
        onClick={handleSignOut}
        className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-600 transition-colors hover:bg-red-50"
      >
        <LogOut className="size-4" />
        Sign Out
      </button>
    </NavDropdown>
  );
};

export default NavUser;
