// Formats a Date (or null) for display, e.g. "12 Jan 2026, 18:00"
export function formatDateTime(date) {
  if (!date) return "TBA";
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}
