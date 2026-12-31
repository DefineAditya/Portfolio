import {icon} from './vendor/icons.js';
import {summarizeActivity,summarizeActivityDays,hasISTActivity} from './activity-streak.js';
import {mountRatingHistory} from './rating-history.js';
import {summarizePractice,ratingHistory,isPracticeSummary} from './cp-data.js';
const KEY='aditya:cf:define_aditya:v1',TTL=15*60*1000;
const fallback={version:1,handle:'define_aditya',rating:1681,maxRating:1681,rank:'expert',solved:670,streak:null,currentStreak:null,contests:null,history:[],savedAt:Date.parse('2026-12-13T00:00:00Z'),source:'resume'};
let state={...fallback},pending=null,failed=false,lastRequest=0,lastAttempt=0;
function valid(v){return v&&v.version===1&&v.handle==='define_aditya'&&Number.isFinite(v.savedAt)&&v.savedAt<=Date.now()+300000&&['rating','maxRating','solved'].every(k=>Number.isFinite(v[k])&&v[k]>=0)&&(v.streak===null||Number.isFinite(v.streak)&&v.streak>=0)&&(v.activityDays===undefined||hasISTActivity(v))&&typeof v.rank==='string'&&(v.practice===undefined||isPracticeSummary(v.practice))&&Array.isArray(v.history)&&v.history.every(x=>Number.isFinite(x.rating)&&Number.isFinite(x.time)&&(x.id===undefined||Number.isInteger(x.id))&&(x.name===undefined||typeof x.name==='string')&&(x.rank===undefined||Number.isFinite(x.rank))&&(x.previous===undefined||Number.isFinite(x.previous)));}
try{const cached=JSON.parse(localStorage.getItem(KEY));if(valid(cached))state={...cached,source:'cache'};}catch{}
export const getCF=()=>({...state,...(hasISTActivity(state)?summarizeActivityDays(state.activityDays):{streak:null,currentStreak:null})});
const charts=new Map();
const number=v=>Number.isFinite(v)?v.toLocaleString():'';
export function cfStats({chart=true}={}){return `<section class="cf-live" aria-label="Codeforces statistics"><div class="cf-live-heading"><span>${icon('code-xml')} define_aditya</span><a href="https://codeforces.com/profile/define_aditya" target="_blank" rel="noopener">Codeforces profile</a></div><div class="live-stat-grid"><div><strong data-cf="rank">Expert</strong><span>Codeforces rank</span></div><div><strong data-cf="rating">1681</strong><span>rating</span></div><div><strong data-cf="maxRating">1681</strong><span>peak rating</span></div><div><strong data-cf="solved">670</strong><span>unique problems solved</span></div><div class="cf-streak-stat" data-cf-tile="currentStreak" hidden><strong data-cf="currentStreak"></strong><span>current activity streak (days, IST)</span><small>Longest: <b data-cf="streak"></b> days</small><small data-cf-streak-note>Calculated from public submissions</small></div><div data-cf-tile="contests" hidden><strong data-cf="contests"></strong><span>rated contests</span></div></div><div class="cf-status-row"><small data-cf-status role="status">Résumé snapshot · 13 Dec 2026</small><button type="button" class="cf-refresh" data-cf-refresh hidden>${icon('rotate-ccw')} Refresh</button></div>${chart?'<div class="cf-rating-chart" data-cf-chart></div>':''}</section>`;}
function paint(){
 const snapshot=getCF();
 for(const el of document.querySelectorAll('[data-cf]')){const key=el.dataset.cf;el.textContent=key==='rank'?snapshot.rank.replace(/\b\w/g,c=>c.toUpperCase()):number(snapshot[key]);}
 for(const tile of document.querySelectorAll('[data-cf-tile]'))tile.hidden=!Number.isFinite(snapshot[tile.dataset.cfTile]);
 for(const el of document.querySelectorAll('[data-cf-streak-note]'))el.textContent=!hasISTActivity(state)?'Waiting for IST activity data':snapshot.activeToday?'Active today · IST':snapshot.currentStreak?'Active yesterday · today is still open':'No current run · IST';
 for(const el of document.querySelectorAll('[data-cf-status]')){
  const date=new Date(state.savedAt).toLocaleString(undefined,{timeZone:'Asia/Kolkata',dateStyle:'medium',timeStyle:'short'});
  el.textContent=pending?(state.source==='resume'?'Résumé snapshot · fetching Codeforces…':`Cached ${date} IST · refreshing…`):state.source==='resume'?`Résumé snapshot · 13 Dec 2026${failed?' · API unavailable; try again later.':''}`:`${state.source==='api'?'Updated from Codeforces':'Cached from Codeforces'} · ${date} IST${failed?' · Refresh failed; saved data kept.':''}`;
 }
 document.querySelectorAll('[data-cf-refresh]').forEach(b=>{b.disabled=!!pending;b.setAttribute('aria-busy',String(!!pending));});
 for(const view of charts.values())view.update(snapshot.history);
 document.dispatchEvent(new CustomEvent('cf-data-updated'));
}

