import { EVENT_SLOTS, TOURNAMENT_SLOTS } from "@/lib/constants";

// Reads the scoring fields (event_1..., tournament_1...) from a form.
// Blank fields mean "no points for this position".
// Returns { rules: [{ scope, position, points }] } or { error }.
export function parseScoringRules(formData) {
  const rules = [];
  const scopes = [
    ["event", EVENT_SLOTS],
    ["tournament", TOURNAMENT_SLOTS],
  ];
  for (const [scope, slots] of scopes) {
    for (let position = 1; position <= slots; position++) {
      const raw = String(formData.get(`${scope}_${position}`) ?? "").trim();
      if (raw === "") continue;
      const points = Number(raw);
      if (!Number.isInteger(points) || points < 0 || points > 1000) {
        return { error: "Points must be whole numbers from 0 to 1000." };
      }
      rules.push({ scope, position, points });
    }
  }
  if (!rules.some((r) => r.scope === "event")) {
    return { error: "Give points to at least the winner of a race." };
  }
  return { rules };
}
