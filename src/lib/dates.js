// "2026-01-19T18:00" (datetime-local) -> Date in the server's timezone.
// Returns null for blank input and undefined for an invalid value.
export function parseLocalDate(raw) {
  if (!raw) return null;
  const date = new Date(raw);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

// Date -> "2026-01-19T18:00" for a datetime-local input (server timezone)
export function toLocalInput(date) {
  if (!date) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
    `T${pad(date.getHours())}:${pad(date.getMinutes())}`
  );
}


