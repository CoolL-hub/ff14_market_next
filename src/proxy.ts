// Source - https://stackoverflow.com/a/75227597
// Posted by Dupflo
// Retrieved 2026-03-02, License - CC BY-SA 4.0

import { NextResponse } from "next/server";

import type { NextRequest } from "next/server";

export function proxy(req: NextRequest) {
  const url = req.nextUrl;
  const { pathname } = url;

  if (pathname.startsWith(`/api/`)) {
    const currentOrigin = req.nextUrl.origin;

    const origin = req.headers.get("origin");
    const referer = req.headers.get("referer");

    const requestOrigin = origin ?? (referer ? new URL(referer).origin : null);

    const isSameOrigin = requestOrigin === currentOrigin;

    if (!isSameOrigin) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next|fonts|examples|svg|[\\w-]+\\.\\w+).*)"],
};
