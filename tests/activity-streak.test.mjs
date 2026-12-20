import test from 'node:test';
import assert from 'node:assert/strict';
import {istDay,summarizeActivity,summarizeActivityDays,hasISTActivity} from '../dist/activity-streak.js';
const seconds=iso=>Date.parse(iso)/1000;
test('IST calendar days change at 18:30 UTC, including year rollover',()=>{
 assert.equal(istDay(seconds('2026-12-31T18:29:59Z'))+1,istDay(seconds('2026-12-31T18:30:00Z')));
 const result=summarizeActivity([{creationTimeSeconds:seconds('2026-12-31T18:29:59Z')},{creationTimeSeconds:seconds('2026-12-31T18:30:00Z')}],Date.parse('2026-12-31T19:00:00Z'));
 assert.equal(result.streak,2);assert.equal(result.currentStreak,2);assert(result.activeToday);assert(hasISTActivity(result));
});
test('all submission verdicts count as activity and repeated submissions count once per day',()=>{
 const result=summarizeActivity([{verdict:'WRONG_ANSWER',creationTimeSeconds:seconds('2026-06-01T12:00:00Z')},{verdict:'OK',creationTimeSeconds:seconds('2026-06-01T12:30:00Z')},{verdict:'TIME_LIMIT_EXCEEDED',creationTimeSeconds:seconds('2026-06-02T12:00:00Z')}],Date.parse('2026-06-02T13:00:00Z'));
 assert.equal(result.activityDays.length,2);assert.equal(result.streak,2);assert.equal(result.currentStreak,2);
});
test('yesterday stays current while today is open, then expires at the next IST midnight',()=>{
 const day=istDay(seconds('2026-06-01T12:00:00Z'));
 assert.equal(summarizeActivityDays([day-1,day],Date.parse('2026-06-02T18:29:59Z')).currentStreak,2);
 const expired=summarizeActivityDays([day-1,day],Date.parse('2026-06-02T18:30:00Z'));
 assert.equal(expired.currentStreak,0);assert.equal(expired.streak,2);
});
test('a missing calendar day splits runs instead of extending a claimed streak',()=>{
 const base=istDay(seconds('2026-01-01T12:00:00Z'));
 const result=summarizeActivityDays([base,base+1,base+2,base+4,base+5],(base+5)*86400000);
 assert.equal(result.streak,3);assert.equal(result.currentStreak,2);
});
test('empty, future and invalid activity cannot create a streak',()=>{
 const now=Date.parse('2026-06-01T12:00:00Z'),today=istDay(now/1000);
 assert.equal(summarizeActivityDays([NaN,Infinity,today+1],now).currentStreak,0);
 assert.equal(summarizeActivity([],now).streak,0);assert(!hasISTActivity({streakTimezone:'UTC',activityDays:[today]}));assert(!hasISTActivity({streakTimezone:'Asia/Kolkata',activityDays:['bad']}));
});
