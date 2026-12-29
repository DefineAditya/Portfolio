import {projects} from './content.js';
import {posts} from './posts-index.js';
const known=new Set(['/','/projects','/cp','/about','/writing','/now','/contact',...projects.map(p=>'/projects/'+p.id),...posts.map(p=>p.path)]);
export function legacyRoute(hash){if(!hash.startsWith('#/'))return null;const path=hash.slice(1).replace(/\/$/,'')||'/';return known.has(path)?path:null;}
