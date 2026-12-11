"use client";

import { SessionProvider } from "next-auth/react";
import { CartDrawerProvider } from "./CartDrawer/CartDrawerContext";
import { CompareProvider } from "./Compare/CompareContext";
import { FittingRoomProvider } from "./FittingRoom/FittingRoomContext";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <CartDrawerProvider>
        <CompareProvider>
          <FittingRoomProvider>{children}</FittingRoomProvider>
        </CompareProvider>
      </CartDrawerProvider>
    </SessionProvider>
  );
}
