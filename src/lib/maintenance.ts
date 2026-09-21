import { get } from "@vercel/global-config";

// The site-wide pause switch.
//
// Primary source is the Vercel Global Config store, so it can be flipped from
// the dashboard without a redeploy. That matters most in the case where a bad
// deploy is the reason the page is needed: an env var would require a working
// build to change, this does not.
//
// MAINTENANCE_MODE is a secondary override for local testing and as a fallback
// if the store is ever unavailable.
//
// Reads fail open. If the store is unreachable, the site stays up.
export async function isMaintenanceOn(): Promise<boolean> {
  if (process.env.MAINTENANCE_MODE === "true") return true;
  if (!process.env.GLOBAL_CONFIG) return false;

  try {
    return (await get("maintenance")) === true;
  } catch (error: unknown) {
    console.error("Maintenance flag read failed, staying live", error);
    return false;
  }
}