const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function spacing(){await wait(Math.max(0,2150-(Date.now()-lastRequest)));lastRequest=Date.now();}
function jsonp(url){return new Promise((resolve,reject)=>{const name=`cfPortfolio_${Math.random().toString(36).slice(2)}`;const script=document.createElement('script');const clean=()=>{clearTimeout(timeout);script.remove();delete window[name];};window[name]=data=>{clean();resolve(data)};const timeout=setTimeout(()=>{clean();reject(Error('Codeforces timed out'))},12000);script.onerror=()=>{clean();reject(Error('Codeforces unavailable'))};script.src=`${url}&jsonp=${name}`;document.head.append(script);});}
async function request(method,params){await spacing();const url=`https://codeforces.com/api/${method}?${new URLSearchParams(params)}`;let result;try{const response=await fetch(url,{signal:AbortSignal.timeout(12000),credentials:'omit'});if(!response.ok)throw Error(`Codeforces HTTP ${response.status}`);result=await response.json();}catch(e){if(!(e instanceof TypeError)&&e.name!=='TimeoutError'&&e.name!=='AbortError')throw e;await spacing();result=await jsonp(url);}if(result.status!=='OK'||!Array.isArray(result.result))throw Error('Codeforces API unavailable');return result.result;}
export function summarizeSubmissions(submissions,now=Date.now()){const solved=new Set();for(const s of submissions){const p=s.problem;if(s.verdict==='OK'&&p?.index&&(p.contestId??p.problemsetName))solved.add(`${p.contestId??p.problemsetName}:${p.index}`);}return {solved:solved.size,...summarizeActivity(submissions,now)};}
export async function refreshCF(force=false){if(pending)return pending;if(!force&&state.source!=='resume'&&state.practice?.version===1&&hasISTActivity(state)&&Date.now()-state.savedAt<TTL){paint();return state;}if(lastAttempt&&Date.now()-lastAttempt<60000){paint();return state;}lastAttempt=Date.now();failed=false;pending=(async()=>{try{const users=await request('user.info',{handles:'define_aditya'}),history=await request('user.rating',{handle:'define_aditya'});const submissions=[];let complete=false;for(let page=0;page<40;page++){const batch=await request('user.status',{handle:'define_aditya',from:page*1000+1,count:1000});submissions.push(...batch);if(batch.length<1000){complete=true;break;}}if(!complete)throw Error('Submission history incomplete');const user=users[0];if(!user||user.handle?.toLowerCase()!=='define_aditya'||!Number.isFinite(user.rating)||!Number.isFinite(user.maxRating))throw Error('Invalid profile');const candidate={version:1,handle:'define_aditya',rating:user.rating,maxRating:user.maxRating,rank:user.rank||'unrated',...summarizeSubmissions(submissions),contests:history.length,history:ratingHistory(history),practice:summarizePractice(submissions),savedAt:Date.now()};if(!valid(candidate))throw Error('Invalid response');state={...candidate,source:'api'};try{localStorage.setItem(KEY,JSON.stringify(candidate));}catch{} }catch{failed=true;}finally{pending=null;paint();}return state;})();paint();return pending;}
export function mountCF(){
 if(!document.querySelector('[data-cf]'))return()=>{};
 const containers=[...document.querySelectorAll('[data-cf-chart]')];
 for(const container of containers)charts.set(container,mountRatingHistory(container,{idPrefix:'home-cf'}));
 document.querySelectorAll('[data-cf-refresh]').forEach(b=>{b.hidden=false;b.onclick=()=>refreshCF(true);});paint();refreshCF();
 const interval=setInterval(()=>{if(!document.hidden)paint();},60000),visibility=()=>{if(!document.hidden)paint();};document.addEventListener('visibilitychange',visibility);
 return()=>{clearInterval(interval);document.removeEventListener('visibilitychange',visibility);for(const container of containers){charts.get(container)?.destroy();charts.delete(container);}};
}
