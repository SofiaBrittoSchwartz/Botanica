#!/usr/bin/env bash
# Runs every .feature with an instrumented app, then builds:
#   coverage/features/<feature>/index.html   one report per feature
#   coverage/all/index.html                  everything together
#   coverage/feature-matrix.csv              source file x feature (% lines hit)
set -uo pipefail
cd "$(dirname "$0")/.."
rm -rf coverage-raw coverage .nyc_output

npx bddgen
VITE_COVERAGE=true npx playwright test
status=$?   # keep going: a failing scenario still produces coverage

for dir in coverage-raw/*/; do
  f=$(basename "$dir")
  npx nyc report --temp-dir "$dir" --report-dir "coverage/features/$f" \
    --reporter=html --reporter=json-summary >/dev/null
done

mkdir -p .nyc_output && cp coverage-raw/*/*.json .nyc_output/
npx nyc report --report-dir coverage/all --reporter=html --reporter=json-summary --reporter=text-summary
node scripts/feature-matrix.mjs > coverage/feature-matrix.csv
echo
sed "s/,/\t/g" coverage/feature-matrix.csv
exit $status
