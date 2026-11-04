const fs = require('node:fs'), vm = require('node:vm'), assert = require('node:assert/strict');
const c = vm.createContext({Date}); vm.runInContext(fs.readFileSync('omarchy/Calendar.js','utf8'),c);
for (const [date, expected] of [['2023-12-25',[2023,9,5]],['2023-12-26',[2023,9,6]],['2023-12-27',[2024,0,1]],['2024-12-25',[2024,9,5]],['2024-12-26',[2025,0,1]]]) {
 const p=c.parts(new Date(date+'T12:00:00')); assert.deepEqual([p.year,p.monthIndex,p.day],expected);
}
for(let y=1999;y<=2401;y++) for(let m=0;m<10;m++) for(let d=1;d<=c.daysInMonth(y,m);d++) {
 const p=c.parts(c.gregorian(y,m,d));assert.deepEqual([p.year,p.monthIndex,p.day],[y,m,d]);
}
assert.equal(c.time(new Date(2024,0,1,12)), '05:00:00');
assert.equal(c.time(new Date(2024,0,1,23,59,59,999)), '09:99:99');
console.log('Calendar round trips, leap boundaries, and decimal time passed.');
