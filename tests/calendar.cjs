const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const Cal = require('../calendar.js');

// Leap and year-start boundaries
for (const [date, expected] of [
    ['2023-12-25', [2023, 9, 5]],
    ['2023-12-26', [2023, 9, 6]],
    ['2023-12-27', [2024, 0, 1]],
    ['2024-12-25', [2024, 9, 5]],
    ['2024-12-26', [2025, 0, 1]],
]) {
    const p = Cal.parts(new Date(date + 'T12:00:00'));
    assert.deepEqual([p.year, p.monthIndex, p.day], expected);
}

// Century exceptions
assert.equal(Cal.daysInMonth(2099, 9), 5);
assert.equal(Cal.daysInMonth(2399, 9), 6);

// Full 1999-2401 civil-day round trips
for (let y = 1999; y <= 2401; y++) {
    for (let m = 0; m < 10; m++) {
        for (let d = 1; d <= Cal.daysInMonth(y, m); d++) {
            const p = Cal.parts(Cal.gregorian(y, m, d));
            assert.deepEqual([p.year, p.monthIndex, p.day], [y, m, d]);
        }
    }
}

// Validation errors
assert.throws(() => Cal.gregorian(2026, 9, 6), RangeError);
assert.throws(() => Cal.daysInMonth(2026, 10), RangeError);

// Decimal time & boundary ticks
assert.equal(Cal.time(new Date(2024, 0, 1, 0, 0, 0, 0)), '0:00:00');
assert.equal(Cal.time(new Date(2024, 0, 1, 12, 0, 0, 0)), '5:00:00');
assert.equal(Cal.time(new Date(2024, 0, 1, 12, 0, 0, 0), false), '5:00');
assert.equal(Cal.time(new Date(2024, 0, 1, 23, 59, 59, 999)), '9:99:99');
assert.equal(Cal.percent(new Date(2024, 0, 1, 12, 0, 0, 0)), '50.0%');
assert.equal(Cal.nextSecondDelayMs(new Date(2024, 0, 1, 12, 0, 0, 0)), 866);
assert.equal(Cal.yearProgress(new Date(2023, 11, 26, 0, 0, 0, 0)), 365 / 366);
assert.equal(Cal.yearProgress(new Date(2023, 11, 27, 0, 0, 0, 0)), 0);

// Month stepping across year boundaries
assert.deepEqual(Cal.stepMonth(2026, 0, -1), { year: 2025, month: 9 });
assert.deepEqual(Cal.stepMonth(2026, 9, 1), { year: 2027, month: 0 });

// Canonical cross-platform naming (matching Omarchy & Android)
assert.equal(Cal.monthName(4, 'seasonal'), 'Greenma');
assert.equal(Cal.monthName(4, 'numerical'), 'Pentember');
assert.equal(Cal.monthName(5, 'numerical'), 'Hexember');
assert.equal(Cal.monthName(7, 'numerical'), 'Octember');
assert.equal(Cal.weekdays[8], 'Noveday');
assert.equal(Cal.weekdays[9], 'Deceday');

// Themes & all 8 fixed observances + High Holy Day
assert.equal(Cal.theme(0, 1), 'Spirit');
assert.equal(Cal.theme(0, 5), 'Soul');
assert.equal(Cal.theme(0, 6), 'Mind');
assert.equal(Cal.theme(0, 10), 'Body');
assert.equal(Cal.theme(9, 1), 'Spirit');
assert.equal(Cal.theme(9, 5), '');
assert.equal(Cal.theme(9, 6), '');

assert.deepEqual(Cal.holidays(0, 1), ['High Holy Day']);
assert.deepEqual(Cal.holidays(0, 11), ['Epiphany']);
assert.deepEqual(Cal.holidays(2, 40), ['Crucifixion Remembered']);
assert.deepEqual(Cal.holidays(3, 1), ['High Holy Day', 'Easter and Passover']);
assert.deepEqual(Cal.holidays(4, 11), ['Pentecost']);
assert.deepEqual(Cal.holidays(9, 1), ['Feast of the Christ']);
assert.deepEqual(Cal.holidays(9, 4), ['Christmas Eve']);
assert.deepEqual(Cal.holidays(9, 5), ['Christmas']);
assert.deepEqual(Cal.holidays(9, 6), ['Leap Day']);

// Unified WCAG 2.1 AA surface-aware theme colors
assert.equal(Cal.themeColor('Spirit', false), '#4A6B11');
assert.equal(Cal.themeColor('Soul', false), '#256395');
assert.equal(Cal.themeColor('Mind', false), '#663399');
assert.equal(Cal.themeColor('Body', false), '#9A5B1A');
assert.equal(Cal.themeColor('Spirit', true), '#A8C875');
assert.equal(Cal.themeColor('Soul', true), '#7BB4E0');
assert.equal(Cal.themeColor('Mind', true), '#C2A0E4');
assert.equal(Cal.themeColor('Body', true), '#E2B17D');

// Clean attribution formatting
assert.equal(Cal.quoteAttribution({ author: 'Psalms', source: 'Psalms 104:24 (KJV)' }), 'Psalms 104:24 (KJV)');
assert.equal(Cal.quoteAttribution({ author: 'Ralph Waldo Emerson', source: 'Essays' }), 'Ralph Waldo Emerson · Essays');

// Shared slim quotes.json verification (all 3,653 unique dates)
const quotesPayload = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'quotes.json'), 'utf8'));
const seen = new Set();
let count = 0;
for (let y = 2026; y <= 2035; y++) {
    for (let m = 0; m < 10; m++) {
        for (let d = 1; d <= Cal.daysInMonth(y, m); d++) {
            const iso = Cal.isoDateKey(Cal.gregorian(y, m, d));
            const q = quotesPayload.days[iso];
            assert.ok(q && q.text && q.author && q.source, 'Missing quote at ' + iso);
            assert.deepEqual(Object.keys(q).sort(), ['author', 'source', 'text']);
            const norm = q.text.toLowerCase().replace(/[^a-z0-9]/g, '');
            assert.equal(seen.has(norm), false, 'Duplicate quote at ' + iso);
            seen.add(norm);
            count++;
        }
    }
}
assert.equal(count, 3653);
assert.equal(Object.keys(quotesPayload.days).length, 3653);

console.log('PASS: Calendar round trips, leap/century boundaries, canonical naming, observances, WCAG colors, and 3,653 daily quotes.');
