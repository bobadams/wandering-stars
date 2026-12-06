#!/bin/sh
# Pull the scoring engine out of ../public/synastry/index.html into a node module.
#
# Everything from the astronomy constants down to the end of scoreDateTime() is
# pure computation with no DOM in it, so it runs unchanged under node once the
# two page globals it reads (P, TONE) are supplied. Extraction is by marker,
# not line number, so edits to the page above or below the engine don't break it.
#
#   ./extract.sh && node ceiling.js
set -e
SRC="${1:-../public/synastry/index.html}"
OUT="${2:-engine.js}"

awk '
  /const DEG=Math\.PI\/180/      { on = 1 }
  /^\/\/ BIRTH DATA & INITIAL/   { on = 0 }
  on                             { print }
' "$SRC" > "$OUT"

# scoreDateTime clamps each category before reporting it; the ceiling work needs
# the unclamped subtotal too, so expose it alongside.
sed -i '' 's/points:catPts,/points:catPts,raw:r1(pts),/g' "$OUT"

cat >> "$OUT" <<'JS'

// ── supplied by the page in the browser; stubbed for node ──────────────
const P = { w:{ name:'A', short:'A', sub:'They' }, m:{ name:'B', short:'B', sub:'They' } };
module.exports = {
  scoreDateTime, computePlanets, ascendant, signOf, houseOf, dignityOf,
  jdn, mod360, midpoint, aspectBetween, orbFactor,
  TONE, TONE_COMBOS, SCORE_MAX, SCORE_BANDS, SIGNS,
};
JS

node -e "require('./$OUT')" && echo "$OUT written and loads cleanly"
