import { appendRow, ensureTab, findRow, readAllRows } from "./_sheets";
import { nowIST } from "@/lib/ist-time";

export interface SubscriberRecord {
  id: string;
  email: string;
  source: string;
  createdAt: string;
}

const TAB = "Subscribers";
const HEADERS = ["id", "email", "source", "created_at"];

const C = { id: 0, email: 1, source: 2, createdAt: 3 } as const;

let tabReady: Promise<void> | null = null;
function ready() {
  if (!tabReady) tabReady = ensureTab(TAB, HEADERS).catch((e) => { tabReady = null; throw e; });
  return tabReady;
}

function toRecord(row: string[]): SubscriberRecord {
  return {
    id: row[C.id] ?? "",
    email: row[C.email] ?? "",
    source: row[C.source] ?? "",
    createdAt: row[C.createdAt] ?? "",
  };
}

// Returns the existing record when the address is already on the list, so the
// caller can stay quiet instead of alerting twice for the same person.
export async function addSubscriber(
  email: string,
  source: string,
): Promise<{ record: SubscriberRecord; isNew: boolean }> {
  await ready();
  const normalised = email.trim().toLowerCase();

  const existing = await findRow(TAB, C.email, normalised);
  if (existing) return { record: toRecord(existing.row), isNew: false };

  const record: SubscriberRecord = {
    id: crypto.randomUUID(),
    email: normalised,
    source,
    createdAt: nowIST(),
  };
  await appendRow(TAB, [record.id, record.email, record.source, record.createdAt]);
  return { record, isNew: true };
}

export async function listSubscribers(): Promise<SubscriberRecord[]> {
  await ready();
  const rows = await readAllRows(TAB);
  return rows.slice(1).filter((r) => r[C.id]).map(toRecord)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
