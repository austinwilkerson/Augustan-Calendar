(function () {
    'use strict';

    var Cal = window.AugustanCalendar;
    var THEME_STORAGE_KEY = 'augustan-theme';
    var NAMING_STORAGE_KEY = 'augustan-naming';

    var ICONS = {
        Spirit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>',
        Soul: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>',
        Mind: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 3v18"/><path d="M8 8c1.5 0 2.5 1 2.5 2.5S9.5 13 8 13"/><path d="M16 11c-1.5 0-2.5 1-2.5 2.5S14.5 16 16 16"/></svg>',
        Body: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 4v4l3 2 2-1"/><circle cx="13" cy="3" r="1"/><path d="M10 10l-3 5-3 1"/><path d="M13 8l-2 5 4 3 1 5"/></svg>',
        Sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>',
        Moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>'
    };

    var nowParts = Cal.parts(new Date());
    var state = {
        viewYear: nowParts.year,
        viewMonth: nowParts.monthIndex,
        selectedDay: nowParts.day,
        followToday: true,
        naming: loadSetting(NAMING_STORAGE_KEY, 'disciple'),
        activeThemeFilter: null,
        hoverThemeFilter: null,
        quotesMap: null,
        quotesState: 'loading',
        clockTimer: null,
        lastDayKey: '',
        lastClockText: '',
        lastStandardText: '',
        lastGregorianText: '',
        lastProgressPct: ''
    };

    var els = {};

    function loadSetting(key, fallback) {
        try {
            return localStorage.getItem(key) || fallback;
        } catch (e) {
            return fallback;
        }
    }

    function saveSetting(key, value) {
        try {
            localStorage.setItem(key, value);
        } catch (e) {
            // Ignore storage restrictions
        }
    }

    function isDarkMode() {
        var explicit = document.documentElement.getAttribute('data-theme');
        if (explicit === 'dark') return true;
        if (explicit === 'light') return false;
        return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    }

    function applyThemePreference(pref) {
        if (pref === 'dark' || pref === 'light') {
            document.documentElement.setAttribute('data-theme', pref);
        } else {
            document.documentElement.removeAttribute('data-theme');
        }
        updateThemeToggleButton();
        renderDetail();
    }

    function updateThemeToggleButton() {
        if (!els.themeToggle) return;
        var dark = isDarkMode();
        els.themeToggle.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
        els.themeToggle.setAttribute('title', dark ? 'Switch to light theme' : 'Switch to dark theme');
        els.themeToggle.innerHTML = (dark ? ICONS.Sun : ICONS.Moon) + '<span>' + (dark ? 'Light' : 'Dark') + '</span>';
    }

    function populateMonthSelect() {
        var names = Cal.monthSystems[state.naming] || Cal.months;
        els.monthSelect.innerHTML = '';
        names.forEach(function (name, idx) {
            var opt = document.createElement('option');
            opt.value = String(idx);
            opt.textContent = name;
            els.monthSelect.appendChild(opt);
        });
        els.monthSelect.value = String(state.viewMonth);
    }

    function renderCalendar() {
        var today = Cal.parts(new Date());
        var daysCount = Cal.daysInMonth(state.viewYear, state.viewMonth);
        if (state.selectedDay > daysCount) state.selectedDay = daysCount;

        var monthLabel = Cal.monthName(state.viewMonth, state.naming);
        els.currentMonth.textContent = monthLabel + ' ' + state.viewYear;
        els.monthSelect.value = String(state.viewMonth);

        var isTodayShown = state.viewYear === today.year
            && state.viewMonth === today.monthIndex
            && state.selectedDay === today.day;
        els.todayBtn.classList.toggle('btn-primary', !isTodayShown);

        // Dynamic column count and headers (matches Thomas 5 or 6 days cleanly)
        var cols = state.viewMonth === 9 ? daysCount : 10;
        els.weekdayHeaders.style.setProperty('--cols', String(cols));
        els.calendarGrid.style.setProperty('--cols', String(cols));
        els.calendarGrid.classList.toggle('is-thomas', state.viewMonth === 9);

        els.weekdayHeaders.innerHTML = '';
        for (var c = 0; c < cols; c++) {
            var hdr = document.createElement('div');
            hdr.className = 'weekday-header';
            hdr.textContent = state.viewMonth === 9 ? Cal.thomasShortNames[c] : Cal.weekdays[c];
            els.weekdayHeaders.appendChild(hdr);
        }

        var shortGregorianFmt = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' });
        var filterTheme = state.hoverThemeFilter || state.activeThemeFilter;

        var frag = document.createDocumentFragment();
        for (var day = 1; day <= daysCount; day++) {
            var dayTheme = Cal.theme(state.viewMonth, day);
            var obs = Cal.holidays(state.viewMonth, day);
            var greg = Cal.gregorian(state.viewYear, state.viewMonth, day);
            var isToday = state.viewYear === today.year && state.viewMonth === today.monthIndex && day === today.day;
            var isSelected = day === state.selectedDay;

            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'day-card';
            btn.dataset.day = String(day);

            if (state.viewMonth === 9 && day === 5) {
                btn.classList.add('day-feast');
            } else if (dayTheme) {
                btn.classList.add('day-' + dayTheme.toLowerCase());
            }

            if (isToday) btn.classList.add('is-today');
            if (isSelected) btn.classList.add('is-selected');

            if (filterTheme) {
                if (dayTheme === filterTheme) btn.classList.add('is-highlighted');
                else btn.classList.add('is-dimmed');
            }

            var ariaParts = [monthLabel + ' ' + day + ', ' + state.viewYear, Cal.weekdayName(state.viewMonth, day)];
            if (isToday) ariaParts.push('today');
            if (dayTheme) ariaParts.push(dayTheme);
            if (obs.length) ariaParts.push(obs.join(', '));
            btn.setAttribute('aria-label', ariaParts.join(', '));
            btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');

            var top = document.createElement('div');
            top.className = 'day-top';
            var numEl = document.createElement('span');
            numEl.className = 'day-num';
            numEl.textContent = String(day);
            top.appendChild(numEl);
            if (isToday) {
                var dot = document.createElement('span');
                dot.className = 'today-dot';
                dot.textContent = 'Today';
                top.appendChild(dot);
            }
            btn.appendChild(top);

            var labelEl = document.createElement('div');
            labelEl.className = 'day-label';
            if (state.viewMonth === 9) {
                if (dayTheme && ICONS[dayTheme]) labelEl.innerHTML = ICONS[dayTheme];
                var tSpan = document.createElement('span');
                tSpan.textContent = Cal.thomasShortNames[day - 1];
                labelEl.appendChild(tSpan);
            } else if (dayTheme) {
                if (ICONS[dayTheme]) labelEl.innerHTML = ICONS[dayTheme];
                var dSpan = document.createElement('span');
                dSpan.textContent = dayTheme;
                labelEl.appendChild(dSpan);
            } else {
                labelEl.textContent = Cal.weekdays[(day - 1) % 10];
            }
            btn.appendChild(labelEl);

            if (obs.length) {
                var obsEl = document.createElement('div');
                obsEl.className = 'day-observance';
                obsEl.textContent = obs.join(' · ');
                btn.appendChild(obsEl);
            }

            var gregEl = document.createElement('div');
            gregEl.className = 'day-gregorian';
            gregEl.textContent = shortGregorianFmt.format(greg);
            btn.appendChild(gregEl);

            frag.appendChild(btn);
        }

        els.calendarGrid.innerHTML = '';
        els.calendarGrid.appendChild(frag);
        renderDetail();
    }

    function renderDetail() {
        var greg = Cal.gregorian(state.viewYear, state.viewMonth, state.selectedDay);
        var monthLabel = Cal.monthName(state.viewMonth, state.naming);
        var weekday = Cal.weekdayName(state.viewMonth, state.selectedDay);
        var dayTheme = Cal.theme(state.viewMonth, state.selectedDay);
        var obs = Cal.holidays(state.viewMonth, state.selectedDay);
        var dark = isDarkMode();

        var longGregFmt = new Intl.DateTimeFormat(undefined, {
            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
        });

        els.detailDate.textContent = monthLabel + ' ' + state.selectedDay + ', ' + state.viewYear;
        els.detailSub.textContent = weekday + ' · ' + longGregFmt.format(greg);

        els.detailBadges.innerHTML = '';
        if (dayTheme) {
            var tBadge = document.createElement('span');
            tBadge.className = 'badge badge-' + dayTheme.toLowerCase();
            tBadge.textContent = dayTheme;
            els.detailBadges.appendChild(tBadge);
        }
        obs.forEach(function (name) {
            var oBadge = document.createElement('span');
            oBadge.className = 'badge badge-observance';
            oBadge.textContent = name;
            els.detailBadges.appendChild(oBadge);
        });

        els.reflectionHeading.textContent = dayTheme ? dayTheme + ' Reflection' : 'Daily Reflection';
        els.reflectionHeading.style.color = dayTheme ? Cal.themeColor(dayTheme, dark) : '';

        var iso = Cal.isoDateKey(greg);
        if (state.quotesState === 'ready' && state.quotesMap) {
            var q = state.quotesMap[iso] || null;
            if (q) {
                els.reflectionQuote.textContent = '“' + q.text + '”';
                els.reflectionAttribution.textContent = Cal.quoteAttribution(q);
            } else {
                els.reflectionQuote.textContent = 'No quote assigned for this date. The shared collection covers Augustan years 2026–2035.';
                els.reflectionAttribution.textContent = '';
            }
        } else if (state.quotesState === 'loading') {
            els.reflectionQuote.textContent = 'Loading daily reflection…';
            els.reflectionAttribution.textContent = '';
        } else {
            els.reflectionQuote.textContent = 'Daily reflections load automatically when served over HTTP(S) alongside quotes.json.';
            els.reflectionAttribution.textContent = '';
        }
    }

    function updateClock() {
        var now = new Date();
        var today = Cal.parts(now);
        var dayKey = Cal.isoDateKey(now);

        var augDateText = Cal.monthName(today.monthIndex, state.naming) + ' ' + today.day + ', ' + today.year;
        var augTimeText = Cal.time(now, true);
        var stdText = now.toLocaleTimeString() + ' · ' + Cal.percent(now) + ' of today';
        var gregText = now.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
        var progress = Cal.yearProgress(now);
        var pctInt = String(Math.floor(progress * 100));

        if (els.augustanDate.textContent !== augDateText) els.augustanDate.textContent = augDateText;
        if (state.lastClockText !== augTimeText) {
            state.lastClockText = augTimeText;
            els.augustanTime.textContent = augTimeText;
        }
        if (state.lastStandardText !== stdText) {
            state.lastStandardText = stdText;
            els.standardTime.textContent = stdText;
        }
        if (state.lastGregorianText !== gregText) {
            state.lastGregorianText = gregText;
            els.gregorianDate.textContent = gregText;
        }
        if (state.lastProgressPct !== pctInt) {
            state.lastProgressPct = pctInt;
            els.yearProgressYear.textContent = 'Augustan ' + today.year;
            els.yearProgressPct.textContent = pctInt + '%';
            els.yearProgressFill.style.width = (progress * 100).toFixed(2) + '%';
            els.yearProgressTrack.setAttribute('aria-valuenow', pctInt);
        }

        if (state.lastDayKey && state.lastDayKey !== dayKey) {
            if (state.followToday) {
                state.viewYear = today.year;
                state.viewMonth = today.monthIndex;
                state.selectedDay = today.day;
            }
            renderCalendar();
        }
        state.lastDayKey = dayKey;
    }

    function scheduleClock() {
        if (state.clockTimer) {
            clearTimeout(state.clockTimer);
            state.clockTimer = null;
        }
        if (document.hidden) return;
        updateClock();
        state.clockTimer = setTimeout(scheduleClock, Cal.nextSecondDelayMs(new Date()));
    }

    function stepViewMonth(delta) {
        var next = Cal.stepMonth(state.viewYear, state.viewMonth, delta);
        state.viewYear = next.year;
        state.viewMonth = next.month;
        state.selectedDay = Math.min(state.selectedDay, Cal.daysInMonth(next.year, next.month));
        state.followToday = false;
        renderCalendar();
    }

    function goToToday() {
        var today = Cal.parts(new Date());
        state.viewYear = today.year;
        state.viewMonth = today.monthIndex;
        state.selectedDay = today.day;
        state.followToday = true;
        renderCalendar();
    }

    function loadQuotes() {
        if (typeof fetch !== 'function') {
            state.quotesState = 'unavailable';
            renderDetail();
            return;
        }
        fetch('./quotes.json')
            .then(function (resp) {
                if (!resp.ok) throw new Error('HTTP ' + resp.status);
                return resp.json();
            })
            .then(function (payload) {
                state.quotesMap = payload && payload.days ? payload.days : null;
                state.quotesState = state.quotesMap ? 'ready' : 'unavailable';
                renderDetail();
            })
            .catch(function () {
                state.quotesState = 'unavailable';
                renderDetail();
            });
    }

    document.addEventListener('DOMContentLoaded', function () {
        els = {
            gregorianDate: document.getElementById('gregorian-date'),
            augustanDate: document.getElementById('augustan-date'),
            augustanTime: document.getElementById('augustan-time'),
            standardTime: document.getElementById('standard-time'),
            yearProgressYear: document.getElementById('year-progress-year'),
            yearProgressPct: document.getElementById('year-progress-pct'),
            yearProgressFill: document.getElementById('year-progress-fill'),
            yearProgressTrack: document.getElementById('year-progress-track'),
            currentMonth: document.getElementById('current-month'),
            monthNaming: document.getElementById('month-naming'),
            monthSelect: document.getElementById('month-select'),
            prevYear: document.getElementById('prev-year'),
            nextYear: document.getElementById('next-year'),
            prevMonth: document.getElementById('prev-month'),
            nextMonth: document.getElementById('next-month'),
            todayBtn: document.getElementById('today-btn'),
            themeToggle: document.getElementById('theme-toggle'),
            weekdayHeaders: document.getElementById('weekday-headers'),
            calendarGrid: document.getElementById('calendar'),
            detailDate: document.getElementById('detail-date'),
            detailSub: document.getElementById('detail-sub'),
            detailBadges: document.getElementById('detail-badges'),
            reflectionHeading: document.getElementById('reflection-heading'),
            reflectionQuote: document.getElementById('reflection-quote'),
            reflectionAttribution: document.getElementById('reflection-attribution')
        };

        if (!Cal.monthSystems[state.naming]) state.naming = 'disciple';
        els.monthNaming.value = state.naming;

        applyThemePreference(loadSetting(THEME_STORAGE_KEY, ''));
        populateMonthSelect();
        renderCalendar();
        scheduleClock();
        loadQuotes();

        els.monthNaming.addEventListener('change', function () {
            state.naming = els.monthNaming.value;
            saveSetting(NAMING_STORAGE_KEY, state.naming);
            populateMonthSelect();
            renderCalendar();
            updateClock();
        });

        els.monthSelect.addEventListener('change', function () {
            state.viewMonth = parseInt(els.monthSelect.value, 10) || 0;
            state.selectedDay = Math.min(state.selectedDay, Cal.daysInMonth(state.viewYear, state.viewMonth));
            state.followToday = false;
            renderCalendar();
        });

        els.prevYear.addEventListener('click', function () { stepViewMonth(-10); });
        els.nextYear.addEventListener('click', function () { stepViewMonth(10); });
        els.prevMonth.addEventListener('click', function () { stepViewMonth(-1); });
        els.nextMonth.addEventListener('click', function () { stepViewMonth(1); });
        els.todayBtn.addEventListener('click', goToToday);

        els.themeToggle.addEventListener('click', function () {
            var next = isDarkMode() ? 'light' : 'dark';
            saveSetting(THEME_STORAGE_KEY, next);
            applyThemePreference(next);
        });

        if (window.matchMedia) {
            window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function () {
                if (!document.documentElement.getAttribute('data-theme')) {
                    updateThemeToggleButton();
                    renderDetail();
                }
            });
        }

        els.calendarGrid.addEventListener('click', function (e) {
            var card = e.target.closest('.day-card');
            if (!card) return;
            var day = parseInt(card.dataset.day, 10);
            if (!day) return;
            var today = Cal.parts(new Date());
            state.selectedDay = day;
            state.followToday = (state.viewYear === today.year && state.viewMonth === today.monthIndex && day === today.day);
            renderCalendar();
        });

        document.querySelectorAll('.legend-btn').forEach(function (btn) {
            var themeName = btn.getAttribute('data-theme');
            btn.addEventListener('click', function () {
                state.activeThemeFilter = state.activeThemeFilter === themeName ? null : themeName;
                document.querySelectorAll('.legend-btn').forEach(function (other) {
                    other.setAttribute('aria-pressed', other.getAttribute('data-theme') === state.activeThemeFilter ? 'true' : 'false');
                });
                renderCalendar();
            });
            btn.addEventListener('mouseenter', function () {
                if (!state.activeThemeFilter) {
                    state.hoverThemeFilter = themeName;
                    renderCalendar();
                }
            });
            btn.addEventListener('mouseleave', function () {
                if (state.hoverThemeFilter) {
                    state.hoverThemeFilter = null;
                    renderCalendar();
                }
            });
        });

        document.addEventListener('keydown', function (e) {
            if (e.altKey || e.ctrlKey || e.metaKey) return;
            var tag = e.target && e.target.tagName ? e.target.tagName.toUpperCase() : '';
            if (tag === 'SELECT' || tag === 'INPUT' || tag === 'TEXTAREA') return;
            if (e.key === 'ArrowLeft') { e.preventDefault(); stepViewMonth(-1); }
            else if (e.key === 'ArrowRight') { e.preventDefault(); stepViewMonth(1); }
            else if (e.key === 'ArrowUp') { e.preventDefault(); stepViewMonth(-10); }
            else if (e.key === 'ArrowDown') { e.preventDefault(); stepViewMonth(10); }
            else if (e.key === 'Home') { e.preventDefault(); goToToday(); }
        });

        document.addEventListener('visibilitychange', function () {
            if (document.hidden) {
                if (state.clockTimer) {
                    clearTimeout(state.clockTimer);
                    state.clockTimer = null;
                }
            } else {
                scheduleClock();
            }
        });
    });
}());
