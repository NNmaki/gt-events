import { pool } from "@/lib/db";
import { TOURNAMENT_RANKING_CTE } from "@/lib/queries/ranking";

// Returns one tournament (with its championship name) or null
export async function getTournament(id) {
  const [rows] = await pool.query(
    `SELECT wt.id, wt.name, wt.status, wt.scheduled_at, wt.started_at, wt.ended_at,
            wt.championship_id, c.name AS championship_name,
            (SELECT UNIX_TIMESTAMP(b.updated_at) FROM tournament_banner b
            WHERE b.weekly_tournament_id = wt.id) AS banner_version
     FROM weekly_tournament wt
     JOIN championship c ON c.id = wt.championship_id
     WHERE wt.id = :id`,
    { id }
  );
  return rows[0] ?? null;
}

// The 3-5 races of a tournament in running order, with the winner if known
export async function getTournamentEvents(tournamentId) {
  const [rows] = await pool.query(
    `SELECT we.id, we.name, we.sort_order, we.status, we.scheduled_at, we.category, we.tires,
            (SELECT p.name
               FROM event_result er
               JOIN participant p ON p.id = er.participant_id
              WHERE er.weekly_event_id = we.id AND er.position = 1) AS winner_name
     FROM weekly_event we
     WHERE we.weekly_tournament_id = :tid
     ORDER BY we.sort_order`,
    { tid: tournamentId }
  );
  return rows;
}

// Final tournament placements with the points they are worth
// export async function getTournamentResults(tournamentId) {
//   const [rows] = await pool.query(
//     `SELECT tr.position, p.id, p.name, p.psn_name, p.nationality,
//             COALESCE(sr.points, 0) AS points
//      FROM tournament_result tr
//      JOIN participant p        ON p.id = tr.participant_id
//      JOIN weekly_tournament wt ON wt.id = tr.weekly_tournament_id
//      LEFT JOIN scoring_rule sr ON sr.championship_id = wt.championship_id
//                               AND sr.scope = 'tournament'
//                               AND sr.position = tr.position
//      WHERE tr.weekly_tournament_id = :tid
//      ORDER BY tr.position`,
//     { tid: tournamentId }
//   );
//   return rows;
// }



// Tournament standings calculated from race results.
// bonus_points (the placement points for the championship) are only
// awarded once the tournament is finished.
// Uusi versio:
export async function getTournamentResults(tournamentId, championshipId) {
  const [rows] = await pool.query(
    `${TOURNAMENT_RANKING_CTE}
     SELECT r.position, p.id, p.name, p.psn_name, p.nationality,
            r.total_points, r.event_wins,
            COALESCE(sr.points, 0) AS bonus_points
     FROM ranked r
     JOIN participant p        ON p.id = r.pid
     JOIN weekly_tournament wt ON wt.id = r.tid
     LEFT JOIN scoring_rule sr ON sr.championship_id = wt.championship_id
                              AND sr.scope = 'tournament'
                              AND sr.position = r.position
                              AND wt.status = 'finished'
     WHERE r.tid = :tid
     ORDER BY r.position`,
    { tid: tournamentId, cid: championshipId }
  );
  return rows.map((row) => ({
    ...row,
    total_points: Number(row.total_points),
    event_wins: Number(row.event_wins),
  }));
}


// Drivers entered in the tournament


// export async function getTournamentEntries(tournamentId) {
//   const [rows] = await pool.query(
//     `SELECT p.id, p.name, p.psn_name, p.nationality
//      FROM tournament_entry te
//      JOIN participant p ON p.id = te.participant_id
//      WHERE te.weekly_tournament_id = :tid
//      ORDER BY p.name`,
//     { tid: tournamentId }
//   );
//   return rows;
// }

// Drivers entered in the tournament, with the number of race results
// they have in it (a driver with results cannot be removed)
export async function getTournamentEntries(tournamentId) {
  const [rows] = await pool.query(
    `SELECT p.id, p.name, p.psn_name, p.nationality,
            (SELECT COUNT(*)
               FROM event_result er
               JOIN weekly_event we ON we.id = er.weekly_event_id
              WHERE we.weekly_tournament_id = te.weekly_tournament_id
                AND er.participant_id = te.participant_id) AS result_count
     FROM tournament_entry te
     JOIN participant p ON p.id = te.participant_id
     WHERE te.weekly_tournament_id = :tid
     ORDER BY p.name`,
    { tid: tournamentId }
  );
  return rows.map((row) => ({ ...row, result_count: Number(row.result_count) }));
}



// All tournaments across all championships, with championship name and race count.
// Grouping by status and ordering is done in the page.
export async function getAllTournaments() {
  const [rows] = await pool.query(
    `SELECT wt.id, wt.name, wt.status, wt.scheduled_at,
            wt.championship_id, c.name AS championship_name,
            (SELECT COUNT(*) FROM weekly_event we
              WHERE we.weekly_tournament_id = wt.id) AS event_count
     FROM weekly_tournament wt
     JOIN championship c ON c.id = wt.championship_id
     ORDER BY wt.scheduled_at, wt.id`
  );
  return rows;
}

// Approved drivers who are not yet entered in the tournament
export async function getEntryCandidates(tournamentId) {
  const [rows] = await pool.query(
    `SELECT id, name, psn_name
     FROM participant
     WHERE status = 'approved'
       AND id NOT IN (SELECT participant_id FROM tournament_entry
                       WHERE weekly_tournament_id = :tid)
     ORDER BY name`,
    { tid: tournamentId }
  );
  return rows;
}