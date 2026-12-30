// Presentation only. The running battle has already resolved these actions.
const MOTION_TIME=1.1;
const REACTION_PAUSE=128,REACTION_FLIGHT=230;
// Include CSS keyframes and transitions. Float text and scripted animations use playTime.
function paceStyle(event){
 if(mix.reduce||event.target.classList.contains('float-txt'))return;
 for(const animation of event.target.getAnimations()){
  if((event.animationName&&animation.animationName===event.animationName)||
    (event.propertyName&&animation.transitionProperty===event.propertyName)){
   animation.updatePlaybackRate(1/MOTION_TIME);
  }
 }
}
document.addEventListener('animationstart',paceStyle);
document.addEventListener('transitionrun',paceStyle);

function portraitMarks(unit){
 if(!unit.alive)return '';
 const states=new Set(unit.dots.map(d=>d.kind));
 if(unit.stunned)states.add('stun');
 if(unit.abreak)states.add('crack');
 if(unit.shield>0)states.add('ward');
 return [...states].map(state=>{
  const count=unit.dots.filter(d=>d.kind===state).length;
  const drop='<svg viewBox="0 0 24 34" aria-hidden="true"><path fill="#870d23" stroke="#ff7372" d="M12 1C11 10 2 15 2 23a10 10 0 0 0 20 0C22 15 15 11 12 1Z"/><path fill="#ee213e" d="M12 9Q9 15 6 19Q2 30 14 31Q25 28 12 9"/><path d="M7 25Q6 21 10 17" stroke="#ffd0b6" stroke-width="2.7" fill="none" stroke-linecap="round"/></svg>';
  const fire='<svg viewBox="0 0 42 70" preserveAspectRatio="none" aria-hidden="true"><path fill="#dc330d" d="M20 70C-4 68-4 47 7 28Q5 40 14 42C10 22 31 22 21 0Q41 14 31 38L39 26C35 39 56 65 20 70"/><path fill="#ff8911" d="M21 70Q-3 65 10 42L16 51C21 42 13 35 28 20C21 38 47 57 21 70"/><path fill="#ffde55" d="M20 70Q6 64 16 54L18 60Q21 55 21 38Q38 66 20 70"/><path fill="#fff9c0" d="M21 70Q15 66 23 55Q31 67 21 70"/></svg>';
  const motif=state==='bleed'?drop:state==='burn'?fire:'<i></i>';
  const n=state==='bleed'?Math.min(7,count+3):count?5:3;
  return '<span aria-hidden="true" class="affliction '+state+'">'+motif.repeat(n)+'</span>';
 }).join('');
}
function portraitFlare(frame,art,duration){
 if(!frame||mix.reduce)return;
 const seal=document.createElement('span');
 seal.setAttribute('aria-hidden','true');
 seal.className='portrait-flare';
 seal.style.setProperty('--ink',art.scene.ink);
 frame.append(seal);
 const timeline={duration,easing:'ease-in-out'};
 const spin=art.scene.spin*125;
 seal.animate([{opacity:0,transform:'rotate(0) scale(.5)'},{opacity:.94,offset:.46},
 {opacity:.78,transform:'rotate('+spin+'deg) scale(1.02)',offset:.74},
 {opacity:0,transform:'rotate('+spin*1.25+'deg) scale(1.55)'}],timeline).onfinish=()=>seal.remove();
}
function highlightReaction(hero,event,ms){
 const frame=document.querySelector('#card_'+event.id+' .u-portrait-clean');
 if(!frame)return;
 const ally=event.kind==='assist',ink=ally?'#56fce2':'#ff964a';
 const tag=document.createElement('span');
 tag.className='reaction-tag';
 tag.style.setProperty('--ink',ink);
 tag.textContent=ally?'ASYSTA':'KONTRA';
 frame.append(tag);
 const timing={duration:ms,easing:'ease-out'};
 tag.animate([{opacity:0,transform:'translateY(60%)'},{opacity:1,transform:'translateY(0)',offset:.2},{opacity:1}],timing).onfinish=()=>tag.remove();
 frame.animate([{boxShadow:'0 0 0 '+ink},{boxShadow:'0 0 18px '+ink+', inset 0 0 14px '+ink,offset:.3},{boxShadow:'0 0 4px '+ink}],timing);
}
function drawResponse(c,e,p){
 const assist=e.kind==='assist',ink=assist?'#61ffda':'#ff9348';
 const dx=e.x-e.sx,dy=e.y-e.sy,curve=Math.min(62,Math.hypot(dx,dy)*.26)*(assist?-1:1);
 const pos=t=>[e.sx+dx*t+curve*4*t*(1-t),e.sy+dy*t];
 const q=Math.min(1,p*1.07);
 c.save();c.globalAlpha=Math.min(1,(1-p)*9);
 c.strokeStyle=ink;c.lineWidth=1.5;c.setLineDash([3,6]);c.beginPath();c.moveTo(e.sx,e.sy);
 c.quadraticCurveTo(e.sx+dx*.5+curve*2,e.sy+dy*.5,e.x,e.y);c.stroke();c.setLineDash([]);
 ribbon(c,ink,4,t=>{
  for(let i=0;i<=12;i++)t.lineTo(...pos(Math.max(0,q-(12-i)*.032)));
 });
 const [x,y]=pos(q);
 aura(c,x,y,23,ink,.68);
 for(let i=0;i<(assist?2:3);i++){
  const t=Math.max(0,q-i*.065);
  pinion(c,...pos(t),Math.atan2(dy,dx+curve*4*(1-2*t)),18-i*3,ink,.56);
 }
 c.restore();
}
// Split the breastplate or shield along a jagged seam. Fragments accelerate downwards.
function drawFracture(c,e,p){
 const armor=e.kind==='armor',ink=armor?'#ffa55a':'#6deaff';
 const fall=Math.max(0,(p-.2)/.8),r=e.span;
 c.save();c.translate(e.x,e.y);c.globalAlpha=Math.min(1,(1-p)*2.8);
 aura(c,0,0,r*(1+p),ink,.6*(1-p));
 for(const side of [-1,1]){
  c.save();c.scale(side,1);c.translate(fall*r*1.4,r*fall*fall*.8);
  c.rotate(fall*.9);c.scale(r,r);
  c.beginPath();c.moveTo(0,-1);
  if(armor){c.lineTo(.4,-1);c.lineTo(1,-.75);c.lineTo(.72,-.12);c.lineTo(.76,.72);c.lineTo(0,1);}
  else{c.lineTo(.9,-.66);c.quadraticCurveTo(.96,.5,0,1);}
  c.lineTo(side*-.11,.47);c.lineTo(side*.19,.01);c.lineTo(side*-.14,-.27);c.closePath();
  const g=c.createLinearGradient(0,-1,.45,.85);
  g.addColorStop(0,ink);g.addColorStop(.52,'#172a43');g.addColorStop(1,ink);
  c.fillStyle=g;c.fill();c.strokeStyle='#fffee2';c.lineWidth=.055;c.stroke();c.restore();
 }
 for(let i=0;i<11;i++){
  const a=i*2.4,d=r*(.4+fall*(i%3+1));
  pinion(c,d*Math.cos(a),d*Math.sin(a)+fall*fall*r,a+p,5+i%6,ink,.42);
 }
 c.restore();
}
function drawLastSeal(c,e,p){
 const ink=e.art.scene.ink,q=1-Math.pow(1-p,3),r=e.span;
 c.save();c.translate(e.x,e.y);c.globalAlpha=Math.min(1,p*12,(1-p)*4);
 for(const side of [-1,1]){
  c.save();c.scale(side,1);
  for(let i=0;i<9;i++){
   const h=i/8,x=(1.74-h*.94)*r*q,y=(h-.65-q*.84)*r;
   const shade=c.createLinearGradient(0,0,x,y);
   shade.addColorStop(0,'#fff5b4');shade.addColorStop(.65,ink);shade.addColorStop(1,'#fffbe1');
   c.fillStyle=shade;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(x*.7,y*.23,x,y);
   c.quadraticCurveTo(x*.85,y*.67+r*.45,0,r*.18);c.fill();
  }
  c.restore();
 }
 c.rotate(p*1.2);
 for(let i=0;i<12;i++){
  const a=i*TAU_FX/12;
  pinion(c,Math.cos(a)*r*q,Math.sin(a)*r*q,a,r*.24,'#ffcb71',.32);
 }
 aura(c,0,0,r*(1.55-p),ink);
 ribbon(c,'#ffe79c',2.4,t=>t.arc(0,0,r*.7*q,0,TAU_FX));
 ribbon(c,ink,3.8,t=>{t.moveTo(0,-r*2*q);t.lineTo(0,r*2*q);});
 c.restore();
}
function endingSeal(id,art,ms){
 if(!ms||document.hidden||mix.reduce)return;
 const el=document.querySelector('#card_'+id+' .u-portrait-clean');
 if(!el)return;
 battleCue(art,'last',getCardCenter(id),{span:Math.min(83,el.clientWidth*.55),dur:ms/1000});
 el.animate([{filter:'brightness(3)'},{filter:'grayscale(1)',opacity:.25,transform:'translateY(9%)'}],{duration:ms});
 playBattleSample('ascend',{volume:.4,rate:.86,priority:4});
}

