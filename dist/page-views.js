import {home,work,cp,about,writing,contact,heading,ext} from './personal-views.js';
import {projects} from './content.js';
import {projectLab,projectProof} from './project-labs.js';
import {caseExtras} from './project-extras.js';
import {resumeLink} from './social-links.js';
import {nowPage} from './now-page.js';
import {caseStudyDetails} from './case-study-details.js';
import {caseFeatureOverview,engineeringNotes} from './engineering-stories.js';
import {relatedWork} from './related-work.js';
export function projectPage(project){
 const p=caseStudyDetails(project);
 return `<a class="back-link" href="/projects">All projects</a>${heading('',p.name,p.intro)}<div class="project-meta"><p>${p.role}</p><span>${p.date}</span></div><div class="tags">${p.stack.map(s=>`<span>${s}</span>`).join('')}</div><div class="case-actions">${ext(p.repo,'View source','button primary')}${p.live?ext(p.live,'Open live project','button secondary'):''}</div>${projectProof(p)}<section class="project-overview"><h2>About this project</h2><p>${p.context}</p></section>${caseFeatureOverview(p)}${p.id==='fleet'?'':projectLab(p)}<div class="case-layout"><article><section class="case-section"><h2>What I worked on</h2><ul>${p.contribution.map(x=>`<li>${x}</li>`).join('')}</ul></section><section class="case-section"><h2>${p.validationHeading||'Tests and results'}</h2><ul>${p.validation.map(x=>`<li>${x}</li>`).join('')}</ul></section></article><aside class="evidence-card"><span class="eyebrow">My part</span><strong>${p.cardRole}</strong><p>${p.metricNote}</p>${ext(p.repo,'Source code')}</aside></div>${engineeringNotes(p)}${p.id==='fpga'?'':`<section class="architecture"><h2>The workflow</h2><div class="workflow">${p.diagram.map(s=>`<span>${s}</span>`).join('')}</div></section>`}${caseExtras(p)}${p.id==='fleet'?projectLab(p):''}<div class="case-source"><p>More details are in the linked source code and my résumé.</p>${resumeLink('text-link')}</div>${relatedWork(p)}<p class="project-contact">Want to ask me about this project? <a href="mailto:kumaraditya847107@gmail.com">Email me</a>.</p>`;
}
export function pages(){return [
 {id:'home',path:'/',nav:'/',title:'Aditya Kumar | C++ & Software Engineering',description:'Aditya Kumar, Computer Science at IIT Guwahati. Codeforces Expert at a peak rating of 1681, backend systems and FPGA transaction-control RTL. Open to software engineering internships.',html:home()},
 {id:'projects',path:'/projects',nav:'/projects',title:'Engineering Projects | Aditya Kumar',description:'Backend, systems and developer-tool projects by Aditya Kumar, with individual contributions, working examples and verification evidence.',html:work()},
 ...projects.map(p=>({id:'project',path:'/projects/'+p.id,nav:'/projects',title:p.name+' | Aditya Kumar',description:caseStudyDetails(p).intro,html:projectPage(p),project:p})),
 {id:'cp',path:'/cp',nav:'/cp',title:'C++ & Competitive Programming | Aditya Kumar',description:'Codeforces Expert, peak rating 1681. Competitive programming results, Codeforces activity and an interactive Fenwick-tree example.',html:cp()},
 {id:'about',path:'/about',nav:'/about',title:'About | Aditya Kumar',description:'Computer Science student at IIT Guwahati, class of 2029. My path into programming, Coding Club contributions and projects.',html:about()},
 {id:'writing',path:'/writing',nav:'/writing',title:'Writing | Aditya Kumar',description:'Programming notes, range-query derivations and things I have worked through while building and solving problems.',html:writing()},
 {id:'now',path:'/now',nav:'/now',title:'Now | Aditya Kumar',description:'Currently learning Fenwick trees, segment trees and low-level C++. Systems foundations are next.',html:nowPage()},
 {id:'contact',path:'/contact',nav:'/contact',title:'Contact | Aditya Kumar',description:'Get in touch with Aditya Kumar about software engineering internships and engineering projects.',html:contact()},
 {id:'not-found',path:'/404',nav:'',title:'Page not found | Aditya Kumar',description:'This page could not be found.',noindex:true,html:heading('','Page not found','This link may be out of date. Choose a page from the navigation or return to the homepage.')+'<a class="button primary" href="/">Go to homepage</a>'}
];}
