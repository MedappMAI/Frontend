#!/usr/bin/env bash
set -euo pipefail

x11vnc -display "$DISPLAY" -localhost -rfbport 5900 -forever -shared -nopw &
vnc_pid=$!
websockify --web=/usr/share/novnc 6080 127.0.0.1:5900 &
web_pid=$!
./node_modules/.bin/electron . --no-sandbox &
editor_pid=$!

trap 'kill "$editor_pid" "$web_pid" "$vnc_pid" 2>/dev/null || true' EXIT
wait -n "$editor_pid" "$web_pid" "$vnc_pid"
