// Canonical Augustan Calendar engine — shared by browser UI and Node tests.
// Civil date arithmetic uses UTC ordinals so daylight saving cannot shift dates.
(function (root, factory) {
    if (typeof module === 'object' && module.exports) {
        module.exports = factory();
    } else {
        root.AugustanCalendar = factory();
    }
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
    'use strict';

    var months = [
        'Petras', 'Jacobus', 'Ionus', 'Andreas', 'Philippos',
        'Bartholomeus', 'Matteus', 'Judas', 'Simonus', 'Thomas'
    ];

    var monthSystems = {
        disciple: months,
        numerical: [
            'Primember', 'Biember', 'Triember', 'Quartember', 'Pentember',
            'Hexember', 'September', 'Octember', 'November', 'December'
        ],
        seasonal: [
            'Winterma', 'Frostma', 'Springma', 'Bloomma', 'Greenma',
            'Summama', 'Heatma', 'Harvestma', 'Autumnma', 'Coldma'
        ]
    };

    var weekdays = [
        'Primeday', 'Biday', 'Triday', 'Quartaday', 'Pentaday',
        'Hexaday', 'Septeday', 'Octoday', 'Noveday', 'Deceday'
    ];

    var thomasNames = [
        'Feast of the Christ', 'Soul', 'Mind', 'Body', 'Christmas', 'Leap Day'
    ];

    var thomasShortNames = [
        'Feast', 'Soul', 'Mind', 'Body', 'Christmas', 'Leap Day'
    ];

    var fixedObservances = {
        '0:11': 'Epiphany',
        '2:40': 'Crucifixion Remembered',
        '3:1': 'Easter and Passover',
        '4:11': 'Pentecost',
        '9:1': 'Feast of the Christ',
        '9:4': 'Christmas Eve',
        '9:5': 'Christmas',
        '9:6': 'Leap Day'
    };

    function isLeapYear(year) {
        return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
    }

    function yearStart(year) {
        return Date.UTC(year - 1, 11, isLeapYear(year) ? 27 : 26);
    }

    function parts(date) {
        var civil = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
        var year = date.getFullYear();
        if (civil >= yearStart(year + 1)) year++;
        var offset = Math.floor((civil - yearStart(year)) / 86400000);
        return {
            year: year,
            monthIndex: Math.floor(offset / 40),
            day: (offset % 40) + 1
        };
    }

    function daysInMonth(year, month) {
        if (month < 0 || month > 9) {
            throw new RangeError('Augustan month must be 0..9, got ' + month);
        }
        return month === 9 ? (isLeapYear(year + 1) ? 6 : 5) : 40;
    }

    function gregorian(year, month, day) {
        var maxDay = daysInMonth(year, month);
        if (day < 1 || day > maxDay) {
            throw new RangeError('Augustan day must be 1..' + maxDay + ', got ' + day);
        }
        var utc = new Date(yearStart(year) + (month * 40 + day - 1) * 86400000);
        return new Date(utc.getUTCFullYear(), utc.getUTCMonth(), utc.getUTCDate(), 12);
    }

    function isoDateKey(date) {
        var y = date.getFullYear();
        var m = ('0' + (date.getMonth() + 1)).slice(-2);
        var d = ('0' + date.getDate()).slice(-2);
        return y + '-' + m + '-' + d;
    }

    function msOfDay(date) {
        return date.getHours() * 3600000
            + date.getMinutes() * 60000
            + date.getSeconds() * 1000
            + date.getMilliseconds();
    }

    function time(date, withSeconds) {
        var seconds = Math.floor(msOfDay(date) / 864);
        function pad(n) { return ('0' + n).slice(-2); }
        var h = Math.floor(seconds / 10000);
        var m = pad(Math.floor(seconds / 100) % 100);
        if (withSeconds === false) return h + ':' + m;
        return h + ':' + m + ':' + pad(seconds % 100);
    }

    function dayFraction(date) {
        return msOfDay(date) / 86400000;
    }

    function percent(date) {
        return Math.min(99.9, Math.round(dayFraction(date) * 1000) / 10).toFixed(1) + '%';
    }

    function yearProgress(date) {
        var p = parts(date);
        var yearDays = isLeapYear(p.year + 1) ? 366 : 365;
        return (p.monthIndex * 40 + p.day - 1 + dayFraction(date)) / yearDays;
    }

    function nextSecondDelayMs(date) {
        return 864 - (msOfDay(date) % 864) + 2;
    }

    function monthName(index, system) {
        return (monthSystems[system] || months)[index];
    }

    function weekdayName(month, day) {
        if (month === 9) return thomasNames[day - 1] || '';
        return weekdays[(day - 1) % 10];
    }

    function theme(month, day) {
        if (month === 9) return ['Spirit', 'Soul', 'Mind', 'Body', '', ''][day - 1] || '';
        return ({ 0: 'Spirit', 4: 'Soul', 5: 'Mind', 9: 'Body' })[(day - 1) % 10] || '';
    }

    function themeColor(themeName, isDark) {
        var palette = isDark === true
            ? { Spirit: '#A8C875', Soul: '#7BB4E0', Mind: '#C2A0E4', Body: '#E2B17D' }
            : { Spirit: '#4A6B11', Soul: '#256395', Mind: '#663399', Body: '#9A5B1A' };
        return palette[themeName] || 'transparent';
    }

    function holidays(month, day) {
        var names = [];
        if (month < 9 && day === 1) names.push('High Holy Day');
        var fixed = fixedObservances[month + ':' + day];
        if (fixed) names.push(fixed);
        return names;
    }

    function stepMonth(year, month, delta) {
        var total = year * 10 + month + delta;
        return {
            year: Math.floor(total / 10),
            month: ((total % 10) + 10) % 10
        };
    }

    function quoteAttribution(quote) {
        if (!quote) return '';
        var author = quote.author ? String(quote.author).trim() : '';
        var source = quote.source ? String(quote.source).trim() : '';
        if (!source) return author;
        if (!author) return source;
        if (source.indexOf(author) === 0) return source;
        return author + ' · ' + source;
    }

    return {
        months: months,
        monthSystems: monthSystems,
        weekdays: weekdays,
        thomasNames: thomasNames,
        thomasShortNames: thomasShortNames,
        isLeapYear: isLeapYear,
        yearStart: yearStart,
        parts: parts,
        daysInMonth: daysInMonth,
        gregorian: gregorian,
        isoDateKey: isoDateKey,
        time: time,
        dayFraction: dayFraction,
        percent: percent,
        yearProgress: yearProgress,
        nextSecondDelayMs: nextSecondDelayMs,
        monthName: monthName,
        weekdayName: weekdayName,
        theme: theme,
        themeColor: themeColor,
        holidays: holidays,
        stepMonth: stepMonth,
        quoteAttribution: quoteAttribution
    };
}));
