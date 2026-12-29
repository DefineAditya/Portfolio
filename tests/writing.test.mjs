import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {functionalExample} from '../dist/functional-bit-model.js';
import {posts} from '../dist/posts-index.js';
const root=new URL('../',import.meta.url);
const read=name=>fs.readFileSync(new URL(name,root),'utf8');

test('functional calculator agrees with explicit updates at every boundary',()=>{
  for(const basis of ['constant','linear','square','fibonacci']){
    const fib=[0,1];for(let t=2;t<=8;t++)fib[t]=fib[t-1]+fib[t-2];
    const f=t=>basis==='constant'?1:basis==='linear'?t:basis==='square'?t*t:fib[t];
    for(let l=1;l<=8;l++)for(let r=l;r<=8;r++)for(let i=0;i<=8;i++)for(const c of [-3,0,2]){
      const model=functionalExample({basis,l,r,i,c});
      let expected=0;for(let t=l;t<=Math.min(r,i);t++)expected+=c*f(t);
      assert.equal(model.prefix,expected,JSON.stringify({basis,l,r,i,c}));
      assert.equal(model.naive,expected);
      assert.equal(model.events[1].position,r+1);
    }
  }
});

test('calculator rejects unsupported functions, fractions and invalid ranges',()=>{
  for(const options of [{basis:'unknown'},{l:0},{l:5,r:4},{r:9},{i:-1},{i:9},{c:10},{c:1.2},{r:NaN}])assert.throws(()=>functionalExample(options));
  assert.equal(functionalExample().prefix,27);
  assert.equal(functionalExample({basis:'fibonacci',l:3,r:6,c:2,i:8}).prefix,36);
});

test('article is complete static HTML with accessible math and clean metadata',()=>{
  assert.ok(posts.length>=1);
  const post=posts.find(post=>post.slug==='fenwick-range-generalization'),html=read('dist'+post.path+'.html');
  assert.equal((html.match(/<h1[ >]/g)||[]).length,1);
  const article=html.match(/<article class="writing-article"[\s\S]*?<\/article>/)[0];
  const body=article.split('<div class="article-body">')[1].split('<footer class="article-end">')[0].split('<section class="article-next"')[0];
  assert.equal((body.match(/<h2[ >]/g)||[]).length,post.sectionCount);
  assert.ok((html.match(/<math[ >]/g)||[]).length>100);
  assert.ok(!/tml-error|<!-- include:|<!-- interactive:|<!-- validation-report -->/.test(html));
  assert.ok(html.includes('<base href="/">'));
  const canonical=html.match(/<link rel="canonical" href="([^"]+)"/)[1];
  assert.ok(canonical.endsWith(post.path));
  assert.ok(read('dist/sitemap.xml').includes(canonical));
  const schema=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  assert.equal(schema['@type'],'BlogPosting');
  assert.equal(schema.url,canonical);assert.equal(schema.author.name,'Aditya Kumar');
  assert.ok(!html.includes('article-verification')&&!html.includes('Testing the idea instead of trusting the shape'));
  const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(new Set(ids).size,ids.length,'IDs must be unique for section links and controls');
  for(const match of html.matchAll(new RegExp('href="'+post.path+'#([^" ]+)"','g')))assert.ok(ids.includes(match[1]));
});

test('downloaded C++ examples match the verified sources',()=>{
  const report=JSON.parse(read('content/writing/fenwick-verification.json'));
  for(const [name,hash]of Object.entries(report.sourceHashes)){
    const content=read('content/writing/files/'+name).replaceAll('\r\n','\n');
    assert.equal(createHash('sha256').update(content).digest('hex'),hash);
    assert.equal(read('dist/writing/files/'+name).replaceAll('\r\n','\n'),content);
  }
});

test('preview serves the clean article route, MathML assets and source downloads',async()=>{
  const server=spawn(process.execPath,['scripts/preview.mjs'],{cwd:fileURLToPath(root),env:{...process.env,PORT:'4187'},stdio:['ignore','pipe','pipe'],windowsHide:true});
  try{
    await new Promise((resolve,reject)=>{server.once('error',reject);server.once('exit',code=>reject(Error('Preview exited: '+code)));server.stdout.once('data',resolve);});
    const response=await fetch('http://127.0.0.1:4187'+posts.find(post=>post.slug==='fenwick-range-generalization').path);
    assert.equal(response.status,200);assert.match(response.headers.get('content-type'),/text\/html/);
    assert.ok((await response.text()).includes('data-writing-article="fenwick-range-generalization"'));
    assert.equal((await fetch('http://127.0.0.1:4187'+posts[0].path,{method:'HEAD'})).status,200);
    assert.equal((await fetch('http://127.0.0.1:4187/assets/math/Temml.woff2')).status,200);
    assert.ok((await(await fetch('http://127.0.0.1:4187/writing/files/weighted-range-bit.hpp')).text()).includes('class FunctionalRangeSum'));
    assert.equal((await fetch('http://127.0.0.1:4187/writing/missing')).status,404);
    assert.equal((await fetch('http://127.0.0.1:4187'+posts[0].path,{method:'POST'})).status,405);
  }finally{server.kill();}
});
