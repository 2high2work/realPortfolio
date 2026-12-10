#!/usr/bin/env bash
# Phase 0 baseline Lighthouse capture (docs/REVAMP_PLAN.md, task 0.7).
#
# Builds the site, serves it with `vite preview`, and runs Lighthouse (mobile and desktop presets,
# one run each) on the five English baseline URLs, using Playwright's Chromium.
#
# --enable-unsafe-swiftshader gives headless Chrome a software WebGL context. Without WebGL the
# Vanta background throws and the whole React app unmounts, so Lighthouse would measure a blank page.
#
#   tests/baseline/lighthouse.sh [output-dir]     # default: docs/baseline/lighthouse
#
# Writes <page>-<form>.report.html (human-readable, embeds the full JSON result) and
# <page>-<form>.report.json (read by tests/baseline/summarize.mjs).
set -euo pipefail

OUT="${1:-docs/baseline/lighthouse}"
PORT=4173
BASE="http://localhost:${PORT}"
PAGES=("home|" "projects|#projects" "project-proj-1|#projects/proj-1" "about|#about" "contact|#contact")

mkdir -p "$OUT"
CHROME_PATH="$(node -e "console.log(require('@playwright/test').chromium.executablePath())")"
export CHROME_PATH

npm run build >/dev/null
./node_modules/.bin/vite preview --port "$PORT" --strictPort >/dev/null 2>&1 &
SERVER_PID=$!
trap 'kill "$SERVER_PID" 2>/dev/null || true' EXIT

for _ in $(seq 1 60); do
  curl -sf -o /dev/null "$BASE/" && break
  sleep 0.5
done

for entry in "${PAGES[@]}"; do
  name="${entry%%|*}"
  hash="${entry#*|}"
  for form in mobile desktop; do
    preset=()
    [[ "$form" == "desktop" ]] && preset=(--preset=desktop)
    echo "lighthouse: ${name} (${form})"
    npx lighthouse "${BASE}/${hash}" "${preset[@]}" \
      --output=json --output=html --output-path="${OUT}/${name}-${form}" \
      --chrome-flags="--headless=new --no-sandbox --enable-unsafe-swiftshader" --quiet
  done
done
