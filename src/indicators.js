// Descriptions stay attached to the visible frame, even when the next turn is queued.
function storyBenefits(u){
 return (u.stories||[]).map(id=>CARD_BY_ID[id]).filter(Boolean)
  .map(c=>'✦ '+'I'.repeat(c.number)+' · '+describeStory(c));
}
function skillDetails(u,slot){
 const skill=u[slot];
 const cards=(u.stories||[]).map(id=>CARD_BY_ID[id]).filter(c=>c&&(c.effect.slot===slot||(slot==='ult'&&c.effect.ultMod)));
 const tag=cards.length?' ✦ '+cards.map(c=>'I'.repeat(c.number)).join('+'):'';
 const extra=cards.filter(c=>c.effect.ultMod).map(describeStory).join(' ');
 // The engine replaces the skill when a story is applied, preserving its name.
 const desc=skill.desc+(extra?' '+extra:'');
 return {name:skill.name+tag,desc,modified:!!tag};
}
function combatBadges(u){
 const list=[];
 const duration=k=>u.timers?.[k]?' · Pozostałe tury postaci: '+u.timers[k]:'';
 function badge(label,style,description){
  list.push(`<button type="button" class="badge b-${style}" data-effect="${escapeHtml(description)}" aria-label="${escapeHtml(label+' · '+description)}" onclick="event.stopPropagation();showStatusInfo(this,true)">${label}</button>`);
 }
 const timed=(key,label,style,description)=>{
  if(u[key])badge(label,style,description.replace(/\.$/,'')+duration(key));
 };
 if(u.amulet)badge('AMULET','buff',FORGE_ITEMS.amulet.desc);
 timed('buffBlock','BLOK','ultblock','Nie może otrzymywać wzmocnień ani tarcz.');
 if(u.shield)badge('TARCZA','buff','Pochłonie do '+u.shield+' obrażeń. '+(u.barriers||[]).map(b=>b.amount+' pkt '+(b.turns===null?'do rozbicia':'· tury: '+b.turns)).join(', '));
 if(u.areaCover)badge('AOE','buff','Kolejne ataki obszarowe zadają o 14% mniej obrażeń do końca tury tej postaci.');
 const protection=[
  ['guard','Przejmuje '+u.guard+'% obrażeń chronionego sojusznika'],
  ['brace','Otrzymuje o '+u.brace+'% mniej obrażeń'],
  ['wardStun','Blokuje jedno ogłuszenie'],
  ['intercept','Przejmuje '+u.intercept+'% obrażeń obszarowych sojusznika']
 ];
 const bonuses=[
  ['power','ATK +'+u.power+'%'],['armor','DEF +'+u.armor+'%'],['haste','Tempo +'+u.haste+'%'],
  ['dodge','Unik +'+u.dodge+' p.p. · limit '+Math.round(ENG.evdCap*100)+'%'],['crit','Krytyk +'+u.crit+' p.p.'],['counter','Szansa kontry '+u.counter+'%'],
  ['addCounter','Kontra +'+u.addCounter+' p.p.'],['reflect','Odbija '+u.reflect+'% utraconego HP'],
  ['thorns','Po trafieniu wywołuje krwawienie raz na turę'],
  ['shieldTempo','Po absorpcji tarczą +'+u.shieldTempo+' do paska tury'],
  ['evadeMeter','Po uniku +'+u.evadeMeter+' do paska tury'],['rallyHit','Po utracie HP +'+u.rallyHit+' do paska tury']
 ];
 for(const [label,rows] of [['OCHR',protection],['+BUFF',bonuses]]){
  const details=rows.filter(([k])=>u[k]).map(([k,text])=>text+duration(k));
  if(details.length)badge(label,'buff',details.join('\n'));
 }
 timed('taunt','TAUNT','taunt','Prowokacja wymusza wybór tej postaci jako celu. Flanka i oznaczenie pozwalają ją ominąć.'+(!u.timers.taunt?' Do końca pierwszej rundy.':''));
 timed('stealth','UKRYCIE','stealth','Nie można wybrać tej postaci jako celu, gdy żyją widoczni sojusznicy.'+(!u.timers.stealth?' Do końca pierwszej rundy.':''));
 if(u.stunned)badge('STUN','stun','Ogłuszenie. Postać traci najbliższą turę, po czym zyska czasową odporność na ogłuszenie.');
 if(u.stunImm)badge('ODP','buff','Odporność na ponowne ogłuszenie do następnej tury tej postaci.');
 timed('antiheal','−LEC','curse','Osłabienie leczenia. Postać odzyskuje o '+u.antiheal+'% mniej HP z leczenia.');
 if(u.mirror)badge('LUSTRO','buff','Zwierciadło Divesa odbije następne obrażenia w ich źródło.');
 if(u.decay)badge('ROZPAD','curse',u.trait==='Boss'?'Do 100 HP na turę bossa. Pozostałe impulsy · '+u.decayLeft+' z 5. Efektu nie można odnowić. Aio zyskuje 2 p.p. uniku za impuls.':'Na początku każdej tury tracisz 10% maks. HP. Efekt pozostaje do końca walki. Aio zyskuje 2 p.p. uniku za każdy impuls.');
 timed('ultBlock','BLOK ULT','ultblock','Nie można użyć umiejętności ostatecznej.');
 timed('curse','KLĄTWA','curse','Atak i obrona są obniżone o 15%.');
 timed('weaken','−ATK','curse','Osłabienie obniża atak o 15%.');
 timed('darkaban','DARK','mark','Członkowie Darkabanu zadają tej postaci o 15% więcej obrażeń.');
 timed('mark','CEL','mark','Oznaczenie zwiększa obrażenia od pojedynczych ataków o 20% i znosi wymuszenie celu przez prowokację.');
 timed('abreak','−DEF','abr','Przełamanie pancerza obniża obronę o 25%.');
 timed('slow','−INIT','slow','Spowolnienie obniża tempo napełniania paska tury o '+u.slow+'%.');
 if(u.dots.length){
  const groups=new Map();
  for(const d of u.dots){
   const key=({bleed:'Krwawienie',burn:'Podpalenie',poison:'Trucizna'}[d.kind]||'Obrażenia')+' · rundy: '+d.turns+' · kolejny impuls: '+Math.round(d.power*(u.isRevive?.60:1))+' HP';
   groups.set(key,(groups.get(key)||0)+1);
  }
  badge('DoT ×'+u.dots.length,'dot','◆ Obrażenia na końcu rundy omijają DEF i tarczę. Następny impuls ma 60% mocy poprzedniego.'+(u.trait==='Boss'?' Limit łącznie 500 HP na rundę.':'')+'\n'+[...groups].map(([key,n])=>n+' × '+key).join('\n'));
 }
 if(u.rhythm)badge('RYTM '+u.rhythm,'rhythm','Ładunki Rytmu dają +'+5*u.rhythm+' p.p. uniku i wzmacniają umiejętność ostateczną. Maksymalnie 3 ładunki.');
 return list.join('');
}
let statusAnchor=null,statusToastTimer;
function hideStatusInfo(){
 clearTimeout(statusToastTimer);
 statusAnchor=null;
 const el=document.getElementById('statusToast');
 if(!el)return;
 el.classList.remove('show');el.setAttribute('aria-hidden','true');
}
function showBattleNotice(duration){
 const toast=document.getElementById('statusToast');
 hideStatusInfo();
 toast.style.left=(innerWidth-toast.offsetWidth)/2+'px';
 toast.style.top=Math.max(8,innerHeight-toast.offsetHeight-20)+'px';
 toast.classList.add('show');toast.setAttribute('aria-hidden','false');
 statusToastTimer=setTimeout(hideStatusInfo,duration);
}
function showStatusInfo(button,tapped=false){
 if(!button?.dataset.effect)return;
 clearTimeout(statusToastTimer);statusAnchor=button;
 const toast=document.getElementById('statusToast');
 document.getElementById('statusToastTitle').textContent=button.textContent;
 document.getElementById('statusToastDesc').textContent=button.dataset.effect;
 const r=button.getBoundingClientRect(),width=toast.offsetWidth,height=toast.offsetHeight;
 toast.style.left=Math.max(8,Math.min(innerWidth-width-8,r.left+(r.width-width)/2))+'px';
 toast.style.top=Math.max(8,r.top>height+14?r.top-height-8:Math.min(innerHeight-height-8,r.bottom+8))+'px';
 toast.classList.add('show');toast.setAttribute('aria-hidden','false');
 if(tapped)statusToastTimer=setTimeout(hideStatusInfo,6000);
}
document.addEventListener('pointerover',e=>{if(e.pointerType==='mouse')showStatusInfo(e.target.closest('[data-effect]'));});
document.addEventListener('pointerout',e=>{if(e.pointerType==='mouse'&&e.target===statusAnchor)hideStatusInfo();});
document.addEventListener('focusin',e=>{if(e.target.matches('[data-effect]'))showStatusInfo(e.target);});
document.addEventListener('focusout',e=>{if(e.target===statusAnchor)hideStatusInfo();});
document.addEventListener('pointerdown',e=>{if(e.target!==statusAnchor)hideStatusInfo();});
document.addEventListener('keydown',e=>{if(e.key==='Escape')hideStatusInfo();});
window.addEventListener('scroll',()=>{if(statusAnchor)hideStatusInfo();},true);
window.addEventListener('resize',hideStatusInfo);
