// Regulation settings that can be chosen for a race.
// Add or remove options here; the database stores plain text.
export const CATEGORIES = ["Gr.1", "Gr.2", "Gr.3", "Gr.4"];
export const TIRES = ["Racing Soft", "Racing Medium", "Racing Hard"];

// Used as preselected values (must match the column defaults in schema.sql)
export const DEFAULT_CATEGORY = "Gr.3";
export const DEFAULT_TIRES = "Racing Medium";

// Returns an error message, or null if both values are valid
export function validateRegulation(category, tires) {
  if (!CATEGORIES.includes(category)) return "Select a category.";
  if (!TIRES.includes(tires)) return "Select the usable tires.";
  return null;
}
