# Lumbung Keluarga — Household Budget Site

[![make.fun bounty](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/adhiejoey/makefun-household-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/adhiejoey/makefun-household-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

A household budget site that runs entirely offline in a browser, on desktop
and on a phone. Built for the make.fun bounty
[“Make the best household budget site”](https://make.fun/bounty/best-household-budget-site-20261126-1457)
(`best-household-budget-site-20261126-1457`, $50, free entry).

## The idea — envelope budgeting + a 30-day challenge

Instead of a plain tracker, **Lumbung Keluarga** (“the family granary”) gives
every rupiah an envelope before the month starts, and runs a **Tantangan 30
Hari Hemat** (30-Day Saving Challenge) alongside it: one small money-saving
mission a day, with a running total of what the family saved.

The example household is the fictional **Keluarga Wijaya, Jakarta, November
2026** — two working parents and one school-age child, monthly income
**Rp12.500.000** (salary Rp10.500.000 + freelance Rp2.000.000), **27 real
transactions** totalling **Rp8.079.000** of spending, **Rp2.500.000** moved to
savings on the 1st. All figures are realistic invented examples, labelled as
such on the site; they are not official statistics. Every total on the site
is computed live from the transaction rows, so the dashboard, charts and
planner always agree.

## What works

Five pages, each reached from the top navigation (hash routes):

- **Beranda (Dashboard)** — income / spending / remaining / savings cards,
  a canvas donut chart of spending by category (click a slice to highlight
  it), envelope bars, a weekly spending bar chart, bills due soon, and the
  family's four budgeting rules.
- **Catatan Kas (Tracker)** — the full transaction table with search,
  kind/category filter and sorting; **add, edit and delete** transactions
  (the dashboard updates instantly); CSV export of the month; a one-click
  reset to the example data. Changes persist in the browser only.
- **Perencana (Planner)** — a **50/30/20 planner** driven by an income
  slider, a live plan-vs-actual comparison against the real November
  spending, a **savings-goal calculator** (target, saved so far, monthly
  amount → months to reach it), and a save-first vs 12-instalment compare.
- **Target & Amplop (Goals & Envelopes)** — eight envelope cards with
  budget-vs-spent bars, four savings goals with working “+ Tambah dana”
  buttons, and the 30-day challenge checklist (checking a mission updates
  the progress bar and the saved total).
- **Tips & Tagihan (Tips & Bills)** — a bill calendar with working
  paid/unpaid checkboxes and a live total (Rp3.554.000), seven saving
  habits the family actually used, a priced weekly grocery list
  (Rp580.000), and an FAQ that states plainly where the figures come from.

## Run it

```sh
# Serve the static site (any static server works; app/ is the root)
python3 -m http.server 8080 --directory app
# then open http://localhost:8080
```

No build step, no network requests, no external fonts, images or libraries.
Everything the site runs, styles or shows is a file under `app/`.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
# writes out/app/, out/screenshots/ and out/dossier.json
```

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/`
into the output directory and writes `dossier.json` with `buildDossier`
from `vendor/makefun-frontend.ts` (the kit's copy, unchanged).

## Layout

```
main.ts                  hand-in program
app/
  index.html             the five pages (hash routes)
  style.css              warm paper + deep green theme, mobile-first
  data.js                the example household: transactions, envelopes,
                         goals, bills, challenge missions
  format.js              rupiah formatting helpers
  store.js               state + totals + persistence (browser only)
  chart.js               canvas donut + weekly bar charts
  tracker.js             transaction table, add/edit/delete, CSV export
  planner.js             50/30/20 split, plan-vs-actual, calculators
  goals.js               envelopes, goals, 30-day challenge
  app.js                 hash router + dashboard render
screenshots/              4 real renders of the site (see below)
vendor/
  makefun-frontend.ts    kit library, unchanged
LICENSE                  MIT
.makefun/owner.json      claim file
```

## Screenshots

| File | Shows |
| --- | --- |
| `screenshots/1-dashboard.jpg` | Dashboard (cover): summary cards, donut chart, envelopes |
| `screenshots/2-tracker.jpg` | Catatan Kas in use: transaction table + add form |
| `screenshots/3-planner.jpg` | Perencana: 50/30/20 split + savings calculator |
| `screenshots/4-mobile.jpg` | Dashboard at phone size (390 × 844) |

All four are real renders of this site's own code in headless Chromium,
un-edited.

## License

MIT — see [LICENSE](LICENSE).
