import test from 'node:test';
import assert from 'node:assert/strict';
import {calendarDays} from '../dist/activity-calendar.js';
import {istDay} from '../dist/activity-streak.js';
test('calendar starts on Monday, marks actual days and disables future cells',()=>{
 const now=Date.parse('2026-06-03T12:00:00Z'),today=istDay(now/1000),cells=calendarDays([today,today-2],now,12);
 assert.equal(cells.length,84);assert.equal((cells[0].day+3)%7,0);assert.equal(cells.filter(x=>x.today).length,1);assert.equal(cells.filter(x=>x.active).length,2);assert.equal(cells.filter(x=>x.future).length,4);assert(cells.filter(x=>x.future).every(x=>x.day>today));
});
test('expanding the period retains the same current-day anchor',()=>{
 const now=Date.parse('2026-12-31T19:00:00Z'),short=calendarDays([],now,12),long=calendarDays([],now,52);
 assert.equal(long.length,364);assert.equal(short.at(-1).day,long.at(-1).day);assert.equal(short.find(x=>x.today).day,long.find(x=>x.today).day);assert.equal(calendarDays([],now,-1).length,84);
});
test('calendar uses IST at the UTC rollover boundary',()=>{
 const a=calendarDays([],Date.parse('2026-12-31T18:29:59Z')),b=calendarDays([],Date.parse('2026-12-31T18:30:00Z'));
 assert.equal(a.find(x=>x.today).day+1,b.find(x=>x.today).day);
});
