import {icon} from './vendor/icons.js';

export function initSidebar(){
 const sidebar=document.querySelector('.sidebar');if(!sidebar)return;
 const desktop=matchMedia('(min-width: 761px)');let retracted=false;
 try{retracted=localStorage.getItem('portfolio-sidebar')==='retracted';}catch{}
 sidebar.id='site-sidebar';
 const button=document.createElement('button');button.id='sidebar-toggle';button.type='button';button.setAttribute('aria-controls',sidebar.id);button.innerHTML=icon('chevron-right');
 sidebar.after(button);
 const position=()=>{
  if(!desktop.matches)return;
  const control=document.querySelector('#theme-button').getBoundingClientRect();
  button.style.top=Math.max(8,control.top+sidebar.scrollTop+(control.height-button.offsetHeight)/2)+'px';
  button.style.left=(retracted?8:sidebar.offsetLeft+sidebar.getBoundingClientRect().width+8)+'px';
 };
 const sync=()=>{const hidden=retracted&&desktop.matches;document.body.classList.toggle('sidebar-retracted',retracted);sidebar.inert=hidden;sidebar.setAttribute('aria-hidden',String(hidden));button.setAttribute('aria-expanded',String(!hidden));const label=hidden?'Show sidebar':'Hide sidebar';button.setAttribute('aria-label',label);button.title=label;position();window.dispatchEvent(new Event('portfolio-layout-change'));};
 button.onclick=()=>{retracted=!retracted;try{localStorage.setItem('portfolio-sidebar',retracted?'retracted':'expanded');}catch{}sync();};
 window.addEventListener('resize',position);const observer=new ResizeObserver(position);observer.observe(sidebar);observer.observe(sidebar.querySelector('.sidebar-brand'));
 window.addEventListener('pageshow',event=>{if(event.persisted){try{retracted=localStorage.getItem('portfolio-sidebar')==='retracted';}catch{}sync();}});
 desktop.addEventListener('change',sync);document.body.classList.add('sidebar-enabled');sync();
}
