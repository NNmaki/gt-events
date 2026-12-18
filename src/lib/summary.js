import "server-only";
import { siteUrl } from "@/lib/mail";
import { emailShell, escapeHtml } from "@/lib/emails";
import {
  getTournament,
  getTournamentEvents,
  getTournamentResults,
} from "@/lib/queries/tournaments";
import { getEventResults } from "@/lib/queries/events";
import { getStandings } from "@/lib/queries/championships";

// Drivers shown from the championship standings
const TOP_COUNT = 5;

// All texts of the email in one place, so they are easy to translate or reword
const TEXT = {
  subject: (tournament) => `${tournament}: results`,
  intro: (tournament, championship) =>
    `${tournament} of ${championship} is finished. Here are the results.`,
  races: "Races",
  tournamentStandings: "Tournament standings",
  championshipStandings: (count) => `Championship standings (top ${count})`,
  pos: "Pos",
  driver: "Driver",
  points: "Points",
  bonus: "Bonus",
  viewOnline: "View full results",
  footer:
    "You get this email because you subscribed to FIN GT-Events result emails.",
  unsubscribe: "Unsubscribe",
};

// Reads everything the email needs. Returns null if the tournament is missing.
export async function loadSummary(tournamentId) {
  const tournament = await getTournament(tournamentId);
  if (!tournament) return null;

  const [events, standings, championshipStandings] = await Promise.all([
    getTournamentEvents(tournamentId),
    getTournamentResults(tournamentId, tournament.championship_id),
    getStandings(tournament.championship_id),
  ]);

  // Only races that have results; the top three of each
  const races = [];
  for (const event of events) {
    const results = await getEventResults(event.id);
    if (results.length === 0) continue;
    races.push({
      order: event.sort_order,
      name: event.name,
      podium: results.slice(0, 3),
    });
  }

  return {
    tournament,
    races,
    standings,
    championship: championshipStandings.slice(0, TOP_COUNT),
  };
}

// Inline styles only: email apps ignore most other CSS
const TH =
  "padding:6px 8px;text-align:left;font-size:12px;color:#666666;border-bottom:1px solid #dddddd;";
const TD = "padding:6px 8px;border-bottom:1px solid #eeeeee;";
const NUM = "text-align:right;";
const H2 = "font-size:16px;margin:24px 0 8px;";

// columns = [[label, isNumeric], ...], rows = arrays of already escaped strings
function htmlTable(columns, rows) {
  const head = columns
    .map(([label, num]) => `<th style="${TH}${num ? NUM : ""}">${label}</th>`)
    .join("");
  const body = rows
    .map(
      (row) =>
        `<tr>${row
          .map(
            (cell, i) =>
              `<td style="${TD}${columns[i][1] ? NUM : ""}">${cell}</td>`
          )
          .join("")}</tr>`
    )
    .join("");
  return `<table style="width:100%;border-collapse:collapse;"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;
}

// Builds the email for one subscriber (the unsubscribe link is personal)
export function renderSummary(data, unsubscribeUrl) {
  const { tournament, races, standings, championship } = data;
  const pageUrl = `${siteUrl()}/tournaments/${tournament.id}`;
  const subject = TEXT.subject(tournament.name);
  const intro = TEXT.intro(tournament.name, tournament.championship_name);

  // Plain text version
  const text = [
    intro,
    "",
    TEXT.races.toUpperCase(),
    ...races.flatMap((race) => [
      `${race.order}. ${race.name}`,
      ...race.podium.map((r) => `   ${r.position}. ${r.name}`),
    ]),
    "",
    TEXT.tournamentStandings.toUpperCase(),
    ...standings.map(
      (r) => `${r.position}. ${r.name}: ${r.total_points} (${TEXT.bonus} ${r.bonus_points})`
    ),
    "",
    TEXT.championshipStandings(championship.length).toUpperCase(),
    ...championship.map((r, i) => `${i + 1}. ${r.name}: ${r.total_points}`),
    "",
    `${TEXT.viewOnline}: ${pageUrl}`,
    "",
    TEXT.footer,
    `${TEXT.unsubscribe}: ${unsubscribeUrl}`,
  ].join("\n");

  // HTML version
  const racesHtml = races
    .map(
      (race) =>
        `<p style="margin:12px 0 2px;font-weight:bold;">${race.order}. ${escapeHtml(race.name)}</p>
         <p style="margin:0;color:#444444;">${race.podium
           .map((r) => `${r.position}. ${escapeHtml(r.name)}`)
           .join(" &middot; ")}</p>`
    )
    .join("");

  const standingsHtml = htmlTable(
    [[TEXT.pos], [TEXT.driver], [TEXT.points, true], [TEXT.bonus, true]],
    standings.map((r) => [
      String(r.position),
      escapeHtml(r.name),
      String(r.total_points),
      String(r.bonus_points),
    ])
  );

  const championshipHtml = htmlTable(
    [[TEXT.pos], [TEXT.driver], [TEXT.points, true]],
    championship.map((r, i) => [
      String(i + 1),
      escapeHtml(r.name),
      String(r.total_points),
    ])
  );

  const body = `
    <p>${escapeHtml(intro)}</p>
    <h2 style="${H2}">${TEXT.races}</h2>${racesHtml}
    <h2 style="${H2}">${TEXT.tournamentStandings}</h2>${standingsHtml}
    <h2 style="${H2}">${TEXT.championshipStandings(championship.length)}</h2>${championshipHtml}
    <p style="margin-top:24px;"><a href="${pageUrl}" style="display:inline-block;background:#e31b2f;color:#ffffff;padding:10px 18px;border-radius:6px;text-decoration:none;font-weight:bold;">${TEXT.viewOnline}</a></p>
    <p style="margin-top:32px;color:#666666;font-size:12px;">${TEXT.footer}
      <a href="${unsubscribeUrl}" style="color:#666666;">${TEXT.unsubscribe}</a></p>`;

  const html = emailShell(escapeHtml(tournament.name), body);
  return { subject, text, html };
}
