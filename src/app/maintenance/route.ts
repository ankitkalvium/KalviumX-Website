import { MAINTENANCE_HTML } from "@/lib/maintenance-page";

// Always reachable so the page can be previewed without pausing the site.
// 503 + Retry-After tells crawlers the pause is temporary, so existing
// rankings survive a maintenance window instead of being replaced by this page.
export async function GET() {
  return new Response(MAINTENANCE_HTML, {
    status: 503,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store, must-revalidate",
      "Retry-After": "3600",
    },
  });
}
