import {icon} from './vendor/icons.js';
export const nowTopics=[
 {title:'Range-query data structures',stage:'Practising',text:'Fenwick trees and segment trees, including range updates and queries.',link:'/writing/fenwick-range-generalization',linkText:'My range-update derivation'},
 {title:'Low-level C++',stage:'Learning',text:'Building my understanding of C++ beyond the code I write for contests.'},
 {title:'Systems foundations',stage:'Next',text:'I’m about to start learning the basics of systems.'}
];
export function nowPage(){return `<header class="page-heading"><h1>Now</h1><p class="lede">What I’m learning and working through at the moment.</p></header><section class="now-topics" aria-label="Current learning">${nowTopics.map(topic=>`<article><span class="personal-label">${topic.stage}</span><h2>${topic.title}</h2><p>${topic.text}</p>${topic.link?`<a class="text-link" href="${topic.link}">${topic.linkText}</a>`:''}</article>`).join('')}</section><p class="now-note">I update this page as my focus changes.</p><nav class="now-links" aria-label="More about me"><a href="/about">${icon('user-round')} About me</a><a href="/cp">${icon('code-xml')} C++ & competitive programming</a><a href="/projects">${icon('folder-code')} Projects</a></nav>`;}
