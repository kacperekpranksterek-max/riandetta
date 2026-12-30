// Preview only. No turn, match, inventory mutation or replay entry.
const demoDialog=document.getElementById('skillDemo');
let demoFrame=0;
function endSkillDemo(){
 cancelAnimationFrame(demoFrame);demoFrame=0;
 if(!battle){stopMageVoice();stopImpacts();if(sound.sources.size)sound.cancel();}
}
// The previous dialog's close event may arrive after the next preview starts.
demoDialog.addEventListener('close',()=>{if(!demoDialog.open)endSkillDemo();});
document.querySelector('#portraitView img').addEventListener('click',()=>document.getElementById('portraitView').close());
function openSkillDemo(id){
 if(battle)return;
 const base=id===GOLEM.id?GOLEM:id===HORDA_TORO.id?HORDA_TORO:id===TROLL_RADI.id?TROLL_RADI:HEROES[id];
 if(!base)return;
 const extra=!base.ult&&THIRD_CARDS.find(c=>c.hero===base.name&&c.effect.slot==='ult');
 const hero=extra?{...base,ult:extra.effect.skill}:base;
 const actions=document.getElementById('demoActions');
 actions.replaceChildren();
 const foe=hero.trait==='Boss'?HERO_BY_NAME.Hector:TROLL_RADI;
 for(const [key,h] of [['demoHero',hero],['demoFoe',foe]]){
  const img=document.getElementById(key);img.alt=h.name;img.src=getImgCandidates(h.name)[0];
 }
 document.getElementById('demoHint').textContent=mix.reduce?'Ograniczony ruch · statyczny podgląd efektu.':'Dotknij nazwy umiejętności, by powtórzyć pokaz.';
 for(const type of ['basic','special','ult']){
  if(!hero[type])continue;
  const btn=document.createElement('button');btn.className='btn-sm';btn.textContent=hero[type].name+(extra&&type==='ult'?' · III':'');
  btn.onclick=()=>{
   for(const child of actions.children)child.setAttribute('aria-pressed',String(child===btn));
   document.getElementById('demoName').textContent=hero.name+' · '+hero[type].name;
   playSkillDemo(hero,type);
  };
  actions.append(btn);
 }
 demoDialog.showModal();actions.lastElementChild.click();
}
function playSkillDemo(hero,type){
 endSkillDemo();ensureAudio();playMageVoice(hero,type,1,demoDialog);
 const art=battleArt(hero,type),scene=art.scene,skill=hero[type],host=demoDialog.querySelector('canvas'),c=host.getContext('2d');
 const w=host.clientWidth,h=host.clientHeight,scale=Math.min(devicePixelRatio,2);
 host.width=w*scale;host.height=h*scale;c.scale(scale,scale);
 const support=art.support;
 const origin={x:w*.23,y:h*.59},to=support?origin:{x:w*.77,y:h*.41};
 const path={art,span:Math.min(w,h)*.36,...to,sx:origin.x,sy:origin.y};
 const start=performance.now(),duration=art.windup*1.65*MOTION_TIME;
 let hit=false,accent=false;
 masterySound(art,'cast',1,duration);
 playBattleSample(scene.wind,{volume:.42,rate:scene.pitch,priority:3});
 function tick(now){
  if(!demoDialog.open||battle)return endSkillDemo();
  const elapsed=Math.max(0,now-start),p=mix.reduce?.66:elapsed/duration;
  c.clearRect(0,0,w,h);
  if(p<1){
   drawCombatCue(c,{...path,phase:'scene'},p);
   drawCombatCue(c,{art,...origin,phase:'cast'},p);
   if(art.ranged&&!support&&p>.2&&scene.form!=='dragon')drawCombatCue(c,{...path,phase:'travel'},(p-.2)/.8);
  }
  if(!accent&&p>.5&&art.rank===2){
   if(art.mastery)masterySound(art,'rise');
   else playBattleSample(art.sound,{volume:.22,rate:.82*scene.pitch});
   accent=true;
  }
  if(elapsed>=duration){
   if(!hit){masterySound(art,'impact');playBattleSample(scene.impact,{volume:.51,rate:scene.pitch,priority:3});hit=true;}
   if(mix.reduce){demoFrame=0;return;}
   const q=(elapsed-duration)/(675*MOTION_TIME);
   if(q>=1){demoFrame=0;return;}
   if(art.mastery)drawCombatCue(c,{art,...to,phase:'burst'},q);
   drawCombatCue(c,{art,...to,phase:'contact',kind:support?art.status||'shield':'hit'},q);
  }
  demoFrame=requestAnimationFrame(tick);
 }
 tick(start);
}
