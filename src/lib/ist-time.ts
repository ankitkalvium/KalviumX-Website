const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

// Stored timestamps use IST wall-clock digits with a fixed +05:30 suffix
// instead of Z, so raw values in the Google Sheet read as IST at a glance.
//
// The digits are UTC + 5:30 with the offset swapped in, so the string still
// resolves to the exact original instant when parsed — `new Date(nowIST())`
// round-trips correctly, and because every timestamp uses the same fixed
// offset (IST has no DST), plain string comparison (`localeCompare`, `>=`)
// still sorts them in true chronological order.
export function toISTString(date: Date): string {
  const shifted = new Date(date.getTime() + IST_OFFSET_MS);
  return shifted.toISOString().replace("Z", "+05:30");
}

export function nowIST(): string {
  return toISTString(new Date());
}
