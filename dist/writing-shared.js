export const escapeWriting=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const normalized=value=>String(value).trim().toLocaleLowerCase('en');
const timestamp=post=>{const value=Date.parse(post.publishedAt||'');return Number.isFinite(value)?value:0;};
const tags=post=>new Set((post.tags||[]).map(normalized));

export function newestPosts(posts){return posts.map((post,index)=>({post,index})).sort((a,b)=>timestamp(b.post)-timestamp(a.post)||a.index-b.index).map(item=>item.post);}
export function writingKeywords(posts){const found=new Map();for(const post of posts)for(const tag of post.tags||[]){const key=normalized(tag);if(key&&!found.has(key))found.set(key,tag.trim());}return [...found.values()];}
export function filterWriting(posts,keyword='All'){const sorted=newestPosts(posts);return normalized(keyword)==='all'?sorted:sorted.filter(post=>tags(post).has(normalized(keyword)));}
export function relatedPosts(current,posts,limit=2){
 const currentTags=tags(current),seen=new Set([current.slug]);
 return newestPosts(posts).filter(post=>{if(seen.has(post.slug))return false;seen.add(post.slug);return true;}).map((post,index)=>{
  const shared=[...tags(post)].filter(tag=>currentTags.has(tag)).length;
  return {post,index,score:shared*4+1/(index+1)};
 }).sort((a,b)=>b.score-a.score||a.index-b.index).slice(0,Math.max(0,limit)).map(item=>item.post);
}
export function writingDate(value){if(!value)return '';const d=new Date(value+'T00:00:00Z');return Number.isFinite(d.getTime())?new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(d):'';}
export function writingCard(post,{compact=false}={}){
 return `<article class="writing-entry${compact?' writing-entry-compact':''}"><div class="writing-entry-meta"><span>${(post.tags||[]).map(escapeWriting).join(' · ')}</span><span>${post.publishedAt?'<time class="writing-date" datetime="'+escapeWriting(post.publishedAt)+'">'+writingDate(post.publishedAt)+'</time><span class="writing-date-separator" aria-hidden="true">·</span>':''}About ${post.readingMinutes} min read</span></div><h${compact?'3':'2'}><a href="${escapeWriting(post.path)}">${escapeWriting(post.title)}</a></h${compact?'3':'2'}><p>${escapeWriting(post.description)}</p><a class="text-link" href="${escapeWriting(post.path)}">Read the full article<span class="sr-only">: ${escapeWriting(post.title)}</span></a></article>`;
}
export function relatedWriting(current,posts){const next=relatedPosts(current,posts);return next.length?`<section class="article-next" aria-labelledby="read-next-title"><h2 id="read-next-title">Read next</h2><div class="related-writing-grid">${next.map(post=>writingCard(post,{compact:true})).join('')}</div></section>`:'';}
