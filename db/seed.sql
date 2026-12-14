-- Run after schema.sql (tables must be empty)

INSERT INTO participant (id, name, psn_name, nationality) VALUES
  (1, 'Mika Virtanen',  'mika_v_racing', 'FI'),
  (2, 'Takumi Sato',    'takumi_gt',     'JP'),
  (3, 'Luca Rossi',     'lrossi_monza',  'IT'),
  (4, 'Emma Johansson', 'emma_j_se',     'SE'),
  (5, 'Jack Miller',    'jmiller_uk',    'GB'),
  (6, 'Sofia Müller',   'sofia_m_de',    'DE'),
  (7, 'Antti Korhonen', 'antti_k87',     'FI'),
  (8, 'Pierre Dubois',  'pdubois_fr',    'FR');

INSERT INTO championship (id, name, status, participation_points, started_at) VALUES
  (1, 'January2026 Championship', 'active', 1, '2026-01-05 18:00:00');

INSERT INTO scoring_rule (championship_id, scope, position, points) VALUES
  (1, 'event', 1, 5), (1, 'event', 2, 4), (1, 'event', 3, 3),
  (1, 'event', 4, 2), (1, 'event', 5, 1),
  (1, 'tournament', 1, 5), (1, 'tournament', 2, 3), (1, 'tournament', 3, 1);

INSERT INTO weekly_tournament
  (id, championship_id, name, status, scheduled_at, started_at, ended_at) VALUES
  (1, 1, 'Weekly Tournament 1st', 'finished', '2026-01-05 18:00:00', '2026-01-05 18:00:00', '2026-01-05 20:30:00'),
  (2, 1, 'Weekly Tournament 2nd', 'active',   '2026-01-12 18:00:00', '2026-01-12 18:00:00', NULL),
  (3, 1, 'Weekly Tournament 3rd', 'planned',  '2026-01-19 18:00:00', NULL, NULL),
  (4, 1, 'Weekly Tournament 4th', 'planned',  '2026-01-26 18:00:00', NULL, NULL);

INSERT INTO weekly_event
  (id, weekly_tournament_id, name, sort_order, status, category, tires, scheduled_at, started_at, ended_at) VALUES
  (1,  1, 'Suzuka Circuit - Full Course',                1, 'finished', 'Gr.3', 'Racing Medium', '2026-01-05 18:00:00', '2026-01-05 18:00:00', '2026-01-05 18:45:00'),
  (2,  1, 'Autodromo Nazionale Monza - Full Course',     2, 'finished', 'Gr.3', 'Racing Hard',   '2026-01-05 19:00:00', '2026-01-05 19:00:00', '2026-01-05 19:45:00'),
  (3,  1, 'Autódromo de Interlagos - Full Course',       3, 'finished', 'Gr.4', 'Racing Soft',   '2026-01-05 19:45:00', '2026-01-05 19:45:00', '2026-01-05 20:30:00'),
  (4,  2, 'Circuit de Spa-Francorchamps - Full Course',  1, 'active',   'Gr.3', 'Racing Medium', '2026-01-12 18:00:00', '2026-01-12 18:00:00', NULL),
  (5,  2, 'Nürburgring - Grand Prix',                    2, 'planned',  'Gr.3', 'Racing Medium', '2026-01-12 19:00:00', NULL, NULL),
  (6,  2, 'WeatherTech Raceway Laguna Seca - Full Course', 3, 'planned', 'Gr.2', 'Racing Hard',  '2026-01-12 19:45:00', NULL, NULL),
  (7,  3, 'Red Bull Ring - Full Course',                 1, 'planned',  'Gr.4', 'Racing Medium', '2026-01-19 18:00:00', NULL, NULL),
  (8,  3, 'Fuji International Speedway - Full Course',   2, 'planned',  'Gr.4', 'Racing Medium', '2026-01-19 19:00:00', NULL, NULL),
  (9,  3, 'Brands Hatch - Grand Prix Circuit',           3, 'planned',  'Gr.4', 'Racing Soft',   '2026-01-19 19:45:00', NULL, NULL),
  (10, 4, 'Daytona International Speedway - Road Course', 1, 'planned', 'Gr.1', 'Racing Hard',   '2026-01-26 18:00:00', NULL, NULL),
  (11, 4, 'Mount Panorama Circuit - Full Course',        2, 'planned',  'Gr.1', 'Racing Hard',   '2026-01-26 18:45:00', NULL, NULL),
  (12, 4, '24 Heures du Mans Racing Circuit',            3, 'planned',  'Gr.1', 'Racing Medium', '2026-01-26 19:30:00', NULL, NULL),
  (13, 4, 'Autodromo Nazionale Monza - No Chicane',      4, 'planned',  'Gr.3', 'Racing Soft',   '2026-01-26 20:15:00', NULL, NULL);

-- Tournament 1: all 8 entered, tournament 2: five
INSERT INTO tournament_entry (weekly_tournament_id, participant_id) VALUES
  (1,1),(1,2),(1,3),(1,4),(1,5),(1,6),(1,7),(1,8),
  (2,1),(2,2),(2,3),(2,4),(2,5);

-- (weekly_event_id, participant_id, position)
INSERT INTO event_result (weekly_event_id, participant_id, position) VALUES
  (1,2,1),(1,1,2),(1,3,3),(1,5,4),(1,4,5),(1,6,6),(1,7,7),(1,8,8),
  (2,1,1),(2,2,2),(2,5,3),(2,3,4),(2,6,5),(2,4,6),(2,8,7),
  (3,2,1),(3,3,2),(3,1,3),(3,4,4),(3,5,5),(3,7,6),(3,6,7),(3,8,8);

-- INSERT INTO tournament_result (weekly_tournament_id, participant_id, position) VALUES
--   (1,2,1),(1,1,2),(1,3,3);

-- Extra championships for testing the list page
INSERT INTO championship (id, name, status, participation_points, started_at, ended_at) VALUES
  (2, 'November2025 Championship', 'finished', 1, '2025-11-03 18:00:00', '2025-12-29 21:00:00'),
  (3, 'March2026 Championship',    'planned',  1, NULL, NULL);

INSERT INTO scoring_rule (championship_id, scope, position, points) VALUES
  (2, 'event', 1, 5), (2, 'event', 2, 4), (2, 'event', 3, 3),
  (2, 'event', 4, 2), (2, 'event', 5, 1),
  (2, 'tournament', 1, 5), (2, 'tournament', 2, 3), (2, 'tournament', 3, 1),
  (3, 'event', 1, 5), (3, 'event', 2, 4), (3, 'event', 3, 3),
  (3, 'event', 4, 2), (3, 'event', 5, 1),
  (3, 'tournament', 1, 5), (3, 'tournament', 2, 3), (3, 'tournament', 3, 1);

-- A driver waiting for approval (tests the admin approval page)
INSERT INTO participant (id, name, psn_name, nationality, status) VALUES
  (9, 'Test Pending', 'pending_test', 'FI', 'pending');