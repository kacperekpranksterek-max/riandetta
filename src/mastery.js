// Three visual accents and three sound accents in basic / special / ultimate order.
// Each is composed with the underlying attack's actual scene, trajectory and timing.
const masteryRows={
 Katharina:'fang petals petals dance talon dance',
 Gapison:'fang sight sight dance prism cleave',
 Reredrum:'rift cage mask abyss toll abyss',
 Pervemal:'rift cage rift abyss prism judgement',
 Inferno:'comet comet sun fire cleave judgement',
 Oxygen:'coil plume twins thunder prism abyss',
 Adamant:'rocks tower rocks cleave granite judgement',
 Hector:'fusion aegis seals fire maelstrom judgement',
 Scorpio:'eclipse tempest wyrm abyss thunder abyss',
 'Getro III':'edge crown hammer cleave prism judgement',
 Penwreth:'fang tower knives steel cleave dance',
 Sentinelus:'buckler aegis tower cleave prism judgement',
 Layla:'bow eclipse sight wind abyss dance',
 Diana:'bow coil sight prism dance thunder',
 Spectrum:'bow plume prism quiver dance prism',
 Sceptile:'bow plume volley bolt dance quiver',
 Garneksil:'sight volley jaw cleave wood cleave',
 Syrius:'fang crown lances steel prism dance',
 'Ra Riwa':'edge mask fang dance abyss cleave',
 Gigon:'rocks mask rocks granite abyss cleave',
 'Vax Rurr':'coil mask ancestors venom abyss judgement',
 'Ra Garro':'edge jaw knives cleave abyss dance',
 Everell:'fang sight buckler dance steel cleave',
 Matayas:'fang plume petals dance wind prism',
 Avogardo:'fang eclipse knives dance prism dance',
 Arnvald:'edge fang edge steel dance cleave',
 Garmagorn:'hammer rocks tempest cleave stone thunder',
 Olaf:'edge mask knives cleave abyss cleave',
 Quebor:'edge tower hammer steel granite judgement',
 Gonzales:'edge crown lances dance prism cleave',
 Kaladir:'bow volley crown quiver dance prism',
 Gladiolus:'fang cage sun steel prism judgement',
 Goszel:'buckler tower hammer cleave prism judgement',
 Celestin:'plume sun wings prism ward prism'
};
const masteries=new Map();
for(const [name,line] of Object.entries(masteryRows)){
 const hero=HERO_BY_NAME[name],row=line.split(' ');
 masteries.set(name,skillScenes.get(name).map((scene,rank)=>({
  name,cost:hero.cost,pattern:row[rank],sample:row[rank+3],
  accent:hero.cost===9?'#ffe591':hero.cost===7?'#fff3b1':'#cde9ff',
  duration:({6:[206,368,612],7:[220,410,690],9:[310,590,955]})[hero.cost][rank]
 })));
}
// Clocked filter sweeps and resonances share the existing mixer and cancellation pool.
function masteryFoley(m,rank,phase,speed,duration){
 if(!audioCtx||sound.muted||document.hidden||mix.reduce||rank===0)return;
 const t=duration/1000,accent=rank===2?1:.62,weight=accent/Math.sqrt(speed);
 if(phase==='cast'){
  if(m.pattern==='seals'){
   sound.voidDrone({freq:64,dur:t,gain:.21*weight});
   for(let i=0;i<5;i++)sound.steelRing({baseFreq:1140+i*183,dur:.23,gain:.066*weight,delay:t*(.07+.088*i)});
   sound.whoosh({startFreq:195,endFreq:2940,dur:t*.46,gain:.24*weight,q:2.1,delay:t*.5});
  }else if(['petals','knives','lances','volley','fang'].includes(m.pattern)){
   const count=m.name==='Avogardo'?7:rank===2?4:2;
   for(let j=0;j<count;j++){
    const delay=t*(.09+j*.81/count);
    sound.whoosh({startFreq:3200-200*(j%3),endFreq:660+180*(j%2),dur:t*.18,q:3.2,gain:.29*weight,delay});
    if(j%2===0)sound.steelRing({baseFreq:1760+(j%3)*317,dur:.16,gain:.085*weight,delay:delay+.032});
   }
  }else if(['wyrm','rift','mask','ancestors'].includes(m.pattern)){
   sound.voidDrone({freq:m.pattern==='wyrm'?47:76,dur:t,gain:.23*weight});
  }else if(['hammer','edge','rocks','tower'].includes(m.pattern)){
   sound.whoosh({startFreq:650,endFreq:115,dur:t*.46,gain:.37*weight,q:2.5,delay:t*.51});
  }else if(['aegis','wings','crown','sun'].includes(m.pattern)){
   sound.shieldHum({freq:215,dur:t*.84,gain:.2*weight});
  }
 }
 if(phase==='impact'&&rank===2){
  if(m.cost===9){
   sound.thud({pitch:174,endPitch:38,dur:.58/speed,gain:.5*weight});
   if(m.pattern==='seals'){
    sound.steelRing({baseFreq:474,dur:1.04/speed,gain:.22*weight,delay:.035});
    sound.thud({pitch:87,endPitch:28,dur:.68/speed,gain:.32*weight,delay:.16/speed});
   }
  }else if(!['wings','sun','tower'].includes(m.pattern)){
   sound.thud({pitch:147,endPitch:51,dur:.29/speed,gain:.24*weight});
  }
 }
}
function masterySound(art,phase,speed=1,duration=playTime(art.windup,false,speed)){
 const m=art.mastery;
 if(!m)return;
 masteryFoley(m,art.rank,phase,speed,duration);
 const {rank,scene}=art,penta=m.cost===9;
 const rate=Math.min(1.6,(.9+rank*.025+(scene.pitch-1)*.52)*(1+(speed-1)*.19));
 const volume=(penta?[.23,.33,.47]:[.12,.19,.3])[rank]/Math.sqrt(speed);
 const voice=(key,gain,ratio=1)=>playBattleSample(key,{volume:volume*gain,rate:rate*ratio,priority:rank+2});
 if(phase==='cast'){
  if(m.pattern==='seals')voice('ascend',1.12,1.14);
  else if(m.pattern==='wyrm')voice('abyss',.76,.86);
  else if(rank>0&&m.sample!==scene.wind)voice(m.sample,.72,1.14);
 }else if(phase==='rise'){
  if(m.pattern==='seals')voice('prism',.53,1.32);
  if(m.pattern==='wyrm')voice('fire',.78,.92);
  if(rank===2&&m.cost===7)voice(['knives','lances','sight'].includes(m.pattern)?'dance':'prism',.6,1.25);
 }else if(phase==='impact'){
  const key=m.pattern==='wyrm'?'judgement':m.sample;
  if(key!==scene.impact)voice(key,rank===0?.85:1,rank===2?.86:1.13);
 }
}
const clampFX=v=>Math.max(0,Math.min(1,v));
const sealSpectrum=['#ff8431','#9ee6ff','#c38fff','#49e6cd','#ffc44c'];
const sealSigns=['M0 -9 Q-2 -3 -5 -1 Q-10 7 0 8 Q9 8 6 -4 L3 -1Z','M-8 -3 Q-1 -1 3 -5 A3 3 0 1 1 7 -2 M-9 2H4 Q9 4 3 8 M-8 6H-2','M0 -9 7 0 0 9 -7 0Z M0 -5V5','M0 -9Q-14 6 0 8Q14 6 0 -9Z M-4 3 Q0 6 4 3','M-9 6 0 -8 9 6Z M-5 0H5'];
const sealPaths=sealSigns.map(d=>new Path2D(d));
function jewel(c,x,y,r,col,kind){
 c.save();c.translate(x,y);c.scale(r/14,r/14);
 aura(c,0,0,31,col,.75);
 c.fillStyle='#0c1529';c.strokeStyle=col;c.lineWidth=2;
 c.beginPath();c.arc(0,0,14,0,TAU_FX);c.fill();c.stroke();
 c.lineWidth=.8;c.strokeStyle='#fff4c7';c.beginPath();c.arc(0,0,11.8,0,TAU_FX);c.stroke();
 c.lineWidth=1.6;c.strokeStyle=col;c.stroke(sealPaths[kind]);c.restore();
}
function sigilDisk(c,r,rotation,color,spokes){
 c.save();c.rotate(rotation);
 c.strokeStyle=color;c.lineWidth=1.15;
 c.beginPath();c.arc(0,0,r,0,TAU_FX);c.stroke();
 for(let i=0;i<spokes;i++){
  c.rotate(TAU_FX/spokes);
  c.beginPath();c.moveTo(0,-r*.93);c.lineTo(0,-r*(i%3?1.01:1.09));c.stroke();
  if(i%3===0){c.beginPath();c.arc(0,-r*.87,1.7,0,TAU_FX);c.stroke();}
 }
 c.restore();
}
function featherFan(c,r,p,ink){
 const amount=mix.quality==='low'?6:11;
 for(const side of [-1,1]){
  c.save();c.scale(side,1);
  for(let i=0;i<amount;i++){
   const k=i/(amount-1),len=r*(1.46-.61*k),angle=-.58+1.35*k+.19*Math.sin(6*p+k*2);
   c.save();c.rotate(angle);
   const g=c.createLinearGradient(0,0,len,0);
   g.addColorStop(0,'#1a2544');g.addColorStop(.38,ink);g.addColorStop(.95,'#fff6d2');
   c.fillStyle=g;c.strokeStyle='#fff4c2';c.lineWidth=.8;
   c.beginPath();c.moveTo(r*.12,0);c.bezierCurveTo(.47*len,-.04*r,.76*len,.13*r,len,-.27*r);
   c.quadraticCurveTo(.8*len,.11*r,.64*len,.1*r);c.lineTo(.71*len,.065*r);
   c.quadraticCurveTo(.56*len,.2*r,.12*r,0);c.fill();c.stroke();c.restore();
  }
  c.restore();
 }
}
function pentamagScene(c,e,p,r){
 const {pattern}=e.art.mastery,{sx,sy,x,y}=e,dx=x-sx,dy=y-sy;
 const beat=Math.sin(Math.PI*p);
 const gold='#ffd368',ice='#56ede8',fire='#ff5925';
 if(pattern==='seals'){
  // Five schools orbit a winged astrolabe, converge, then travel down the blade.
  const close=clampFX((p-.64)/.31)**2,open=clampFX(p*3.4),flight=clampFX((p-.57)/.43)**2;
  const X=sx+dx*(.49+.51*flight),Y=sy+dy*(.49+.51*flight);
  const a=-Math.PI/2+.92*(1-p)**2,b=r*(.25+.75*open)*(1-.68*close);
  c.save();c.translate(X,Y);
  c.globalCompositeOperation='source-over';
  const halo=c.createRadialGradient(0,0,0,0,0,b*1.52);
  halo.addColorStop(0,'#20203e');halo.addColorStop(.57,'#101636e8');halo.addColorStop(1,'#11193700');
  c.fillStyle=halo;c.fillRect(-2*b,-2*b,4*b,4*b);
  featherFan(c,b*1.14,p,gold);
  c.fillStyle='#101932df';c.strokeStyle='#f9de8d';c.lineWidth=1.8;c.beginPath();c.arc(0,0,b*.87,0,TAU_FX);c.fill();c.stroke();
  sigilDisk(c,b,.44*p,gold,45);sigilDisk(c,b*.56,-p*1.2,'#83deff',30);
  const nodes=sealSpectrum.map((col,i)=>[Math.cos(a+i*TAU_FX/5)*b*.85,Math.sin(a+i*TAU_FX/5)*b*.85,col]);
  for(let i=0;i<5;i++){
   const [u,v,col]=nodes[i],[U,V]=nodes[(i+2)%5];
   const draw=clampFX((p-i*.045)*5);
   ribbon(c,col,1.3,t=>{t.moveTo(u,v);t.lineTo(u+(U-u)*draw,v+(V-v)*draw)});
   if(p>.45)ribbon(c,col,1.6,t=>{t.moveTo(u,v);t.quadraticCurveTo((u-v)*.55,(v+u)*.55,0,0)});
  }
  nodes.forEach(([u,v,col],i)=>jewel(c,u,v,b*.173,col,i));
  aura(c,0,0,b*.46,gold,.86);
  c.save();c.rotate(Math.atan2(dy,dx)+Math.PI/2);c.scale(b/100,b/100);
  const blade=c.createLinearGradient(-11,0,11,0);
  ['#ffd67d','#6cb7e0','#ffffff','#718fbe','#ffe591'].forEach((col,i)=>blade.addColorStop(i/4,col));
  c.fillStyle=blade;c.strokeStyle='#fff9d6';c.lineWidth=1.2;
  c.beginPath();c.moveTo(0,-66);c.lineTo(9,-9);c.lineTo(6,21);c.lineTo(-6,21);c.lineTo(-9,-9);c.closePath();c.fill();c.stroke();
  ribbon(c,gold,4,t=>{t.moveTo(-26,12);t.lineTo(-19,21);t.lineTo(19,21);t.lineTo(26,12);t.moveTo(0,21);t.lineTo(0,48)});
  jewel(c,0,21,8,gold,2);c.restore();
  if(p>.56){
   const f=clampFX((p-.56)/.42),d=Math.hypot(dx,dy)*.54;
   c.rotate(Math.atan2(dy,dx));
   c.globalCompositeOperation='screen';
   for(let i=-2;i<=2;i++){
    ribbon(c,sealSpectrum[i+2],2+f*3,t=>{t.moveTo(-flight*d,i*11);t.quadraticCurveTo(0,i*r*(1-f)*.5,d*(f-flight),0)});
   }
  }
  c.restore();return;
 }
 if(pattern==='aegis'){
  c.save();c.translate(sx,sy);const grow=1-(1-p)**4;
  c.scale(grow,grow);
  for(let j=0;j<3;j++){
   const v=p*7+j*2.09;
   ribbon(c,ice,3,t=>t.ellipse(0,0,r*(.94+.08*j),r*.45,.45*Math.cos(4*p+j),v,v+4.4));
  }
  c.globalCompositeOperation='source-over';
  ornateShield(c,r*.78,'#2497a9',p);
  for(const k of [-1,1])jewel(c,k*r*.52,r*.12,r*.15,k<0?ice:gold,k<0?3:4);
  c.restore();return;
 }
 if(pattern==='fusion'||pattern==='eclipse'){
  for(const k of [-1,1]){
   const at=v=>[sx+dx*v+k*r*.45*Math.sin(Math.PI*v)*Math.cos(8*v),sy+dy*v+k*r*.45*Math.sin(Math.PI*v)*Math.sin(8*v)];
   const col=k<0?fire:pattern==='fusion'?'#65f6ff':'#b753fe';
   ribbon(c,col,5,t=>{for(let j=0;j<=16;j++)t.lineTo(...at(Math.max(0,p-.34+j*.34/16)))});
   const [u,v]=at(p);aura(c,u,v,r*.46,col);jewel(c,u,v,r*.19,col,k<0?0:pattern==='fusion'?1:2);
  }
  return;
 }
 if(pattern==='wyrm'){
  c.save();c.translate(sx,sy);c.scale(1,.48);
  sigilDisk(c,r*(1.16-.37*p),-p,'#ff8368',48);
  for(let j=0;j<3;j++)ribbon(c,j===1?'#e241ff':fire,2,t=>t.arc(0,0,r*(.9+.08*j),p*6+j*2,p*6+j*2+1.78));
  c.restore();
  c.save();c.translate(x,y);c.globalAlpha*=beat;
  for(let j=0;j<18;j++){
   const v=(p*1.5+j*.41)%1,a=j*2.4;
   pinion(c,r*Math.cos(a)*v,-r*v+r*.6*v*Math.sin(a),a-1.6,r*.16*(1-v),j%3?fire:gold,.16);
  }
  c.restore();
 }
}

