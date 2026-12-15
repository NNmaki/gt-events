#!/usr/bin/env bash
# Pudottaa taulut, luo ne uudelleen ja lisää testidatan.
set -euo pipefail
cd "$(dirname "$0")/.."
set -a; source .env; set +a

run_sql() {
  docker compose exec -T -e MYSQL_PWD="$MYSQL_PASSWORD" db \
    mysql --default-character-set=utf8mb4 -u "$MYSQL_USER" "$MYSQL_DATABASE" < "$1"
}

run_sql db/schema.sql

run_sql db/seed.sql
echo "Kanta nollattu ja seed ajettu."

# echo "Kanta nollattu"
