import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import {
  DOWNLOADS_PATH,
  FORCED_LOCALE_HEADER,
} from "@/lib/regional/forced-locale";
import {
  TEST_COUNTRY_HEADER,
  TEST_COUNTRY_QUERY,
} from "@/lib/regional/resolve-country";

export function middleware(request: NextRequest) {
  const fromQuery = request.nextUrl.searchParams.get(TEST_COUNTRY_QUERY);
  const forcePortuguese = request.nextUrl.pathname === DOWNLOADS_PATH;
  const requestHeaders = new Headers(request.headers);
  let changed = false;

  if (requestHeaders.has(FORCED_LOCALE_HEADER)) {
    requestHeaders.delete(FORCED_LOCALE_HEADER);
    changed = true;
  }

  if (fromQuery?.trim()) {
    requestHeaders.set(
      TEST_COUNTRY_HEADER,
      fromQuery.trim().slice(0, 2).toUpperCase()
    );
    changed = true;
  }

  if (forcePortuguese) {
    requestHeaders.set(FORCED_LOCALE_HEADER, "pt-BR");
    changed = true;
  }

  if (!changed) {
    return NextResponse.next();
  }

  return NextResponse.next({
    request: { headers: requestHeaders },
  });
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
