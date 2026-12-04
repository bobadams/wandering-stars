// How high can the sexual-chemistry score actually go?
//
// The total is a sum of six independently clamped subtotals, so the top of the
// scale is only reachable if every one of them can saturate at the same instant.
// This walks the real ephemeris and reports, per category, the best raw subtotal
// the sky ever offers — and the best total any pair of birth charts could reach.
//
//   ./extract.sh && node ceiling.js [--fine]
//
// --fine steps every 6 hours instead of every day (4x slower, ~0.1 better).
const m = require('./engine.js');

const STEP = process.argv.includes('--fine') ? 0.25 : 1;
const FROM = 1900, TO = 2049;          // Standish elements are valid 1800-2050
const iso  = jd => new Date((jd - 2440587.5) * 86400000).toISOString().slice(0, 16).replace('T', ' ');

// A natal chart of all-zeros is astronomically impossible, but it makes every
// natal aspect exact at once, which is what an upper bound wants.
const FREE = Object.fromEntries(
  ['Sun','Moon','Mercury','Venus','Mars','Jupiter','Saturn','Uranus','Neptune','Pluto','Lilith','NorthNode','Asc']
    .map(k => [k, 0]));

const caps = m.scoreDateTime(2451545, FREE, FREE, 40, 0).categories.map(c => c.maxPoints);
const peak = caps.map(() => ({ v: -Infinity }));
let bound = { v: -Infinity };

for (let jd = m.jdn(FROM, 1, 1, 0, 0); jd <= m.jdn(TO, 12, 31, 12, 0); jd += STEP) {
  for (const t of m.TONE_COMBOS) {
    m.TONE.t1 = t.t1; m.TONE.t2 = t.t2; m.TONE.t3 = t.t3;
    const cat = m.scoreDateTime(jd, FREE, FREE, 40, 0).categories;

    for (let i = 0; i < peak.length; i++)
      if (cat[i].raw > peak[i].v) peak[i] = { v: cat[i].raw, jd, t };

    // Per-moment upper bound. I and VI are fixed by the sky alone. II is mostly
    // sky too, but two of its items answer to choices we are free to make: the
    // event chart's house cusps (the reading's location) and whether the Moon
    // lands in each person's natal 8th. Both are granted their best case here.
    // III, IV and V are granted their caps outright — a search over real birth
    // charts does reach all three, so the bound stays honest.
    let ii = 0;
    for (const it of cat[1].items) {
      if (/of the event chart/.test(it.label))   ii += 4;
      else if (/through .* natal H/.test(it.label)) ii += 2;
      else ii += it.pts;
    }
    const v = Math.min(cat[0].raw, caps[0]) + Math.min(ii, caps[1])
            + caps[2] + caps[3] + caps[4] + Math.min(cat[5].raw, caps[5]);
    if (v > bound.v) bound = { v, jd, t };
  }
}

const name = i => m.scoreDateTime(2451545, FREE, FREE, 40, 0).categories[i].name;
console.log(`\nbest raw subtotal the sky offers, ${FROM}-${TO}, all eight tones, ${STEP === 1 ? 'daily' : '6-hourly'}\n`);
for (let i = 0; i < caps.length - 1; i++) {
  const p = peak[i];
  console.log(`  ${name(i).padEnd(44)} cap ${String(caps[i]).padStart(3)}   best ${p.v.toFixed(1).padStart(5)}   `
            + `${p.v >= caps[i] ? 'saturates' : 'SHORT BY ' + (caps[i] - p.v).toFixed(1) + '  (' + iso(p.jd) + ')'}`);
}
console.log(`\n  III, IV and V are read off an all-zero natal chart, so their "best" is a`);
console.log(`  bound rather than a sighting; a search over real birth data does reach all three.`);
console.log(`\n  sum of caps = SCORE_MAX = ${m.SCORE_MAX}`);
console.log(`  highest total any pair can reach: ${bound.v.toFixed(1)} of ${m.SCORE_MAX}`
          + ` (${(bound.v / m.SCORE_MAX * 100).toFixed(1)}%) at ${iso(bound.jd)} UT`
          + `, tone ${bound.t.t1}/${bound.t.t2}/${bound.t.t3}\n`);
