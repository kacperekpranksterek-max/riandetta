let overlay,frame,lastFrame,battleBounds;
const effectTimers=new Set();

function afterEffect(ms,run){
  if(ms<=0){run();return;}
  const timer=setTimeout(()=>{effectTimers.delete(timer);run();},ms);
  effectTimers.add(timer);
}
function cancelEffects(){
  stopMageVoice();
  for(const timer of effectTimers)clearTimeout(timer);
  effectTimers.clear();
  cancelAnimationFrame(frame);frame=null;
  fx.effects.length=0;fx.particles.length=0;fx.flashCards.clear();fx.shakeMag=0;
  if(overlay)overlay.hidden=true;
  fx.hitStopMs=0;
  document.querySelectorAll('#battleScreen .float-txt,.portrait-flare,.reaction-tag').forEach(el=>el.remove());
  for(const a of document.getElementById('battleScreen')?.getAnimations({subtree:true})||[])a.cancel();
  if(sound.sources.size)sound.cancel();
  stopImpacts();
}
function ensureEffectsCanvas(){
  if(mix.reduce||document.hidden)return;
  if(!overlay){
    overlay=document.createElement('canvas');
    overlay.id='battleEffects';overlay.setAttribute('aria-hidden','true');
    overlay.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:75';
    document.body.append(overlay);
  }
  const top=document.getElementById('enemyGrid')?.getBoundingClientRect().top??0;
  const bottom=document.getElementById('allyGrid')?.getBoundingClientRect().bottom??innerHeight;
  battleBounds=[Math.max(0,top-18),Math.min(innerHeight,bottom+12)];
  overlay.hidden=false;
  if(!frame){lastFrame=performance.now();frame=requestAnimationFrame(drawEffects);}
}
function battleCue(art,phase,position,extra={}){
  if(mix.reduce||document.hidden)return;
  if(fx.effects.length>=90)return;
  fx.particleCap={low:38,medium:100,high:220}[mix.quality];
  fx.effects.push({type:'combat_cue',started:performance.now(),art,phase,...position,t:0,dur:.40,...extra});
  ensureEffectsCanvas();
}
// Short swells follow the weapon's flight. Keep a little headroom for spoken ultimates.
function skillAccent(art,t,tempo){
  if(!audioCtx||sound.muted||document.hidden||mix.reduce)return;
  const {scene,rank,identity,gesture,weapon,status,support,ranged}=art;
  const tone=scene.pitch*(.92+(identity%9)*.022);
  const gain=[.064,.095,.13][rank]*(art.mastery?.68:1)/Math.sqrt(tempo);
  const dark=gesture==='seal'||['hex','poison','dragon','blood'].includes(weapon);
  const heavy=['axe','earth','shield','hammer'].includes(weapon)||art.trait==='Strażnik';
  const magic=support||status==='heal'||['holy','water','storm','crown','hector'].includes(weapon);
  if(dark){
    sound.whoosh({startFreq:880*tone,endFreq:79,dur:t*.76,gain:gain*1.52,q:5});
    sound.thud({pitch:111*tone,endPitch:38,dur:t*.52,gain:gain*1.4,delay:t*.57});
  }else if(magic){
    const freq=(status==='heal'?1430:955)*tone;
    sound.steelRing({baseFreq:freq,dur:t*.82,gain:gain*.42});
    sound.steelRing({baseFreq:freq*1.503,dur:t*.68,gain:gain*.31,delay:t*.36});
  }else if(heavy){
    sound.whoosh({startFreq:150,endFreq:530*tone,dur:t*.46,gain:gain*1.55,q:2});
    sound.thud({pitch:179*tone,endPitch:47,dur:.18,gain:gain*1.8,delay:t*.64});
  }else{
    const count=Math.min(3,art.hits>1?art.hits:gesture==='rake'?2:1);
    for(let i=0;i<count;i++){
      const delay=t*(.22+i*.45/count);
      sound.whoosh({startFreq:(ranged?1080:2880)*tone,endFreq:ranged?3590:329,dur:t*.48,gain:gain/Math.sqrt(count),q:ranged?4:1.75,delay});
    }
    if(!ranged)sound.steelRing({baseFreq:1720*tone,dur:.17,gain:gain*.47,delay:t*.71});
  }
}
function prepareEffects(u,type,target,windup){
  const art=battleArt(u,type);
  for(let i=fx.effects.length-1;i>=0;i--)if(fx.effects[i].entrance)fx.effects.splice(i,1);
  if(document.hidden||mix.reduce)return art;
  const origin=getCardCenter(u.id),dest=art.support?origin:getCardCenter(target);
  const duration=windup/1000,scene=art.scene;
  const voiceKey=(HERO_BY_NAME[u.name]?.id||0)%11;
  const layer=art.support?'ward':u[type]?.burn?'fire':u[type]?.poison?'venom':u[type]?.bleed?'cleave':
    ({'Łowca':'bolt','Asasyn':'talon','Mag':'crystal','Tancerz ostrzy':'dance','Strażnik':'granite','Topornik':'hammer','Czarnoksiężnik':'eclipse','Paladyn':'judgement','Ziemie Zakazane':'stone'})[u.trait]||'steel';
  if(layer!==scene.wind&&mix.quality!=='low')afterEffect(windup*.32,()=>playBattleSample(layer,{volume:[.071,.11,.14][art.rank],rate:.86+voiceKey*.033,priority:art.rank+1}));
  // Animate from the actor to the resolved target. Secondary effects are tied to the event list.
  battleCue(art,'scene',dest,{sx:origin.x,sy:origin.y,dur:duration});
  const links=new Map();
  for(const event of battle?.events||[]){
    if(event.kind==='counter'||event.kind==='assist')break;
    if(event.id===target||event.id===u.id)continue;
    const support=['heal','shield'].includes(event.kind)&&event.text!=='Odrodzenie';
    if(support||event.sourceId===u.id&&['hit','crit','shieldHit','shieldBreak','evade'].includes(event.kind))links.set(event.id,support);
  }
  for(const [id,support] of links){
    const from=support?origin:dest;
    battleCue(art,'link',getCardCenter(id),{sx:from.x,sy:from.y,support,dur:duration});
  }
  if(art.rank===2&&mix.cinematic){
    const hero=document.querySelector('#card_'+u.id+' .u-portrait-clean img');
    portraitFlare(hero?.parentElement,art,windup);
    hero?.animate([{transform:'scale(1)'},{transform:'scale(1.16)',filter:'brightness(1.45)',offset:.6},{transform:'scale(1)'}],{duration:windup,easing:'ease-in-out'});
  }
  playBattleSample(scene.wind,{volume:[.17,.26,.42][art.rank],rate:scene.pitch,priority:art.rank+1});
  const tempo=Math.max(1,Math.round(playTime(art.windup,false,1)/windup));
  skillAccent(art,duration,tempo);
  masterySound(art,'cast',tempo);
  if(art.mastery&&art.rank===2)afterEffect(windup*.52,()=>masterySound(art,'rise',tempo));
  if(!art.mastery&&art.rank===2&&scene.form!=='dragon')afterEffect(windup*.51,()=>playBattleSample(art.sound,{volume:.22,rate:.82*scene.pitch,priority:2}));
  battleCue(art,'cast',origin,{dur:duration*1.21});
  if(!art.support&&art.ranged&&u.id!==target&&scene.form!=='dragon'){
    const travel=()=>battleCue(art,'travel',dest,{sx:origin.x,sy:origin.y,dur:duration*.8});
    afterEffect(windup*.2,travel);
  }else if(!art.ranged&&u.id!==target){
    const artEl=document.querySelector('#card_'+u.id+' .u-portrait-clean img');
    if(!mix.reduce)artEl?.animate([{filter:'brightness(1)'},{filter:'brightness(1.38) saturate(1.28)'},{filter:'brightness(1)'}],
      {duration:windup,easing:'ease-in-out'});
  }
  return art;
}
function reactionEffects(source,e,ms){
  const origin=getCardCenter(e.id),dest=getCardCenter(e.sourceId);
  const art={...battleArt(source,'basic'),reaction:e.kind,signature:null};
  if(mix.reduce||document.hidden)return;
  highlightReaction(source,e,ms);
  battleCue(art,'response',dest,{kind:e.kind,sx:origin.x,sy:origin.y,dur:ms/1000});
  playBattleSample(e.kind==='assist'?'wind':'steel',{volume:.23,rate:e.kind==='assist'?1.3:.88,priority:2});
}
function drawLegacySignature(u,type,target,speed){
  if(mix.reduce||document.hidden||!fx.hasSignature(u.name))return;
  const targetPoint=getCardCenter(target),origin=getCardCenter(u.id),start=fx.effects.length;
  const muted=sound.muted;
  sound.muted=true;
  try{fx.play(u.name,{basic:'b',special:'s',ult:'u'}[type],{fromX:origin.x,fromY:origin.y,
    toX:targetPoint.x,toY:targetPoint.y,targetId:target});}
  finally{sound.muted=muted;}
  for(let i=fx.effects.length-1;i>=start;i--){
    const e=fx.effects[i];
    if(e.type==='identity_motion'&&e.style==='dragon')fx.effects.splice(i,1);
  }
  const cap=playTime(1,false,speed);
  for(const e of fx.effects.slice(start)){
    e.primary=false;
    e.dur=Math.min(e.dur,{basic:.46,special:.78,ult:1.36}[type])*cap;
  }
  ensureEffectsCanvas();
}
const eventColors={guard:'#93deff',shield:'#a3d8ff',shieldHit:'#a3d8ff',shieldBreak:'#ffc99a',
  heal:'#a3eda8',evade:'#badfff',tempo:'#8de0ff',story:'#f9d483',stun:'#ffc47c',
  skip:'#ffc47c',dot:'#eb839f',crit:'#ffd089',cleanse:'#d4f5c5',counter:'#f4bd8c',assist:'#bce6fa',curse:'#c18cfc'};
