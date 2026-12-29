import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {Marked,Renderer} from 'marked';
import temml from 'temml';
import {explorerView} from '../dist/functional-bit-model.js';
import {relatedWriting} from '../dist/writing-shared.js';
const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const hash=file=>createHash('sha256').update(fs.readFileSync(file,'utf8').replaceAll('\r\n','\n')).digest('hex');
export function prepareWriting({root}){
 const source=path.join(root,'content/writing'),dist=path.join(root,'dist'),metadata=JSON.parse(fs.readFileSync(path.join(source,'posts.json'),'utf8'));
 const verification=JSON.parse(fs.readFileSync(path.join(source,'fenwick-verification.json'),'utf8'));
 for(const [name,expected]of Object.entries(verification.sourceHashes))if(hash(path.join(source,'files',name))!==expected)throw Error('Article code changed: run npm run test:article before building.');
 const mathDirectory=path.join(dist,'assets/math');fs.mkdirSync(mathDirectory,{recursive:true});
 for(const file of ['Temml-Local.css','Temml.woff2'])fs.copyFileSync(path.join(root,'node_modules/temml/dist',file),path.join(mathDirectory,file));
 fs.copyFileSync(path.join(root,'node_modules/temml/LICENSE'),path.join(mathDirectory,'LICENSE.txt'));
 const mathCss=path.join(mathDirectory,'Temml-Local.css');fs.writeFileSync(mathCss,fs.readFileSync(mathCss,'utf8').replace(/[ \t]+$/gm,'').trimEnd()+'\n');
 const filesDirectory=path.join(dist,'writing/files');fs.mkdirSync(filesDirectory,{recursive:true});for(const file of fs.readdirSync(path.join(source,'files')))fs.copyFileSync(path.join(source,'files',file),path.join(filesDirectory,file));
 const articles=[];
 for(const post of metadata){
  if(post.publishedAt&&(!/^\d{4}-\d{2}-\d{2}$/.test(post.publishedAt)||!Number.isFinite(Date.parse(post.publishedAt))||new Date(post.publishedAt).toISOString().slice(0,10)!==post.publishedAt))throw Error('Use a real YYYY-MM-DD publication date for '+post.slug);
  const postPath='/writing/'+post.slug,sections=[],ids=new Map();let codeIndex=0;
  let markdown=fs.readFileSync(path.join(source,post.source),'utf8');
  markdown=markdown.replace(/<!-- include:([a-z0-9.-]+) -->/g,(_,name)=>'\n```cpp\n'+fs.readFileSync(path.join(source,'files',name),'utf8')+'\n```\n');
  markdown=markdown.replace('<!-- interactive:functional-bit -->',explorerView());
  const lexer=new Marked({gfm:true});
  const renderMath=(text,display)=>{const math=temml.renderToString(text,{displayMode:display,throwOnError:true,trust:false});return display?`<div class="article-equation" tabindex="0" role="region" aria-label="Mathematical equation">${math}</div>\n`:math;};
  lexer.use({extensions:[
   {name:'displayMath',level:'block',start:src=>src.indexOf('$$'),tokenizer(src){const m=/^\$\$\s*\n([\s\S]+?)\n\$\$(?:\n|$)/.exec(src);if(m)return{type:'displayMath',raw:m[0],text:m[1]};},renderer:token=>renderMath(token.text,true)},
   {name:'inlineMath',level:'inline',start:src=>src.indexOf('$'),tokenizer(src){const m=/^\$(?!\$)((?:\\.|[^$\\])+?)\$(?!\$)/.exec(src);if(m)return{type:'inlineMath',raw:m[0],text:m[1]};},renderer:token=>renderMath(token.text,false)}
  ],renderer:{
   heading(token){const text=this.parser.parseInline(token.tokens),plain=text.replace(/<[^>]+>/g,'').replaceAll('&amp;','&'),base=plain.toLowerCase().replace(/[^a-z0-9\s-]/g,'').trim().replace(/\s+/g,'-')||'section';const count=ids.get(base)||0;ids.set(base,count+1);const id=base+(count?'-'+(count+1):'');if(token.depth===2)sections.push({id,title:plain});return `<h${token.depth} id="${id}" tabindex="-1">${text}${token.depth===2||token.depth===3?`<a class="heading-permalink" href="${postPath}#${id}" aria-label="Link to section: ${safe(plain)}" title="Link to this section"><span aria-hidden="true">#</span></a>`:''}</h${token.depth}>\n`;},
   code(token){const id='article-code-'+(++codeIndex),long=token.text.split('\n').length>24;return `<figure class="article-code"><figcaption><span>${safe(token.lang||'text')}</span><div>${long?`<button type="button" data-expand-code="${id}" aria-expanded="false">Show all code</button>`:''}<button type="button" data-copy-code="${id}">Copy code</button></div></figcaption><pre id="${id}" tabindex="0"><code>${safe(token.text)}</code></pre></figure>\n`;},
   table(token){const html=Renderer.prototype.table.call(this,token);return `<div class="article-table-scroll" tabindex="0" role="region" aria-label="Article table">${html}</div>\n`;},
   link(token){const href=token.href.startsWith('#')?postPath+token.href:token.href,external=/^https?:/.test(href);return `<a href="${safe(href)}"${external?' target="_blank" rel="noopener"':''}>${this.parser.parseInline(token.tokens)}${external?'<span class="sr-only"> (opens in a new tab)</span>':''}</a>`;}
  }});
  const body=lexer.parse(markdown);if(/tml-error/.test(body))throw Error('An article equation failed to render');
  const plain=markdown.replace(/```[\s\S]*?```/g,'').replace(/\$\$[\s\S]*?\$\$/g,'').replace(/\$[^$]+?\$/g,'').replace(/<[^>]+>/g,'').replace(/\[[^\]]+\]\([^\)]+\)/g,m=>m.slice(1,m.indexOf(']')));
  const wordCount=plain.match(/\b[\w’'-]+\b/g)?.length||0;
  const info={slug:post.slug,title:post.title,description:post.description,tags:post.tags,publishedAt:post.publishedAt||null,path:postPath,wordCount,readingMinutes:Math.ceil(wordCount/180),sectionCount:sections.length};
  const toc=`<details class="article-toc" id="article-contents"><summary>Contents · ${sections.length} sections</summary><nav aria-label="Article contents"><ol>${sections.map(s=>`<li><a href="${postPath}#${s.id}">${safe(s.title)}</a></li>`).join('')}</ol></nav></details>`;
  const html=`<article class="writing-article" data-writing-article="${post.slug}"><a href="/#/writing" class="back-link">All writing</a><header class="article-heading"><p class="article-topics">${post.tags.map(safe).join(' · ')}</p><h1>${safe(post.title)}</h1><p class="article-deck">${safe(post.description)}</p><p class="article-byline">Aditya Kumar · About ${info.readingMinutes} min read</p></header><div class="article-tools"><div class="article-progress" data-reading-progress role="progressbar" aria-label="Reading progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i data-progress-fill></i></div><span data-progress-label aria-hidden="true">0%</span><button type="button" data-open-contents>Contents</button><button type="button" data-print-article>Print / PDF</button></div>${toc}<p id="writing-copy-status" class="sr-only" role="status"></p><div class="article-body">${body}</div><!-- related-writing --><footer class="article-end"><p>If you’d like to discuss this idea, <a href="/#/contact">get in touch</a>. There’s also an interactive Fenwick example on my <a href="/#/cp">C++ page</a>.</p><a href="/#/writing" class="text-link">Back to writing</a></footer></article>`;
  articles.push({info,html});
 }
 const allPosts=articles.map(article=>article.info);for(const article of articles)article.html=article.html.replace('<!-- related-writing -->',relatedWriting(article.info,allPosts));
 fs.writeFileSync(path.join(dist,'posts-index.js'),'export const posts='+JSON.stringify(articles.map(x=>x.info),null,2)+';\n');
 return articles;
}
export function publishWriting({root,origin,shell,articles}){
 for(const {info,html}of articles){
  const canonical=origin+info.path,title=info.title+' | Aditya Kumar';
  let page=shell.replace('<head>','<head><base href="/">').replace('<body>',`<body data-article-slug="${info.slug}" data-article-title="${safe(info.title)}">`);
  page=page.replace(/(<main id="main" tabindex="-1">)[\s\S]*?(<\/main>)/,(_,start,end)=>start+html+end);
  page=page.replace(/<title>[\s\S]*?<\/title>/,`<title>${safe(title)}</title>`).replace(/(<link rel="canonical" href=")[^"]+/,(_,prefix)=>prefix+canonical);
  page=page.replace(/(<meta (?:name="description"|property="og:description"|name="twitter:description") content=")[^"]*/g,(_,prefix)=>prefix+safe(info.description));
  page=page.replace(/(<meta (?:property="og:title"|name="twitter:title") content=")[^"]*/g,(_,prefix)=>prefix+safe(info.title)).replace('<meta property="og:type" content="website">','<meta property="og:type" content="article">').replace(/(<meta property="og:url" content=")[^"]+/,(_,prefix)=>prefix+canonical);
  const structured={'@context':'https://schema.org','@type':'BlogPosting',headline:info.title,description:info.description,url:canonical,mainEntityOfPage:canonical,author:{'@type':'Person',name:'Aditya Kumar',url:origin+'/'},inLanguage:'en',wordCount:info.wordCount,keywords:info.tags.join(', '),isAccessibleForFree:true,...(info.publishedAt?{datePublished:info.publishedAt}:{})};
  page=page.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/,()=>'<script type="application/ld+json">'+JSON.stringify(structured).replaceAll('<','\\u003c')+'</script>');
  page=page.replace('</head>','<link rel="stylesheet" href="/assets/math/Temml-Local.css"></head>');
  fs.mkdirSync(path.join(root,'dist/writing'),{recursive:true});fs.writeFileSync(path.join(root,'dist/writing',info.slug+'.html'),page.replace(/[ \t]+$/gm,'').trimEnd()+'\n');
 }
 const urls=[origin+'/',...articles.map(a=>origin+a.info.path)];fs.writeFileSync(path.join(root,'dist/sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.map(url=>'<url><loc>'+safe(url)+'</loc></url>').join('')+'</urlset>\n');
}
