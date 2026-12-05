#!/usr/bin/env bash
set -euo pipefail

# CI can supply a migrated database and SMTP inbox explicitly.
if [[ "${RUN_DB_TESTS:-}" == 1 ]]; then
  exec pnpm exec vitest run --config vitest.config.e2e.ts "$@"
fi

containers=()
cleanup() {
  if (( ${#containers[@]} )); then
    docker rm -fv "${containers[@]}" >/dev/null
  fi
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

db=$(docker run -d -e POSTGRES_PASSWORD=queue_test -p 127.0.0.1::5432 postgres:18)
containers+=("$db")
mail=$(docker run -d -p 127.0.0.1::1025 -p 127.0.0.1::8025 axllent/mailpit:v1.34.1)
containers+=("$mail")

for ((attempt=0; attempt<60; attempt++)); do
  if docker exec "$db" pg_isready -h 127.0.0.1 -U postgres >/dev/null 2>&1 &&
     docker exec "$mail" /mailpit readyz >/dev/null 2>&1; then break; fi
  sleep 0.5
done
docker exec "$db" pg_isready -h 127.0.0.1 -U postgres >/dev/null
docker exec "$mail" /mailpit readyz >/dev/null

export RUN_DB_TESTS=1
export DATABASE_URL="postgresql://postgres:queue_test@$(docker port "$db" 5432/tcp)/postgres"
export SMTP_URL="smtp://$(docker port "$mail" 1025/tcp)"
export MAILPIT_URL="http://$(docker port "$mail" 8025/tcp)"
export APP_NAME='Quiz Test' MAIL_FROM_NAME='Quiz Mail' MAIL_FROM=auth@example.test
export MAIL_REGULAR_QUEUE_INTERVAL_SECONDS=1 MAIL_HIGH_PRIORITY_QUEUE_INTERVAL_SECONDS=0.5
export SERVER_BASE_URL=http://localhost:3000 WEB_CLIENT_BASE_URL=http://localhost:5173
export BETTER_AUTH_SECRET=local-only-integration-test-session-secret
pnpm exec drizzle-kit migrate --config=src/modules/db/drizzle.config.ts
pnpm exec vitest run --config vitest.config.e2e.ts "$@"
