#!/usr/bin/env sh

set -eu

envsubst '${MODE} ${MODE}' < /etc/nginx/nginx.conf.template > /etc/nginx/nginx.conf

exec "$@"