import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { can, ROUTE_PERMISSIONS, Permission } from "@/lib/rbac";

// Public routes — no auth required
const PUBLIC_PATHS = [
  "/home",
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
  "/verify-email",
  "/accept-invite",
  "/api/auth",
  "/api/auth/register",
  "/api/auth/forgot-password",
  "/api/auth/reset-password",
  "/api/auth/verify-email",
  "/api/invitations/accept",
  "/api/contact",
  "/api/health",
  "/api/events",
  "/api/jobs",
  "/api/solar/quote",
  "/careers",
  "/solar",
  "/privacy",
  "/terms",
  "/offline",
  "/manifest.json",
];

function isPublicPath(pathname: string): boolean {
  return PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(p + "/") || pathname.startsWith(p + "?"));
}

export default withAuth(
  function middleware(req) {
    const { pathname } = req.nextUrl;
    const token = req.nextauth.token;

    // Redirect authenticated users away from auth pages
    if (token && (pathname === "/login" || pathname === "/forgot-password")) {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }

    // Check route-level permissions
    if (token) {
      const role = token.role as UserRole;
      for (const [route, permissions] of Object.entries(ROUTE_PERMISSIONS)) {
        if (pathname.startsWith(route)) {
          const allowed = permissions.every((p) => can(role, p as Permission));
          if (!allowed) {
            return NextResponse.redirect(new URL("/dashboard?error=forbidden", req.url));
          }
        }
      }
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const { pathname } = req.nextUrl;
        if (isPublicPath(pathname)) return true;
        if (pathname === "/") return true;
        return !!token;
      },
    },
  }
);

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|icons/|manifest.json|sw.js|offline.html).*)",
  ],
};
