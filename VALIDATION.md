# Local candidate validation

Tested with Node 24.19.0, the pinned MagicMirror 2.38.0 runtime, and Chromium on Linux.

- npm ci --ignore-scripts, runtime JavaScript syntax and CSS brace checks passed.
- Nine unit tests cover deep input snapshots, exclusive all-day ends, invalid
  intervals, timed final mornings/midnight ends, explicit priorities, row budgets,
  ISO-week boundaries, filtering and deduplication.
- Seven browser cases passed: dense five- and six-week months; priority retention;
  overflow counts, fitting bounds, native-dialog Close/Escape and resizing; actual
  winter and spring-DST ICS ingestion; previous/next month from the 31st; and
  non-adaptive priority ordering with scrollable content.
- Actual synthetic ICS is fetched only from an ephemeral loopback fixture server
  through the pinned upstream CalendarFetcher and parser in a New York process.
- A separate disposable MagicMirror startup loaded both new candidates, received
  synthetic calendar notifications through the real module bus, rendered dense
  overflow, and reported no browser errors. A loopback stripped-prefix proxy was
  used; the pinned core also needs its root Socket.IO client asset forwarded.
- Documentation screenshots contain only synthetic events. No source screenshot,
  live calendar feed, external API, private data or production CSS was used.

The candidate was privacy-scanned and includes original upstream MIT notices,
explicit derivation/provenance, and no source-project Git history. Fresh ZIP
extraction, npm ci and the unit suite are checked before handoff.

## Remaining limits

Other runtime versions, physical displays, Docker/Electron startup, Windows/macOS,
assistive technology and prolonged unattended use remain unverified. This is not a
pixel-equivalence test against a production dashboard. No upstream PR, remote
repository, release or device deployment has been created by this preparation.

## 0.2.0 validation — 2026-11-30

Node.js 24.22.0: existing regressions, focused update regressions, JavaScript syntax and JSON examples checked locally. Synthetic local Chrome rendering checked; no production APIs, screenshots, wallpaper assets or calendar data used. Privacy review uses full outgoing diffs plus targeted secret/private-identifier scanning. MIT and upstream license files are unchanged. Physical-display testing was not performed; no production installation or restart is included.
Responsive synthetic rendering: 240, 420 and 1000px regions; no horizontal page overflow or browser errors.
Browser suite covers ten scenarios: existing five/six-week overflow, ICS winter/DST ingestion, month boundaries, non-adaptive scrolling, and V5 lanes/pins/exact overflow/portrait resize in all three densities. Pure planner checks cover overlap, priority and five height budgets. Wrapped titles and disabled bars retain per-cell fitting.
