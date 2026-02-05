#!/bin/sh
set -e

pnpm install
pnpm db:migrate

if [ "${1#-}" != "${1}" ] || [ -z "$(command -v "${1}")" ]; then
  set -- node "$@"
fi

exec "$@"
