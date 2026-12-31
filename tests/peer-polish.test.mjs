import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {renderWritingFeed,validateWritingDates} from '../scripts/writing-feed.mjs';
import {projects} from '../dist/content.js';
import {posts} from '../dist/posts-index.js';
import {caseStudyDetails,engineeringSources} from '../dist/case-study-details.js';
import {relatedWork} from '../dist/related-work.js';
const read=file=>fs.readFileSync(new URL('../'+file,import.meta.url),'utf8');
test('RSS preserves canonical identities, dates and escaped content without changing post order',()=>{
 const input=[{slug:'old',title:'A < B & "C"',description:'Arrays & trees < notes',path:'/writing/old',tags:['C++','A&B'],publishedAt:'2026-01-02',updatedAt:'2026-02-03'},{slug:'new',title:'New',description:'Later',path:'/writing/new',tags:[],publishedAt:'2026-02-01'}],before=JSON.stringify(input),feed=renderWritingFeed({origin:'https://portfolio.example',posts:input});
 assert.equal(JSON.stringify(input),before);assert.ok(feed.indexOf('<title>New</title>')<feed.indexOf('A &lt; B &amp; &quot;C&quot;'));
 assert.ok(feed.includes('<guid isPermaLink="true">https://portfolio.example/writing/old</guid>'));
 assert.ok(feed.includes('<category>A&amp;B</category>'));assert.ok(feed.includes('Arrays &amp; trees &lt; notes'));
 assert.ok(feed.includes('<pubDate>Fri, 02 Jan 2026 00:00:00 GMT</pubDate>'));
 assert.ok(feed.includes('<lastBuildDate>Tue, 03 Feb 2026 00:00:00 GMT</lastBuildDate>'));assert.ok(!feed.includes('<script'));
});
test('date validation rejects impossible dates and updates before publication, while undated drafts stay undated',()=>{
 for(const p of [{publishedAt:'2026-02-30'},{publishedAt:'2026-2-01'},{publishedAt:'not-a-date'},{publishedAt:'2026-02-01',updatedAt:'2026-01-01'},{updatedAt:'2026-13-01'}])assert.throws(()=>validateWritingDates({slug:'example',...p}),/date/i);
 assert.doesNotThrow(()=>validateWritingDates({publishedAt:'2024-02-29',updatedAt:'2024-03-01'}));
 const feed=renderWritingFeed({origin:'https://portfolio.example',posts:[{title:'Undated',path:'/writing/undated',description:'Notes',tags:[]}]});assert.ok(!feed.includes('<pubDate>')&&!feed.includes('<lastBuildDate>'));
});
test('publication and update dates agree across article, index, discovery metadata and RSS',()=>{
 const post=posts.find(p=>p.slug==='fenwick-range-generalization'),article=read('dist'+post.path+'.html'),listing=read('dist/writing.html'),feed=read('dist/feed.xml');
 assert.equal(post.publishedAt,'2026-12-29');assert.equal(post.updatedAt,'2026-12-31');
 assert.ok(article.includes('"datePublished":"'+post.publishedAt+'"')&&article.includes('"dateModified":"'+post.updatedAt+'"'));
 assert.ok(article.includes('datetime="'+post.updatedAt+'"')&&listing.includes('datetime="'+post.publishedAt+'"'));
 assert.ok(article.includes('application/rss+xml')&&listing.includes('href="/feed.xml"'));
 assert.ok(feed.includes(post.path)&&feed.includes('Thu, 31 Dec 2026'));
});
test('case-study extensions keep project data intact and distinguish personal ownership from current team implementation',()=>{
 const before=JSON.stringify(projects),ccw=caseStudyDetails(projects.find(p=>p.id==='ccw')),fpga=caseStudyDetails(projects.find(p=>p.id==='fpga'));
 assert.ok(ccw.context.includes('Stage 6A')&&ccw.context.includes('100+ internal club members'));
 assert.ok(ccw.contribution.some(p=>p.includes('parallel'))&&ccw.contribution.some(p=>p.includes('history persistence')));
 assert.ok(fpga.context.includes('transaction-control RTL')&&fpga.deepDive.some(p=>p.text.includes('not an atomic snapshot')));
 assert.ok(engineeringSources.fpga.controller.includes('/blob/d36ddce6db7b1aa77868d21804cc557664a7dced/'));
 assert.ok(engineeringSources.ccw.runtime.includes('/blob/a8a30a761c1931e9433e39f4f8112c40bafc4556/'));
 assert.equal(JSON.stringify(projects),before);
});
test('curated project continuations have real targets, no self-links and a relevant article where available',()=>{
 const paths=new Set([...projects.map(p=>'/projects/'+p.id),...posts.map(p=>p.path)]);
 for(const project of projects){const html=relatedWork(project),hrefs=[...html.matchAll(/href="([^"]+)"/g)].map(m=>m[1]);assert.ok(hrefs.length>=1&&hrefs.length<=2);for(const href of hrefs){assert.ok(paths.has(href),href);assert.notEqual(href,'/projects/'+project.id);}}
 assert.ok(relatedWork(projects.find(p=>p.id==='cf-deep-practice')).includes('/writing/fenwick-range-generalization'));
});
