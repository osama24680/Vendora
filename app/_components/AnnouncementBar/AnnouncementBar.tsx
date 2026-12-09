"use client";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { Gift, Mail, Phone, Truck, User, UserPlus } from "lucide-react";
import { contact } from "@/lib/contact";

const AnnouncementBar = () => {
  const { status } = useSession();
  return (
    <aside aria-label="Store information" className="hidden bg-gray-950 text-xs text-gray-300 lg:block">
      <div className="w-full px-4 sm:px-6 lg:px-10">
        <div className="flex h-9 items-center justify-between">
          <div className="flex items-center gap-6 whitespace-nowrap text-gray-300">
            <span className="flex items-center gap-2">
              <Truck className="size-3 text-primary-400" />
              <span>Free shipping on orders over 500 EGP</span>
            </span>
            {/* Hidden on small laptops so the bar stays on one line */}
            <span className="hidden items-center gap-2 xl:flex">
              <Gift className="size-3 text-primary-400" />
              <span>New drops every Thursday</span>
            </span>
          </div>

          <div className="flex items-center gap-6 whitespace-nowrap">
            <div className="flex items-center gap-4 text-gray-400">
              <a
                href={contact.phoneHref}
                className="flex items-center gap-1.5 transition-colors hover:text-primary-400"
              >
                <Phone className="size-3" />
                <span dir="ltr">{contact.phoneDisplay}</span>
              </a>
              <a
                href={contact.emailHref}
                className="flex items-center gap-1.5 transition-colors hover:text-primary-400"
              >
                <Mail className="size-3" />
                <span>{contact.email}</span>
              </a>
            </div>

            {status == "unauthenticated" && (
              <>
                <span className="h-4 w-px bg-gray-700" aria-hidden="true" />

                <div className="flex items-center gap-4 text-gray-300">
                  <Link
                    href="/login"
                    className="flex items-center gap-1.5 transition-colors hover:text-primary-400"
                  >
                    <User className="size-3" />
                    <span>Sign In</span>
                  </Link>
                  <Link
                    href="/signup"
                    className="flex items-center gap-1.5 transition-colors hover:text-primary-400"
                  >
                    <UserPlus className="size-3" />
                    <span>Sign Up</span>
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </aside>
  );
};

export default AnnouncementBar;
