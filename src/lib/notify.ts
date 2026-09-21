import { fetchWithRetry } from "@/lib/fetch-retry";

// One outbound hook for "something landed" alerts, pointed at LEAD_WEBHOOK_URL.
// Slack rejects arbitrary JSON bodies, so a Slack URL gets a { text } payload
// and anything else (Zapier, Make, a custom endpoint) gets the raw record.
function isSlack(url: string): boolean {
  return url.includes("hooks.slack.com");
}

function slackText(title: string, fields: Record<string, string>): string {
  const lines = Object.entries(fields)
    .filter(([, value]) => value.trim() !== "")
    .map(([label, value]) => `• *${label}:* ${value}`);
  return [`*${title}*`, ...lines].join("\n");
}

export async function notify(
  title: string,
  fields: Record<string, string>,
  raw: Record<string, unknown>,
): Promise<void> {
  const webhookUrl = process.env.LEAD_WEBHOOK_URL;
  if (!webhookUrl) return;

  const body = isSlack(webhookUrl)
    ? { text: slackText(title, fields) }
    : { title, ...raw };

  try {
    const response = await fetchWithRetry(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!response.ok) {
      console.error(`Notify webhook failed with status ${response.status}`);
    }
  } catch (error: unknown) {
    console.error("Notify webhook error", error);
  }
}
