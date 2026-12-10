
// Ei kaytossa, viittaa poistettuun koetauluun

-- SELECT
--   p.name,
--   SUM(x.pts)            AS total_points,
--   SUM(x.event_win)      AS event_wins,
--   SUM(x.tournament_win) AS tournament_wins
-- FROM (
--   -- sijoituspisteet osakilpailuista
--   SELECT er.participant_id, COALESCE(sr.points, 0) AS pts,
--          (er.position = 1) AS event_win, 0 AS tournament_win
--   FROM event_result er
--   JOIN weekly_event we      ON we.id = er.weekly_event_id
--   JOIN weekly_tournament wt ON wt.id = we.weekly_tournament_id
--   LEFT JOIN scoring_rule sr ON sr.championship_id = wt.championship_id
--                            AND sr.scope = 'event' AND sr.position = er.position
--   WHERE wt.championship_id = 1

--   UNION ALL
--   -- sijoituspisteet turnauksista
--   SELECT tr.participant_id, COALESCE(sr.points, 0), 0, (tr.position = 1)
--   FROM tournament_result tr
--   JOIN weekly_tournament wt ON wt.id = tr.weekly_tournament_id
--   LEFT JOIN scoring_rule sr ON sr.championship_id = wt.championship_id
--                            AND sr.scope = 'tournament' AND sr.position = tr.position
--   WHERE wt.championship_id = 1

--   UNION ALL
--   -- osallistumispiste
--   SELECT te.participant_id, c.participation_points, 0, 0
--   FROM tournament_entry te
--   JOIN weekly_tournament wt ON wt.id = te.weekly_tournament_id
--   JOIN championship c       ON c.id = wt.championship_id
--   WHERE wt.championship_id = 1
-- ) x
-- JOIN participant p ON p.id = x.participant_id
-- GROUP BY p.id, p.name
-- ORDER BY total_points DESC, event_wins DESC, tournament_wins DESC, p.name;
