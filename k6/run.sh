#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
profile=${1:-smoke}
case "$profile" in smoke|load) ;; *) exit 2 ;; esac
mkdir -p reports
node demo/server.mjs &
pid=$!
trap 'kill "$pid" 2>/dev/null || true' EXIT
for attempt in {1..50}; do
  if curl -fsS http://127.0.0.1:4173/ >/dev/null 2>&1; then break; fi
  sleep 0.1
done
kill -0 "$pid"
curl -fsS http://127.0.0.1:4173/ >/dev/null
args=(run -e "PROFILE=$profile" --summary-export="reports/k6-$profile.json" k6/orders.js)
if command -v k6 >/dev/null; then
  k6 "${args[@]}"
else
  docker run --rm --network host --user "$(id -u):$(id -g)" -v "$PWD:/work" -w /work grafana/k6:1.3.0 "${args[@]}"
fi
