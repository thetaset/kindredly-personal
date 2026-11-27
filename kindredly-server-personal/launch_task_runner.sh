#!/usr/bin/env bash 
source envs.sh

echo "RUNNING TASKRUNNER for $NODE_ENV"

if [ "$NODE_ENV" = "development" ]; then
    source ".env.development"
fi

# This install's secrets come from ~/kindredly-personal-data/personal.env (first_start.sh). Without
# them the task runner would start on built-in values that can't read this install's data, so stop.
if [ -z "${PASSWORD_SALT:-}" ] || [ -z "${PASSWORD_STORAGE_ENCRYPTION_KEY:-}" ]; then
    echo "No secrets: run ./start_server_personal.sh, which makes ~/kindredly-personal-data/personal.env" >&2
    exit 1
fi

if [ "$NODE_ENV" = "development" ]; then
    echo "RUNNING TASKRUNNER DEV"
    npm run start-task_runner-dev
    exit 0
else
    # From src, as launch_server.sh does: nothing is built at start.
    exec ts-node -r tsconfig-paths/register --transpile-only src/task_runner.ts
fi
