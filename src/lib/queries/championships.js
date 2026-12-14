import { pool } from "@/lib/db";
import { TOURNAMENT_RANKING_CTE } from "@/lib/queries/ranking";

// Returns one championship or null if it does not exist
export async function getChampionship(id) {
  const [rows] = await pool.query(
    "SELECT id, name, status, participation_points, started_at, ended_at FROM championship WHERE id = :id",
    { id }
  );
  return rows[0] ?? null;
}

// Returns one championship or null if it does not exist
// export async function getChampionship(id) {
//   const [rows] = await pool.query(
//     "SELECT id, name, status, started_at, ended_at FROM championship WHERE id = :id",
//     "SELECT id, name, status, participation_points, started_at, ended_at FROM championship WHERE id = :id",
//     { id }
//   );
//   return rows[0] ?? null;
// }

// Standings are calculated on the fly from results, never stored.
// Tie-breakers: event wins, then tournament wins, then name.
// export async function getStandings(championshipId) {
//   const [rows] = await pool.query(
//     `SELECT
//        p.id, p.name, p.psn_name, p.nationality,
//        SUM(x.pts)            AS total_points,
//        SUM(x.event_win)      AS event_wins,
//        SUM(x.tournament_win) AS tournament_wins
//      FROM (
//        -- points from event placements
//        SELECT er.participant_id, COALESCE(sr.points, 0) AS pts,
//               (er.position = 1) AS event_win, 0 AS tournament_win
//        FROM event_result er
//        JOIN weekly_event we      ON we.id = er.weekly_event_id
//        JOIN weekly_tournament wt ON wt.id = we.weekly_tournament_id
//        LEFT JOIN scoring_rule sr ON sr.championship_id = wt.championship_id
//                                 AND sr.scope = 'event' AND sr.position = er.position
//        WHERE wt.championship_id = :cid

//        UNION ALL
//        -- points from tournament placements
//        SELECT tr.participant_id, COALESCE(sr.points, 0), 0, (tr.position = 1)
//        FROM tournament_result tr
//        JOIN weekly_tournament wt ON wt.id = tr.weekly_tournament_id
//        LEFT JOIN scoring_rule sr ON sr.championship_id = wt.championship_id
//                                 AND sr.scope = 'tournament' AND sr.position = tr.position
//        WHERE wt.championship_id = :cid

//        UNION ALL
//        -- participation points
//        SELECT te.participant_id, c.participation_points, 0, 0
//        FROM tournament_entry te
//        JOIN weekly_tournament wt ON wt.id = te.weekly_tournament_id
//        JOIN championship c       ON c.id = wt.championship_id
//        WHERE wt.championship_id = :cid
//      ) x
//      JOIN participant p ON p.id = x.participant_id
//      GROUP BY p.id, p.name, p.psn_name, p.nationality
//      ORDER BY total_points DESC, event_wins DESC, tournament_wins DESC, p.name`,
//     { cid: championshipId }
//   );

//   // MySQL returns SUM() as a string, so convert to numbers
//   return rows.map((row) => ({
//     ...row,
//     total_points: Number(row.total_points),
//     event_wins: Number(row.event_wins),
//     tournament_wins: Number(row.tournament_wins),
//   }));
// }


// Standings are calculated on the fly from results, never stored.
// Points = race points + participation points + tournament placement
// points (only from finished tournaments).
// Tie-breakers: event wins, then tournament wins, then name.
export async function getStandings(championshipId) {
  const [rows] = await pool.query(
    `${TOURNAMENT_RANKING_CTE}
     SELECT
       p.id, p.name, p.psn_name, p.nationality,
       SUM(x.pts)            AS total_points,
       SUM(x.event_win)      AS event_wins,
       SUM(x.tournament_win) AS tournament_wins
     FROM (
       SELECT pid, pts, win AS event_win, 0 AS tournament_win FROM event_pts
       UNION ALL
       SELECT pid, pts, 0, 0 FROM entry_pts
       UNION ALL
       -- placement points of finished tournaments
       SELECT r.pid, COALESCE(sr.points, 0), 0, (r.position = 1)
       FROM ranked r
       JOIN weekly_tournament wt ON wt.id = r.tid AND wt.status = 'finished'
       LEFT JOIN scoring_rule sr ON sr.championship_id = wt.championship_id
                                AND sr.scope = 'tournament'
                                AND sr.position = r.position
     ) x
     JOIN participant p ON p.id = x.pid
     GROUP BY p.id, p.name, p.psn_name, p.nationality
     ORDER BY total_points DESC, event_wins DESC, tournament_wins DESC, p.name`,
    { cid: championshipId }
  );

  // MySQL returns SUM() as a string, so convert to numbers
  return rows.map((row) => ({
    ...row,
    total_points: Number(row.total_points),
    event_wins: Number(row.event_wins),
    tournament_wins: Number(row.tournament_wins),
  }));
}






// All tournaments of a championship, in schedule order
export async function getChampionshipTournaments(championshipId) {
  const [rows] = await pool.query(
    `SELECT
       wt.id, wt.name, wt.status, wt.scheduled_at,
       (SELECT COUNT(*) FROM weekly_event we
         WHERE we.weekly_tournament_id = wt.id) AS event_count
     FROM weekly_tournament wt
     WHERE wt.championship_id = :cid
     ORDER BY wt.scheduled_at, wt.id`,
    { cid: championshipId }
  );
  return rows;
}

// All championships with the number of tournaments in each.
// Grouping by status is done in the page.
export async function getAllChampionships() {
  const [rows] = await pool.query(
    `SELECT c.id, c.name, c.status, c.started_at, c.ended_at,
            (SELECT COUNT(*) FROM weekly_tournament wt
              WHERE wt.championship_id = c.id) AS tournament_count
     FROM championship c
     ORDER BY c.started_at, c.id`
  );
  return rows;
}

// The currently ongoing championship, or null if there is none.
// If several are active by mistake, the most recently started one wins.
export async function getActiveChampionship() {
  const [rows] = await pool.query(
    `SELECT id, name, status, started_at, ended_at
     FROM championship
     WHERE status = 'active'
     ORDER BY started_at DESC, id DESC
     LIMIT 1`
  );
  return rows[0] ?? null;
}

// Scoring rules of the most recently created championship, used as the
// starting point for a new one. Shape: { event: {1: 5, ...}, tournament: {...} }
export async function getLatestScoringRules() {
  const [rows] = await pool.query(
    `SELECT scope, position, points FROM scoring_rule
     WHERE championship_id = (
       SELECT id FROM championship ORDER BY created_at DESC, id DESC LIMIT 1
     )`
  );
  const rules = { event: {}, tournament: {} };
  for (const row of rows) rules[row.scope][row.position] = row.points;
  // First championship ever: fall back to the default scoring
  if (rows.length === 0) {
    rules.event = { 1: 5, 2: 4, 3: 3, 4: 2, 5: 1 };
    rules.tournament = { 1: 5, 2: 3, 3: 1 };
  }
  return rules;
}


// Scoring rules of one championship. Shape: { event: {1: 5, ...}, tournament: {...} }
export async function getScoringRules(championshipId) {
  const [rows] = await pool.query(
    "SELECT scope, position, points FROM scoring_rule WHERE championship_id = :id",
    { id: championshipId }
  );
  const rules = { event: {}, tournament: {} };
  for (const row of rows) rules[row.scope][row.position] = row.points;
  return rules;
}