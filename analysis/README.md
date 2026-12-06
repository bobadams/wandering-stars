# Score ceiling analysis

Can the sexual-chemistry score on `/synastry/` reach the top of its scale?
No — and this is the work that showed why, kept so the answer can be re-checked
whenever the scoring changes.

```sh
./extract.sh && node ceiling.js        # add --fine for 6-hourly steps
```

`extract.sh` lifts the scoring engine out of `../public/synastry/index.html` into
`engine.js` (generated, gitignored) by marker rather than line number, stubbing
the two page globals it reads. `ceiling.js` then walks the real ephemeris.

## What it found

`scoreDateTime` sums six **independently clamped** subtotals, so the top of the
scale is reachable only if all six saturate at the same instant.

Category VI was the one that could not. After dignity was moved out of it, its
four positive items top out at `2.5 + 3.5 + 1.5 + 1.5 = 9` even with impossible
geometry — against a cap of 10. Worse, across the whole 1800–2050 span of the
Standish elements the real sky never clears **6.0**: a nodal contact never
coincides with Venus in Aries/Scorpio, Mars in Taurus/Libra and an exact
Neptune–Venus conjunction at once. Four of the 129 points on the old gauge could
never be awarded by any date, for any couple.

So the cap is now 6 and `SCORE_MAX` is 125. Lowering the clamp changed no score:
the two engines were run side by side over **2,189,328** (date, tone, chart-pair)
combinations from 1800-03-01 to 2049-12-01 and every total matched to the tenth.

## Where the ceiling actually sits

The highest total any pair of birth charts can reach is **≈120.8 of 125**, at
1992-02-11 under a Tender · Deep · Tension reading. Five categories pin at cap;
Category VI contributes 2.2, because the dates where it pays 6.0 are dates where
Category I collapses. Closing that last gap needs new positive items in VI, not
another move of the cap.

A pair that reaches it, respecting the page's own evening-hours rule:

| | |
|---|---|
| Moment | Feb 11 1992, 9:59 PM in Sapporo |
| Person One | Sapporo, Japan — born Nov 14 1980, 1:44 PM |
| Person Two | Vladivostok, Russia — born May 16 1947, 3:30 AM |
| Total | 120.9 — I 24.7/25, II 18/18, III 32/32, IV 32/32, V 12/12, VI 2.2/6 |

Within the page's own 60-day forward window the ceiling is far lower — about
104 of 125 — because Category VI pays nothing at all in most stretches of sky.

## Also fixed here

`jdn()` omitted Meeus' January/February adjustment, so natal charts for anyone
born in those months were cast 1–3 days early — enough to move a natal Moon a
full sign. It now matches `Date.UTC` for all 12,528 dates tested across
1800–2060.
