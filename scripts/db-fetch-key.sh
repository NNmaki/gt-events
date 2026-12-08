#!/usr/bin/env bash
# Copies the MySQL server's RSA public key out of the container.
# Used in local development so the app can authenticate without TLS.
set -euo pipefail
cd "$(dirname "$0")/.."
docker compose cp db:/var/lib/mysql/public_key.pem ./.db-public-key.pem
echo "Saved .db-public-key.pem"