function contactEffects(u,type,target,events,art,first,speed=battleSpeed,reaction=false){
  if(document.hidden)return;
  const before=fx.particles.length;
  if(first&&!events.every(e=>e.kind==='evade'))drawLegacySignature(u,type,art.support?u.id:target,speed);
  const seen=new Set(),kinds=new Set(events.map(e=>e.kind));
  if(first&&art.mastery&&!reaction&&(!events.length||events.some(e=>e.kind!=='evade'))){
    const focus=art.support?u.id:events.find(e=>['hit','crit','shieldHit','shieldBreak'].includes(e.kind))?.id||target;
    battleCue(art,'burst',getCardCenter(focus),{dur:playTime(art.rank===2?.62:.35,false,speed)});
    masterySound(art,'impact',speed);
  }
  for(const event of events){
    const {id,kind,sourceId}=event;
    if(kind==='redirected')continue;
    if(seen.has(id+kind))continue;
    seen.add(id+kind);
    const c=getCardCenter(id),source=sourceId&&getCardCenter(sourceId);
    const dotColors={burn:'#ff962f',poison:'#aff043',bleed:'#dc254b'};
    const hue=dotColors[event.dotKind]||eventColors[kind]||art.scene.ink;
    if(kind==='dot'&&event.dotKind&&!kinds.has('sound-'+event.dotKind)){
      kinds.add('sound-'+event.dotKind);
      playBattleSample(({decay:'venom',burn:'fire',poison:'venom',bleed:'cleave'})[event.dotKind],{volume:.16,rate:event.dotKind==='bleed'?.83:1.13});
    }
    const fate=event.text==='Odrodzenie'?'revive':kind;
    if(fate==='shieldBreak')battleCue(art,'fracture',c,{kind:'shield',span:30,dur:playTime(.56,reaction,speed)});
    if(['death','revive'].includes(fate)){
      battleCue(art,'fate',c,{kind:fate,dur:playTime(.7,reaction,speed)});
      if(kind==='death')continue;
    }
    if(['hit','crit','shieldBreak'].includes(kind)&&!mix.reduce){
      const img=document.querySelector('#card_'+id+' .u-portrait-clean img');
      img?.animate([{filter:'brightness(1.65) saturate(.68)'},{filter:'brightness(1)'}],{duration:playTime(185,reaction,speed)});
    }
    if(kind==='counter'||kind==='assist')continue;
    battleCue(art,'contact',c,{kind,color:hue,amount:event.amount,dur:playTime(.48,reaction,speed),
      sx:kind==='guard'?source?.x:undefined,sy:kind==='guard'?source?.y:undefined});
    if(mix.reduce||mix.quality==='low'||!['hit','crit','shieldBreak','dot'].includes(kind))continue;
    fx.spawnSparks(c.x,c.y,(kind==='crit'?14:7)+art.rank*4,hue,65,215);
  }
  if(!events.length)battleCue(art,'contact',getCardCenter(art.support?u.id:target),{kind:art.status||'cast',dur:playTime(.4,reaction,speed)});
  for(let i=before;i<fx.particles.length;i++)fx.particles[i].tempo=1/playTime(1,reaction,speed);
  const impact=kinds.has('hit')||kinds.has('crit')||kinds.has('redirected');
  if(kinds.has('death'))playBattleSample('grave',{volume:.48,rate:.89,priority:3});
  if(events.some(e=>e.text==='Odrodzenie'))playBattleSample('revive',{volume:.64,rate:1,priority:4});
  if(kinds.has('shieldBreak'))playBattleSample('crystal',{volume:.42,rate:.94,priority:3});
  else if(kinds.has('shieldHit'))playBattleSample('steel',{volume:.27,rate:1.05,priority:2});
  else if(impact||first&&art.rank>0&&!kinds.has('evade'))playBattleSample(art.scene.impact,{
    volume:[.32,.42,.54][art.rank],rate:art.scene.pitch*(reaction?1.12:1),priority:art.rank+1});
  if(kinds.has('guard')||kinds.has('shield')||kinds.has('heal'))
    playBattleSample('ward',{volume:impact?.15:.26,rate:kinds.has('heal')?1.18:.85});
  if(kinds.has('evade')&&!impact)playBattleSample('wind',{volume:.22,rate:1.4});
  if(kinds.has('assist'))playBattleSample('wood',{volume:.16,rate:1.13});
  if(kinds.has('counter'))playBattleSample('steel',{volume:.32,rate:1.16,priority:3});
  if(kinds.has('crit'))sound.thud({pitch:155,dur:.17,gain:.21});
  if(kinds.has('story'))sound.chime({baseFreq:294,gain:.10,dur:.48});
}
function drawEffects(now){
  frame=null;
  const dt=Math.max(0,Math.min(.25,(now-lastFrame)/1000));
  lastFrame=now;
  const dpr=Math.min(devicePixelRatio,{low:1,medium:1.5,high:2}[mix.quality]);
  const w=Math.round(innerWidth*dpr),h=Math.round(innerHeight*dpr);
  if(overlay.width!==w||overlay.height!==h){overlay.width=w;overlay.height=h;}
  const ctx=overlay.getContext('2d');
  if(!ctx){overlay.hidden=true;return;}
  ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.clearRect(0,0,innerWidth,innerHeight);
  // Keep the cue in sync with its impact timer after a long browser frame.
  for(const cue of fx.effects)if(!fx.hitStopMs&&cue.type==='combat_cue'&&cue.started!=null)
    cue.t=Math.max(0,(now-cue.started)/1000)-dt;
  fx.update(dt);
  if(fx.effects.length||fx.particles.length){
    ctx.save();
    if(battleBounds){
      ctx.beginPath();
      ctx.rect(0,battleBounds[0],innerWidth,Math.max(0,battleBounds[1]-battleBounds[0]));
      ctx.clip();
    }
    fx.draw(ctx);
    ctx.restore();
    frame=requestAnimationFrame(drawEffects);
  }else overlay.hidden=true;
}
