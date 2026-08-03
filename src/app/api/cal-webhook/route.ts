import { NextResponse } from "next/server";
import { verifyCalSignature } from "@/lib/cal-signature";
import { nowIST } from "@/lib/ist-time";
import { getPostHogClient } from "@/lib/posthog-server";
import { fetchWithRetry } from "@/lib/fetch-retry";
import { getLatestOpportunityForEmail } from "@/lib/repo/opportunities";
import { upsertMeeting, type MeetingStatus } from "@/lib/repo/meetings";

interface CalAttendee {
  email: string;
  name: string;
  timeZone?: string;
}

interface CalResponseField {
  label?: string;
  value?: string | string[] | { value?: string };
  isHidden?: boolean;
}

interface CalWebhookBody {
  triggerEvent?: string;
  payload?: {
    uid?: string;
    // Cal.com includes this on the BOOKING_RESCHEDULED payload, pointing at
    // the uid of the booking being replaced.
    fromReschedule?: string;
    startTime?: string;
    attendees?: CalAttendee[];
    responses?: Record<string, CalResponseField>;
  };
}

// Each handled trigger maps to a sheet eventType/status label for the Apps
// Script to apply to the existing "Calls Booked" row, plus the status stored
// on the Meetings tab.
const EVENT_CONFIG: Record<
  string,
  { sheetEventType: string; sheetStatus: string; meetingStatus: MeetingStatus }
> = {
  BOOKING_CREATED: {
    sheetEventType: "created",
    sheetStatus: "Scheduled",
    meetingStatus: "upcoming",
  },
  BOOKING_CANCELLED: {
    sheetEventType: "cancelled",
    sheetStatus: "Cancelled",
    meetingStatus: "cancelled",
  },
  BOOKING_RESCHEDULED: {
    sheetEventType: "rescheduled",
    sheetStatus: "Rescheduled",
    meetingStatus: "rescheduled",
  },
  BOOKING_NO_SHOW_UPDATED: {
    sheetEventType: "no_show",
    sheetStatus: "No-Show",
    meetingStatus: "no_show",
  },
  MEETING_STARTED: {
    sheetEventType: "meeting_started",
    sheetStatus: "Meeting Started",
    meetingStatus: "upcoming",
  },
  MEETING_ENDED: {
    sheetEventType: "meeting_ended",
    sheetStatus: "Completed",
    meetingStatus: "completed",
  },
  AFTER_HOSTS_DIDNT_JOIN: {
    sheetEventType: "host_no_show",
    sheetStatus: "Host No-Show",
    meetingStatus: "no_show",
  },
  AFTER_GUESTS_DIDNT_JOIN: {
    sheetEventType: "guest_no_show",
    sheetStatus: "Guest No-Show",
    meetingStatus: "no_show",
  },
};

function deriveNames(name: string): { firstName: string; lastName: string } {
  const parts = name.trim().split(/\s+/);
  const firstName = parts[0] ?? "Lead";
  const lastName = parts.length > 1 ? parts.slice(1).join(" ") : firstName;
  return { firstName, lastName };
}

// Cal.com's "Exploring Candidates For" custom question — a multi-select,
// so its value comes back as a string array (e.g. ["Full Stack"]).
function extractRoles(field: CalResponseField | undefined): string {
  if (!field?.value || !Array.isArray(field.value)) return "";
  return field.value.join(", ");
}

function extractText(field: CalResponseField | undefined): string {
  if (typeof field?.value === "string") return field.value.trim();
  return "";
}

export async function POST(request: Request) {
  const rawBody = await request.text();

  // Verify Cal.com webhook signature. Required in production — an unset
  // secret there would otherwise accept unauthenticated forged bookings.
  const secret = process.env.CAL_WEBHOOK_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      return NextResponse.json({ error: "Webhook is not configured on the server." }, { status: 503 });
    }
  } else {
    const signature = request.headers.get("x-cal-signature-256") ?? "";
    if (!verifyCalSignature(rawBody, signature, secret)) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }
  }

  let body: CalWebhookBody;
  try {
    body = JSON.parse(rawBody) as CalWebhookBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const triggerEvent = body.triggerEvent ?? "";
  const config = EVENT_CONFIG[triggerEvent];
  if (!config) {
    return NextResponse.json({ ok: true, skipped: true });
  }

  // Extract the attendee (first non-empty entry — Cal puts the booker first).
  const attendee = body.payload?.attendees?.[0];
  if (!attendee?.email) {
    return NextResponse.json({ error: "No attendee email" }, { status: 400 });
  }

  const responses = body.payload?.responses;
  const { firstName, lastName } = deriveNames(attendee.name ?? attendee.email);
  const email = attendee.email.trim().toLowerCase();
  const companyName = extractText(responses?.["Company-Name"]);
  const company = companyName || email.split("@")[1] || "unknown";
  const roles = extractRoles(responses?.["Exploring-Candidates-For"]);
  const bookingUid = body.payload?.uid ?? "unknown";
  const startTime = body.payload?.startTime ?? "";
  // For a reschedule, the row to update in the sheet is the *original*
  // booking (fromReschedule), not the new uid Cal.com generates. Every
  // other lifecycle event references the same uid as the original booking.
  const targetBookingId = body.payload?.fromReschedule ?? bookingUid;

  // Sheet "Notes" column always gets full scheduling context regardless of
  // whether a role was given — this is operational detail, not the lead's
  // role description.
  const sheetNotes = [
    roles ? `Exploring: ${roles}` : "",
    startTime ? `Scheduled: ${startTime}` : "",
    `Booking ID: ${bookingUid}`,
  ]
    .filter(Boolean)
    .join("\n");

  // Mirrors every site-wide Cal.com booking into the Meetings tab, matched to
  // an inbound by email if one exists. Best-effort: a failure here is logged
  // rather than thrown, so Cal.com still gets its 200 and does not retry.
  try {
    const inbound = await getLatestOpportunityForEmail(email);
    await upsertMeeting({
      id: targetBookingId,
      companyName: company,
      contactName: `${firstName} ${lastName}`.trim(),
      contactEmail: email,
      roleTitle: roles,
      startTime: startTime || null,
      status: config.meetingStatus,
      inboundId: inbound?.id ?? null,
      raw: body as unknown as Record<string, unknown>,
    });
  } catch (error: unknown) {
    console.error("Cal webhook: meetings table write failed", error);
  }

  // Mirror to the "Calls Booked" sheet tab (same Apps Script endpoint as
  // /api/lead, routed by `type`). eventType + bookingId let the Apps Script
  // update the existing row in place for any lifecycle event instead of
  // appending a new one, and skip duplicate inserts on webhook retries.
  const webhookUrl = process.env.LEAD_WEBHOOK_URL;
  if (webhookUrl) {
    try {
      const response = await fetchWithRetry(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "booking",
          eventType: config.sheetEventType,
          sheetStatus: config.sheetStatus,
          bookingId: targetBookingId,
          firstName,
          lastName,
          email,
          company,
          startTime,
          brief: sheetNotes,
          source: "Cal - Let's Talk",
          receivedAt: nowIST(),
        }),
      });
      if (!response.ok) {
        console.error(`Cal booking webhook failed with status ${response.status}`);
      }
    } catch (error: unknown) {
      console.error("Cal booking webhook error", error);
    }
  }

  const posthog = getPostHogClient();
  posthog.capture({
    distinctId: email,
    event: "cal_booking_received",
    properties: {
      trigger_event: triggerEvent,
      booking_uid: bookingUid,
    },
  });

  return NextResponse.json({ ok: true });
}
