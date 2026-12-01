#!/bin/bash
# Hantar perubahan Journal Ibadah ke semua phone: ./deploy.sh "apa yang diubah"
set -e
cd "$(dirname "$0")"
MSG="${1:-Kemaskini Journal Ibadah}"
for f in js/*.js sw.js; do
  node -e "new Function(require('fs').readFileSync(process.argv[1],'utf8'))" "$f" || { echo "RALAT JS dalam $f, tak dihantar"; exit 1; }
done
if [ -z "$(git status --porcelain)" ]; then echo "Tiada perubahan."; exit 0; fi
./bump.sh
git add -A
git commit -q -m "$MSG"
git push -q
echo "Dihantar: $(grep -o "version: '[^']*'" js/config.js)"
if git diff --name-only HEAD~1 HEAD 2>/dev/null | grep -q '^apps-script/'; then
  echo "PERHATIAN: apps-script/Code.gs berubah. Perlu tampal dalam Apps Script dan Deploy > Manage deployments > versi baru."
fi
