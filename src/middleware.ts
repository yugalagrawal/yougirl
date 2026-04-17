import { getToken } from "next-auth/jwt";
import { NextRequest, NextResponse } from "next/server";

export async function middleware(req: NextRequest) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  const isAdminPath = req.nextUrl.pathname.startsWith("/admin");

  if (isAdminPath) {
    if (!token) {
      return NextResponse.redirect(
        new URL(`/login?callbackUrl=${req.nextUrl.pathname}`, req.url)
      );
    }
    if (token.email !== process.env.ADMIN_EMAIL) {
      return NextResponse.redirect(new URL("/", req.url));
    }
  }
  return NextResponse.next();
}

export const config = { matcher: ["/admin/:path*"] };
