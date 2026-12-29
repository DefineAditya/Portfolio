import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {posts} from '../dist/posts-index.js';
import {prepareWriting,publishWriting} from '../scripts/writing-build.mjs';
import {writingKeywords,filterWriting,newestPosts,relatedPosts,relatedWriting,writingCard} from '../dist/writing-shared.js';
const post=(slug,tags,publishedAt)=>({slug,tags,publishedAt,path:'/writing/'+slug,title:slug,description:'Example notes',readingMinutes:4});

test('keywords deduplicate case and match complete tags, including C++',()=>{
 const posts=[post('cpp',['C++','Trees']),post('systems',['systems','trees']),post('c',['C'])];
 assert.deepEqual(writingKeywords(posts),['C++','Trees','systems','C']);
 assert.deepEqual(filterWriting(posts,' c++ ').map(p=>p.slug),['cpp']);
 assert.deepEqual(filterWriting(posts,'TREES').map(p=>p.slug),['cpp','systems']);
 assert.equal(filterWriting(posts,'missing').length,0);
 assert.equal(filterWriting(posts).length,3);
});
test('recency uses supplied dates and preserves metadata order for undated posts',()=>{
 const posts=Object.freeze([post('undated-a',[]),post('older',[],'2025-01-01'),post('newer',[],'2026-10-31'),post('undated-b',[])]);
 assert.deepEqual(newestPosts(posts).map(p=>p.slug),['newer','older','undated-a','undated-b']);
 assert.equal(posts[0].slug,'undated-a');
});
test('recommendations prioritize shared keywords, then recency, and exclude this post',()=>{
 const current=post('current',['C++','Trees']);
 const older=post('older',['trees'],'2025-01-01'),newer=post('newer',['Trees'],'2026-01-01'),unrelated=post('recent-unrelated',['Linux'],'2026-10-31');
 const all=[current,unrelated,older,newer,newer];
 assert.deepEqual(relatedPosts(current,all).map(p=>p.slug),['newer','older']);
 assert.deepEqual(relatedPosts(current,all,3).map(p=>p.slug),['newer','older','recent-unrelated']);
 assert.deepEqual(relatedPosts(current,all,0),[]);
});
test('recommendations handle a single article and new posts without inventing entries',()=>{
 const current=post('current',['C++']);
 assert.equal(relatedWriting(current,[current]),'');
 const next=post('next',['C++']),html=relatedWriting(current,[current,next]);
 assert.ok(html.includes('Read next')&&html.includes('href="/writing/next"'));
 assert.ok(!html.includes('href="/writing/current"'));
 assert.equal((html.match(/class="writing-entry /g)||[]).length,1);
 const escaped=writingCard({...next,title:'<script>',description:'a & b'});
 assert.ok(escaped.includes('&lt;script&gt;')&&escaped.includes('a &amp; b'));
});
test('homepage highlights the real article in static HTML and headings have direct links',()=>{
 const root=new URL('../',import.meta.url),home=fs.readFileSync(new URL('dist/index.html',root),'utf8'),article=fs.readFileSync(new URL('dist/writing/fenwick-range-generalization.html',root),'utf8');
 assert.ok(home.includes('id="home-writing-title"'));
 assert.ok(home.indexOf('class="home-writing"')<home.indexOf('class="home-projects"'));
 assert.ok(home.includes('href="/writing/fenwick-range-generalization"'));
 const links=[...article.matchAll(/class="heading-permalink" href="([^"]+)"/g)];
 assert.ok(links.length>=15);
 for(const [,href]of links){assert.ok(href.startsWith('/writing/fenwick-range-generalization#'));assert.ok(article.includes('id="'+href.split('#')[1]+'"'));}
 assert.equal(article.includes('class="article-next"'),posts.some(post=>post.slug!=='fenwick-range-generalization'));
});
test('adding a second post builds reciprocal recommendations and dated article metadata',()=>{
 const base=fs.realpathSync(os.tmpdir()),root=fs.mkdtempSync(path.join(base,'portfolio-writing-test-'));
 try{
  const actual=new URL('../',import.meta.url);
  for(const dir of ['content/writing/files','node_modules/temml/dist','dist'])fs.mkdirSync(path.join(root,dir),{recursive:true});
  for(const name of ['Temml-Local.css','Temml.woff2'])fs.copyFileSync(new URL('node_modules/temml/dist/'+name,actual),path.join(root,'node_modules/temml/dist',name));
  fs.copyFileSync(new URL('node_modules/temml/LICENSE',actual),path.join(root,'node_modules/temml/LICENSE'));
  const entries=[{...post('first',['Trees'],'2026-01-01'),source:'first.md'},{...post('second',['Trees'],'2026-02-01'),source:'second.md'}];
  fs.writeFileSync(path.join(root,'content/writing/posts.json'),JSON.stringify(entries));
  fs.writeFileSync(path.join(root,'content/writing/fenwick-verification.json'),JSON.stringify({sourceHashes:{}}));
  for(const entry of entries)fs.writeFileSync(path.join(root,'content/writing',entry.source),'An example for an isolated build test.\n\n## Topic\n\nSome notes.');
  const articles=prepareWriting({root});
  assert.equal(articles.length,2);
  assert.ok(articles[0].html.includes('class="article-next"')&&articles[0].html.includes('href="/writing/second"'));
  assert.ok(articles[1].html.includes('href="/writing/first"'));
  const shell='<html><head><title>Example</title><link rel="canonical" href="https://portfolio.example/"><script type="application/ld+json">{}</script></head><body><main id="main" tabindex="-1"></main></body></html>';
  publishWriting({root,origin:'https://portfolio.example',shell,articles});
  const html=fs.readFileSync(path.join(root,'dist/writing/second.html'),'utf8');
  assert.ok(html.includes('"datePublished":"2026-02-01"'));
  assert.ok(html.includes('class="heading-permalink" href="/writing/second#topic"'));
 }finally{
  const resolved=fs.realpathSync(root);if(!resolved.startsWith(base+path.sep)||!path.basename(resolved).startsWith('portfolio-writing-test-'))throw Error('Unexpected temporary test path');fs.rmSync(resolved,{recursive:true,force:true});
 }
});
