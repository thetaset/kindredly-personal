#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")"

# This install's own secrets, on its first start only (SEC-2).
./kindredly-server-personal/first_start.sh

docker-compose  -f docker-compose-personal.yml --profile migrate up

# Please visit http://localhost:4444 to see
