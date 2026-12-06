# The Wandering Stars

Two standalone astrology pages, each a single self-contained HTML file with no
build step and no backend. They share a geocentric ephemeris — the JPL
approximate Keplerian elements (Standish), valid 1800–2050 — and nothing above it.

| Page | Served at | What it is |
|---|---|---|
| `public/planets/` | https://slamado.ng/planets/ | Geocentric planetary ephemeris wheel. Shareable `?t=<ms>` permalinks encode the displayed moment. |
| `public/synastry/` | https://slamado.ng/synastry/ | Synastry and transit reading: scores a couple's chart against the next sixty evenings and names the peak hour. |

## Layout

```
public/      the docroot — only planets/ and synastry/ are reachable over HTTP
analysis/    score-ceiling study for the synastry page (node, no deps)
backups/     local .bak snapshots (gitignored, never served)
```

Routing lives in the infra repo, not here:
`~/Sites/infra/nginx/sites/wandering-stars.conf` points `/planets/` and
`/synastry/` at their folders under `public/`, so `README.md`, `analysis/` and `.git/` sit outside the
docroot and cannot be fetched. Same arrangement as `/kundali/` and
`/codebridge/`.

## Deploy

Pushing to `main` is the deploy. A launchd agent on the mac mini
(`~/Library/LaunchAgents/ong.slamad.wandering-stars-deploy.plist`, running
`~/Sites/infra/bin/wandering-stars-autodeploy.sh` every 2 min) fetches origin/main
and fast-forwards the served checkout at `~/Sites/wandering-stars`. It is
fast-forward-only, so a dirty or diverged checkout is left untouched rather
than clobbered. Log: `~/Library/Logs/wandering-stars-deploy.log`.

Force an immediate deploy instead of waiting for the poll:
`launchctl kickstart -k gui/$(id -u)/ong.slamad.wandering-stars-deploy`.

Moving a file into or out of `public/` is a routing change — update the nginx
conf in the infra repo and run its `bin/reload.sh`, or the URL breaks.
