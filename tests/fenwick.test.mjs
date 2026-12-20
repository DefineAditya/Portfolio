import test from 'node:test';
import assert from 'node:assert/strict';
import {makeTree,makeSteps} from '../dist/fenwick-model.js';
test('prefix/range traces match a direct sum for positive and negative arrays',()=>{
  for(let n=1;n<=32;n++){const values=Array.from({length:n},(_,i)=>(i*7+n)%19-5),tree=makeTree(values);
    for(let r=1;r<=n;r++){
      assert.equal(makeSteps('query',r,1,n).reduce((sum,s)=>sum+tree[s.index],0),values.slice(0,r).reduce((a,b)=>a+b,0));
      for(let l=1;l<=r;l++)assert.equal(makeSteps('range',r,l,n).reduce((sum,s)=>sum+(s.side==='left'?-1:1)*tree[s.index],0),values.slice(l-1,r).reduce((a,b)=>a+b,0));
    }
  }
});
test('point update touches exactly the nodes required by later prefix sums',()=>{
  for(let n=1;n<=32;n++){const values=Array.from({length:n},(_,i)=>i-4);
    for(let index=1;index<=n;index++){const tree=makeTree(values),updated=[...values];updated[index-1]+=5;
      for(const step of makeSteps('update',index,1,n))tree[step.index]+=5;
      for(let r=1;r<=n;r++)assert.equal(makeSteps('query',r,1,n).reduce((sum,s)=>sum+tree[s.index],0),updated.slice(0,r).reduce((a,b)=>a+b,0));
    }
  }
});
test('invalid ranges and indices cannot start a trace',()=>{assert.throws(()=>makeSteps('query',0),/outside/);assert.throws(()=>makeSteps('update',9),/outside/);assert.throws(()=>makeSteps('range',3,4),/left index/);});
