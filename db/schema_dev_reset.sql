-- VAARA: poistaa kaikki taulut ja datan. Vain paikalliseen kehitykseen.
-- Ajettavissa uudelleen: pudottaa ensin vanhat taulut
SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS event_result, tournament_result, tournament_entry,
  weekly_event, tournament_banner, weekly_tournament, scoring_rule, championship,
  participant, admin_user;
SET FOREIGN_KEY_CHECKS = 1;