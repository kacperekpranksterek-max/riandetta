// Each layer owns its remaining points and its lifetime. Only ordinary skill
// shields replace each other. History and scenario layers remain independent.
function syncBarrierTotal(unit){
  unit.shield=unit.barriers.reduce((sum,layer)=>sum+layer.amount,0);
}
function clearBarriers(unit){
  unit.barriers=[];
  unit.shield=0;
}
function grantBarrier(unit,source,amount,turns=null){
  if(unit.buffBlock||!unit.alive||amount<=0)return 0;
  const old=unit.barriers.find(layer=>layer.source===source);
  if(old&&old.amount>amount)return 0;
  const increase=amount-(old?.amount||0);
  const next={source,amount,turns,fresh:!!unit.acting};
  if(old)Object.assign(old,next);
  else unit.barriers.push(next);
  syncBarrierTotal(unit);
  return increase;
}
function ageBarriers(unit){
  unit.barriers=unit.barriers.filter(layer=>{
    if(layer.fresh){layer.fresh=false;return true;}
    return layer.turns===null||--layer.turns>0;
  });
  syncBarrierTotal(unit);
}
function absorbBarriers(unit,damage){
  let remaining=damage;
  // Spend protections that expire soonest first. Source order resolves ties.
  const order=unit.barriers.slice().sort((a,b)=>(a.turns??Infinity)-(b.turns??Infinity));
  for(const layer of order){
    const spent=Math.min(layer.amount,remaining);
    layer.amount-=spent;
    remaining-=spent;
    if(!remaining)break;
  }
  const absorbed=damage-remaining;
  unit.barriers=unit.barriers.filter(layer=>layer.amount>0);
  unit.shieldAbsorbed+=absorbed;
  syncBarrierTotal(unit);
  return absorbed;
}
