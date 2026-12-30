// Utility uses visible state and expected outcomes. It never advances the battle RNG.
function decide(b){
  const u=b.active;
  if(b.mode==='golem'&&u.side==='enemy'){const targets=b.targets(u);return {type:'basic',id:targets[(b.turn-1)%targets.length].id};}
  if(b.mode==='toro'&&u.side==='enemy'){
    const type=b.ready(u,'special')?'special':'basic';
    const targets=b.targets(u);
    // Rotate attacks among visible defenders, respecting taunt, without using battle RNG.
    return {type,id:targets[(b.turn-1)%targets.length].id};
  }
  const opponents=b.opponents(u),friends=b.living(u.side);
  const steps=new Map(b.eligible().map(x=>[x.id,b.timeToTurn(x)]));
  const impending=t=>1/(1+(steps.get(t.id)??150)/48);
  const threat=t=>t.atk*(1+.45*impending(t)+(t.ult&&t.ultCd<=1&&!t.ultBlock?.25:0));
  let best=null;
  for(const type of ['basic','special','ult']){
    if(!b.ready(u,type))continue;
    const s=skillWithStory(u,type);
    const recipientsList=recipients(b,u,s);
    let helpful=(s.nextInit||0)*2+(s.rhythmInit||0)*u.rhythm*2;
    helpful+=(s.guard&&friends.length>1?s.guard*3:0)+(s.selfIntercept||s.intercept||0)*2;
    helpful+=(s.brace&&!u.brace?s.brace*2:0)+(s.wardStun&&!u.wardStun?28:0);
    if(s.counter&&!u.counter&&s.taunt){
      const threats=opponents.filter(t=>!t.stunned&&!t.flank&&!t.special?.aoe);
      helpful+=Math.min(260,threats.reduce((sum,t)=>sum+u.atk*.23*impending(t),0));
    }
    if(s.taunt&&!u.taunt&&ratio(u)>.4&&friends.some(a=>a!==u&&ratio(a)<.55))helpful+=95;
    if(s.selfShield)helpful+=Math.max(0,u.maxHp*s.selfShield/100-skilledShield(u))*.38;
    for(const [i,a] of recipientsList.entries()){
      const need=1+Math.max(0,.66-ratio(a))*2;
      const pct=i===0&&s.weakHeal?s.weakHeal:s.heal;
      if(pct)helpful+=Math.min(a.maxHp-a.hp,a.maxHp*pct/100*b.damp()*(1-(a.antiheal||0)/100))*need;
      if(s.shield&&(!s.shieldGroup||member(a,s.shieldGroup))){
        const gain=Math.max(0,a.maxHp*s.shield/100-skilledShield(a));
        helpful+=gain*need*(a.taunt?.62:.39);
      }
      if(s.cleanse||s.cleanDot)helpful+=72*Math.min(s.cleanse||1,s.cleanDot?a.dots.length:afflictions(a));
      if(s.power>a.power||s.power&&!a.power)helpful+=a.atk*Math.max(0,s.power-(a.power||0))/85;
      if(s.armor&&!a.armor)helpful+=a.def*s.armor/110;
      if(s.haste&&!a.haste)helpful+=a.init*s.haste/115;
      if(s.supportMeter)helpful+=s.supportMeter*(1+impending(a));
    }
    if(s.cleanse&&s.scope==='all')helpful+=friends.filter(t=>t.curse||t.stunned).length*65;
    if(s.curseTop)helpful+=45*opponents.filter(t=>!t.curse&&!t.immunities.includes('curse')).slice(0,s.curseTop).length;
    const targets=b.targets(u,s.flank||s.aoe||(s.hiddenFlank&&u.stealth),s.reveal);
    for(const target of targets){
      // Shields do not stop the Horde's piercing stampede.
      let value=['toro','golem'].includes(b.mode)?helpful*(s.heal&&friends.some(t=>ratio(t)<.36)?.46:.13):helpful;
      if(s.decay&&!target.decay&&!target.immunities.includes('dot'))value+=Math.min(target.hp,target.trait==='Boss'?500:.45*target.maxHp)+80;
      if(s.conditionalShield&&target.abreak)value+=Math.max(0,u.maxHp*s.conditionalShield/100-skilledShield(u))*.5;
      const remaining=opponents.filter(t=>t!==target);
      const others=s.adjacent?remaining.filter(t=>Math.abs(opponents.indexOf(t)-opponents.indexOf(target))===1):s.rear?remaining.slice(-2):remaining;
      const splash=s.splash&&(!s.ifBurn||target.dots.some(d=>d.kind==='burn'));
      const count=s.targets?s.targets-1:splash?s.secondary||2:0;
      const victims=s.cursedOnly?opponents.filter(t=>t.curse):s.aoe?opponents:s.random?opponents:[target,...(count?others:[])];
      for(const v of victims){
        const main=s.random||v===target;
        const probability=s.random?Math.min(1,s.targets/opponents.length):main||s.aoe?1:Math.min(1,count/others.length);
        value+=probability*evaluateTarget(b,u,v,s,main,impending,threat);
      }
      const evade=estimatedHit(u,target,s,b);
      if(s.assist&&assistPool(b,u,s).length)
        value+=evade*s.assist*(s.assistChance?s.assistChance/100:1)*1.15;
      value-=type==='ult'?21:type==='special'?8:0;
      if(!best||value>best.value)best={type,id:target.id,value};
    }
  }
  return best;
}
function skilledShield(unit){return unit.barriers.find(layer=>layer.source==='skill')?.amount||0;}
function estimatedHit(u,v,s,b){
  if(s.aoe||s.sure||u.ignoreEvasion)return 1;
  return 1-Math.min(ENG.evdCap,v.evd+(v.rhythm*5+(v.dodge||0))/100+(b.mod==='sandobis'?.05:0));
}
function evaluateTarget(b,u,v,s,main,impending,threat){
  const probability=estimatedHit(u,v,s,b);
  const pierce=Math.min(1,u.prc+((s.pierce||0)+(v.mark?s.markPierce||0:0))/100);
  const baseDef=v.def*(v.curse?.85:1)*(v.abreak?.75:1)*(1+(v.armor||0)/100)*(1-pierce);
  const fire=v.dots.filter(x=>x.kind==='burn').length;
  const bleed=v.dots.filter(x=>x.kind==='bleed').length;
  const conditions={bleed,curseOrBleed:v.curse||bleed,bleedOrLow:bleed||ratio(v)<.5,markOrLow:v.mark||ratio(v)<.5,
    curseOrBurn:v.curse||fire,hiddenOrMark:u.stealth||v.mark,bigger:v.maxHp>u.maxHp,taunting:u.taunt,first:b.first===u.id};
  let value=0;
  if(s.mult){
    let mult=s.cursedOnly?s.mult:s.aoe?s.mult*ENG.aoeMult:s.splash&&!main?s.splash/100:s.targets?s.mult*(s.targetFactor??limitedTargetFactor):s.mult;
    if(s.uncursed&&!v.curse)mult=s.uncursed/100;
    mult+=s.addAtk||0;
    let expected=(u.atk*(u.curse?.85:1)*(u.weaken?.85:1)*(1+(u.power||0)/100))*mult*100/(100+baseDef*(v.trait==='Boss'?.16:.35));
    if(s.aoe&&v.areaCover)expected*=.86;
    if(s.bonus&&(conditions[s.bonus]||v[s.bonus]))expected*=1+s.extra/100;
    if(s.detonate==='burn')expected*=1+.25*fire;
    if(s.ownHp)expected+=u.maxHp*s.ownHp/100;
    if(s.maxHpPct)expected+=Math.min(BOSS_PCT_DMG_CAP,v.maxHp*s.maxHpPct);
    if(!s.aoe)expected*=(1+.5*Math.min(1,u.crt+((u.crit||0)+(s.hitCrit||0))/100))*(v.mark?1.2:1);
    expected*=1-(v.brace||0)/100;
    const shield=s.strip||(s.markedStrip&&v.mark)?0:v.shield;
    const absorbed=Math.min(shield,expected*(1-(s.ignoreShield||0)/100));
    const guard=b.chooseGuard(v,s.aoe,u);
    const damage=(expected-absorbed)*(1-(guard?.share||0)/100);
    value+=Math.min(v.hp,damage)*(1+impending(v)*.23)+absorbed*.38;
    if(damage*.9>=v.hp&&(!v.isRevive||v.revived))value+=360+threat(v);
    else if(main&&!s.aoe&&!s.targets){
      const risk=v.counter??(v.cnt*100+(v.addCounter||0));
      value-=v.atk*risk*.0045+(v.reflect||0)*damage/120;
    }
  }
  const canStun=!v.stunned&&!v.stunImm&&!v.immunities.includes('stun')&&(!s.requireStun||v[s.requireStun]);
  if(canStun)value+=((main?s.mainStun||0:0)+(s.splash&&!main?0:s.stun||0))*threat(v)/(v.wardStun?500:160);
  if(s.ultBlock&&v.ult&&!v.ultBlock&&!v.immunities.includes('ultBlock')&&v.ultCd<=1)value+=threat(v)*.54;
  if(s.mark&&!v.mark)value+=s.mark*.48;
  if(s.weaken&&!v.weaken)value+=threat(v)*.23;
  if(s.curse&&!v.curse&&!v.immunities.includes('curse'))value+=s.curse*.45;
  if(s.abreak&&!v.abreak)value+=s.abreak*.38;
  if(s.slow&&!v.slow)value+=s.slow*.38*impending(v);
  const condition=s.tempoCondition;
  const tempo=!condition||condition==='mark'&&v.mark||condition==='burn'&&fire||condition==='low'&&ratio(v)<.5;
  if(tempo&&main&&s.hitMeter)value+=s.hitMeter*1.6;
  if(tempo&&s.drainMeter&&!v.tempoDelayed)value+=Math.min(v.tm,s.drainMeter)*impending(v)*2.5;
  if(main&&s.allyMeter)value+=s.allyMeter*1.4;
  if(!v.immunities.includes('dot'))value+=((s.burn||0)+(s.poison||0)+(s.bleed||0))*u.atk/1100;
  if(s.detonate==='bleed')value+=bleed*72;
  return value*probability;
}
