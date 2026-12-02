import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import {
  findDownloadBySlug,
  normalizeDownloadSlug,
  POTENCIA_DASHBOARD_APK_URL,
  POTENCIA_DASHBOARD_SLUG,
} from "@/lib/downloads";

export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ slug: string }>;
};

function notFoundResponse(): NextResponse {
  return new NextResponse("Not Found", {
    status: 404,
    headers: {
      "X-Robots-Tag": "noindex",
      "Cache-Control": "no-store",
    },
  });
}

function redirectResponse(targetUrl: string): NextResponse {
  const redirect = NextResponse.redirect(targetUrl, 307);
  redirect.headers.set("X-Robots-Tag", "noindex");
  redirect.headers.set("Cache-Control", "no-store");
  return redirect;
}

export async function GET(
  _request: NextRequest,
  context: RouteContext
): Promise<NextResponse> {
  const { slug: rawParam } = await context.params;
  const slug = normalizeDownloadSlug(rawParam);
  if (!slug) {
    return notFoundResponse();
  }

  const { download, source } = await findDownloadBySlug(slug);
  if (download) {
    return redirectResponse(download.url);
  }

  if (source === "fallback" && slug === POTENCIA_DASHBOARD_SLUG) {
    return redirectResponse(POTENCIA_DASHBOARD_APK_URL);
  }

  return notFoundResponse();
}
