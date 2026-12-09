import { getToken } from "next-auth/jwt";
import { NextRequest, NextResponse } from "next/server";

// Pages that show one user's data: send guests to /login.
// Anything here must also be in `matcher` below.
const protectedRoutes = [
  "/wishlist",
  "/cart",
  "/checkout",
  "/allorders",
  "/profile",
];
const authRoutes = ["/login", "/signup", "/forgot-password"];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const token = await getToken({
    req: request,
    secret: process.env.Next_AUTH_SECRET,
    secureCookie: process.env.NODE_ENV === "production",
  });
  const isLoggedIn = Boolean(token?.apiToken);

  const isProtected = protectedRoutes.some((path) => pathname.startsWith(path));
  const isAuthPage = authRoutes.some((path) => pathname.startsWith(path));

  if (isProtected && !isLoggedIn) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (isAuthPage && isLoggedIn) {
    return NextResponse.redirect(new URL("/", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/wishlist/:path*",
    "/cart/:path*",
    "/checkout/:path*",
    "/allorders/:path*",
    "/profile/:path*",
    "/login",
    "/signup",
    "/forgot-password",
  ],
};
