// "2026-01-19T18:00" (datetime-local) -> Date in the server's timezone.
// Returns null for blank input and undefined for an invalid value.
export function parseLocalDate(raw) {
  if (!raw) return null;
  const date = new Date(raw);
  return Number.isNaN(date.getTime()) ? undefined : date;
}
