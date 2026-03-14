#!/bin/bash
# migrate.sh — Run TradeCRO SQL migrations in order
#
# Usage:
#   ./migrate.sh up        — apply all pending migrations
#   ./migrate.sh down <N>  — rollback migration number N (e.g. ./migrate.sh down 005)
#
# Requires: psql, and DB_* vars set in .env or exported in shell

set -e

# Load .env if present
if [ -f .env ]; then
  export $(grep -v '^#' .env | xargs)
fi

DB_URL="postgresql://${DB_USER}:${DB_PASSWORD}@${DB_HOST}:${DB_PORT}/${DB_NAME}"
MIGRATIONS_DIR="$(dirname "$0")/migrations"

# Create migration tracking table if it doesn't exist
psql "$DB_URL" -c "
  CREATE TABLE IF NOT EXISTS schema_migrations (
    id          SERIAL PRIMARY KEY,
    filename    VARCHAR(255) NOT NULL UNIQUE,
    applied_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );
"

if [ "$1" = "up" ]; then
  echo "▶ Running migrations..."
  for file in "$MIGRATIONS_DIR"/[0-9]*.sql; do
    # Skip rollback files
    [[ "$file" == *.rollback.sql ]] && continue

    filename=$(basename "$file")

    # Check if already applied
    already=$(psql "$DB_URL" -tAc "SELECT COUNT(*) FROM schema_migrations WHERE filename = '$filename'")
    if [ "$already" -gt 0 ]; then
      echo "  ✓ $filename (already applied)"
      continue
    fi

    echo "  → Applying $filename..."
    psql "$DB_URL" -f "$file"
    psql "$DB_URL" -c "INSERT INTO schema_migrations (filename) VALUES ('$filename');"
    echo "  ✓ $filename applied"
  done
  echo "✅ All migrations complete."

elif [ "$1" = "down" ]; then
  if [ -z "$2" ]; then
    echo "Usage: ./migrate.sh down <migration_number> (e.g. 005)"
    exit 1
  fi

  rollback_file=$(ls "$MIGRATIONS_DIR"/${2}*.rollback.sql 2>/dev/null | head -n 1)
  if [ -z "$rollback_file" ]; then
    echo "❌ No rollback file found for migration $2"
    exit 1
  fi

  filename=$(basename "${rollback_file%.rollback.sql}.sql")
  echo "  ↩ Rolling back $filename..."
  psql "$DB_URL" -f "$rollback_file"
  psql "$DB_URL" -c "DELETE FROM schema_migrations WHERE filename = '$filename';"
  echo "✅ Rollback complete."

else
  echo "Usage: ./migrate.sh up | down <N>"
  exit 1
fi
