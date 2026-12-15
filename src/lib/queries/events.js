import { pool } from "@/lib/db";

// Returns one race (weekly_event) with its tournament and championship, or null
export async function getEvent(id) {
  const [rows] = await pool.query(
    `SELECT we.id, we.name, we.sort_order, we.status, we.scheduled_at,
            we.category, we.tires, we.started_at, we.ended_at,
            wt.id AS tournament_id, wt.name AS tournament_name,
            c.id AS championship_id, c.name AS championship_name
     FROM weekly_event we
     JOIN weekly_tournament wt ON wt.id = we.weekly_tournament_id
     JOIN championship c       ON c.id = wt.championship_id
     WHERE we.id = :id`,
    { id }
  );
  return rows[0] ?? null;
}



// Placements of one race, with the championship points each position is worth.
// Positions without a scoring rule are worth 0 points.
export async function getEventResults(eventId) {
  const [rows] = await pool.query(
    `SELECT er.position, p.id, p.name, p.psn_name, p.nationality,
            COALESCE(sr.points, 0) AS points
     FROM event_result er
     JOIN participant p        ON p.id = er.participant_id
     JOIN weekly_event we      ON we.id = er.weekly_event_id
     JOIN weekly_tournament wt ON wt.id = we.weekly_tournament_id
     LEFT JOIN scoring_rule sr ON sr.championship_id = wt.championship_id
                              AND sr.scope = 'event'
                              AND sr.position = er.position
     WHERE er.weekly_event_id = :eid
     ORDER BY er.position`,
    { eid: eventId }
  );
  return rows;
}

// All races across all tournaments in chronological order,
// with tournament name and the winner if results exist
export async function getAllEvents() {
  const [rows] = await pool.query(
    `SELECT we.id, we.name, we.sort_order, we.status, we.scheduled_at,
            we.category, we.tires, wt.id AS tournament_id, wt.name AS tournament_name,
            (SELECT p.name
               FROM event_result er
               JOIN participant p ON p.id = er.participant_id
              WHERE er.weekly_event_id = we.id AND er.position = 1) AS winner_name
     FROM weekly_event we
     JOIN weekly_tournament wt ON wt.id = we.weekly_tournament_id
     ORDER BY we.scheduled_at, we.id`
  );
  return rows;
}


// Columns shared by the home page race lists
const RACE_LIST_SELECT = `
  SELECT we.id, we.name, we.sort_order, we.status, we.scheduled_at,
         we.category, we.tires,
         wt.id AS tournament_id, wt.name AS tournament_name,
         (SELECT p.name
            FROM event_result er
            JOIN participant p ON p.id = er.participant_id
           WHERE er.weekly_event_id = we.id AND er.position = 1) AS winner_name
  FROM weekly_event we
  JOIN weekly_tournament wt ON wt.id = we.weekly_tournament_id`;

// The next races: the ongoing one first, then by schedule.
// Races without a time come last.
export async function getNextEvents(limit = 3) {
  const [rows] = await pool.query(
    `${RACE_LIST_SELECT}
     WHERE we.status IN ('active', 'planned')
     ORDER BY (we.status = 'active') DESC,
              we.scheduled_at IS NULL, we.scheduled_at, we.id
     LIMIT :limit`,
    { limit: Number(limit) }
  );
  return rows;
}

// The most recently finished races, latest first
export async function getLastEvents(limit = 3) {
  const [rows] = await pool.query(
    `${RACE_LIST_SELECT}
     WHERE we.status = 'finished'
     ORDER BY COALESCE(we.ended_at, we.scheduled_at) DESC, we.id DESC
     LIMIT :limit`,
    { limit: Number(limit) }
  );
  return rows;
}