function chapterRoute(key,stages,cleared,open){
 const road=document.getElementById(key+'Road'),route=document.getElementById(key+'Route');
 road.replaceChildren();
 for(const [index,stage] of stages.entries()){
  const card=route.children[index],done=cleared.includes(stage.num);
  const next=open&&!done&&stageOpen(cleared,stage.num,stages.length);
  const step=document.createElement('button');
  step.type='button';
  step.className=done?'lit':next?'beacon':'';
  step.textContent=stage.num;
  step.title=stage.title;
  step.setAttribute('aria-label',stage.num+'. '+stage.title+' · '+(done?'ukończono':next?'dostępne':'zamknięte'));
  if(next)step.setAttribute('aria-current','step');
  card.tabIndex=-1;
  step.onclick=()=>{
   card.focus({preventScroll:true});
   card.scrollIntoView({block:'center',behavior:mix.reduce?'instant':'smooth'});
  };
  road.append(step);
  const icon=document.createElement('span');
  icon.className='stage-rune';
  icon.setAttribute('aria-hidden','true');
  const lead=stage.num===10?(key==='circle'?'Scorpio':'Hector'):stage.enemies[0];
  icon.innerHTML=thumbImgTag(lead);
  card.prepend(icon);
 }
}
function setLandscape(mode,mod,team){
 const board=document.getElementById('battleArena');
 const realm=mode==='campaign'?activeCampaignStage?.trait:team[0]?.trait;
 const regions={'Łowca':'grove','Ziemie Zakazane':'ash','Czarnoksiężnik':'void','Król':'crown',
  'Mag':'tide','Paladyn':'crown','Tancerz ostrzy':'grove','Mroczny najemnik':'void','Strażnik':'tide'};
 board.dataset.land=({conclave:'dawn',circle:'eclipse',fire:'ash',boss:'grove',toro:'ash',golem:'grove'})[mode]||
   ({ancient_runes:'void',iron_bastion:'crown'})[mod?.id]||regions[realm]||'tide';
 board.classList.toggle('still-land',mix.quality==='low');
}
