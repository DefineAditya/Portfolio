import {mountCF} from './cf-live.js';
import {initSidebar} from './sidebar-controls.js';
import {initPlayground,openTerminal,openMatrix} from './playground.js';
import {sidebarContacts,webring} from './social-links.js';
import {initMatrixMode,isMatrixActive,enableMatrixMode,exitMatrixMode} from './matrix-mode.js';
import {legacyRoute} from './legacy-routes.js';
window.addEventListener('hashchange',()=>{const target=legacyRoute(location.hash);if(target)location.replace(target);});
const legacy=legacyRoute(location.hash);
if(legacy){location.replace(legacy);}else{init();}
async function init(){
 const $=selector=>document.querySelector(selector),main=$('#main'),page=document.body.dataset.page;
 function closeMenu(restore=false){const open=$('#menu-toggle').getAttribute('aria-expanded')==='true';$('#navigation').classList.remove('open');$('#menu-toggle').setAttribute('aria-expanded','false');if(open&&restore)$('#menu-toggle').focus();}
 $('.skip').onclick=event=>{event.preventDefault();main.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'});};
 document.addEventListener('pointerdown',event=>{if($('#menu-toggle').getAttribute('aria-expanded')==='true'&&!event.target.closest('.sidebar'))closeMenu();});
 $('#menu-toggle').onclick=()=>{const open=$('#menu-toggle').getAttribute('aria-expanded')!=='true';$('#menu-toggle').setAttribute('aria-expanded',String(open));$('#navigation').classList.toggle('open',open);};
 $('#sidebar-socials').innerHTML=sidebarContacts();$('#footer-webring').innerHTML=webring();
 const themeButton=$('#theme-button');
 const syncTheme=()=>{if(isMatrixActive()){themeButton.setAttribute('aria-label','Exit Matrix theme');themeButton.setAttribute('aria-pressed','true');return;}themeButton.setAttribute('aria-label',document.body.classList.contains('light-theme')?'Switch to dark theme':'Switch to light theme');themeButton.setAttribute('aria-pressed',String(document.body.classList.contains('light-theme')));};
 document.addEventListener('matrix-state-change',syncTheme);themeButton.onclick=()=>{if(isMatrixActive()){exitMatrixMode();return;}document.body.classList.toggle('light-theme');try{localStorage.setItem('portfolio-theme',document.body.classList.contains('light-theme')?'light':'dark');}catch{}syncTheme();};
 initSidebar();initPlayground();initMatrixMode();syncTheme();mountCF();
 window.addEventListener('pageshow',event=>{if(!event.persisted)return;try{document.body.classList.toggle('light-theme',localStorage.getItem('portfolio-theme')==='light');const stored=sessionStorage.getItem('aditya.matrix.session')==='1';if(stored&&!isMatrixActive())enableMatrixMode();else if(!stored&&isMatrixActive())exitMatrixMode();}catch{}syncTheme();closeMenu();});
 const sequence=['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];let step=0;
 document.addEventListener('keydown',event=>{if(event.key==='Escape')closeMenu(true);if($('#matrix-room')?.open||$('#engineering-diagram-dialog')?.open||event.target instanceof Element&&event.target.matches('input,textarea,select,[contenteditable=true]'))return;if(event.key==='`'){event.preventDefault();$('#terminal').open?$('#terminal').close():openTerminal();return;}const key=event.key.length===1?event.key.toLowerCase():event.key;if(key===sequence[step]){if(++step===sequence.length){step=0;openMatrix();}}else step=key===sequence[0]?1:0;});
 if(page==='home'){
  $('#wave').onclick=()=>{$('#wave-message').textContent='Hello there!';if(!matchMedia('(prefers-reduced-motion: reduce)').matches)$('#wave').animate([{transform:'rotate(0deg)'},{transform:'rotate(22deg)'},{transform:'rotate(-14deg)'},{transform:'rotate(18deg)'},{transform:'rotate(0deg)'}],{duration:650});};
 }
 if(page==='projects'){
  const [{projects},{card}]=await Promise.all([import('./content.js'),import('./personal-views.js')]);
  document.querySelectorAll('[data-filter]').forEach(button=>button.onclick=()=>{const filter=button.dataset.filter;document.querySelectorAll('[data-filter]').forEach(item=>item.setAttribute('aria-pressed',String(item===button)));const matching=projects.filter(project=>filter==='All'||project.category===filter);$('#project-grid').innerHTML=matching.map(p=>card(p,'h2')).join('');$('#filter-status').textContent=matching.length+' projects shown';});
 }
 if(page==='project'){const [labs,extras,engineering]=await Promise.all([import('./project-labs.js'),import('./project-extras.js'),import('./engineering-stories.js')]);labs.bindProjectLabs();extras.bindCaseExtras();engineering.bindEngineeringStories();}
 if(page==='cp'){const [fenwick,cp]=await Promise.all([import('./fenwick.js'),import('./cp-page.js')]);fenwick.bindFenwick();cp.bindCPPage();}
 if(page==='writing'||page==='article'){const writing=await import('./writing.js');writing.bindWriting();}
 if(page==='about'||page==='contact'){const personal=await import('./personal-pages.js');personal.bindPersonalPages();}
 if(!location.hash&&!matchMedia('(prefers-reduced-motion: reduce)').matches)main.animate([{opacity:.6,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:180,easing:'ease-out'});
 if(location.hash&&!location.hash.startsWith('#/')){
  const hash=location.hash,align=()=>Promise.resolve(document.fonts?.ready).then(()=>requestAnimationFrame(()=>{if(location.hash===hash)document.getElementById(hash.slice(1))?.scrollIntoView({behavior:'instant'});}));
  if(document.readyState==='complete')align();else window.addEventListener('load',align,{once:true});
 }
}
