#!/usr/bin/env bash 

source envs.sh

echo "current DB_HOSTNAME: $DB_HOSTNAME"
echo "current DB_PORT: $DB_PORT"

echo "current REDIS_HOST: $REDIS_HOST"
echo "current REDIS_PORT: $REDIS_PORT"

if [ "$NODE_ENV" == "development" ]; then
    source ".env.development"
fi

# This install's secrets come from ~/kindredly-personal-data/personal.env (first_start.sh). Without
# them the server would start on built-in values that can't read this install's data, so stop.
if [ -z "${PASSWORD_SALT:-}" ] || [ -z "${PASSWORD_STORAGE_ENCRYPTION_KEY:-}" ]; then
    echo "No secrets: run ./start_server_personal.sh, which makes ~/kindredly-personal-data/personal.env" >&2
    exit 1
fi

if [ "$NODE_ENV" == "development" ]; then
    npm run dev
else
    # Production mode runs from src the way development does (nodemon.json), so nothing is built
    # at start while the task runner starts beside it in the same folder.
    exec ts-node -r tsconfig-paths/register --transpile-only src/server.ts
fi
