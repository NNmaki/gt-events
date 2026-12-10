// Country list for the nationality dropdown, built from ISO 3166-1 codes.
// Codes that are not real countries are skipped.
const EXCLUDE = new Set([
  "EU", "UN", "ZZ", "QO", "EZ", "AC", "CP", "DG", "EA", "IC", "TA", "XA", "XB",
]);

let cache = null;

// Returns [{ code: "FI", name: "Finland" }, ...] sorted by name
export function getCountries() {
  if (cache) return cache;

  const names = new Intl.DisplayNames(["en"], { type: "region", fallback: "none" });
  const list = [];
  for (let a = 65; a <= 90; a++) {
    for (let b = 65; b <= 90; b++) {
      const code = String.fromCharCode(a, b);
      if (EXCLUDE.has(code)) continue;
      let name;
      try {
        name = names.of(code);
      } catch {
        continue;
      }
      if (name && name !== code) list.push({ code, name });
    }
  }
  cache = list.sort((x, y) => x.name.localeCompare(y.name));
  return cache;
}
