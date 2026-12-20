export const IST_TIME_ZONE='Asia/Kolkata';
const DAY_SECONDS=86400,IST_SECONDS=19800;
export const istDay=seconds=>Math.floor((seconds+IST_SECONDS)/DAY_SECONDS);
export function summarizeActivityDays(input,now=Date.now()){
  const today=istDay(now/1000);
  const days=[...new Set(input.filter(day=>Number.isInteger(day)&&day<=today))].sort((a,b)=>a-b);
  let longest=0,run=0,previous=-Infinity;
  for(const day of days){run=day===previous+1?run+1:1;longest=Math.max(longest,run);previous=day;}
  const lastDay=days.at(-1)??null;
  // Yesterday's run remains current until the visitor's IST day is over.
  const current=lastDay!==null&&(lastDay===today||lastDay===today-1)?run:0;
  return {streak:longest,currentStreak:current,lastActivityDay:lastDay,activeToday:lastDay===today,streakTimezone:IST_TIME_ZONE,activityDays:days};
}
export function summarizeActivity(submissions,now=Date.now()){
  return summarizeActivityDays(submissions.filter(s=>Number.isFinite(s.creationTimeSeconds)&&s.creationTimeSeconds>=0).map(s=>istDay(s.creationTimeSeconds)),now);
}
export function hasISTActivity(value){return value?.streakTimezone===IST_TIME_ZONE&&Array.isArray(value.activityDays)&&value.activityDays.every(day=>Number.isInteger(day));}
