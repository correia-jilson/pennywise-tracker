#!/usr/bin/env bash
#
# One-command local start for PennyWise.
# Prerequisite: Docker Desktop is open and running. Everything else is handled here:
#   1. installs npm dependencies (first run only)
#   2. creates .env pointing at the Docker database (first run only)
#   3. starts Postgres + Adminer with docker compose and waits until healthy
#   4. syncs the Prisma schema to the database
#   5. seeds demo data (only when the database is empty)
#   6. starts the Next.js dev server and opens the browser
#
# Usage:  npm run start:local        (or: bash scripts/start.sh)
# Stop:   Ctrl+C stops the app; `npm run stop:local` stops the database.
# Env:    PORT=4000 npm run start:local   to use another port (default 3000)

set -euo pipefail

cd "$(dirname "$0")/.."

PORT="${PORT:-3000}"
export PRISMA_HIDE_UPDATE_MESSAGE=1
DB_URL="postgresql://pennywise:password123@localhost:5432/pennywise"

bold() { printf '\033[1m%s\033[0m\n' "$*"; }
ok()   { printf '  \033[32m✓\033[0m %s\n' "$*"; }
warn() { printf '  \033[33m!\033[0m %s\n' "$*"; }
die()  { printf '\n  \033[31m✗ %s\033[0m\n\n' "$*" >&2; exit 1; }

bold "PennyWise — local start"

# ---------------------------------------------------------------- prerequisites
command -v docker >/dev/null 2>&1 || die "Docker is not installed. Install Docker Desktop: https://www.docker.com/products/docker-desktop/"
docker info >/dev/null 2>&1 || die "Docker Desktop isn't running. Open it, wait for 'Engine running', then re-run this script."
ok "Docker is running"

command -v node >/dev/null 2>&1 || die "Node.js is not installed (18+ required): https://nodejs.org"
NODE_MAJOR="$(node -p 'process.versions.node.split(".")[0]')"
[ "$NODE_MAJOR" -ge 18 ] || die "Node.js 18+ is required (found $(node -v))."
ok "Node $(node -v)"

# Two dev servers in one folder overwrite each other's .next build output.
for pid in $(pgrep -f "next dev" 2>/dev/null || true); do
  if lsof -a -p "$pid" -d cwd -Fn 2>/dev/null | grep -qx "n$PWD"; then
    die "PennyWise is already running from this folder (pid $pid). Stop it with Ctrl+C in its terminal, or: kill $pid"
  fi
done

if lsof -nP -iTCP:"$PORT" -sTCP:LISTEN >/dev/null 2>&1; then
  die "Port $PORT is already in use. Stop that process or run: PORT=4000 npm run start:local"
fi

# Port 5432 is needed by the database unless it's our own container already holding it.
if lsof -nP -iTCP:5432 -sTCP:LISTEN >/dev/null 2>&1 &&
   ! docker compose ps --status running --services 2>/dev/null | grep -qx postgres; then
  die "Port 5432 is taken by another PostgreSQL (maybe Homebrew). Stop it first, e.g.: brew services stop postgresql@15"
fi

# ---------------------------------------------------------------- dependencies
if [ ! -d node_modules ] || [ package-lock.json -nt node_modules ]; then
  bold "Installing dependencies…"
  npm install --no-audit --no-fund
fi
ok "Dependencies installed"

# ---------------------------------------------------------------- .env
if [ ! -f .env ]; then
  sed "s#^DATABASE_URL=.*#DATABASE_URL=\"$DB_URL\"#" .env.example > .env
  ok "Created .env"
fi
if ! grep -q "^DATABASE_URL=\"$DB_URL\"" .env; then
  if grep -q '^DATABASE_URL=' .env; then
    # Replace a placeholder / other URL so Prisma talks to the Docker database.
    cp .env .env.backup
    sed -i.tmp "s#^DATABASE_URL=.*#DATABASE_URL=\"$DB_URL\"#" .env && rm -f .env.tmp
    warn "Pointed DATABASE_URL at the Docker database (previous .env saved as .env.backup)"
  else
    printf '\nDATABASE_URL="%s"\n' "$DB_URL" >> .env
  fi
fi
ok ".env → $DB_URL"

# ---------------------------------------------------------------- database
bold "Starting database…"
docker compose up -d --quiet-pull postgres adminer 2>&1 | grep -iE "error|denied|conflict" || true
docker compose ps --status running --services | grep -qx postgres || die "Postgres container failed to start. Check: docker compose logs postgres"

printf '  waiting for Postgres'
for _ in $(seq 1 60); do
  status="$(docker inspect -f '{{.State.Health.Status}}' pennywise-postgres 2>/dev/null || echo starting)"
  [ "$status" = "healthy" ] && break
  printf '.'
  sleep 1
done
echo
[ "${status:-}" = "healthy" ] || die "Postgres didn't become healthy. Check: docker compose logs postgres"
ok "Postgres is ready on localhost:5432"

bold "Syncing schema…"
npx prisma db push --skip-generate >/dev/null
npx prisma generate >/dev/null
ok "Tables are up to date"

USER_COUNT="$(docker compose exec -T postgres psql -U pennywise -d pennywise -tAc 'SELECT COUNT(*) FROM "User"' 2>/dev/null | tr -d '[:space:]')"
if [ "${USER_COUNT:-0}" = "0" ]; then
  bold "Seeding demo data…"
  npm run --silent db:seed
  ok "Demo data loaded"
else
  ok "Database already has data — skipping seed"
fi

# ---------------------------------------------------------------- app
URL="http://localhost:$PORT"
bold "Starting PennyWise at $URL"
echo "  Landing:   $URL"
echo "  Dashboard: $URL/dashboard"
echo "  Adminer:   http://localhost:8080  (System: PostgreSQL, Server: postgres, User: pennywise, Password: password123)"
echo "  Press Ctrl+C to stop the app. The database keeps running; stop it with: npm run stop:local"
echo

# Open the browser once the server answers.
(
  for _ in $(seq 1 90); do
    if curl -s -o /dev/null "$URL"; then
      open "$URL/dashboard" 2>/dev/null || xdg-open "$URL/dashboard" 2>/dev/null || true
      exit 0
    fi
    sleep 1
  done
) &

exec npx next dev -p "$PORT"
