import {icon} from './vendor/icons.js';

// Results from the supplied December 2026 résumé; JEE CRL is retained from About.
const groups=[
 {title:'Competitive programming',icon:'code-xml',entries:[
  {result:'1681',label:'Codeforces Expert',detail:'Peak rating; 670+ problems solved as of my December 2026 résumé.',year:'2026'},
  {result:'101',label:'Global rank · Codeforces Round 1140',detail:'Six problems solved in the Div. 3 round.',year:'2026'},
  {result:'Round 2',label:'Google · The Big Code',detail:'Qualified for Round 2 of Google India’s national coding challenge.',year:'2026'},
  {result:'43rd',label:'AMS Ascent · Semifinals',detail:'Among 100+ competing. Ranked 48th among 1,500+ registrants in Round 1.',year:'2026'}
 ],link:'/cp',linkText:'More about my contest results'},
 {title:'Building & hackathons',icon:'trophy',entries:[
  {result:'Winner',label:'AI Agent 101 · IIT Guwahati',detail:'Team project at the AI Club’s hackathon.',year:'2026',link:'/projects/agents',linkText:'The hackathon project'},
  {result:'$1,800',label:'Replit Creator Fund & Template Jam',detail:'Across three awards. Fronteditor was selected for the Creator Fund.',year:'2022',link:'/projects/fronteditor',linkText:'Fronteditor'}
 ]},
 {title:'Entrance exams',icon:'graduation-cap',entries:[
  {result:'649',label:'JEE Advanced · Open-category rank (CRL)',detail:'Joined Computer Science and Engineering at IIT Guwahati.',year:'2025'},
  {result:'94',label:'KCET · Karnataka state rank',detail:'Among 300,000+ candidates.',year:'2025'}
 ]}
];

export function aboutAchievements(){return `<section class="personal-section about-achievements" aria-labelledby="about-achievements"><h2 id="about-achievements" class="personal-jump-target" tabindex="-1">Achievements</h2><div class="about-achievement-groups">${groups.map(group=>`<section class="achievement-group" aria-label="${group.title}"><h3>${icon(group.icon)}${group.title}</h3><ul class="achievement-list">${group.entries.map(entry=>`<li><div class="achievement-result-row"><strong class="achievement-result">${entry.result}</strong><span class="achievement-year">${entry.year}</span></div><h4>${entry.label}</h4><p>${entry.detail}</p>${entry.link?`<a class="text-link achievement-link" href="${entry.link}">${entry.linkText}<span aria-hidden="true"> →</span></a>`:''}</li>`).join('')}</ul>${group.link?`<a class="text-link achievement-link achievement-group-link" href="${group.link}">${group.linkText}<span aria-hidden="true"> →</span></a>`:''}</section>`).join('')}</div></section>`;}
