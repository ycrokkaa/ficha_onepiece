#!/bin/sh
# Junta src/ num único index.html (o Netlify serve sem build).
set -e
cd "$(dirname "$0")"
OUT=${1:-index.html}
{
  cat src/00-head.html
  echo '<style>'
  cat src/css/*.css
  echo '</style>'
  cat src/10-body.html
  echo '<script src="config.js"></script>'
  echo '<script src="data.js"></script>'
  echo '<script>'
  echo '{'
  cat src/js/*.js
  echo '}'
  echo '</script>'
  echo '</body>'
  echo '</html>'
} > "$OUT"
echo "gerado $OUT ($(wc -c < "$OUT") bytes)"
