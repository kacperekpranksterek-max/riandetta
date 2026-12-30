const debuffs=['buffBlock','stunned','ultBlock','curse','abreak','mark','slow','antiheal','weaken','darkaban'];
const buffs=['power','armor','haste','dodge','crit','counter','addCounter','stealth','taunt','intercept','reflect','thorns','brace','wardStun','guard','shieldTempo','evadeMeter','rallyHit'];
const ratio=u=>u.hp/u.maxHp;
const member=(u,group)=>u.trait===group || u.subs.includes(group);
function status(u,key,value,time=2){
  if ((u.buffBlock&&buffs.includes(key))||!value||u.alive===false||u.immunities?.includes(key)) return;
  if(key==='curse'&&u.holyGuard){
    u.holyGuard=false;
    if(--time<=0)return;
  }
  u[key]=value;
  u.timers[key]=time;
  if(u.acting)u.fresh.add(key);
}
function removeStatus(u,key){
  u[key]=0;
  delete u.timers[key];
}
function expire(u){
  ageBarriers(u);
  for(const key of Object.keys(u.timers)){
    if(!u.fresh.has(key) && --u.timers[key]<=0)removeStatus(u,key);
  }
  u.fresh.clear();
  u.acting=false;
  u.received=0;
}
function cleanse(u,count){
  for(const key of debuffs)if(count && u[key]){removeStatus(u,key);count--;}
  if(count>0)u.dots.splice(0,count);
}
function assistPool(b,u,s){
  const friends=b.living(u.side).filter(a=>a!==u&&!a.stunned);
  if(s.helperGroups)return friends.filter(a=>s.helperGroups.some(g=>member(a,g)));
  if(s.helper==='Ziemie Zakazane'){
    const natives=friends.filter(a=>a.trait===s.helper);
    return natives.length?natives:friends.filter(a=>a.trait!=='Pentamag');
  }
  return friends.filter(a=>!s.helper||member(a,s.helper));
}
function recipients(b,u,s,random=false){
  const friends=b.living(u.side).sort((a,c)=>ratio(a)-ratio(c));
  const others=friends.filter(a=>a!==u);
  const first=(group,compare)=>group.sort(compare).slice(0,1);
  switch(s.scope){
    case 'chieftain':{
      const eligible=others.filter(t=>member(t,'Ziemie Zakazane'));
      return [u,...(random?b.sample(eligible,1):eligible.slice(0,1))];
    }
    case 'forbiddenTrait': {
      const group=friends.filter(a=>a.trait==='Ziemie Zakazane');
      if(u.name==='Vax Rurr'&&group.length===1)return [...group,...others.filter(a=>a.trait!=='Pentamag').sort((a,b)=>b.atk-a.atk).slice(0,2)];
      return group;
    }
    case 'low': return friends.slice(0,1);
    case 'lowest': return first(friends,(a,c)=>a.hp-c.hp);
    case 'all': return friends;
    case 'two': return friends.slice(0,2);
    case 'selfTwo': return [u,...others.slice(0,2)];
    case 'selfOne': return [u,...others.slice(0,1)];
    case 'selfWeak': return [u,...first(others,(a,c)=>afflictions(c)-afflictions(a))];
    case 'selfJukatch': return [u,...others.filter(a=>member(a,'Jukatch')).slice(0,1)];
    case 'strong': return first(friends,(a,c)=>c.atk-a.atk);
    case 'healthy': return friends.sort((a,c)=>c.hp-a.hp).slice(0,2);
    case 'slowest': return first(friends,(a,c)=>a.init-c.init);
    case 'random': return random?b.sample(friends,1):friends.slice(0,1);
    case undefined: return [u];
    default:return friends.filter(a=>member(a,s.scope));
  }
}
function afflictions(t){return debuffs.filter(k=>t[k]).length+t.dots.length;}
function support(b,u,s){
  if(s.purifyNames)for(const friend of b.living(u.side))if(s.purifyNames.includes(friend.name))cleanse(friend,Infinity);
  if(s.brother){
    const brother=b.living(u.side).find(t=>t.name==='Ra Wurix');
    if(brother)b.heal(u,brother,10*(1-ratio(brother)));
  }
  if(s.stackInit&&(u.initStacks||0)<5){u.init+=10;u.initStacks=(u.initStacks||0)+1;b.event(u,'+10 INIT','story');}
  if(s.purify)cleanse(u,Infinity);
  if(s.oath&&u.ultsUsed<=3)u.atk+=20;
  if(s.fortress&&u.ultsUsed<=3)u.atk+=30;
  if(s.flatBarrier)grantBarrier(u,'skill',s.flatBarrier,2);
  if(s.taunt)status(u,'taunt',1,s.taunt);
  if(s.extendTaunt&&u.taunt)status(u,'taunt',1,(u.timers.taunt||0)+1);
  if(s.clearSlow)removeStatus(u,'slow');
  if(s.selfShield)b.shield(u,s.selfShield);
  if(s.selfArmor)status(u,'armor',s.selfArmor,s.time||2);
  if(s.selfDodge)status(u,'dodge',s.selfDodge);
  if(s.selfIntercept)status(u,'intercept',s.selfIntercept);
  if(s.desperateShield&&ratio(u)<.5)b.shield(u,s.desperateShield);
  for(const key of ['brace','wardStun','shieldTempo','evadeMeter','rallyHit'])if(s[key])status(u,key,s[key]);
  if(s.guard){
    const target=recipients(b,u,s.scope? s:{scope:'selfOne'}).find(a=>a!==u);
    if(target){u.guardTarget=target.id;status(u,'guard',s.guard);}
  }
  if(s.teamCrit)for(const a of b.living(u.side))status(a,'crit',s.teamCrit);
  for(const [i,t] of recipients(b,u,s,true).entries()){
    if(s.cleanse)cleanse(t,s.cleanse);
    if(s.cleanDot){
      const index=t.dots.findIndex(d=>u.name!=='Oceanos II'||d.kind!=='poison');
      if(index!==-1)t.dots.splice(index,1);
    }
    if(s.heal)b.heal(u,t,!i&&s.weakHeal?s.weakHeal:s.heal);
    if(s.shield && (!s.shieldGroup||member(t,s.shieldGroup)))b.shield(t,s.shield,s.shieldTime);
    for(const k of ['power','armor','haste','dodge','crit','counter','addCounter','intercept','reflect','thorns'])
      if(s[k])status(t,k,s[k],s.time||2);
    if(s.supportMeter)b.shiftMeter(t,s.supportMeter);
  }
}
function addDot(u,t,kind,stacks=1,turns=2){
  if(!t.alive||t.immunities?.includes('dot')||t.immunities?.includes(kind))return;
  const power=kind==='poison'?u.atk*.11+Math.min(t.maxHp*.022,t.trait==='Boss'?65:Infinity):
    kind==='burn'?Math.min(t.maxHp*.032,t.trait==='Boss'?86:Infinity):u.atk*ENG.dotMult;
  for(let i=0;i<stacks;i++) t.dots.push({kind,source:u.id,power,turns});
}
function applyOnHit(b,u,t,s,main,crit,secondary){
  const cursed=t.curse,slowed=t.slow,marked=t.mark;
  const chance=n=>n>0 && (n>=100 || b.random()*100<n);
  if(s.extend) {
    for(const key of debuffs)if(t.timers[key])t.timers[key]++;
    for(const d of t.dots)d.turns++;
  }
  if(s.extendBurn)for(const d of t.dots)if(d.kind==='burn')d.turns++;
  if(s.reveal){removeStatus(t,'stealth');removeStatus(t,'dodge');}
  if(chance(s.dispel)){
    const k=b.sample(buffs.filter(k=>t[k]),1)[0];
    if(k)removeStatus(t,k);
  }
  if(crit && s.refund)u.ultCd=Math.max(0,u.ultCd-1);
  if(crit && s.critHaste)status(u,'haste',20,1);
  if(crit && s.critSlow)status(t,'slow',s.critSlow);
  if(marked && s.markHaste)status(u,'haste',s.markHaste);
  if(marked && s.markTeamHaste)for(const a of b.living(u.side))status(a,'haste',s.markTeamHaste,1);
  if(s.bleedBuff && t.dots.some(d=>d.kind==='bleed')){status(u,'power',20);status(u,'haste',15);}
  if(s.conditionalShield && t.abreak)b.shield(u,s.conditionalShield);
  if(s.conditionalHeal && (cursed||t.dots.some(d=>d.kind==='bleed')))b.heal(u,u,s.conditionalHeal);
  if(s.curseDodge && cursed)status(u,'dodge',s.curseDodge,1);
  if(chance(s.curse))status(t,'curse',1,s.extendCurse?(cursed?2:1):s.duration||2);
  if(chance(s.mark) || (main && chance(s.mainMark)) || (s.hiddenMark && u.stealth))status(t,'mark',1);
  if(chance(s.abreak) || (s.breakSlow && slowed) || (s.breakFirst && b.first===u.id))status(t,'abreak',1,s.duration||2);
  if(s.buffBlock)status(t,'buffBlock',1,s.buffBlock);
  if(marked&&s.markPower)status(u,'power',s.markPower,1);
  if(s.ultBlock)status(t,'ultBlock',1,Math.max(s.ultBlock,t.timers.ultBlock||0));
  if(s.weaken)status(t,'weaken',1,300);
  if(s.antiheal)status(t,'antiheal',s.antiheal);
  if(s.darkaban)status(t,'darkaban',1);
  if(!t.stunImm&&!t.stunned&&!t.immunities?.includes('stun')&&(!s.requireStun||(s.requireStun==='slow'?slowed:cursed))&&
     ((!(s.splash&&secondary)&&chance(s.stun)) || (main&&chance(s.mainStun)))){
    if(t.wardStun){removeStatus(t,'wardStun');b.event(t,'Ochrona przed ogłuszeniem','guard');}
    else t.stunned=true;
  }
  const fast=!s.fastest || b.living(t.side).sort((a,c)=>c.init-a.init).slice(0,s.fastest).includes(t);
  if(fast && (chance(s.slow)||(secondary&&chance(s.splashSlow))))status(t,'slow',20,s.slowTime||2);
  for(const kind of ['bleed','burn','poison'])if(chance(s[kind])){
    const before=t.dots.length;
    addDot(u,t,kind,s.stacks);
    if(kind==='poison'&&u.passive==='venom'&&t.dots.length>before){
      if(u.venomTurn!==b.turn){u.venomTurn=b.turn;u.venomStacks=0;}
      const stacks=Math.min(4-u.venomStacks,t.dots.length-before);
      u.venomStacks+=stacks;
      if(stacks)b.heal(u,u,5000*stacks/u.maxHp);
    }
  }
  if(secondary && chance(s.splashBleed))addDot(u,t,'bleed');
  if(crit&&s.critBleed)addDot(u,t,'bleed',s.critBleed);
}
