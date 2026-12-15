import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = token ? verifySessionToken(token) : null;

  // Lindungi route /admin agar langsung redirect ke /masuk-admin jika belum login
  if (pathname.startsWith("/admin")) {
    if (!session) {
      const loginUrl = new URL("/masuk-admin", request.url);
      const response = NextResponse.redirect(loginUrl);
      if (token) {
        response.cookies.delete(SESSION_COOKIE_NAME);
      }
      return response;
    }
    return NextResponse.next();
  }

  // Jika sudah login, arahkan /masuk-admin langsung ke /admin
  if (pathname === "/masuk-admin" && session) {
    return NextResponse.redirect(new URL("/admin", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/masuk-admin"],
};
