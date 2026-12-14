import {icon} from './vendor/icons.js';
import {projectPreview,proof} from './project-labs.js';
import {cfStats} from './cf-live.js';
import {fenwickView} from './fenwick.js';
import {playgroundLinks} from './playground.js';
import {projects} from './content.js';
import {landingContacts} from './social-links.js';
export const ext=(url,label,cls='text-link')=>`<a class="${cls}" href="${url}" target="_blank" rel="noopener">${label}<span class="sr-only"> (opens in a new tab)</span></a>`;
export const heading=(label,title,description='')=>`<header class="page-heading"><h1>${title}</h1>${description?`<p class="lede">${description}</p>`:''}</header>`;
export const card=p=>`<article class="project-card"><div class="project-marker" aria-hidden="true">${icon(({'cf-deep-practice':'code-xml',ccw:'network',fpga:'cpu',fleet:'route',prefetch:'network',fronteditor:'folder-code',agents:'sparkles'})[p.id])}</div><div class="card-body"><div class="project-title"><h3><a href="#/projects/${p.id}">${p.name}</a></h3><span>${p.category}</span></div><p>${p.intro}</p>${projectPreview(p)}<p class="card-evidence"><strong>${proof[p.id][0][0]}</strong> ${proof[p.id][0][1]}</p><div class="tags">${p.stack.slice(0,4).map(s=>`<span>${s}</span>`).join('')}</div><a href="#/projects/${p.id}" class="case-link">Read the case study</a></div></article>`;
export function home(){return `<section class="personal-intro"><div class="hello-row"><h1>Hi, I’m Aditya.</h1><button id="wave" class="wave" aria-label="Say hello" title="Hello!">👋</button></div><p>I’m a Computer Science student at <a href="#/about">IIT Guwahati</a>, graduating in 2029. I spend a lot of my time writing C++, solving problems on Codeforces, and working on projects with the Coding Club of IIT Guwahati.</p><p>I build for myself, for competitions, as part of a team, and to make everyday work easier. I do it because I love coding and want to keep improving—and, of course, coursework gives me reasons to build too.</p><p>My projects range from personal tools for practicing competitive programming to the backend of our contest battle platform and experiments with an FPGA board.</p><p>I’m currently looking for a <strong>software engineering internship</strong>. If my work interests you, I’d be happy to talk.</p>${landingContacts()}<a class="inline-resume" href="aditya-kumar-resume.pdf" target="_blank" rel="noopener">Read my résumé</a><span class="wave-message" id="wave-message" role="status"></span>${playgroundLinks()}</section><section class="home-projects"><div class="section-head"><h2>Projects</h2><a href="#/projects">All projects</a></div><div class="project-grid featured-grid">${projects.slice(0,3).map(card).join('')}</div></section><section class="home-cp"><div class="section-head"><h2>Competitive programming</h2><a href="#/cp">More about CP</a></div><p>I’m <a href="https://codeforces.com/profile/define_aditya" target="_blank" rel="noopener">define_aditya</a> on Codeforces. I mostly solve in C++. In Codeforces Round 1140 (Div. 3), I reached global rank <strong>101</strong> with six problems solved.</p>${cfStats()}</section><section class="home-now"><h2>What I’m learning</h2><p>Systems programming, low-level C++, and Linux. I’m still learning these, and I’d like to use them in more of my projects.</p></section>`;}
export function work(){return `${heading('','Projects','Some things I’ve built on my own and with other people. Each page explains my part in the project, how it works, and what we tested.')}<div class="filters" aria-label="Filter projects">${['All','Tools','Backend','Systems','Web','AI'].map((f,i)=>`<button data-filter="${f}" aria-pressed="${i===0}">${f}</button>`).join('')}</div><p class="sr-only" id="filter-status" role="status"></p><div class="project-grid" id="project-grid">${projects.map(card).join('')}</div>`;}
export function cp(){return `${heading('','C++ & competitive programming','I like problems that take a while to figure out. Most of my practice is on Codeforces, and C++ is the language I use for it.')}${cfStats()}<section class="section"><h2>A few results</h2><div class="achievement-list"><article><span>2026</span><h3>Codeforces Round 1140</h3><p>Global rank 101 in Div. 3. Solved six problems.</p>${ext('https://codeforces.com/contests/with/define_aditya','Contest history')}</article><article><span>2026</span><h3>Google — The Big Code</h3><p>Qualified for Round 2 of Google India’s national coding challenge.</p></article><article><span>2026</span><h3>AMS Ascent</h3><p>48th among 1,500+ registrants; semifinals rank 43.</p></article></div></section><section class="practice-note"><h2>I made a tool for my practice</h2><p>CF Deep Practice started from wanting to keep track of how I solve, not just whether I get Accepted. It separates thinking from coding and helps me come back to problems I need to revisit.</p><a href="#/projects/cf-deep-practice" class="text-link">Read about CF Deep Practice</a></section>${fenwickView()}<section class="section compact"><h2>Related projects</h2><p>I’ve also worked on concurrency in <a href="#/projects/ccw">CCW Contests</a> and memory-update sequencing in the <a href="#/projects/fpga">FPGA order book</a>. Those gave me a different way to think about state and correctness.</p></section>`;}
export function about(){return `${heading('','About me','I’m Aditya Kumar, a B.Tech student in Computer Science and Engineering at IIT Guwahati.')}<section class="about-prose"><p>I code because I love it. I’m curious about how things work, and I enjoy learning enough to build something myself.</p><p>I started building web projects before college. Fronteditor, a small browser code editor I made in 2022, was selected for the Replit Creator Fund. More recently, I’ve been working on backend systems, competitive programming tools, and hardware coursework.</p><p>I’m a Deputy Coordinator in the Software Development Module of Coding Club IITG. I’ve contributed to our contest platform and co-presented DEV 101, an introductory web-development workshop attended by 120+ students.</p><p>My introduction to programming was Python at school in late 2021. I soon became more interested in the web: it was easier to share what I made, and there were plenty of opportunities to use those skills. I started with frontend development and website design, then moved on to full-stack applications with Next.js.</p><p>The Replit community was a big part of that early learning. I took inspiration from what people were building, joined competitions on the platform, and earned $1,800 across three awards.</p><p>I paused most of that work for about two years to prepare for the JEE examinations. In 2025, I secured an open-category rank (CRL) of 649 in JEE Advanced and joined IIT Guwahati. College gave me the chance to return to building, this time alongside people who share that interest. I now split my time between coursework, competitive programming, and projects with the Coding Club.</p><p>I’m currently learning more about systems programming, low-level C++, and Linux.</p></section><section class="journey-timeline"><h2>How I got here</h2><ol><li><span class="timeline-icon"><!-- @license lucide-static v0.468.0 - ISC -->
<!-- @license lucide-static v0.468.0 - ISC -->
<svg class="icon lucide lucide-book-open" aria-hidden="true" focusable="false"

  xmlns="http://www.w3.org/2000/svg"


  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M12 7v14" />
  <path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z" />
</svg>

</span><time>Late 2021</time><h3>First lines of Python</h3><p>School introduced me to programming. I started exploring what I could make with it.</p></li><li><span class="timeline-icon"><!-- @license lucide-static v0.468.0 - ISC -->
<!-- @license lucide-static v0.468.0 - ISC -->
<svg class="icon lucide lucide-code-xml" aria-hidden="true" focusable="false"

  xmlns="http://www.w3.org/2000/svg"


  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m18 16 4-4-4-4" />
  <path d="m6 8-4 4 4 4" />
  <path d="m14.5 4-5 16" />
</svg>

</span><time>2022</time><h3>Web projects and Replit</h3><p>I built Fronteditor, learned from the Replit community, and earned $1,800 across three Creator Fund and Template Jam awards.</p></li><li><span class="timeline-icon"><!-- @license lucide-static v0.468.0 - ISC -->
<!-- @license lucide-static v0.468.0 - ISC -->
<svg class="icon lucide lucide-book-open" aria-hidden="true" focusable="false"

  xmlns="http://www.w3.org/2000/svg"


  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M12 7v14" />
  <path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z" />
</svg>

</span><time>Before college</time><h3>A pause for JEE preparation</h3><p>I stepped back from most projects for about two years to focus on the entrance examinations.</p></li><li><span class="timeline-icon"><!-- @license lucide-static v0.468.0 - ISC -->
<!-- @license lucide-static v0.468.0 - ISC -->
<svg class="icon lucide lucide-graduation-cap" aria-hidden="true" focusable="false"

  xmlns="http://www.w3.org/2000/svg"


  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z" />
  <path d="M22 10v6" />
  <path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5" />
</svg>

</span><time>2025</time><h3>IIT Guwahati</h3><p>JEE Advanced open-category rank (CRL): <strong>649</strong>. I joined the B.Tech Computer Science and Engineering programme.</p></li><li><span class="timeline-icon"><!-- @license lucide-static v0.468.0 - ISC -->
<!-- @license lucide-static v0.468.0 - ISC -->
<svg class="icon lucide lucide-network" aria-hidden="true" focusable="false"

  xmlns="http://www.w3.org/2000/svg"


  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <rect x="16" y="16" width="6" height="6" rx="1" />
  <rect x="2" y="16" width="6" height="6" rx="1" />
  <rect x="9" y="2" width="6" height="6" rx="1" />
  <path d="M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3" />
  <path d="M12 12V8" />
</svg>

</span><time>2026</time><h3>Back to building, with a team</h3><p>Competitive programming, backend work for CCW and Kriti, FPGA coursework, and my own practice tools.</p></li></ol></section><section class="education simple-section"><h2>Education</h2><h3>IIT Guwahati</h3><p>B.Tech, Computer Science and Engineering · 2025–2029</p><p>CGPA: 8.19, as of my December 2026 résumé.</p></section><section class="simple-section"><h2>What I work with</h2><div class="skill-grid"><article><h3>Languages</h3><p>C++, C, TypeScript, JavaScript, and Verilog.</p><small>Python: elementary proficiency.</small></article><article><h3>Backend</h3><p>Node.js, Redis, MongoDB, BullMQ, Redis Lua scripting, and Server-Sent Events.</p></article><article><h3>Web & tools</h3><p>React, Next.js, CodeMirror, and Git.</p><small>Vivado: elementary proficiency.</small></article><article><h3>Coursework</h3><p>Data structures, algorithms, graph theory, OOP in C++, discrete mathematics, and computer organization.</p></article></div></section><section class="simple-section"><h2>Other things from my résumé</h2><ul class="personal-list"><li>AI Agent 101 Hackathon winner, AI Club IIT Guwahati, 2026.</li><li>$1,800 across three Replit Creator Fund and Template Jam awards in 2022.</li><li>KCET Karnataka state rank 94 among 300,000+ candidates in 2025.</li></ul><a href="aditya-kumar-resume.pdf" target="_blank" rel="noopener" class="text-link">Full résumé</a></section>`;}
export function writing(){return `${heading('','Writing','I’ll use this page for project notes and things I learn along the way.')}<section class="writing-empty"><span class="writing-symbol" aria-hidden="true">✎</span><h2>Nothing here yet.</h2><p>I haven’t published any posts on this site. You can read about my projects while I get started.</p><a class="text-link" href="#/projects">Projects</a></section>`;}
export function contact(){return `${heading('','Get in touch','I’m looking for a software engineering internship, especially work involving C++, backend development, or systems.')}<div class="contact-main"><p>Email is the easiest way to reach me.</p><a class="email" href="mailto:kumaraditya847107@gmail.com">kumaraditya847107<wbr>@gmail.com</a><div class="actions"><a class="button primary" href="mailto:kumaraditya847107@gmail.com">Send an email</a><button class="button secondary" id="copy-email">Copy address</button></div><p id="copy-status" role="status"></p></div><section class="simple-section"><h2>You can also find me here</h2>${landingContacts()}<p class="contact-resume"><a href="aditya-kumar-resume.pdf" target="_blank" rel="noopener">My résumé (PDF)</a></p></section>`;}
export function bindPersonal(){const wave=document.querySelector('#wave');if(wave)wave.onclick=()=>{const message=document.querySelector('#wave-message');message.textContent='Hello there!';if(!matchMedia('(prefers-reduced-motion: reduce)').matches){wave.animate([{transform:'rotate(0deg)'},{transform:'rotate(22deg)'},{transform:'rotate(-14deg)'},{transform:'rotate(18deg)'},{transform:'rotate(0deg)'}],{duration:650});} };}
