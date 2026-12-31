#!/usr/bin/env bash 
source envs.sh
if [ "$NODE_ENV" == "development" ]; then

    source ".env.development"

fi

# This install's secrets come from ~/kindredly-personal-data/personal.env (first_start.sh). Without
# them the migrations would run with built-in values that do not match this install, so stop.
if [ -z "${PASSWORD_SALT:-}" ] || [ -z "${PASSWORD_STORAGE_ENCRYPTION_KEY:-}" ]; then
    echo "No secrets: run ./start_server_personal.sh, which makes ~/kindredly-personal-data/personal.env" >&2
    exit 1
fi

# This folder is mounted over the image, which hides the shared library the image built. The
# migrations read its dist/ and the server reads its packages, so both are made here.
# The compiler's record of its last build is kept in dist/ too: with dist/ gone it builds again.
(cd ../tset-sharedlib && npm install --include=dev --no-save \
    && npx tsc --tsBuildInfoFile dist/.tsbuildinfo && node scripts/copy-json-assets.js)

npm install

if [ "$MIGRATE_OPTION" == "create" ]; then
    echo "RUNNING DB Creation"
    npm run db:create
    echo "DONE DB Creation"
else
    MIGRATE_OPTION="${MIGRATE_OPTION:-latest}"
    echo "RUNNING MIGRATION"
    knex migrate:${MIGRATE_OPTION} --knexfile knex/knexfile.ts
    echo "DONE WITH MIGRATION"

    # After this install moves to its own storage key (first_start.sh), write the stored
    # password copies and recovery keys again with it. Values already on it are skipped, so
    # this is quick after the first time. The values it replaces are kept in storage_key_backup.
    if [ -n "${PASSWORD_STORAGE_ENCRYPTION_KEYS_PREVIOUS:-}" ]; then
        echo "MOVING STORED VALUES ONTO THIS INSTALL'S STORAGE KEY"
        ts-node -r tsconfig-paths/register --transpile-only src/storage_key_cli.ts rewrap
    fi
fi
