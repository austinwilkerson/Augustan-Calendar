// Civil date arithmetic uses UTC ordinals so daylight saving cannot shift dates.
var months = ['Petras','Jacobus','Ionus','Andreas','Philippos','Bartholomeus','Matteus','Judas','Simonus','Thomas'];
function isLeapYear(year) { return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0); }
function yearStart(year) { return Date.UTC(year - 1, 11, isLeapYear(year) ? 27 : 26); }
function parts(date) {
    var civil = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
    var year = date.getFullYear();
    if (civil >= yearStart(year + 1)) year++;
    var offset = Math.floor((civil - yearStart(year)) / 86400000);
    return {year: year, monthIndex: Math.floor(offset / 40), day: offset % 40 + 1};
}
function daysInMonth(year, month) { return month === 9 ? (isLeapYear(year + 1) ? 6 : 5) : 40; }
function gregorian(year, month, day) {
    var utc = new Date(yearStart(year) + (month * 40 + day - 1) * 86400000);
    return new Date(utc.getUTCFullYear(), utc.getUTCMonth(), utc.getUTCDate(), 12);
}
function time(date) {
    var seconds = Math.floor((date.getHours()*3600000 + date.getMinutes()*60000 + date.getSeconds()*1000 + date.getMilliseconds()) / 864);
    function pad(n) { return ('0' + n).slice(-2); }
    return pad(Math.floor(seconds/10000)) + ':' + pad(Math.floor(seconds/100)%100) + ':' + pad(seconds%100);
}
