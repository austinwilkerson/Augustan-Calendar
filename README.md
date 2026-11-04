# Augustan Calendar

The Augustan Calendar is an experimental HTML application that reimagines how time is organized. It divides the year into nine 40-day months and a final five-day festival month (six days before a Gregorian leap year) and represents each day using base‑10 time, offering a unique way to view dates alongside the familiar Gregorian system.

## Features

- **Day themes** (Spirit, Soul, Mind, Body) highlight key days of every ten‑day cycle
- **Special days** in the last month (Christmas Eve, Christmas, Leap Day, etc.)
- **Dual time display** showing both Gregorian and Augustan dates and times
- **Keyboard navigation** with arrow keys and a button to jump to today
- **Responsive UI** built with Tailwind CSS for desktop and mobile
- **Multiple month naming systems**: numerical, disciple-based, and seasonal
- **Hoverable legend** to spotlight all days of a given theme

## Getting Started

1. Open `Augustan-Calendar.html` in a modern web browser.
2. Use the dropdowns or arrow keys to browse months and see how each ten‑day week is arranged.
3. Watch the time panel to compare standard and base‑10 clocks in real time.

## Use Cases

- Explore alternative calendars or timekeeping systems
- Teach about base‑10 time and non‑Gregorian dates
- Provide inspiration for science fiction or world‑building projects

## Technical Details

- Pure HTML, Tailwind CSS and vanilla JavaScript
- Calculates Augustan dates from the current Gregorian date
- Updates the display every second without page reloads
- Adjusts layout based on screen width for mobile devices

## License

This project is available under the [MIT License](LICENSE).

## Calendar rules

The year has nine 40-day months, each containing four ten-day weeks, followed by Thomas (five festival days). Thomas 5 is Christmas. Thomas 6 is Leap Day, inserted immediately after Christmas when the upcoming Gregorian year is leap (including Gregorian century exceptions). These year-end days do not shift the next regular week's start: Petras 1 is always Primeday.

For example, December 25, 2023 is Thomas 5, 2023; December 26 is Thomas 6 (Leap Day); December 27 is Petras 1, 2024. In ordinary years Petras 1 falls on December 26. Leap Day belongs to the ending Augustan year, before the upcoming Gregorian leap February.

A civil day starts at local midnight and contains 10 hours, each with 100 minutes of 100 seconds. An Augustan second is 0.864 conventional seconds. Noon is 05:00:00. The clock follows local civil time, including local daylight saving clock changes.

## Omarchy widget

Run `bash omarchy/install.sh`, then add `io.github.austinwilkerson.augustan` in the Omarchy bar settings. It shows the Augustan date and decimal time alongside your existing clock. Click it to open the full calendar in your browser. It follows the shell theme and uses no background network requests; the web calendar uses Tailwind and Font Awesome CDNs.

The plugin source is in `omarchy/`. Remove its bar entry and plugin directory to uninstall. Run the installer again after updating the repository.

## Verification

Run `node tests/calendar.cjs`. Date round trips cover every day from 1999 through 2401, including Gregorian century exceptions. Run with `TZ=America/Louisville` to exercise daylight saving transitions.