function ornateShield(c,r,ink,p){
 c.save();c.scale(r/100,r/100);c.scale(.75+.25*Math.sin(p*3),1);
 const g=c.createLinearGradient(-68,0,68,0);
 ['#081427',ink,'#142d49','#0b152d',ink].forEach((col,i)=>g.addColorStop(i/4,col));
 c.fillStyle=g;c.strokeStyle='#ffdf86';c.lineWidth=3;
 c.beginPath();c.moveTo(0,-95);c.bezierCurveTo(26,-75,59,-69,76,-72);c.quadraticCurveTo(78,48,0,96);c.quadraticCurveTo(-78,48,-76,-72);c.quadraticCurveTo(-22,-72,0,-95);c.fill();c.stroke();
 c.scale(.83,.83);c.strokeStyle='#fff7d1';c.lineWidth=1.3;c.stroke();
 for(const side of [-1,1]){
  c.save();c.scale(side,1);
  for(let j=0;j<4;j++)pinion(c,62-j*6,-48+j*22,-.8,53-j*4,'#d7ad64',.14);
  c.restore();
 }
 ribbon(c,ink,4,t=>{t.moveTo(0,-78);t.lineTo(0,69)});
 jewel(c,0,-4,23,ink,2);
 c.restore();
}
function royalHammer(c,r,p,ink){
 c.save();c.translate(0,-r*1.35*(1-p*p));c.rotate((1-p)*-.92);
 c.scale(r*.011,r*.011);
 const metal=c.createLinearGradient(0,-27,0,25);
 ['#fff0ae',ink,'#233053','#080d1a','#9a7944'].forEach((v,i)=>metal.addColorStop(i/4,v));
 c.fillStyle='#704129';c.strokeStyle='#ffe397';c.lineWidth=2;
 c.fillRect(-6,-97,12,100);c.strokeRect(-6,-97,12,100);
 for(let i=0;i<6;i++)c.strokeRect(-7,-94+i*9,14,4);
 c.fillStyle=metal;c.beginPath();c.moveTo(-57,-29);c.lineTo(57,-29);c.lineTo(72,-11);c.lineTo(60,24);c.lineTo(-60,24);c.lineTo(-72,-11);c.closePath();c.fill();c.stroke();
 for(const i of [-1,1]){c.strokeRect(i*43-5,-29,10,53);pinion(c,i*43,38,1.57,18,ink,.5);}
 jewel(c,0,-3,21,ink,4);c.restore();
}
function shadowMask(c,r,ink,p){
 c.save();c.scale(r/100,r/100);c.strokeStyle=ink;c.lineWidth=2;
 for(const side of [-1,1]){
  c.save();c.scale(side,1);
  c.fillStyle='#0a0919';c.beginPath();c.moveTo(0,-55);c.lineTo(28,-64);c.quadraticCurveTo(60,-55,74,-98);
  c.quadraticCurveTo(86,-52,59,-23);c.lineTo(62,8);c.lineTo(39,46);c.lineTo(14,32);c.lineTo(0,35);c.fill();c.stroke();
  for(let j=0;j<4;j++)pinion(c,13+j*8,65-j*8+9*Math.sin(p*6),1.6,34-j*3,ink,.14);
  c.fillStyle='#f0e2fd';c.beginPath();c.moveTo(6,1);c.lineTo(49,-24);c.quadraticCurveTo(41,10,6,1);c.fill();c.stroke();
  aura(c,26,-6,25,ink);c.restore();
 }
 c.restore();
}
function masteryScene(c,e,p){
 const {mastery:m,rank,scene:s}=e.art;
 const {x,y,sx,sy}=e,dx=x-sx,dy=y-sy,ink=s.ink,accent=m.accent;
 const a=Math.atan2(dy,dx),beat=Math.sin(p*Math.PI),spin=p*TAU_FX*s.spin;
 const low=mix.quality==='low',n=low?5:m.cost===6?8:12;
 const r=Math.min(e.span||Infinity,innerWidth*.285,innerHeight*.255,(m.cost===9?185:m.cost===7?146:121)*[.56,.8,1][rank]);
 const pattern=m.pattern;
 c.save();c.lineJoin='round';c.lineCap='round';c.globalAlpha*=Math.min(1,p*8,(1-p)*12);
 const penta=m.cost===9&&pattern!=='tempest';
 if(penta){
  pentamagScene(c,e,p,r);c.restore();return pattern!=='wyrm';
 }
 const flight=clampFX((p-.15)/.8);
 const org=[sx+dx*p,sy+dy*p];
 const local=['plume','comet','coil','fang','prism','lances','volley','edge'].includes(pattern);
 c.translate(...(local?org:[x,y]));
 c.globalCompositeOperation='screen';
 const repeat=(count,draw)=>{for(let i=0;i<count;i++){c.save();draw(i,TAU_FX*i/count);c.restore();}};
 const circle=(rad,col=ink,w=1.8)=>ribbon(c,col,w,t=>t.arc(0,0,rad,0,TAU_FX));
 if(pattern==='hammer'){
  c.globalCompositeOperation='source-over';royalHammer(c,r,p,ink);
 }else if(['tower','buckler','aegis'].includes(pattern)){
  c.globalCompositeOperation='source-over';
  const count=pattern==='tower'?3:1;
  for(let i=0;i<count;i++){
   const j=[-1,1,0][i];c.save();
   if(count===3)c.translate(j*r*.63,r*.15*Math.abs(j));
   ornateShield(c,r*(count===3&&j?.54:.77)*clampFX(p*3),ink,p);c.restore();
  }
 }else if(['mask','ancestors','jaw'].includes(pattern)){
  c.globalCompositeOperation='source-over';
  if(pattern==='ancestors')for(const j of [-1,1]){
   c.save();c.translate(j*r*.7,-r*.45);c.globalAlpha*=.68;shadowMask(c,r*.45,accent,p);c.restore();
  }
  shadowMask(c,r*(.58+.39*beat),ink,p);
 }else if(['rift','eclipse','sun','cage'].includes(pattern)){
  const rad=r*(.26+.4*beat);
  if(pattern==='sun')aura(c,0,0,r,ink,.72);
  else{
   c.globalCompositeOperation='source-over';c.fillStyle='#09061ad9';c.beginPath();c.arc(0,0,rad,0,TAU_FX);c.fill();
   c.globalCompositeOperation='screen';
  }
  circle(rad,ink,3.8);sigilDisk(c,rad*1.27,spin*.48,accent,24);
  repeat(n,(i,t)=>{
   c.rotate(t+spin*.6);
   ribbon(c,i%3?ink:accent,1.5,b=>{b.moveTo(rad*.8,0);b.quadraticCurveTo(rad*1.25,rad*.66,r*1.2,(pattern==='cage'?-.7:.66)*r)});
  });
  if(pattern==='rift'){c.scale(1,.24);c.rotate(-.08);circle(rad*1.75,accent,3);}
 }else if(['sight','bow','volley','lances','prism'].includes(pattern)){
  c.rotate(a);
  if(pattern==='sight'){
   const size=r*(1.3-.94*flight);circle(size);circle(size*.48,accent);
   repeat(4,(i,t)=>{c.rotate(t+spin*.24);pinion(c,size*.68,0,Math.PI,r*.48,ink,.13)});
  }else if(pattern==='bow'){
   c.translate(-dx*Math.cos(a)-dy*Math.sin(a),0);
   ribbon(c,ink,3,b=>b.arc(-.66*r,0,r,-1.23,1.23));
   ribbon(c,accent,1,b=>{b.moveTo(-.33*r,-r*.94);b.lineTo(r*(p-.59),0);b.lineTo(-.33*r,r*.94)});
  }else{
   const count=pattern==='lances'?5:pattern==='volley'?7:3;
   repeat(count,i=>{
    const f=i-(count-1)/2,Y=r*.32*f*beat;
    c.translate(-Math.abs(f)*.29*r,Y);c.rotate(-f*.23*p);
    ribbon(c,i%2?ink:accent,1.6,b=>{b.moveTo(-r*.76,0);b.lineTo(r*.25,0)});
    pinion(c,r*.35,0,0,r*.42,ink,.13);
   });
  }
 }else if(['crown','wings','plume'].includes(pattern)){
  if(pattern==='plume')c.rotate(a+Math.PI*.5);
  c.globalCompositeOperation='source-over';featherFan(c,r*(.48+.38*beat),p,ink);
  if(pattern==='crown'){
   c.fillStyle='#9e6228';c.strokeStyle=accent;c.lineWidth=2;
   c.scale(r/100,r/100);c.translate(0,-50*beat);
   c.beginPath();c.moveTo(-46,24);c.lineTo(-64,-38);c.lineTo(-26,-6);c.lineTo(0,-60);c.lineTo(26,-6);c.lineTo(64,-38);c.lineTo(46,24);c.closePath();c.fill();c.stroke();
   jewel(c,0,-3,16,ink,2);
  }
 }else if(['tempest','coil','twins'].includes(pattern)){
  for(const side of pattern==='twins'?[-1,1]:[0]){
   c.save();c.translate(side*r*.49*beat,0);
   for(let j=0;j<n;j++){
    const v=j/n,t=v*6+spin*(side||1),width=r*(.12+v*.54);
    const color=side<0?'#62efa5':pattern==='tempest'?['#fd5918','#68dfff','#c155fa'][j%3]:ink;
    ribbon(c,color,2,b=>b.ellipse(12*Math.cos(t),r*(.8-v*1.6),width,width*.34,.24*Math.sin(t),t,t+4));
   }
   c.restore();
  }
 }else if(pattern==='rocks'){
  repeat(n,(i,t)=>{
   c.rotate(t);c.translate(0,r*(.52+.72*p));c.rotate(p+i);
   pinion(c,0,0,-1.57,r*(.22+.2*(i%3)),i%2?ink:accent,.39);
  });
 }else if(pattern==='comet'){
  c.rotate(a);aura(c,0,0,r*.72,ink);
  repeat(n,(i,t)=>{const j=Math.sin(t);ribbon(c,i%2?ink:'#ff4225',2,b=>{b.moveTo(0,j*6);b.quadraticCurveTo(-r*.38,r*.36*j,-r*(.68+.54*(i%2)),r*.24*j)})});
 }else{
  const count=pattern==='knives'?n:pattern==='petals'?7:pattern==='edge'?2:3;
  repeat(count,(i,t)=>{
   c.rotate(t+spin*(pattern==='petals'?.44:.24));const len=r*(1.25-.82*flight);
   c.translate(len,0);c.rotate(Math.PI+beat*.4);
   pinion(c,0,0,0,r*(pattern==='edge'?.94:.5),ink,.1);
   ribbon(c,i%2?ink:accent,1.2,b=>{b.moveTo(0,0);b.quadraticCurveTo(-.55*r,.43*r,-.9*r,.26*r)});
  });
 }
 c.restore();return false;
}
function masteryBurst(c,e,p){
 const {mastery:m,rank,scene}=e.art;
 const r=Math.min(innerWidth*.29,rank===2?172:102),release=1-(1-p)**3;
 c.save();c.translate(e.x,e.y);c.globalCompositeOperation='screen';c.globalAlpha*=.86*(1-p)**1.8;
 const count=mix.quality==='low'?8:m.cost===9?24:14;
 for(let j=0;j<count;j++){
  const t=TAU_FX*j/count+p*.26,dist=(.54+(j%4)*.21)*r*release;
  const col=m.pattern==='seals'?sealSpectrum[j%5]:j%2?scene.ink:m.accent;
  pinion(c,Math.cos(t)*dist,Math.sin(t)*dist+r*.44*p*p,t,r*(1-p)*(j%2?.13:.32),col,.13);
 }
 if(m.cost===9||rank===2){
  ribbon(c,scene.ink,2,t=>t.ellipse(0,0,Math.max(1,r*release),Math.max(1,r*.48*release),-.16,0,TAU_FX));
  if(m.pattern==='seals')ribbon(c,'#fff2b0',3,t=>{t.moveTo(0,-r*1.9);t.lineTo(0,r*1.6)});
 }
 c.restore();
}
