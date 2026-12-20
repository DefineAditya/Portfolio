import {icon} from './vendor/icons.js';
const safe=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const date=(seconds,short=false)=>new Date(seconds*1000).toLocaleDateString(undefined,{timeZone:'Asia/Kolkata',month:'short',...(short?{}:{day:'numeric'}),year:'numeric'});
const standings=c=>Number.isInteger(c.id)?`https://codeforces.com/contest/${c.id}/standings?handles=define_aditya`:'https://codeforces.com/contests/with/define_aditya';
function plot(history,selected,width,id){
  const w=Math.max(250,Math.min(720,width)),h=210,left=48,right=20,top=20,bottom=32;
  const min=Math.floor((Math.min(...history.map(x=>x.rating))-100)/100)*100,max=Math.ceil((Math.max(...history.map(x=>x.rating))+100)/100)*100;
  const x=i=>left+(history.length===1?.5:i/(history.length-1))*(w-left-right),y=v=>top+(max-v)/(max-min||1)*(h-top-bottom);
  const ticks=Array.from({length:5},(_,i)=>Math.round((min+(max-min)*i/4)/50)*50),chosen=history[selected];
  return `<svg class="cp-rating-svg" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="${id}-chart-title ${id}-chart-desc"><title id="${id}-chart-title">Codeforces rating across ${history.length} rated contests</title><desc id="${id}-chart-desc">From ${history[0].rating} to ${history.at(-1).rating}. Selected: ${safe(chosen.name||date(chosen.time))}, rating ${chosen.rating}. Use the contest controls below to explore every result.</desc>${ticks.map(v=>`<line x1="${left}" x2="${w-right}" y1="${y(v)}" y2="${y(v)}" class="cp-chart-grid"/><text x="${left-9}" y="${y(v)+4}" text-anchor="end" class="cp-chart-label">${v}</text>`).join('')}<polyline points="${history.map((p,i)=>x(i)+','+y(p.rating)).join(' ')}" class="cp-chart-line"/>${history.map((p,i)=>`<g data-contest="${i}" class="cp-chart-point"><title>${safe(p.name||date(p.time))}: ${p.rating}</title><circle cx="${x(i)}" cy="${y(p.rating)}" r="14" fill="transparent"/><circle cx="${x(i)}" cy="${y(p.rating)}" r="${i===selected?6:3}" class="cp-chart-dot ${i===selected?'selected':''}"/></g>`).join('')}<text x="${left}" y="${h-6}" class="cp-chart-label">${safe(date(history[0].time,true))}</text><text x="${w-right}" y="${h-6}" text-anchor="end" class="cp-chart-label">${safe(date(history.at(-1).time,true))}</text></svg>`;
}
export function mountRatingHistory(panel,{idPrefix='cf'}={}){
  let history=[],selected=-1,lastWidth=0,signature='',destroyed=false;
  panel.classList.add('rating-history');
  const render=({focus}={})=>{
    if(destroyed)return;
    if(!history.length){panel.innerHTML='<p class="cp-loading">Contest history will appear when Codeforces data is available. Saved statistics stay visible above.</p>';return;}
    selected=Math.max(0,Math.min(selected,history.length-1));
    const c=history[selected],delta=Number.isFinite(c.previous)?c.rating-c.previous:null;
    const padding=getComputedStyle(panel),width=panel.clientWidth-parseFloat(padding.paddingLeft)-parseFloat(padding.paddingRight);
    const tableOpen=panel.querySelector('details')?.open;
    const priorFocus=focus||(panel.contains(document.activeElement)?document.activeElement.id:null);
    panel.innerHTML=plot(history,selected,width,idPrefix)+`<div class="cp-contest-controls"><button id="${idPrefix}-contest-prev" data-history-prev class="button secondary" aria-label="Previous rated contest" ${selected===0?'disabled':''}><span class="cp-prev-icon">${icon('skip-forward')}</span></button><label for="${idPrefix}-contest-select" class="sr-only">Select a rated contest</label><select id="${idPrefix}-contest-select" data-history-select>${history.map((x,i)=>`<option value="${i}" ${i===selected?'selected':''}>${i+1}. ${safe(x.name||date(x.time))}</option>`).join('')}</select><button id="${idPrefix}-contest-next" data-history-next class="button secondary" aria-label="Next rated contest" ${selected===history.length-1?'disabled':''}>${icon('skip-forward')}</button></div><div class="cp-contest-detail" role="status"><div><span class="cp-small-label">${date(c.time)} · ${selected+1} of ${history.length}</span><h3>${safe(c.name||'Rated contest')}</h3><a class="text-link" href="${standings(c)}" target="_blank" rel="noopener">${Number.isInteger(c.id)?'Contest standings':'Contest history'}<span class="sr-only"> (opens in a new tab)</span></a></div><div class="cp-contest-numbers"><span><strong>${c.rating}</strong><small>rating after</small></span>${delta!==null?`<span><strong class="${delta>=0?'cp-positive':'cp-negative'}">${delta>=0?'+':''}${delta}</strong><small>rating change</small></span>`:''}${Number.isFinite(c.rank)?`<span><strong>${c.rank.toLocaleString()}</strong><small>global rank</small></span>`:''}</div></div><details class="cp-history-table" ${tableOpen?'open':''}><summary>Read the contest history as a table</summary><div class="cp-table-scroll" tabindex="0" role="region" aria-label="Rated contest history table"><table><caption class="sr-only">Public rated Codeforces contests, oldest first. Dates shown in IST.</caption><thead><tr><th scope="col">Contest</th><th scope="col">Rating</th><th scope="col">Change</th><th scope="col">Rank</th></tr></thead><tbody>${history.map(c=>`<tr><th scope="row">${safe(c.name||date(c.time))}</th><td>${c.rating}</td><td>${Number.isFinite(c.previous)?(c.rating-c.previous>=0?'+':'')+(c.rating-c.previous):'—'}</td><td>${c.rank?.toLocaleString()||'—'}</td></tr>`).join('')}</tbody></table></div></details>`;
    if(priorFocus){const control=panel.querySelector('#'+CSS.escape(priorFocus));(control&&!control.disabled?control:panel.querySelector('[data-history-select]'))?.focus({preventScroll:true});}
  };
  const click=e=>{
    const point=e.target.closest('[data-contest]');
    if(point){selected=+point.dataset.contest;render({focus:idPrefix+'-contest-select'});return;}
    const previous=e.target.closest('[data-history-prev]'),next=e.target.closest('[data-history-next]');
    if(previous&&!previous.disabled){selected--;render({focus:selected===0?idPrefix+'-contest-select':previous.id});}
    else if(next&&!next.disabled){selected++;render({focus:selected===history.length-1?idPrefix+'-contest-select':next.id});}
  };
  const change=e=>{if(e.target.matches('[data-history-select]')){selected=+e.target.value;render({focus:idPrefix+'-contest-select'});}};
  panel.addEventListener('click',click);panel.addEventListener('change',change);
  const resize=new ResizeObserver(entries=>{const width=entries[0]?.contentRect.width||0;if(Math.abs(width-lastWidth)>1){lastWidth=width;render();}});resize.observe(panel);
  return {
    update(input=[]){
      if(destroyed)return;const next=input.filter(c=>Number.isFinite(c.rating)&&Number.isFinite(c.time)),key=JSON.stringify(next);
      if(key===signature)return;signature=key;
      const followLatest=selected<0||selected===history.length-1,oldId=history[selected]?.id;
      history=next;selected=followLatest?history.length-1:Math.max(0,history.findIndex(c=>c.id===oldId));render();
    },
    destroy(){destroyed=true;resize.disconnect();panel.removeEventListener('click',click);panel.removeEventListener('change',change);}
  };
}
