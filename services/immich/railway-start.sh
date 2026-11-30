#!/bin/bash
# Immich server start (Railway). Validates the admin variables, starts Immich
# and the readiness helper, and stops the container when either exits.
# No deploy-form value stops the deploy: a bad password locks the admin.
set -u
log() { echo "[railway-start] $*"; }
warn() { echo "[railway-start] WARNING: $*" >&2; }
rnd() { head -c 48 /dev/urandom | base64 | tr -dc A-Za-z0-9 | head -c 40; }

case "${PORT:-}" in
'' | *[!0-9]*) warn "PORT='${PORT:-}' is not a port number; using 2284"; PORT=2284 ;;
esac
[ "$PORT" = 2283 ] && { warn "PORT must differ from Immich's port 2283; using 2284"; PORT=2284; }
export PORT IMMICH_PORT=2283 IMMICH_HOST="${IMMICH_HOST:-::}"

email=${IMMICH_ADMIN_EMAIL:-}
case "$email" in
?*@?*.?*) ;;
*) warn "IMMICH_ADMIN_EMAIL='$email' is not an email address; using admin@example.com"; email=admin@example.com ;;
esac
name=${IMMICH_ADMIN_NAME:-Admin}
[ -n "$name" ] || name=Admin
password=${IMMICH_ADMIN_PASSWORD:-}
if [ "${#password}" -lt 12 ] || [ "${#password}" -gt 128 ]; then
	warn "IMMICH_ADMIN_PASSWORD is empty, shorter than 12 or longer than 128 characters."
	warn "On a new install the admin gets a random password nobody knows (login LOCKED)."
	warn "Fix: set IMMICH_ADMIN_PASSWORD (12-128 characters) before the first start, or reset it later with: railway ssh, then immich-admin reset-admin-password."
	password=$(rnd)
fi
unset IMMICH_ADMIN_PASSWORD

rm -rf /data/lost+found 2>/dev/null

RAILWAY_ADMIN_EMAIL=$email RAILWAY_ADMIN_NAME=$name RAILWAY_ADMIN_PASSWORD=$password \
	node /usr/local/lib/railway-ready.js &
ready_pid=$!
unset password

start.sh &
immich_pid=$!
log "Immich on :2283 (public domain), readiness on :$PORT"

trap 'kill -TERM "$immich_pid" "$ready_pid" 2>/dev/null; wait' TERM INT
wait -n "$immich_pid" "$ready_pid"
warn "a process exited; stopping so Railway restarts the service"
kill -TERM "$immich_pid" "$ready_pid" 2>/dev/null
wait
exit 1
