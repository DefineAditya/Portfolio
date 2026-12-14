import {icon} from './vendor/icons.js';
import {createBoard,flipBit,solveBoard,MOVE_LIMIT} from './binary-game.js';
import {enableMatrixMode,exitMatrixMode,isMatrixActive,matrixNotice} from './matrix-mode.js';

export function openMatrix(){
 if(document.querySelector('#matrix-room')?.open)return;
 const opener=document.activeElement,dialog=document.createElement('dialog'),motion=matchMedia('(prefers-reduced-motion: reduce)');
 dialog.id='matrix-room';dialog.className='matrix-domain matrix-fullscreen';dialog.setAttribute('aria-labelledby','matrix-title');
 function setPortalOrigin(x,y){const px=Math.max(0,Math.min(innerWidth,x)),py=Math.max(0,Math.min(innerHeight,y));dialog.style.setProperty('--portal-x',px+'px');dialog.style.setProperty('--portal-y',py+'px');dialog.style.setProperty('--portal-reach',Math.ceil(Math.max(Math.hypot(px,py),Math.hypot(innerWidth-px,py),Math.hypot(px,innerHeight-py),Math.hypot(innerWidth-px,innerHeight-py)))+24+'px');}
 const origin=opener?.getBoundingClientRect?.();setPortalOrigin(origin?origin.left+origin.width/2:innerWidth/2,origin?origin.top+origin.height/2:innerHeight/2);
 document.body.append(dialog);document.documentElement.classList.add('matrix-is-open');
 const $=s=>dialog.querySelector(s);let closing=false,transitionTimer,observer,fitBoard=()=>{},lastBoardSize=0,finishTransition=()=>{};
 function shell(content,active=false){
  observer?.disconnect();dialog.classList.remove('matrix-leaving','matrix-out-win','matrix-out-loss','matrix-focus-complete');
  dialog.innerHTML=`<div class="matrix-surface"><div class="matrix-top"><span>${icon('command')} MATRIX / ZERO STATE</span><button id="matrix-close" aria-label="${active?'Exit Matrix mode':'Leave Matrix game'}">${icon('x')} ${active?'Exit Matrix':'Close'}</button></div>${content}</div><div class="matrix-portal-rings" aria-hidden="true"><i class="matrix-focus-wave"></i><i class="matrix-focus-wave"></i><i class="matrix-focus-wave"></i></div>`;
  $('#matrix-close').onclick=()=>leave(active?'exit':'cancel');
 }
 function leave(result){
  if(closing)return;closing=true;
  if(result==='win')enableMatrixMode();else if(result==='loss'||result==='exit'||result==='cancel')exitMatrixMode();
  const board=$('.binary-board')?.getBoundingClientRect();setPortalOrigin(board?board.left+board.width/2:innerWidth/2,board?board.top+board.height/2:innerHeight/2);dialog.classList.remove('matrix-focus-complete');
  dialog.querySelectorAll('button').forEach(b=>b.disabled=true);
  if(result==='win')$('#matrix-game-status').textContent='Zero state reached.';
  if(result==='loss')$('#matrix-game-status').textContent='Out of moves.';
  dialog.classList.add('matrix-leaving',result==='win'?'matrix-out-win':result==='loss'?'matrix-out-loss':'matrix-out-cancel');
  finishTransition=()=>{
   if(!dialog.open)return;clearTimeout(transitionTimer);dialog.close();
   if(result==='win')matrixNotice(motion.matches?'Matrix unlocked: dark editor theme enabled. Motion effects remain off.':'Matrix unlocked: dark editor theme and binary cursor trail enabled for this session.','success');
   else if(result==='loss')matrixNotice('Out of moves. Back to the portfolio.','info');
  };transitionTimer=setTimeout(finishTransition,motion.matches?0:result==='win'?1300:1150);
 }
 function controls(){
  shell(`<div class="matrix-control"><span class="matrix-kicker">Matrix session</span><h2 id="matrix-title">You’re inside.</h2><p>Your editor theme is active for this tab. Continue browsing, try another grid, or restore your previous theme.</p><div class="actions"><button id="matrix-return" class="matrix-primary">Continue browsing</button><button id="matrix-again" class="matrix-secondary">Play again</button><button id="matrix-exit" class="matrix-secondary">Exit Matrix</button></div></div>`,true);
  $('#matrix-return').onclick=()=>leave('resume');$('#matrix-exit').onclick=()=>leave('exit');$('#matrix-again').onclick=()=>{exitMatrixMode();game();fitBoard();};
 }
 function game(){
  let board=createBoard(),moves=0,focusIndex=0;lastBoardSize=0;
  shell(`<div class="matrix-screen"><header class="matrix-game-heading"><h2 id="matrix-title">Zero state.</h2><p>Flip a bit and its neighbors. Turn every <b>1</b> into <b>0</b> in <b>${MOVE_LIMIT} moves.</b></p></header><div class="matrix-arena"><div class="matrix-scoreboard"><span><strong id="matrix-moves">${MOVE_LIMIT}</strong><small>moves left</small></span><span><strong id="matrix-lit"></strong><small>bits on</small></span></div><div class="binary-board" role="group" aria-label="Four by four binary puzzle" aria-describedby="matrix-key-help">${Array.from({length:16},(_,i)=>`<button data-bit="${i}" tabindex="${i===0?0:-1}"><span></span></button>`).join('')}</div></div><footer class="matrix-game-footer"><div><button id="matrix-hint" class="matrix-secondary">${icon('sparkles')} Hint</button><p id="matrix-game-status" role="status">Flip any bit to begin.</p></div><p class="matrix-key-hint" id="matrix-key-help">Arrows move · Enter flips · Hint helps</p></footer></div>`);
  const buttons=[...dialog.querySelectorAll('[data-bit]')];
  fitBoard=()=>{const arena=$('.matrix-arena'),grid=$('.binary-board'),stats=$('.matrix-scoreboard');if(!arena||!grid)return;const area=arena.getBoundingClientRect(),gap=parseFloat(getComputedStyle(arena).gap)||10;const side=Math.floor(Math.min(area.width-10,area.height-stats.getBoundingClientRect().height-gap-10,430));if(side>0&&side!==lastBoardSize){lastBoardSize=side;grid.style.setProperty('--board-side',`${side}px`);grid.style.setProperty('--bit-gap',side<240?'6px':'9px');}};
  observer=new ResizeObserver(fitBoard);observer.observe($('.matrix-arena'));observer.observe($('.matrix-scoreboard'));
  function paint(){buttons.forEach((b,i)=>{b.classList.toggle('bit-on',!!board[i]);b.classList.remove('bit-hint');b.querySelector('span').textContent=board[i];b.setAttribute('aria-label',`Row ${Math.floor(i/4)+1}, column ${i%4+1}: ${board[i]}. Flip this bit and its neighbors.`);b.tabIndex=i===focusIndex?0:-1;});$('#matrix-moves').textContent=MOVE_LIMIT-moves;$('#matrix-lit').textContent=board.reduce((a,b)=>a+b,0);}
  buttons.forEach((b,i)=>{
   b.onclick=()=>{if(closing)return;focusIndex=i;board=flipBit(board,i);moves++;paint();if(board.every(v=>!v))leave('win');else if(moves>=MOVE_LIMIT)leave('loss');else $('#matrix-game-status').textContent=`${board.reduce((a,b)=>a+b,0)} bits on · ${MOVE_LIMIT-moves} moves left.`;};
   b.onkeydown=e=>{if(closing)return;let next=i;const row=Math.floor(i/4),col=i%4;if(e.key==='ArrowLeft')next=row*4+Math.max(0,col-1);else if(e.key==='ArrowRight')next=row*4+Math.min(3,col+1);else if(e.key==='ArrowUp')next=Math.max(0,row-1)*4+col;else if(e.key==='ArrowDown')next=Math.min(3,row+1)*4+col;else if(e.key==='Home')next=e.ctrlKey?0:row*4;else if(e.key==='End')next=e.ctrlKey?15:row*4+3;else return;e.preventDefault();focusIndex=next;buttons.forEach((x,j)=>x.tabIndex=j===next?0:-1);buttons[next].focus();};
  });
  $('#matrix-hint').onclick=()=>{if(closing)return;const next=solveBoard(board)?.[0];if(next===undefined)return;buttons.forEach(b=>b.classList.remove('bit-hint'));buttons[next].classList.add('bit-hint');focusIndex=next;buttons.forEach((b,i)=>b.tabIndex=i===next?0:-1);$('#matrix-game-status').textContent=`Hint: row ${Math.floor(next/4)+1}, column ${next%4+1}.`;buttons[next].focus();};paint();
 }
 dialog.addEventListener('animationend',e=>{if(e.animationName==='matrix-open-aperture'&&!closing)dialog.classList.add('matrix-entered');if(e.target.matches('.matrix-focus-wave:last-child')){if(e.animationName==='matrix-focus-open'&&!closing)dialog.classList.add('matrix-focus-complete');if(e.animationName==='matrix-focus-close'&&closing)finishTransition();}});
 if(isMatrixActive())controls();else game();dialog.showModal();if(motion.matches)dialog.classList.add('matrix-entered');fitBoard();$('#matrix-close').focus();
 const resize=()=>fitBoard();window.addEventListener('resize',resize);window.visualViewport?.addEventListener('resize',resize);
 dialog.addEventListener('cancel',e=>{e.preventDefault();leave(isMatrixActive()?'exit':'cancel');});
 dialog.addEventListener('close',()=>{clearTimeout(transitionTimer);observer?.disconnect();window.removeEventListener('resize',resize);window.visualViewport?.removeEventListener('resize',resize);document.documentElement.classList.remove('matrix-is-open');dialog.remove();if(opener?.isConnected)opener.focus();},{once:true});
}
