// The only clock here is the sequence of accepted turns. No DOM, network or audio.
const RADI_AIO_LIMIT=29500;
class Battle {
  constructor(allies,enemies,{mode='sandbox',seed=1,scale=1,mod=null,upgrades={},opponent={},histories={},opponentHistories={},equipment={},opponentEquipment={},pollen=[],opponentPollen=[],gilded=[],opponentGilded=[],preview=false,table=[],council=false}={}){
    const boss=['boss','toro','golem'].includes(mode);
    if(!validTeam(allies,null,25,true) || !(boss ? enemies.length===1&&enemies[0]===(mode==='golem'?GOLEM:mode==='toro'?HORDA_TORO:TROLL_RADI) : (preview&&Array.isArray(enemies)&&!enemies.length)||validTeam(enemies,null,25,true)) ||
      !Number.isSafeInteger(seed)||!Number.isFinite(scale)||scale<=0||scale>(mode==='campaign'?1.014:1))throw Error('Nieprawidłowe dane walki');
    equipment=singleGear(equipment);
    opponentEquipment=singleGear(opponentEquipment);
    this.seed=seed;
    this.random=seededRand(seed);
    this.mode=mode;
    this.mod=mod?.id;
    this.events=[];
    this.round=1;
    this.clock=0;
    this.first=null;
    this.turn=0;
    this.result=null;
    this.units=[];
    this.bossDamage=0;
    this.radiLimit=mode==='boss'&&allies.some(h=>h.name==='Aio')?RADI_AIO_LIMIT:null;
    this.factionBonus=competitiveMode(mode)?factionMatchup(allies,enemies,upgrades,opponent):0;
    for(const [side,team,points] of [['ally',allies,upgrades],['enemy',enemies,opponent]]){
      const syn=calcTeamSynergies(team);
      const modifier=competitiveMode(mode)?arenaBonus(team,syn,points)/100:0;
      const holyGuard=team.filter(h=>['Paladyn','Strażnik'].includes(h.trait)).length>=2;
      team.forEach((h,i)=>{
        const stats=getEffectiveHeroStats(h,points,side==='ally'?equipment:opponentEquipment);
        const decorated=(side==='ally'?pollen:opponentPollen).includes(h.name);
        const aura=syn.hasVax&&h.trait==='Ziemie Zakazane'?1.02:1;
        const factor=aura*(1+(side==='ally'?1:-1)*this.factionBonus/100)*(1+modifier)*(side==='ally'?(mode==='campaign'?1.08:1):scale);
        const hp=Math.max(80,Math.round(stats.hp*syn.hpMult*factor));
        this.units.push({...h,...stats,decorated,gilded:(side==='ally'?gilded:opponentGilded).includes(h.name),id:side+'_'+i,side,hp,maxHp:hp,alive:true,
          atk:Math.max(25,Math.round(stats.atk*syn.atkMult*factor)),init:Math.round(stats.init*syn.initMult*aura),
          spCd:0,ultCd:h.ult?Math.max(0,h.ult.startCd-(this.mod==='ancient_runes'?1:0)):99,
          shield:0,barriers:[],guardAbsorbed:0,taunt:+h.startTaunt,stealth:+h.startStealth,
          dots:[],timers:{},fresh:new Set(),rhythm:0,received:0,tm:0,stunned:false,stunImm:false,
          table:mode==='arena'&&!!table[side==='ally'?0:1],holyGuard,stories:[],storyUsed:[],immunities:[],
          council:boss&&side==='ally'&&!!council,ring:(side==='ally'?equipment:opponentEquipment).ring===h.name,
          amulet:(side==='ally'?equipment:opponentEquipment).amulet===h.name,
          movesLeft:mode==='boss'&&side==='ally'?10:999,dmgDealt:0,healDone:0,shieldAbsorbed:0,ultsUsed:0,crits:0,maxHit:0});
      });
    }
    if(this.mod==='iron_bastion')for(const u of this.units)grantBarrier(u,'scenario',Math.round(u.maxHp*.1));
    for(const u of this.units){
      if(u.openingIntercept)status(u,'intercept',u.openingIntercept,1);
      if(u.openingGuard)this.protectWeakest(u,u.openingGuard,1);
    }
    for(const u of this.units)u.order=this.random();
    applyStories(this,histories,['arena','pvp_live','sandbox','duel1v1'].includes(mode)?opponentHistories:{},upgrades,opponent);
    if(!preview)this.advance();
  }
  living(side){return this.units.filter(u=>u.alive&&u.side===side);}
  opponents(u){return this.living(u.side==='ally'?'enemy':'ally');}
  sample(pool,n){
    const a=pool.slice(),out=[];
    while(a.length&&out.length<n)out.push(a.splice(Math.floor(this.random()*a.length),1)[0]);
    return out;
  }
  event(u,text,kind='info',details={}){
    this.events.push({id:u.id,text,kind,hp:u.hp,shield:u.shield,alive:u.alive,...details});
  }
  end(){
    const a=this.living('ally'),e=this.living('enemy');
    if(this.mode==='boss' && (this.radiLimit!==null&&this.bossDamage>=this.radiLimit || !e.length || a.every(u=>!u.movesLeft)))this.result='boss';
    else if(!a.length||!e.length)this.result=a.length?'ally':e.length?'enemy':'draw';
    else if((this.round>=300||this.turn>=3000)&&!this.active)this.result='draw';
    if(this.result)this.active=null;
    return !!this.result;
  }
  damageHp(u,t,amount,kind,details={}){
    if(!t.alive)return 0;
    if(!Number.isFinite(amount))throw Error('Nieprawidłowe obrażenia');
    if(kind!=='hit'&&kind!=='crit'&&kind!=='redirected'){
      if(u.table)amount*=1.01;
      if(u.council&&t.side==='enemy')amount*=1.02;
      if(t.name==='Golem'&&['Ziemie Zakazane','Łowca','Paladyn'].includes(u.trait))amount*=1.2;
      if(t.passive==='shadowWard'&&t.shield)amount*=.8;
    }
    if(t.mirror&&u!==t&&amount>=.5&&kind!=='reflect'){
      t.mirror=false;
      this.event(t,'Zwierciadło Divesa','guard');
      this.damageHp(t,u,amount,'reflect');
      return 0;
    }
    let actual=Math.min(t.hp,Math.max(0,Math.round(amount)));
    // Settle all sources at the same HP boundary, including the last hit of a combo and reflected hits.
    if(this.radiLimit!=null&&t.trait==='Boss')actual=Math.min(actual,Math.max(0,this.radiLimit-this.bossDamage));
    if(kind!=='dot' && (t.amulet||t.protectedTurn===this.turn)){
      if(t.amuletTurn!==this.turn){
        t.amuletTurn=this.turn;
        t.fullAtStart=t.hp===t.maxHp;
      }
      if(actual===t.hp&&t.fullAtStart){
        if(t.amulet){
          t.amulet=false;
          t.protectedTurn=this.turn;
          this.event(t,'Amulet z Beledoru','guard');
        }
        actual=t.hp-1;
      }
    }
    t.hp-=actual;
    u.dmgDealt+=actual;
    if(actual&&(u.passive==='bond'||u.name==='Scorpio')){
      const linked=this.living(u.side).find(a=>u.name==='Scorpio'?a.passive==='bond':a.name==='Scorpio');
      if(linked)this.heal(u,linked,actual*(u.name==='Scorpio'?10:15)/linked.maxHp);
    }
    if(kind==='reflect')u.reflected=(u.reflected||0)+actual;
    u.maxHit=Math.max(u.maxHit,actual);
    if(t.trait==='Boss')this.bossDamage+=actual;
    if(actual)this.event(t,'−'+actual,kind,{sourceId:u.id,amount:actual,...details});
    if(!t.hp){
      if(t.isRevive&&(!t.revived||t.extraRevive)){
        if(t.revived){t.extraRevive=false;t.tm=100;}
        t.revived=true;
        t.hp=Math.round(t.maxHp*.2);
        this.event(t,'Odrodzenie','heal',details);
      }else{
        t.alive=false;
        clearBarriers(t);
        this.event(t,'Poległ','death',{sourceId:u.id,...details});
        for(const ally of this.living(t.side)){
          if(ally.fallenHeal)this.heal(ally,ally,ally.fallenHeal);
        }
      }
    }
    return actual;
  }
  newRound(){
    for(const t of this.units.filter(t=>t.alive)){
      let cap=t.trait==='Boss'?500:Infinity;
      for(const d of t.dots){
        const amt=Math.min(cap,Math.round(d.power*(t.isRevive ? .60:1)));
        this.damageHp(this.units.find(a=>a.id===d.source),t,amt,'dot',{dotKind:d.kind,trueDamage:true});
        cap-=amt;d.power*=.6;d.turns--;
      }
      t.dots=t.dots.filter(d=>d.turns>0);
      if(this.round===1)for(const k of ['taunt','stealth'])if(!t.timers[k])t[k]=0;
    }
    if(this.end())return;
    this.round++;
    this.first=null;
  }
  rate(u){
    const speed=(1-(u.slow||0)/100)*(1+((u.haste||0)+(u.name==='Azanellox'?5*u.rhythm:0))/100);
    return Math.max(.4,speed)*(75+.62*u.init)/150;
  }
  shiftMeter(u,amount){
    if(!u?.alive||!u.movesLeft||!Number.isFinite(amount)||!amount)return;
    if(amount<0){
      if(u.tempoDelayed)return;
      u.tempoDelayed=true;
    }
    const before=u.tm;
    u.tm=Math.max(0,Math.min(199,u.tm+amount));
    const delta=Math.round(u.tm-before);
    if(delta)this.event(u,(delta>0?'+':'')+delta+'% tury','tempo',{amount:delta});
  }
  eligible(){return this.units.filter(u=>u.alive&&u.movesLeft>0);}
  timeToTurn(u){return Math.max(0,100-u.tm)/this.rate(u);}
  get queue(){
    return this.remoteQueue??this.preview();
  }
  preview(limit=6){
    if(!this.active||this.result)return [];
    // Let the same scheduler run over an isolated snapshot with no new moves.
    const copy=Object.assign(Object.create(Battle.prototype),this,{
      units:structuredClone(this.units),events:[],
      random(){throw Error('Prognoza nie może zużyć RNG walki');}
    });
    copy.active=copy.units.find(u=>u.id===this.active.id);
    const queue=[];
    for(let i=0;i<limit;i++){
      copy.finish(copy.active);
      copy.advance();
      if(!copy.active)break;
      queue.push(copy.active.id);
    }
    return queue;
  }
  beginPassives(u){
    u.ribbonUsed=false;
    if(u.passive==='friend'&&(u.friendStacks||0)<5){u.friendStacks=(u.friendStacks||0)+1;u.atk+=5;this.event(u,'+5 ATK','story');}
    if(u.decay){
      const source=this.units.find(a=>a.id===u.decay);
      const boss=u.trait==='Boss';
      const lost=this.damageHp(source,u,boss?Math.min(100,u.maxHp*.1):u.maxHp*.1,'dot',{dotKind:'decay',trueDamage:true});
      if(boss&&--u.decayLeft===0){delete u.decay;this.event(u,'Rozpad wygasł','story');}
      if(lost){source.evd+=.02;this.event(source,'+2 p.p. uniku','story');}
      if(!u.alive)return;
    }
    if(u.passive==='stoneFeet')this.heal(u,u,5*(1-ratio(u)));
    if(u.passive==='embers'){
      const burning=this.opponents(u).filter(t=>t.dots.some(d=>d.kind==='burn')).length;
      if(burning)this.heal(u,u,Math.min(25,5*burning));
    }
  }
  advance(){
    const epsilon=1e-8;
    this.active=null;
    while(!this.end()){
      const pool=this.eligible();
      if(!pool.length){this.result='draw';return;}
      const wait=Math.min(...pool.map(u=>this.timeToTurn(u)));
      const boundary=this.round*100-this.clock;
      const elapsed=Math.min(wait,boundary);
      this.clock+=elapsed;
      for(const u of pool)u.tm+=elapsed*this.rate(u);
      if(boundary<=wait+epsilon){
        this.newRound();
        if(this.result)return;
      }
      const u=this.eligible().filter(t=>t.tm>=100-epsilon)
        .sort((a,b)=>b.tm-a.tm||b.init-a.init||a.order-b.order)[0];
      if(!u)continue;
      this.turn++;
      this.first??=u.id;
      u.tm=Math.max(0,u.tm-100);
      this.beginPassives(u);
      if(!u.alive)continue;
      u.tempoDelayed=false;
      u.spCd=Math.max(0,u.spCd-1);
      if(u.ult)u.ultCd=Math.max(0,u.ultCd-1);
      u.stunImm=!!u.stunned;
      if(u.stunned){
        u.stunned=false;
        this.event(u,'Pominięta tura','skip');
        this.finish(u);
        continue;
      }
      if(u.gift==='wisdom'&&!u.wisdomUsed){
        u.wisdomUsed=true;
        const top=this.opponents(u).sort((a,b)=>b.hp-a.hp)[0];
        if(top)status(top,'ultBlock',1,Math.max(1,top.timers.ultBlock||0));
      }
      this.active=u;
      return;
    }
  }
  finish(u){
    expire(u);
    u.areaCover=false;
    if(this.mode==='boss'&&u.side==='ally')u.movesLeft--;
    this.active=null;
  }
  ready(u,type){
    return u?.alive && this.units.includes(u) && this.active===u && !this.result && !u.stunned && u.movesLeft>0 &&
      (type==='basic'||(type==='special'&&!!u.special&&!u.spCd)||(type==='ult'&&!!u.ult&&!u.ultCd&&!u.ultBlock&&!u.bossDecaySpent&&(!u.ult.cursedOnly||this.opponents(u).some(t=>t.curse))));
  }
  targets(u,bypass=false,reveal=false){
    const opp=this.opponents(u),visible=opp.filter(t=>!t.stealth);
    const pool=visible.length&&!reveal?visible:opp;
    const forced=pool.filter(t=>t.taunt&&!t.mark);
    return !bypass&&forced.length?forced:pool;
  }
  damp(){
    const first=this.mod==='blood_mist'?3:ENG.dampStartRound;
    return Math.max(.2,1-ENG.dampPerRound*Math.max(0,this.round-first+1));
  }
  heal(u,t,pct){
    if(!t.alive)return;
    const actual=Math.min(t.maxHp-t.hp,Math.round(t.maxHp*pct/100*this.damp()*(1-(t.antiheal||0)/100)));
    if(actual>0){t.hp+=actual;u.healDone+=actual;this.event(t,'+'+actual,'heal');}
  }
  shield(t,pct,time){
    const gain=grantBarrier(t,'skill',Math.round(t.maxHp*pct/100),time??null);
    if(gain)this.event(t,'+'+gain,'shield',{amount:gain});
  }
  storyShield(t,amount,source){
    const gain=grantBarrier(t,source,amount);
    if(gain)this.event(t,'+'+gain+' tarczy · Historia '+(['I','II','III'][(CARD_BY_ID[source]?.number||1)-1]),'story',{amount:gain});
  }
  chooseGuard(t,area,attacker){
    return this.living(t.side).filter(g=>g!==t&&g!==attacker&&!g.stunned).map(unit=>({
      unit,half:unit.passive==='sentinel'&&(member(t,'Darkaban')||member(t,'Strażnik')),share:Math.max(unit.passive==='sentinel'&&(member(t,'Darkaban')||member(t,'Strażnik'))?30:0,unit.guardTarget===t.id?unit.guard||0:0,area?unit.intercept||0:0)
    })).sort((a,b)=>b.share-a.share).find(guard=>guard.share>0);
  }
  protectWeakest(unit,share,turns){
    const target=this.living(unit.side).filter(u=>u!==unit).sort((a,b)=>a.maxHp-b.maxHp)[0];
    if(!target)return;
    unit.guardTarget=target.id;
    status(unit,'guard',share,turns);
  }
  hit(u,t,s,mult,{index=0,main=true,area=false,secondary=false,reaction=false}={}){
    if(!t.alive||!u.alive)return false;
    const dodge=Math.min(ENG.evdCap,t.evd+(t.rhythm*5+(t.dodge||0))/100+(this.mod==='sandobis' ? .05:0));
    const firstCrit=u.passive==='firstStrike'&&!u.bonMoved&&!reaction;
    if(!firstCrit&&!area&&!s.sure&&!u.ignoreEvasion&&this.random()<dodge){
      this.event(t,'Unik','evade',{sourceId:u.id,index});
      if(t.evadeMeter){this.shiftMeter(t,t.evadeMeter);removeStatus(t,'evadeMeter');}
      if(t.passive==='ribbon'&&!t.ribbonUsed){t.ribbonUsed=true;t.rhythm=Math.min(3,t.rhythm+1);this.shiftMeter(t,15);}
      storyReaction(this,t,'evade');
      return false;
    }
    const attack=u.atk*(u.curse ? .85:1)*(1+(u.power||0)/100)*(u.weaken ? .85:1);
    const quarry=u.passive==='quarry'&&(t.taunt||t.shield);
    const pierce=Math.min(1,u.prc+(quarry?.15:0)+(u.passive==='siege'&&t.mark?.25:0)+((s.pierce||0)+(index?s.secondPierce||0:0)+(t.mark?s.markPierce||0:0)+
      (s.hiddenMark&&u.stealth?20:0)+(s.executeCrit&&ratio(t)<.5?25:0))/100);
    const bark=t.passive==='bark'&&['Paladyn','Strażnik','Ziemie Zakazane'].some(g=>member(u,g));
    const def=(t.def+(bark?30:0))*(t.curse ? .85:1)*(t.abreak ? .75:1)*(1+(t.armor||0)/100)*(1-pierce);
    const targetHpRatio=ratio(t);
    let extra=s.addAtk||0;
    if(!reaction&&main&&!index){
      for(const id of u.stories){
        const perk=CARD_BY_ID[id].effect.hit,key=id+':hit';
        if(perk&&!u.storyUsed.includes(key)&&storyHitCondition(perk.condition,t)){
          u.storyUsed.push(key);
          this.event(u,'Karta Historii I','story');
          extra+=perk.atk/100;
        }
      }
    }
    let dmg=attack*(mult+extra)*100/(100+def*(t.trait==='Boss' ? .16:.35));
    const bleed=t.dots.filter(d=>d.kind==='bleed').length,burn=t.dots.filter(d=>d.kind==='burn').length;
    const conditions={bleed,curseOrBleed:t.curse||bleed,bleedOrLow:bleed||ratio(t)<.5,markOrLow:t.mark||ratio(t)<.5,
      curseOrBurn:t.curse||burn,hiddenOrMark:u.stealth||t.mark,bigger:t.maxHp>u.maxHp,taunting:u.taunt,first:this.first===u.id};
    if(s.bonus&&(conditions[s.bonus]||t[s.bonus]))dmg*=1+s.extra/100;
    if(u.table)dmg*=1.01;
    if(u.council&&t.side==='enemy')dmg*=1.02;
    if(t.name==='Golem'&&['Ziemie Zakazane','Łowca','Paladyn'].includes(u.trait))dmg*=1.2;
    if(quarry)dmg*=1.18;
    if(u.passive==='bloodTrail'&&bleed)dmg*=1.1;
    const violet=u.passive==='violet'&&t.curse;
    if(violet)dmg*=1.12;
    if(u.passive==='silentArrow'&&u.stealth){
      dmg*=1+u.arrowBonus/100;
      if(!u.silentUsed){u.silentUsed=true;this.shiftMeter(u,u.arrowTempo);}
    }
    if(u.passive==='trap'&&t.slow&&t.trapTurn!==this.turn){this.shiftMeter(t,-8);t.trapTurn=this.turn;}
    if(u.passive==='axeWall'&&bleed&&u.axeTurn!==this.turn){
      u.axeTurn=this.turn;this.shield(u,6);this.shiftMeter(u,10);
    }
    if(s.bleedScale)dmg*=1+bleed*s.bleedScale/100;
    if(s.revenge)dmg*=1+.15*Math.min(u.received,3);
    if(s.detonate==='burn')dmg*=1+(s.detonationBonus||25)*.01*burn;
    if(s.detonate==='bleed')dmg+=t.dots.filter(d=>d.kind==='bleed').reduce((n,d)=>n+d.power*(1-.6**d.turns)/.4,0);
    if(s.detonate)t.dots=t.dots.filter(d=>d.kind!==s.detonate);
    if(s.ownHp)dmg+=u.maxHp*s.ownHp/100;
    if(s.maxHpPct)dmg+=Math.min(BOSS_PCT_DMG_CAP,t.maxHp*s.maxHpPct);
    if(t.darkaban&&member(u,'Darkaban'))dmg*=1.15;
    dmg*=.88+this.random()*.24;
    const hunter=u.passive==='fourFoes'&&['Paladyn','Ziemie Zakazane','Topornik','Strażnik'].some(g=>member(t,g));
    const crt=u.crt+(hunter?.20:0)+(u.passive==='snare'&&t.slow?.08:0)+((u.crit||0)+(s.hitCrit||0)+(index?s.secondCrit||0:0)+(index&&t.mark?s.markedCrit||0:0)+
      (ratio(t)<.7?(s.lowCrit||(s.woundedCrit?20:0)):0)+(s.hiddenFlank&&u.stealth?30:0)+(s.rhythmCrit||0)*u.rhythm)/100;
    const crit=firstCrit||(!area&&this.random()<crt);
    if(crit&&u.passive==='firstStrike')u.evd+=.01;
    if(crit){u.crits++;dmg*=1.5+(s.executeCrit&&ratio(t)<.5 ? .35:0)+(s.critDamage&&t[s.critDamage] ? .25 : 0);}
    if(!area&&t.mark)dmg*=1.2;
    if(u.gift==='hound'&&t.curse){dmg*=1.4;addDot(u,t,'poison',1,1);}
    if(t.passive==='shadowWard'&&t.shield)dmg*=.8;
    const split=s.trueShare|| (u.passive==='spikes'&&!reaction?.2:crit&&u.passive==='raven'?.5:((u.gift==='riposte'&&u.counter)||(crit&&s.critTrue))?.2:0);
    const pure=Math.round(u.maxHp*(s.trueHp||0)/100*(u.council?1.02:1))+(split?Math.round(split*dmg*(1+def*(t.trait==='Boss'?.16:.35)/100)):0);
    if(split)dmg*=1-split;
    if(area){
      if(t.areaCover){dmg*=.86;this.event(t,'Osłona salwy','guard',{index});}
      t.areaCover=true;
    }
    dmg=Math.max(1,Math.round(dmg*(1-(t.brace||0)/100)));
    if((s.strip || (s.markedStrip&&t.mark))&&t.shield){
      clearBarriers(t);
      this.event(t,'Rozbita tarcza','shieldBreak',{sourceId:u.id,index});
    }
    const absorb=absorbBarriers(t,Math.round(dmg*(1-(s.ignoreShield||0)/100)));
    dmg-=absorb;
    if(absorb)this.event(t,'−'+absorb,t.shield?'shieldHit':'shieldBreak',{sourceId:u.id,amount:absorb,index});
    if(absorb&&t.shieldTempo){this.shiftMeter(t,t.shieldTempo);removeStatus(t,'shieldTempo');}
    const guard=(dmg+pure)>0&&this.chooseGuard(t,area,u);
    if(guard){
      const share=Math.round((dmg+pure)*guard.share/100);
      if(share){
        dmg-=share;
        guard.unit.guardAbsorbed+=share;
        const taken=guard.half?Math.round(share/2):share;
        const guardBlock=absorbBarriers(guard.unit,taken);
        this.event(guard.unit,'Osłona '+t.name+' · '+share,'guard',{sourceId:t.id,amount:share,index});
        if(guardBlock)this.event(guard.unit,'−'+guardBlock,guard.unit.shield?'shieldHit':'shieldBreak',
          {sourceId:u.id,amount:guardBlock,index});
        this.damageHp(u,guard.unit,taken-guardBlock,'redirected',{index,...(pierce===1?{trueDamage:true}:{})});
      }
    }
    const actual=this.damageHp(u,t,dmg+pure,crit?'crit':'hit',{index,truePart:pure,...(pierce===1?{trueDamage:true}:{})});
    if(actual&&t.alive&&t.rallyHit){
      this.shiftMeter(t,t.rallyHit);
      removeStatus(t,'rallyHit');
    }
    if(t.reflect&&t.special?.fullReflect&&actual)this.damageHp(t,u,actual*t.reflect/100,'reflect');
    t.received++;
    if(violet&&actual)this.heal(u,u,actual*8/u.maxHp);
    const drain=s.ls==null?u.ls:s.ls+(u.ring ? BLOOD_RING_PP/100 : 0);
    if(drain&&actual)this.heal(u,u,actual/u.maxHp*100*drain);
    if(!reaction){
      const condition=s.tempoCondition;
      const tempo=!condition||(condition==='mark'&&t.mark)||(condition==='burn'&&burn)||(condition==='low'&&targetHpRatio<.5);
      if(s.drainMeter&&tempo&&t.alive)this.shiftMeter(t,-s.drainMeter);
      if(main&&!index&&s.hitMeter&&tempo&&u.alive)this.shiftMeter(u,s.hitMeter);
      if(main&&!index&&s.critMeter&&crit)this.shiftMeter(u,s.critMeter);
      if(main&&!index&&s.allyMeter){
        const ally=this.living(u.side).filter(a=>a!==u).sort((a,b)=>ratio(a)-ratio(b))[0];
        this.shiftMeter(ally,s.allyMeter);
      }
      const oldStun=t.stunned;
      const oldCurse=t.curse;
      applyOnHit(this,u,t,s,main,crit,secondary);
      if(t.alive&&!oldStun&&t.stunned)this.event(t,'Ogłuszenie','stun',{sourceId:u.id,index});
      if(t.alive&&!oldCurse&&t.curse)this.event(t,'Klątwa','curse',{sourceId:u.id,index});
      if(!t.alive&&s.hideOnKill)status(u,'stealth',1,1);
      if(t.alive&&t.thorns&&t.thornTurn!==this.turn){addDot(t,u,'bleed');t.thornTurn=this.turn;}
      if(t.alive&&t.reflect&&actual&&!t.special?.fullReflect)this.damageHp(t,u,actual*t.reflect/100,'reflect');
      if(main&&!index){
        if(crit)storyReaction(this,u,'crit');
        if(!t.alive)storyReaction(this,u,'kill');
      }
    }
    return crit?'crit':'hit';
  }
  act(type,id,turn=this.turn){
    const u=this.active;
    if(turn!==this.turn||!this.ready(u,type))return false;
    const s=skillWithStory(u,type);
    const wanted=this.targets(u,true,s.reveal).find(t=>t.id===id);
    if(!wanted)return false;
    this.events=[];
    const flank=s.flank || (s.hiddenFlank&&u.stealth) || (type==='basic' && (s.flankChance??u.flank) && this.random()<(s.flankChance??u.flank));
    const valid=this.targets(u,flank||s.aoe,s.reveal);
    const target=s.randomSingle?this.sample(this.opponents(u),1)[0]:valid.includes(wanted)?wanted:valid[0];
    const enemies=this.opponents(u);
    const burning=target.dots.some(d=>d.kind==='burn');
    const debuffCount=afflictions(target);
    u.acting=true;
    if(type==='special')u.spCd=s.cd;
    if(type==='ult'){u.ultCd=s.cd;u.ultsUsed++;}
    if(u.isRhythm&&type==='basic')u.rhythm=Math.min(3,u.rhythm+1);
    if(s.rhythmGain)u.rhythm=Math.min(3,u.rhythm+s.rhythmGain);
    if(s.nextInit||s.rhythmInit)this.shiftMeter(u,s.nextInit||s.rhythmInit*u.rhythm);
    support(this,u,s);
    if(s.decay&&!target.immunities.includes('dot')){
      target.decay=u.id;
      if(target.trait==='Boss'){target.decayLeft=5;u.bossDecaySpent=true;}
      this.event(target,'Rozpad','story',{sourceId:u.id});
    }
    if(s.mageHeal&&this.random()<.5){
      const mage=this.living(u.side).filter(a=>a.trait==='Mag').sort((a,b)=>ratio(a)-ratio(b))[0];
      if(mage)this.heal(u,mage,5*(1-ratio(mage)));
    }
    if(!s.mult&&s.drainMeter)this.shiftMeter(target,-s.drainMeter);
    if(s.curseTop)for(const t of enemies.slice().sort((a,b)=>b.atk-a.atk).slice(0,s.curseTop))status(t,'curse',1);
    let mult=s.mult;
    if(s.uncursed&&!target.curse)mult=s.uncursed/100;
    if(s.debuffBonus)mult*=1+.10*Math.min(3,debuffCount);
    if(type==='ult'&&u.isRhythm&&!s.rhythmCrit)mult*=1+u.rhythm*(s.rhythmBonus||10)/100;
    let rest=enemies.filter(t=>t!==target);
    if(s.adjacent)rest=rest.filter(t=>Math.abs(enemies.indexOf(t)-enemies.indexOf(target))===1);
    if(s.rear)rest=rest.slice(-2);
    const victims=s.cursedOnly?enemies.filter(t=>t.curse):s.aoe?enemies:s.random?this.sample(enemies,s.targets):[target,...this.sample(rest,s.targets?s.targets-1:s.splash&&(!s.ifBurn||burning)?s.secondary||2:0)];
    this.last={actor:u.id,type,target:s.decay?target.id:s.cursedOnly?victims[0].id:mult?(s.random?victims[0].id:target.id):u.id,skill:s.name};
    let landed=false,critical=false;
    if(mult>0)for(const t of victims){
      if(s.trueDamage){
        const dealt=this.damageHp(u,t,u.atk*mult*(u.council?1.02:1),'hit',{trueDamage:true,index:0});
        if(u.ls&&dealt)this.heal(u,u,dealt/u.maxHp*100*u.ls);
        continue;
      }
      const secondary=t!==target;
      const strength=s.cursedOnly?mult:s.aoe?mult*(s.areaFactor??ENG.aoeMult):s.splash&&secondary?s.splash/100*(s.scaleSplash?mult/s.mult:1):s.targets?mult*(s.targetFactor??limitedTargetFactor):mult;
      for(let i=0;i<(s.hits||1)&&u.alive&&t.alive;i++){
        const outcome=this.hit(u,t,s,strength/(s.hits||1),{main:!secondary,index:i,area:s.aoe,secondary});
        if(outcome&&!secondary)landed=true;
        if(outcome==='crit'&&!secondary)critical=true;
      }
    }
    if(u.passive==='firstStrike')u.bonMoved=true;
    if(landed&&s.extraCurse)for(const t of this.sample(rest,s.extraCurse))status(t,'curse',1);
    if(mult)removeStatus(u,'weaken');
    if(type==='ult')u.rhythm=0;
    if(s.stealth)status(u,'stealth',1,s.stealth);
    if(landed&&target.alive&&u.alive&&!target.stunned&&!s.aoe&&!s.targets&&
       (target.passive==='royalCounter'||this.random()<(target.counter??(target.cnt*100+(target.addCounter||0)))/100)){
      const index=s.hits||1;
      this.event(target,'Kontra','counter',{sourceId:u.id,index});
      const royal=target.passive==='royalCounter';
      this.hit(target,u,{},royal?.30:.60,{reaction:true,index});
      if(royal)this.shield(target,1);
    }
    if(s.assist&&landed&&u.alive&&target.alive&&(!s.assistCrit||critical)&&(!s.assistChance||this.random()*100<s.assistChance)){
      const pool=assistPool(this,u,s);
      const guard=a=>['Strażnik','Paladyn'].includes(a.trait);
      const helpers=s.preferGuard?pool.sort((a,b)=>Number(guard(b))-Number(guard(a))).slice(0,s.helpers):this.sample(pool,s.helpers||1);
      for(const h of helpers)if(target.alive){
        const index=s.hits||1;
        this.event(h,'Asysta','assist',{sourceId:target.id,index});
        this.hit(h,target,{},s.assist/100,{reaction:true,index});
      }
    }
    if(type==='ult'&&u.passive==='mirror'&&u.alive){u.mirror=true;this.event(u,'Zwierciadło Divesa','guard');}
    if(type==='ult')storyReaction(this,u,'ultimate');
    this.finish(u);
    this.advance();
    return true;
  }
}
