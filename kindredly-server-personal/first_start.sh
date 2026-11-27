#!/usr/bin/env bash
# Makes this install's own secrets on its first start (SEC-2), in
# ~/kindredly-personal-data/personal.env, readable only by you. start_server_personal.sh runs it
# before the stack starts; once the file exists it does nothing.
#
# Back personal.env up WITH the database: the data can't be read without it.
#
# A new install gets a random value for everything. An install that already has data was written
# with the values in published-defaults.env, which were public, so it keeps what its data needs:
#   - PASSWORD_SALT stays, because every stored password is checked with it.
#   - The old storage key becomes a previous key, so stored password copies and recovery keys
#     still open; launch_migrate.sh then writes them again with the new key.
#   - The old sign-in secret becomes a previous secret, so devices already signed in stay signed
#     in. A token someone makes with it for any other sign-in is refused.
#   - COMPANION_SIGNING_KEY is the key linked computers already trust for pauses.
#   - The database password changes, if Postgres accepts the change; otherwise it stays.
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/.."

DATA_DIR="$HOME/kindredly-personal-data"
ENV_FILE="$DATA_DIR/personal.env"
DEFAULTS="kindredly-server-personal/published-defaults.env"

[[ -f "$ENV_FILE" ]] && exit 0

say()  { echo "==> $*"; }
warn() { echo "!!  $*" >&2; }

if docker compose version >/dev/null 2>&1; then
  dc() { docker compose -f docker-compose-personal.yml "$@"; }
else
  dc() { docker-compose -f docker-compose-personal.yml "$@"; }
fi

# Without Docker the database volume can't be seen, and an install that has data would be taken
# for a new one: new keys on old data lock everyone out. So stop instead.
if ! docker info >/dev/null 2>&1; then
  warn "Docker isn't running. Start Docker, then run this again."
  exit 1
fi

rand_hex()    { head -c 32 /dev/urandom | od -An -tx1 | tr -d ' \n'; }
rand_base64() { head -c 32 /dev/urandom | base64 | tr -d '\n'; }
published()   { grep "^$1=" "$DEFAULTS" | cut -d= -f2-; }

# An install has data when its database volume exists (named for the project, the way either
# docker compose or the older docker-compose writes it) or the data folder holds anything.
project="${COMPOSE_PROJECT_NAME:-$(basename "$PWD")}"
has_database() {
  local name
  for name in "$(echo "$project" | tr '[:upper:]' '[:lower:]')" "$(echo "$project" | tr -cd '[:alnum:]' | tr '[:upper:]' '[:lower:]')"; do
    docker volume inspect "${name}_kindredly_postgres" >/dev/null 2>&1 && return 0
  done
  return 1
}
existing=0
if has_database || [[ -n "$(ls -A "$DATA_DIR" 2>/dev/null)" ]]; then existing=1; fi

mkdir -p "$DATA_DIR"
umask 077

if [[ $existing -eq 0 ]]; then
  say "new install: making its secrets in $ENV_FILE"
  db_password="$(rand_hex)"
  {
    echo "# Kindredly Personal secrets, made $(date -u +%Y-%m-%dT%H:%M:%SZ) for a new install."
    echo "# Back this file up WITH the database: the data can't be read without it."
    echo "JWT_ACCESS_TOKEN_SECRET=$(rand_hex)"
    echo "PASSWORD_STORAGE_ENCRYPTION_KEY=$(rand_hex)"
    echo "PASSWORD_SALT=$(rand_hex)"
    echo "COMPANION_SIGNING_KEY=$(rand_base64)"
    echo "ADMIN_CONSOLE_PASSWORD=$(rand_hex)"
    echo "POSTGRES_PASSWORD=$db_password"
    echo "DB_AUTH_PASS=$db_password"
  } > "$ENV_FILE"
  chmod 600 "$ENV_FILE"
  exit 0
fi

[[ -f "$DEFAULTS" ]] || { warn "$DEFAULTS is missing; run git pull and try again."; exit 1; }
old_jwt="$(published PUBLISHED_JWT_ACCESS_TOKEN_SECRET)"
old_db="$(published PUBLISHED_DB_PASSWORD)"

# The pause key linked computers recorded: derived from the old sign-in secret, the way
# companion_signing.ts does it, in the server image (it has node; this computer may not).
companion_key="$(docker run --rm --platform "${KND_PLATFORM:-linux/x86_64}" -e S="$old_jwt" kindredly-server node -e \
  'const c=require("crypto");process.stdout.write(Buffer.from(c.hkdfSync("sha256",process.env.S,Buffer.alloc(0),"kindredly-companion-signing-v1",32)).toString("base64"))' \
  2>/dev/null || true)"
if [[ -z "$companion_key" ]]; then
  warn "could not read the server image; run ./build_docker_personal.sh first, then start again."
  exit 1
fi

say "this install has data: making its own secrets in $ENV_FILE, keeping what its data needs"
{
  echo "# Kindredly Personal secrets, made $(date -u +%Y-%m-%dT%H:%M:%SZ) for an install that already had data."
  echo "# Back this file up WITH the database: the data can't be read without it."
  echo "JWT_ACCESS_TOKEN_SECRET=$(rand_hex)"
  echo "JWT_ACCESS_TOKEN_SECRETS_PREVIOUS=$old_jwt"
  echo "PASSWORD_STORAGE_ENCRYPTION_KEY=$(rand_hex)"
  echo "PASSWORD_STORAGE_ENCRYPTION_KEYS_PREVIOUS=$(published PUBLISHED_PASSWORD_STORAGE_ENCRYPTION_KEY)"
  echo "PASSWORD_SALT=$(published PUBLISHED_PASSWORD_SALT)"
  echo "COMPANION_SIGNING_KEY=$companion_key"
  echo "ADMIN_CONSOLE_PASSWORD=$(rand_hex)"
  echo "POSTGRES_PASSWORD=$old_db"
  echo "DB_AUTH_PASS=$old_db"
} > "$ENV_FILE"
chmod 600 "$ENV_FILE"

# Postgres reads POSTGRES_PASSWORD only when the volume is first made, so the password of an
# existing database changes only with ALTER USER. The file keeps the old one until that works.
say "changing the database password"
new_db="$(rand_hex)"
dc up -d postgres >/dev/null 2>&1 || true
ready=0
for _ in $(seq 1 30); do
  if dc exec -T postgres pg_isready -U postgres >/dev/null 2>&1; then ready=1; break; fi
  sleep 1
done
if [[ $ready -eq 1 ]] && dc exec -T postgres psql -U postgres -v ON_ERROR_STOP=1 -qc \
  "ALTER USER postgres PASSWORD '$new_db'" >/dev/null 2>&1; then
  tmp="$ENV_FILE.tmp"
  sed -e "s/^POSTGRES_PASSWORD=.*/POSTGRES_PASSWORD=$new_db/" -e "s/^DB_AUTH_PASS=.*/DB_AUTH_PASS=$new_db/" "$ENV_FILE" > "$tmp"
  echo "# The database password before $(date -u +%Y-%m-%d) was the published one in $DEFAULTS." >> "$tmp"
  mv "$tmp" "$ENV_FILE"
  chmod 600 "$ENV_FILE"
  say "database password changed"
else
  warn "kept the old database password. The database is not reachable from other computers either way."
fi
