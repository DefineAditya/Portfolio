import {projects} from './content.js';
import {posts} from './posts-index.js';
const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const next={
 'cf-deep-practice':[['ccw','Another way I’ve worked with Codeforces: the backend of our live contest platform.']],
 ccw:[['fleet','More backend work, this time around file uploads, APIs and an external optimization service.']],
 fpga:[['prefetch','Another memory-systems project: measuring a hardware prefetcher in gem5.']],
 fleet:[['ccw','The contest backend brings a different set of concurrency and lifecycle problems.']],
 prefetch:[['fpga','From simulated cache behavior to sequencing memory updates in an FPGA order book.']],
 fronteditor:[['cf-deep-practice','A later personal tool, built around a specific problem in my Codeforces practice.']],
 agents:[['fleet','Another team project where my work focused on the backend and integration.']]
};
export function relatedWork(project){const items=(next[project.id]||[]).flatMap(([id,reason])=>{const other=projects.find(p=>p.id===id);return other?[{kind:'Project',title:other.name,path:'/projects/'+id,reason}]:[];});
 if(project.id==='cf-deep-practice'){const article=posts.find(p=>p.slug==='fenwick-range-generalization');if(article)items.push({kind:'Writing',title:article.title,path:article.path,reason:'A note from the same practice: connecting range-update formulas instead of memorizing them separately.'});}
 if(!items.length)return '';return `<section class="related-work" aria-labelledby="related-work-title"><h2 id="related-work-title">Keep exploring</h2><nav class="related-work-list" aria-label="Related projects and writing">${items.map(item=>`<a href="${safe(item.path)}"><span class="related-work-kind">${item.kind}</span><strong>${safe(item.title)}</strong><p>${safe(item.reason)}</p></a>`).join('')}</nav></section>`;
}
