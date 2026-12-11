"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, MapPin, Settings } from "lucide-react";
import { cn } from "@/lib/utils";

const links = [
  { href: "/profile/addresses", label: "My Addresses", Icon: MapPin },
  { href: "/profile", label: "Settings", Icon: Settings },
];

// Client component only because it needs the current URL to mark the active tab
const ProfileNav = () => {
  const pathname = usePathname();

  return (
    <nav
      aria-label="My Account"
      className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm lg:sticky lg:top-24"
    >
      <p className="border-b border-gray-100 px-5 py-4 font-semibold text-gray-800">
        My Account
      </p>
      <ul className="flex gap-2 p-2 lg:flex-col">
        {links.map(({ href, label, Icon }) => {
          const active = pathname === href;
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
                  active
                    ? "bg-primary-50 text-primary-700"
                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-800",
                )}
              >
                <span
                  className={cn(
                    "flex size-8 shrink-0 items-center justify-center rounded-lg transition-colors",
                    active
                      ? "bg-primary-600 text-white"
                      : "bg-gray-100 text-gray-500 group-hover:bg-gray-200",
                  )}
                >
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                {label}
                <ChevronRight
                  className="ms-auto hidden size-4 opacity-50 transition-transform group-hover:translate-x-0.5 lg:block"
                  aria-hidden="true"
                />
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};

export default ProfileNav;
