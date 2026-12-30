import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {projects} from '../dist/content.js';
import {posts} from '../dist/posts-index.js';
import {legacyRoute} from '../dist/legacy-routes.js';
const root=new URL('../',import.meta.url),read=file=>fs.readFileSync(new URL(file,root),'utf8');
const routes=['/','/projects','/cp','/about','/writing','/now','/contact',...projects.map(p=>'/projects/'+p.id),...posts.map(p=>p.path)];
const htmlFor=route=>read('dist/'+(route==='/'?'index':route.slice(1))+'.html');
const main=html=>html.match(/<main id="main"[^>]*>([\s\S]*?)<\/main>/)[1];
test('all public routes have complete HTML, clean navigation and their own metadata',()=>{
 const titles=new Set(),hash=createHash('sha256').update(read('dist/site.css')).digest('hex').slice(0,12);
 for(const route of routes){const html=htmlFor(route),content=main(html),title=html.match(/<title>([^<]+)<\/title>/)[1],canonical=html.match(/<link rel="canonical" href="([^"]+)"/)[1];
  assert.equal((content.match(/<h1[ >]/g)||[]).length,1,route);assert.ok(content.length>200,route);assert.equal(new URL(canonical).pathname,route);
  assert.ok(!titles.has(title),'Distinct page titles: '+route);titles.add(title);
  assert.ok(html.includes('property="og:url" content="'+canonical+'"'));assert.ok(html.includes('site.css?v='+hash));
  assert.ok(!/href=["']\/?#\//.test(html),'No hash navigation: '+route);
  const nav=html.match(/<nav id="navigation"[\s\S]*?<\/nav>/)[0];assert.equal((nav.match(/aria-current="page"/g)||[]).length,route==='/now'?0:1,route);
  assert.ok(read('dist/sitemap.xml').includes(canonical),route);
 }
});
test('homepage leads with credentials and concrete work, while extras stay in the sidebar',()=>{
 const html=htmlFor('/'),content=main(html),hero=content.split('</section>')[0];
 for(const phrase of ['Expert','1681','IIT Guwahati','C++','transaction-control RTL'])assert.ok(hero.includes(phrase),phrase);
 assert.ok(!/playground-invite|data-open-terminal|data-open-matrix|enjoy figuring things out|SQI <strong>93\.9|expected Add/.test(content));
 assert.ok(html.match(/<nav id="navigation"[\s\S]*data-open-terminal[\s\S]*<\/nav>/));
 assert.ok(content.includes('href="/now"'));
});
test('no-JavaScript stats show known values and hide missing values without dashes',()=>{
 for(const route of ['/','/cp']){const html=htmlFor(route);assert.ok(html.includes('data-cf="rating">1681'));assert.ok(html.includes('data-cf="solved">670'));
  for(const key of ['currentStreak','contests'])assert.match(html,new RegExp('<div[^>]*data-cf-tile="'+key+'"[^>]* hidden>'));
  assert.ok(!/data-cf="(?:currentStreak|streak|contests)">—/.test(html));
 }
});
test('CCW scope and usage are explicit, and FPGA leads with board verification',()=>{
 const ccw=main(htmlFor('/projects/ccw')),fpga=main(htmlFor('/projects/fpga'));
 for(const phrase of ['100+ internal club members','atomic Redis Lua arbitration','room-result reconciliation','bracket progression'])assert.ok(ccw.includes(phrase),phrase);
 assert.ok(fpga.includes('all 53 RAM readbacks matched'));assert.ok(!htmlFor('/').includes('140 ns · expected'));
 for(const project of projects)assert.ok(project.outcome&&project.outcomeTitle&&project.cardRole);
});
test('now page has the requested learning stages and is linked from home and About',()=>{
 const now=main(htmlFor('/now'));for(const phrase of ['Fenwick trees and segment trees','Low-level C++','Systems foundations','about to start'])assert.ok(now.includes(phrase),phrase);
 for(const route of ['/','/about'])assert.ok(main(htmlFor(route)).includes('href="/now"'));
});
test('old hash bookmarks map only to known local pages',()=>{
 for(const route of ['/','/projects','/projects/ccw','/cp','/about','/writing','/now','/contact'])assert.equal(legacyRoute('#'+route),route);
 for(const hash of ['#topic','#//example.com','#/unknown','#/projects/not-a-project'])assert.equal(legacyRoute(hash),null);
});
test('preview serves nested clean paths, trailing slash redirects and a real 404',async()=>{
 const server=spawn(process.execPath,['scripts/preview.mjs'],{cwd:fileURLToPath(root),env:{...process.env,PORT:'4186'},stdio:['ignore','pipe','pipe'],windowsHide:true});
 try{await new Promise((resolve,reject)=>{server.once('error',reject);server.once('exit',code=>reject(Error('Preview exited '+code)));server.stdout.once('data',resolve);});
  for(const route of routes){const response=await fetch('http://127.0.0.1:4186'+route);assert.equal(response.status,200,route);assert.ok((await response.text()).includes('<h1'),route);}
  const redirect=await fetch('http://127.0.0.1:4186/projects/ccw/',{redirect:'manual'});assert.equal(redirect.status,308);assert.equal(redirect.headers.get('location'),'/projects/ccw');
  const missing=await fetch('http://127.0.0.1:4186/does-not-exist');assert.equal(missing.status,404);assert.ok((await missing.text()).includes('Page not found'));
 }finally{server.kill();}
});
