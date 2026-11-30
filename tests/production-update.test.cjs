const {test}=require("node:test"),assert=require("node:assert/strict");
const {plan,density}=require('../span-layout.js');
test('V5 date-side row, continuous overlapping spans, priority and overflow at five heights',()=>{
 const v=(rank,segment=null)=>({rank,segment});
 const days=Array.from({length:7},(_,i)=>[v(0),v(3,'span-a'),v(1),...(i>=2&&i<=4?[v(2,'span-b')]:[])]);
 const p=plan(days,3);assert.deepEqual(p.top,[0,0,0,0,0,0,0]);assert.equal(p.placed.find(x=>x.key==='s:span-a').lane,0);assert.equal(p.placed.find(x=>x.key==='s:span-b').lane,1);
 for(const mode of ['auto','comfortable','compact']) for(const height of [19,38,57,76,100]) {
  const p=density(days,height,{density:mode});const seen=new Set();
  for(const item of p.placed) for(const e of item.entries) {const key=e.day+':'+item.lane;assert(!seen.has(key));seen.add(key);assert.notEqual(e.index,p.top[e.day]);assert((item.lane+1)*p.step<=height);}
  p.hiddenCounts.forEach((n,d)=>assert.equal(n,p.hidden.reduce((sum,x)=>sum+x.entries.filter(e=>e.day===d).length,0)));
 }
});
