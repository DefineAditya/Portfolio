// Summaries of public submission history. Tags overlap; problem counts are unique.
export const ratingBands=[['Under 1000',0,999],['1000–1199',1000,1199],['1200–1399',1200,1399],['1400–1599',1400,1599],['1600–1799',1600,1799],['1800+',1800,Infinity],['Unrated',null,null]];
export function summarizePractice(submissions){
  const solved=new Map();let accepted=0,cppAccepted=0;
  for(const s of submissions){if(s.verdict!=='OK')continue;accepted++;if(/(?:c\+\+|g\+\+)/i.test(s.programmingLanguage||''))cppAccepted++;
    const p=s.problem;if(!p?.index||!(p.contestId??p.problemsetName))continue;
    const key=`${p.contestId??p.problemsetName}:${p.index}`;if(!solved.has(key))solved.set(key,p);
  }
  const ratings=ratingBands.map(([label])=>({label,count:0})),tags=new Map();
  for(const p of solved.values()){
    const bucket=Number.isFinite(p.rating)?ratingBands.findIndex(([,lo,hi])=>lo!==null&&p.rating>=lo&&p.rating<=hi):6;
    ratings[bucket<0?6:bucket].count++;
    for(const tag of new Set(p.tags||[]))tags.set(tag,(tags.get(tag)||0)+1);
  }
  return {version:1,accepted,cppAccepted,solved:solved.size,ratings,tags:[...tags].map(([name,count])=>({name,count})).sort((a,b)=>b.count-a.count||a.name.localeCompare(b.name)).slice(0,6)};
}
export function ratingHistory(history){return history.map(x=>({rating:x.newRating,time:x.ratingUpdateTimeSeconds,id:x.contestId,name:x.contestName,rank:x.rank,previous:x.oldRating})).filter(x=>Number.isFinite(x.rating)&&Number.isFinite(x.time));}
export function isPracticeSummary(p){const nonnegative=x=>Number.isInteger(x)&&x>=0;return !!p&&p.version===1&&['accepted','cppAccepted','solved'].every(k=>nonnegative(p[k]))&&p.cppAccepted<=p.accepted&&Array.isArray(p.ratings)&&p.ratings.length===7&&p.ratings.every(x=>typeof x.label==='string'&&nonnegative(x.count))&&p.ratings.reduce((sum,x)=>sum+x.count,0)===p.solved&&Array.isArray(p.tags)&&p.tags.every(x=>typeof x.name==='string'&&nonnegative(x.count));}
