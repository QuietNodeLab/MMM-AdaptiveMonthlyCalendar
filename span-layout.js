/* V5.0 shared-lane planner, standalone MIT adaptation. */
(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory();else root.AdaptiveCalendarSpans=factory();})(typeof self!=="undefined"?self:this,function(){
function plan(days, capacity, reserve=0) {
  // Slot 0 (beside the date) is independent of full-width event lanes.
  const top=days.map(events=>events.findIndex(e=>e.segment==null));
  const groups=new Map();
  days.forEach((events,day)=>events.forEach((e,index)=>{
    if(index===top[day])return;
    const key=e.segment!=null?'s:'+e.segment:'d:'+day+':'+index;
    if(!groups.has(key))groups.set(key,{key,span:e.segment!=null,rank:e.rank,order:index,entries:[]});
    groups.get(key).entries.push({day,index});
  }));
  // Multi-day groups get first access to full-width lanes. Pinning only
  // sorts groups within their type; it cannot displace the reserved row.
  const ordered=[...groups.values()].sort((a,b)=>Number(b.span)-Number(a.span)||(a.span&&b.span?b.entries.length-a.entries.length:0)||a.rank-b.rank||a.order-b.order||a.entries[0].day-b.entries[0].day);
  const usable=Math.max(0,capacity-reserve), slots=days.map(()=>Array(usable).fill(null));
  const placed=[],hidden=[];
  for(const item of ordered){
    const lane=slots[item.entries[0].day].findIndex((_,i)=>item.entries.every(e=>slots[e.day][i]===null));
    if(lane<0){hidden.push(item);continue;}
    item.entries.forEach(e=>slots[e.day][lane]=item.key);placed.push({...item,lane});
  }
  return {top,placed,hidden,hiddenCounts:days.map((_,d)=>hidden.reduce((n,i)=>n+i.entries.filter(e=>e.day===d).length,0)),capacity,reserve};
}
function density(days,height,settings){
  const measure=step=>{
    const capacity=Math.max(0,Math.floor(height/step));
    let result=plan(days,capacity);
    // Reserve actual pixels for the overflow button, not an arbitrary full lane.
    if(result.hidden.length)result=plan(days,Math.max(0,Math.floor((height-(settings.overflowHeight || 20))/step)));
    return {...result,step,hiddenTotal:result.hiddenCounts.reduce((a,b)=>a+b,0)};
  };
  const a=measure(32),b=measure(19);
  return settings.density==='compact'?b:settings.density==='comfortable'?a:b.hiddenTotal<a.hiddenTotal?b:a;
}

return {plan,density};
});
