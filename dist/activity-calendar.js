import {istDay} from './activity-streak.js';
const DAY_MS=86400000;
const label=day=>new Date(day*DAY_MS).toLocaleDateString(undefined,{timeZone:'UTC',weekday:'long',day:'numeric',month:'long',year:'numeric'});
export function calendarDays(activityDays,now=Date.now(),weeks=12){
 const count=[12,26,52].includes(weeks)?weeks:12,today=istDay(now/1000),monday=today-((today+3)%7),start=monday-(count-1)*7,recorded=new Set(activityDays);
 return Array.from({length:count*7},(_,i)=>({day:start+i,active:recorded.has(start+i),future:start+i>today,today:start+i===today}));
}
export function activityCalendarView(){return `<details class="activity-panel" id="cp-activity"><summary><span>My practice, day by day</span><small>Public Codeforces activity · IST</small></summary><div class="activity-content" id="cp-activity-content"><p class="cp-loading">The calendar appears when public submission history is available.</p></div></details>`;}
export function mountActivityCalendar(panel){
 let days=[],available=false,weeks=matchMedia('(min-width:1100px)').matches?26:12,selected=null,key='',destroyed=false;
 const selectDay=(day,{focus=false}={})=>{
  selected=day;const cell=days.find(x=>x.day===day);if(!cell)return;
  panel.querySelectorAll('[data-activity-day]').forEach(b=>{const selected=+b.dataset.activityDay===day;b.tabIndex=selected?0:-1;b.setAttribute('aria-pressed',String(selected));});
  const output=panel.querySelector('.activity-selection');output.querySelector('strong').textContent=label(day)+' · IST';output.querySelector('span').textContent=cell.active?'Public submissions recorded on this day.':'No public submissions recorded on this day.';
  if(focus)panel.querySelector(`[data-activity-day="${day}"]`)?.focus({preventScroll:true});
 };
 const render=()=>{
  if(destroyed)return;
  if(!available){panel.innerHTML='<p class="cp-loading">The calendar appears when public submission history is available. Cached UTC statistics aren’t used to fill IST days.</p>';return;}
  const past=days.filter(x=>!x.future),active=past.filter(x=>x.active).length;
  if(!past.some(x=>x.day===selected))selected=past.at(-1).day;
  panel.innerHTML=`<div class="activity-heading"><p>Each marked day has at least one public Codeforces submission, including attempts that weren’t accepted.</p><label for="activity-period">Show<select id="activity-period">${[12,26,52].map(w=>`<option value="${w}" ${w===weeks?'selected':''}>${w} weeks</option>`).join('')}</select></label></div><p class="activity-range">${label(past[0].day)} – ${label(past.at(-1).day)} · IST</p><div class="activity-grid-scroll" tabindex="0" role="region" aria-label="Scrollable IST activity calendar"><div class="activity-weekdays" aria-hidden="true">${['M','T','W','T','F','S','S'].map(x=>`<span>${x}</span>`).join('')}</div><div class="activity-grid" role="group" aria-label="Daily activity. Arrow keys move between days." aria-describedby="activity-key-help">${days.map(x=>`<button type="button" class="activity-cell ${x.active?'is-active':''} ${x.today?'is-today':''}" data-activity-day="${x.day}" aria-label="${label(x.day)} IST: ${x.future?'future day':x.active?'public submissions recorded':'no public submissions recorded'}" title="${label(x.day)}: ${x.future?'future day':x.active?'active':'no public activity'}" ${x.future?'disabled':''} aria-pressed="${x.day===selected}" tabindex="${x.day===selected?0:-1}"></button>`).join('')}</div></div><div class="activity-caption"><span>${active} active days in this view</span><span><i aria-hidden="true"></i> Public submissions</span></div><p id="activity-key-help" class="cp-source-note">Select a day to inspect it. Arrow keys move through the calendar; Enter selects.</p><div class="activity-selection" role="status"><strong></strong><span></span></div><p class="cp-source-note">This uses the public API history. A completed day with no returned submissions breaks a streak. Today stays open until midnight IST; activity absent from the public history isn’t assumed.</p>`;
  selectDay(selected);
 };
 const change=e=>{if(e.target.id==='activity-period'){weeks=+e.target.value;key='';update();panel.querySelector('#activity-period')?.focus({preventScroll:true});}};
 const click=e=>{const button=e.target.closest('[data-activity-day]');if(button&&!button.disabled)selectDay(+button.dataset.activityDay);};
 const keydown=e=>{
  const button=e.target.closest('[data-activity-day]');if(!button)return;const day=+button.dataset.activityDay;
  const offsets={ArrowUp:-1,ArrowDown:1,ArrowLeft:-7,ArrowRight:7};let next;
  if(e.key in offsets)next=day+offsets[e.key];else if(e.key==='Home')next=e.ctrlKey?days[0].day:day-((day+3)%7);else if(e.key==='End')next=e.ctrlKey?days.filter(x=>!x.future).at(-1).day:day+6-((day+3)%7);else return;
  e.preventDefault();const last=days.filter(x=>!x.future).at(-1).day;selectDay(Math.max(days[0].day,Math.min(last,next)),{focus:true});
 };
 let source=[];
 function update(input=source,isAvailable=available){source=input;available=isAvailable;const next=JSON.stringify([source,istDay(Date.now()/1000),weeks,available]);if(next===key||destroyed)return;key=next;days=calendarDays(source,Date.now(),weeks);render();}
 panel.addEventListener('change',change);panel.addEventListener('click',click);panel.addEventListener('keydown',keydown);
 return {update,destroy(){destroyed=true;panel.removeEventListener('change',change);panel.removeEventListener('click',click);panel.removeEventListener('keydown',keydown);}};
}
