import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { isMaintenanceOn } from "@/lib/maintenance";

// Paths that must keep working while the site is paused, because each is
// driven by an outside system that does not know or care about the pause:
//   /api/cal-webhook                     Cal.com posts bookings here
//   /api/cron/ticker                     the daily Vercel cron in vercel.json
//   /api/integrations/student-sheet-sync the Apps Script trigger on the tracker
//   /api/subscribe                       the maintenance page's own form
const ALWAYS_LIVE = [
  "/api/cal-webhook",
  "/api/cron",
  "/api/integrations",
  "/api/subscribe",
];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/maintenance") return NextResponse.next();
  if (ALWAYS_LIVE.some((path) => pathname.startsWith(path))) {
    return NextResponse.next();
  }

  if (!(await isMaintenanceOn())) return NextResponse.next();

  // Rewrite rather than redirect: the visitor's URL is left untouched, so
  // backlinks and shared links stay valid and load the real page the moment
  // the pause is lifted. The 503 from /maintenance passes through.
  return NextResponse.rewrite(new URL("/maintenance", request.url));
}

export const config = {
  matcher: [
    // Everything except Next's own assets and the files the page itself needs.
    "/((?!_next/static|_next/image|images/|favicon.ico|robots.txt|sitemap.xml).*)",
  ],
};
