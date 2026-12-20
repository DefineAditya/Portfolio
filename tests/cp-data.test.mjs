import test from 'node:test';
import assert from 'node:assert/strict';
import {summarizePractice,isPracticeSummary,ratingHistory} from '../dist/cp-data.js';
test('practice counts unique problems while language counts accepted submissions',()=>{
  const a={contestId:10,index:'A',rating:800,tags:['math','implementation']};
  const summary=summarizePractice([{verdict:'OK',programmingLanguage:'GNU C++20',problem:a},{verdict:'OK',programmingLanguage:'GNU C++17',problem:a},{verdict:'WRONG_ANSWER',problem:{contestId:10,index:'B'}},{verdict:'OK',programmingLanguage:'Python 3',problem:{contestId:10,index:'C',rating:1500,tags:['dp']}},{verdict:'OK',programmingLanguage:'GNU C++17',problem:{problemsetName:'custom',index:'D',tags:[]}}]);
  assert.equal(summary.solved,3);assert.equal(summary.accepted,4);assert.equal(summary.cppAccepted,3);assert.equal(summary.tags.find(t=>t.name==='math').count,1);assert.equal(summary.ratings[0].count,1);assert.equal(summary.ratings[3].count,1);assert.equal(summary.ratings[6].count,1);assert(isPracticeSummary(summary));assert(!isPracticeSummary({...summary,solved:9}));assert(!isPracticeSummary({...summary,cppAccepted:5}));assert(!isPracticeSummary({version:1}));
});
test('contest history preserves the evidence used by the explorer',()=>{
  const [result]=ratingHistory([{contestId:2295,contestName:'Codeforces Round 1140 (Div. 3)',newRating:1681,oldRating:1555,rank:101,ratingUpdateTimeSeconds:1797008400}]);
  assert.equal(result.id,2295);assert.equal(result.rating-result.previous,126);assert.equal(result.rank,101);assert.equal(result.time,1797008400);
});
