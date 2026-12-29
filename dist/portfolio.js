import {projectLab,projectProof,bindProjectLabs} from './project-labs.js';
import {mountCF} from './cf-live.js';
import {bindFenwick} from './fenwick.js';
import {bindCPPage} from './cp-page.js';
import {bindWriting} from './writing.js';
import {initSidebar} from './sidebar-controls.js';
import {initPlayground,bindPlaygroundLinks,openTerminal,openMatrix} from './playground.js';
import {home,work,cp,about,writing,contact,card,heading,bindPersonal} from './personal-views.js';
import {projects} from './content.js';
import {sidebarContacts,webring} from './social-links.js';
import {initMatrixMode,isMatrixActive,exitMatrixMode} from './matrix-mode.js';
import {caseExtras,bindCaseExtras} from './project-extras.js';
const $=s=>document.querySelector(s);
const external=(url,label,cls='text-link')=>`<a class="${cls}" href="${url}" target="_blank" rel="noopener">${label}<span class="sr-only"> (opens in a new tab)</span></a>`;
const contactCTA=()=>`<p class="project-contact">Want to ask me about this project? <a href="mailto:kumaraditya847107@gmail.com">Email me</a>.</p>`;
const tags=p=>`<div class="tags">${p.stack.map(s=>`<span>${s}</span>`).join('')}</div>`;
function projectPage(id){const p=projects.find(p=>p.id===id);if(!p)return notFound();return `<a class="back-link" href="#/projects">All projects</a>${heading(p.kind,p.name,p.intro)}<div class="project-meta"><p>${p.role}</p><span>${p.date}</span></div>${tags(p)}<div class="case-actions">${external(p.repo,'View source','button primary')}${p.live?external(p.live,'Open live project','button secondary'):''}</div>${projectProof(p)}<section class="project-overview"><h2>About this project</h2><p>${p.context}</p></section>${id==='fleet'?'':projectLab(p)}<div class="case-layout"><article><section class="case-section"><h2>What I worked on</h2><ul>${p.contribution.map(x=>`<li>${x}</li>`).join('')}</ul></section><section class="case-section"><h2>${p.validationHeading||'Tests and results'}</h2><ul>${p.validation.map(x=>`<li>${x}</li>`).join('')}</ul></section></article><aside class="evidence-card"><span class="eyebrow">AT A GLANCE</span><strong>${p.metric}</strong><p>${p.metricNote}</p><small></small>${external(p.repo,'Source code')}</aside></div>${id==='fpga'?'':`<section class="architecture"><h2>The workflow</h2><div class="workflow">${p.diagram.map(s=>`<span>${s}</span>`).join('')}</div></section>`}${caseExtras(p)}${id==='fleet'?projectLab(p):''}<div class="case-source"><p>More details are in the linked source code and my résumé.</p><a href="aditya-kumar-resume.pdf" target="_blank" rel="noopener">My résumé</a></div>${contactCTA()}`;}
function notFound(){return `${heading('','Page not found','The link may be out of date. You can return to the homepage or choose a page from the navigation.')}<a class="button primary" href="#/">Go to overview</a>`;}
const main=$('#main');const articleHTML=document.body.dataset.articleSlug?main.innerHTML:null;let first=true;let cleanupPage=()=>{};
function alignArticleAnchor(){
 const hash=location.hash;
 const align=()=>Promise.resolve(document.fonts?.ready).then(()=>requestAnimationFrame(()=>{if(location.hash===hash)document.getElementById(hash.slice(1))?.scrollIntoView({behavior:'instant'});}));
 if(document.readyState==='complete')align();else window.addEventListener('load',align,{once:true});
}
function render(){cleanupPage();if(articleHTML&&location.hash.startsWith('#/')){location.replace('/'+location.hash);return;}const articleView=!!articleHTML;const route=articleView?'writing':(location.hash.replace(/^#\/?/,'')||'');const [page,id,...extra]=route.split('/');const pages={'':home,projects:()=>id?projectPage(id):work(),cp,about,writing,contact};const valid=extra.length===0&&(!id||(page==='projects'&&projects.some(p=>p.id===id)));if(articleView){if(!main.querySelector('[data-writing-article]'))main.innerHTML=articleHTML;}else main.innerHTML=(valid&&pages[page]?pages[page]:notFound)();const titles={'':'C++ & Software Engineering',projects:id?(projects.find(p=>p.id===id)?.name||'Project'):'Engineering Projects',cp:'C++ & Competitive Programming',about:'About',writing:'Writing',contact:'Contact'};document.title=articleView?document.body.dataset.articleTitle+' | Aditya Kumar':`Aditya Kumar | ${valid?(titles[page]||'Page not found'):'Page not found'}`;document.querySelectorAll('#navigation a').forEach(a=>{const active=a.hash===(page?`#/${page}`:'#/');a.toggleAttribute('aria-current',active);if(active)a.setAttribute('aria-current','page')});closeMenu();if(!articleView||!location.hash)window.scrollTo({top:0,behavior:'instant'});if(!first)main.focus({preventScroll:true});first=false;if(!(articleView&&location.hash)&&!matchMedia('(prefers-reduced-motion: reduce)').matches)main.animate([{opacity:.4,transform:'translateY(8px)'},{opacity:1,transform:'translateY(0)'}],{duration:220,easing:'ease-out'});bindPage();if(articleView&&location.hash)alignArticleAnchor();}
window.addEventListener('hashchange',()=>{if(articleHTML&&!location.hash.startsWith('#/')&&main.querySelector('[data-writing-article]'))return;render();});
function bindPage(){const stopFenwick=bindFenwick();const stopCF=mountCF();const stopCP=bindCPPage();const stopWriting=bindWriting();bindPlaygroundLinks();bindPersonal();bindCaseExtras();const stopLabs=bindProjectLabs();cleanupPage=()=>{stopFenwick?.();stopCF?.();stopCP?.();stopWriting?.();stopLabs?.();};document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{const f=b.dataset.filter;document.querySelectorAll('[data-filter]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));const list=projects.filter(p=>f==='All'||p.category===f);$('#project-grid').innerHTML=list.map(card).join('');$('#filter-status').textContent=`${list.length} projects shown`;});if($('#copy-email'))$('#copy-email').onclick=async()=>{try{await navigator.clipboard.writeText('kumaraditya847107@gmail.com');$('#copy-status').textContent='Email copied.'}catch{$('#copy-status').textContent='Select the email address above to copy it, or use Email me.'}};}
function closeMenu(restoreFocus=false){const open=$('#menu-toggle').getAttribute('aria-expanded')==='true';$('#navigation').classList.remove('open');$('#menu-toggle').setAttribute('aria-expanded','false');if(open&&restoreFocus)$('#menu-toggle').focus();}
document.querySelector('.skip').onclick=e=>{e.preventDefault();main.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'});};
document.addEventListener('pointerdown',e=>{if($('#menu-toggle').getAttribute('aria-expanded')==='true'&&!e.target.closest('.sidebar'))closeMenu();});
$('#menu-toggle').onclick=()=>{const open=$('#menu-toggle').getAttribute('aria-expanded')!=='true';$('#menu-toggle').setAttribute('aria-expanded',String(open));$('#navigation').classList.toggle('open',open);};
function matrix(){openMatrix();}
const sequence=['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];let step=0;document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu(true);if(document.querySelector('#matrix-room')?.open)return;if(e.target instanceof Element&&e.target.matches('input,textarea,select,[contenteditable=true]'))return;if(e.key==='`'){e.preventDefault();$('#terminal').open?$('#terminal').close():openTerminal();return;}const key=e.key.length===1?e.key.toLowerCase():e.key;if(key===sequence[step]){step++;if(step===sequence.length){step=0;matrix()}}else step=key===sequence[0]?1:0;});
document.querySelector('#sidebar-socials').innerHTML=sidebarContacts();
document.querySelector('#footer-webring').innerHTML=webring();
const themeButton=document.querySelector('#theme-button');
try{if(localStorage.getItem('portfolio-theme')==='light')document.body.classList.add('light-theme');}catch{}
function syncTheme(){if(isMatrixActive()){themeButton.setAttribute('aria-label','Exit Matrix theme');themeButton.setAttribute('aria-pressed','true');return;}themeButton.setAttribute('aria-label',document.body.classList.contains('light-theme')?'Switch to dark theme':'Switch to light theme');themeButton.setAttribute('aria-pressed',String(document.body.classList.contains('light-theme')));}
document.addEventListener('matrix-state-change',syncTheme);syncTheme();themeButton.onclick=()=>{if(isMatrixActive()){exitMatrixMode();return;}document.body.classList.toggle('light-theme');try{localStorage.setItem('portfolio-theme',document.body.classList.contains('light-theme')?'light':'dark')}catch{}syncTheme();};

initSidebar();
initPlayground();
initMatrixMode();
render();

