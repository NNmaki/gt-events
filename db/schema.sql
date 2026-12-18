

CREATE TABLE IF NOT EXISTS admin_user (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  username      VARCHAR(50)  NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS participant (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  psn_name    VARCHAR(16)  NOT NULL UNIQUE,
  status      ENUM('pending','approved') NOT NULL DEFAULT 'approved',
  nationality CHAR(2)      NOT NULL,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS championship (
  id                   INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name                 VARCHAR(100) NOT NULL,
  status               ENUM('planned','active','finished') NOT NULL DEFAULT 'planned',
  participation_points TINYINT UNSIGNED NOT NULL DEFAULT 1,
  started_at           DATETIME NULL,
  ended_at             DATETIME NULL,
  created_at           TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS scoring_rule (
  championship_id INT UNSIGNED NOT NULL,
  scope           ENUM('event','tournament') NOT NULL,
  position        TINYINT UNSIGNED NOT NULL,
  points          SMALLINT UNSIGNED NOT NULL,
  PRIMARY KEY (championship_id, scope, position),
  FOREIGN KEY (championship_id) REFERENCES championship(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS weekly_tournament (
  id              INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  championship_id INT UNSIGNED NOT NULL,
  name            VARCHAR(100) NOT NULL,
  status          ENUM('planned','active','finished') NOT NULL DEFAULT 'planned',
  scheduled_at    DATETIME NULL,
  started_at      DATETIME NULL,  
  ended_at        DATETIME NULL,
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (championship_id) REFERENCES championship(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS weekly_event (
  id                   INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  weekly_tournament_id INT UNSIGNED NOT NULL,
  name                 VARCHAR(100) NOT NULL,
  sort_order           TINYINT UNSIGNED NOT NULL,
  status               ENUM('planned','active','finished') NOT NULL DEFAULT 'planned',
  scheduled_at         DATETIME NULL,
  category             VARCHAR(10) NOT NULL DEFAULT 'Gr.3',
  tires                VARCHAR(20) NOT NULL DEFAULT 'Racing Medium',
  started_at           DATETIME NULL,
  ended_at             DATETIME NULL,
  UNIQUE (weekly_tournament_id, sort_order),
  FOREIGN KEY (weekly_tournament_id) REFERENCES weekly_tournament(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS tournament_entry (
  weekly_tournament_id INT UNSIGNED NOT NULL,
  participant_id       INT UNSIGNED NOT NULL,
  PRIMARY KEY (weekly_tournament_id, participant_id),
  FOREIGN KEY (weekly_tournament_id) REFERENCES weekly_tournament(id) ON DELETE CASCADE,
  FOREIGN KEY (participant_id)       REFERENCES participant(id)
);

CREATE TABLE IF NOT EXISTS event_result (
  weekly_event_id INT UNSIGNED NOT NULL,
  participant_id  INT UNSIGNED NOT NULL,
  position        TINYINT UNSIGNED NOT NULL,
  PRIMARY KEY (weekly_event_id, participant_id),
  UNIQUE (weekly_event_id, position),
  FOREIGN KEY (weekly_event_id) REFERENCES weekly_event(id) ON DELETE CASCADE,
  FOREIGN KEY (participant_id)  REFERENCES participant(id)
);

CREATE TABLE IF NOT EXISTS tournament_banner (
  weekly_tournament_id INT UNSIGNED NOT NULL PRIMARY KEY,
  image      MEDIUMBLOB NOT NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (weekly_tournament_id) REFERENCES weekly_tournament(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS subscriber (
  id                        INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  email                     VARCHAR(254) NOT NULL UNIQUE,
  status                    ENUM('pending','confirmed','unsubscribed') NOT NULL DEFAULT 'pending',
  confirm_token             CHAR(64) NULL,
  unsubscribe_token         CHAR(64) NOT NULL UNIQUE,
  last_confirmation_sent_at DATETIME NULL,
  confirmed_at              DATETIME NULL,
  unsubscribed_at           DATETIME NULL,
  created_at                TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Who has received the summary email of which tournament
CREATE TABLE IF NOT EXISTS summary_delivery (
  weekly_tournament_id INT UNSIGNED NOT NULL,
  subscriber_id        INT UNSIGNED NOT NULL,
  sent_at              TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (weekly_tournament_id, subscriber_id),
  FOREIGN KEY (weekly_tournament_id) REFERENCES weekly_tournament(id) ON DELETE CASCADE,
  FOREIGN KEY (subscriber_id)        REFERENCES subscriber(id) ON DELETE CASCADE
);

