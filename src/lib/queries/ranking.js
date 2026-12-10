// Shared SQL for ranking drivers inside each tournament of a championship.
// Use it as a prefix: `${TOURNAMENT_RANKING_CTE} SELECT ... FROM ranked ...`
// Requires the named parameter :cid (championship id).
//
// Tournament points = points from its races + the participation point.
// Ties: more race wins in that tournament first, then name.
export const TOURNAMENT_RANKING_CTE = `
WITH event_pts AS (
  -- points (and wins) from every race placement
  SELECT we.weekly_tournament_id AS tid, er.participant_id AS pid,
         COALESCE(sr.points, 0) AS pts, (er.position = 1) AS win
  FROM event_result er
  JOIN weekly_event we      ON we.id = er.weekly_event_id
  JOIN weekly_tournament wt ON wt.id = we.weekly_tournament_id
  LEFT JOIN scoring_rule sr ON sr.championship_id = wt.championship_id
                           AND sr.scope = 'event' AND sr.position = er.position
  WHERE wt.championship_id = :cid
),
entry_pts AS (
  -- participation point for every entered driver
  SELECT te.weekly_tournament_id AS tid, te.participant_id AS pid,
         c.participation_points AS pts, 0 AS win
  FROM tournament_entry te
  JOIN weekly_tournament wt ON wt.id = te.weekly_tournament_id
  JOIN championship c       ON c.id = wt.championship_id
  WHERE wt.championship_id = :cid
),
totals AS (
  SELECT tid, pid, SUM(pts) AS total_points, SUM(win) AS event_wins
  FROM (
    SELECT tid, pid, pts, win FROM event_pts
    UNION ALL
    SELECT tid, pid, pts, win FROM entry_pts
  ) u
  GROUP BY tid, pid
),
ranked AS (
  SELECT t.tid, t.pid, t.total_points, t.event_wins,
         ROW_NUMBER() OVER (
           PARTITION BY t.tid
           ORDER BY t.total_points DESC, t.event_wins DESC, p.name
         ) AS position
  FROM totals t
  JOIN participant p ON p.id = t.pid
)
`;
