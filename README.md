# Augustan Calendar

The Augustan Calendar is a self-contained web application that reimagines how time is organized. It divides the year into nine 40-day months and a closing five-day festival month (six days before a Gregorian leap year), pairs each day with base-10 decimal time, and displays shared daily reflections alongside the familiar Gregorian calendar.

## Features

- **Zero external dependencies**: Self-contained HTML, CSS, inline SVGs, and vanilla JavaScript — works offline with no CDN requests.
- **Live decimal clock & year progress**: Boundary-aligned to the exact 864 ms Augustan second, automatically pausing when the tab is hidden.
- **Full year & month browsing**: Step by month or year (including inspecting leap-year Thomas 6), jump back to **Today**, or use keyboard shortcuts (`ArrowLeft`/`ArrowRight` for months, `ArrowUp`/`ArrowDown` for years, `Home` for today).
- **Unified canonical naming**: Switch between **Disciple**, **Numerical** (`Primember`..`Pentember`, `Hexember`..`Octember`..`December`), and **Seasonal** (`Winterma`..`Greenma`..`Coldma`) month systems, with canonical ten-day weekdays (`Primeday`..`Noveday`, `Deceday`).
- **Day themes & observances**: Accessible WCAG 2.1 AA surface-aware color palettes for **Spirit**, **Soul**, **Mind**, and **Body** across automatic or toggled **Light and Dark** modes, focusable legend filters, and all fixed Augustan observances (`High Holy Day`, `Epiphany`, `Crucifixion Remembered`, `Easter and Passover`, `Pentecost`, `Feast of the Christ`, `Christmas Eve`, `Christmas`, `Leap Day`).
- **Shared daily reflections**: Bundles the same 3,653-day reflection schedule (`quotes.json`, Augustan years 2026–2035) shared across Android and Omarchy.

## Getting Started

Open `index.html` via GitHub Pages or any local static file server (e.g., `python3 -m http.server`). `Augustan-Calendar.html` redirects automatically to `index.html` to preserve legacy bookmarks.

## Companion Apps

- **Omarchy Desktop Plugin**: [omarchy-augustan-calendar](https://github.com/austinwilkerson/omarchy-augustan-calendar)
- **Android App & Home-Screen Widgets**: [augustan-calendar-android](https://github.com/austinwilkerson/augustan-calendar-android)

## Calendar Rules

The year has nine 40-day months, each containing four ten-day weeks, followed by Thomas (five festival days). Thomas 5 is Christmas. Thomas 6 is Leap Day, inserted immediately after Christmas when the upcoming Gregorian year is leap (including Gregorian century exceptions). These year-end days do not shift the next regular week's start: Petras 1 is always Primeday.

For example, December 25, 2023 is Thomas 5, 2023; December 26 is Thomas 6 (Leap Day); December 27 is Petras 1, 2024. In ordinary years Petras 1 falls on December 26. Leap Day belongs to the ending Augustan year, before the upcoming Gregorian leap February.

A civil day starts at local midnight and contains 10 hours, each with 100 minutes of 100 seconds. An Augustan second is 0.864 conventional seconds. Noon is `5:00:00`. The clock follows local civil time, including local daylight saving transitions.

## Verification

```bash
TZ=UTC node tests/calendar.cjs
TZ=America/Louisville node tests/calendar.cjs
```

Tests import `calendar.js` directly and verify civil-day round trips from 1999 through 2401, leap/century boundaries, canonical naming, all fixed observances, WCAG 2.1 AA color tokens, citation formatting, and all 3,653 unique daily reflections in `quotes.json`.

## License

Application code is available under the [MIT License](LICENSE). Shared quote excerpts retain their original public-domain provenance.
