import {icon} from './vendor/icons.js';

export function initSidebar(){
 const sidebar=document.querySelector('.sidebar');if(!sidebar)return;
 const desktop=matchMedia('(min-width: 761px)');let retracted=false;
 try{retracted=localStorage.getItem('portfolio-sidebar')==='retracted';}catch{}
 sidebar.id='site-sidebar';
 const button=document.createElement('button');button.id='sidebar-toggle';button.type='button';button.setAttribute('aria-controls',sidebar.id);button.innerHTML=icon('chevron-right');
 sidebar.after(button);
 const sync=()=>{const hidden=retracted&&desktop.matches;document.body.classList.toggle('sidebar-retracted',retracted);sidebar.inert=hidden;sidebar.setAttribute('aria-hidden',String(hidden));button.setAttribute('aria-expanded',String(!hidden));const label=hidden?'Show sidebar':'Hide sidebar';button.setAttribute('aria-label',label);button.title=label;window.dispatchEvent(new Event('portfolio-layout-change'));};
 button.onclick=()=>{retracted=!retracted;try{localStorage.setItem('portfolio-sidebar',retracted?'retracted':'expanded');}catch{}sync();};
 desktop.addEventListener('change',sync);document.body.classList.add('sidebar-enabled');sync();
}
