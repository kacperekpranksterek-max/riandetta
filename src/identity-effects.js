function drawIdentityEffect(ctx,e,progress){
  const area=Math.min(116,innerWidth*.22);
  const p=Math.min(1,progress);
  const opacity=Math.min(1,p*12)*(1-p);
  const direction=e.x>=e.sx?1:-1;
  ctx.save();
  ctx.globalAlpha=opacity;
  ctx.strokeStyle=e.color;ctx.fillStyle=e.color;
  ctx.lineWidth=2.5;
  ctx.lineCap='round';
  if(e.style==='dragon'){
    const travel=Math.min(1,p*1.52);
    const x=e.sx+(e.x-e.sx)*travel, y=e.sy+(e.y-e.sy)*travel-Math.sin(travel*Math.PI)*area;
    ctx.translate(x,y);
    ctx.scale(direction,1);
    const wing=(.7+.3*Math.cos(p*19))*area;
    ctx.beginPath();
    ctx.moveTo(area*.52,-3);
    ctx.lineTo(area*.31,-11);ctx.lineTo(area*.14,-7);
    ctx.quadraticCurveTo(-area*.16,-wing*.15,-area*.55,-wing*.64);
    ctx.quadraticCurveTo(-area*.3,-wing*.2,-area*.95,-wing*.19);
    ctx.lineTo(-area*.45,-3);ctx.quadraticCurveTo(-area*.66,area*.32,-area,area*.21);
    ctx.quadraticCurveTo(-area*.78,area*.48,-area*.4,area*.16);
    ctx.lineTo(-area*.2,area*.25);ctx.lineTo(-area*.03,area*.04);
    ctx.lineTo(area*.22,area*.14);ctx.lineTo(area*.38,area*.03);
    ctx.closePath();
    ctx.fillStyle='#54202d';ctx.fill();ctx.stroke();
    ctx.fillStyle='#ffcb85';ctx.fillRect(area*.31,-5,4,2);
    ctx.strokeStyle='#ffb563';ctx.lineWidth=2;
    for(let i=0;i<5;i++){
      ctx.beginPath();ctx.moveTo(area*.48,2);ctx.quadraticCurveTo(area*.81,-i*4,area*(.64+p*.58),10+i*7);ctx.stroke();
    }
  }else if(e.style==='wind'||e.style==='water'){
    const r=area*(.2+.65*p);
    for(let i=0;i<3;i++){
      const y=e.y+(i-1)*r*.27;
      ctx.beginPath();
      if(e.style==='wind')ctx.ellipse(e.x+Math.sin(8*p+i)*8,y,r,r*.18,p*.6,5*p+i,5*p+i+4.4);
      else{
        ctx.moveTo(e.x-r,y);
        ctx.bezierCurveTo(e.x-r*.3,y-r*.46,e.x+r*.3,y+r*.42,e.x+r,y);
      }
      ctx.stroke();
    }
  }else if(e.style==='shield'||e.style==='void'){
    ctx.translate(e.x,e.y);
    const r=area*(.3+.48*p);
    for(let i=0;i<(e.style==='shield'?2:3);i++){
      ctx.rotate(e.style==='shield'?.5:p*2);
      ctx.beginPath();
      ctx.moveTo(0,-r);
      ctx.lineTo(r*.76,-r*.46);ctx.lineTo(r*.55,r*.33);
      ctx.lineTo(0,r*.76);ctx.lineTo(-r*.55,r*.33);ctx.lineTo(-r*.76,-r*.46);
      ctx.closePath();ctx.stroke();
    }
  }else{
    const travel=Math.min(1,Math.max(0,(p-.08)*1.5));
    const x=e.sx+(e.x-e.sx)*travel,y=e.sy+(e.y-e.sy)*travel;
    ctx.translate(x,y);
    ctx.rotate(Math.atan2(e.y-e.sy,e.x-e.sx));
    const length=e.style==='spear'?area*.55:e.style==='dart'?12:25;
    ctx.beginPath();ctx.moveTo(-length,0);ctx.lineTo(8,0);
    ctx.lineTo(1,-5);ctx.moveTo(8,0);ctx.lineTo(1,5);ctx.stroke();
    if(e.style==='crossbow'){ctx.beginPath();ctx.moveTo(-length,-5);ctx.lineTo(-length+6,0);ctx.lineTo(-length,5);ctx.stroke();}
  }
  ctx.restore();
}

function drawCombatCue(ctx,e,p){
  const {art,phase}=e;
  if(phase==='response')return drawResponse(ctx,e,p);
  if(phase==='fracture')return drawFracture(ctx,e,p);
  if(phase==='last')return drawLastSeal(ctx,e,p);
  if(phase==='burst')return masteryBurst(ctx,e,p);
  if(phase==='link')return paintSkillLink(ctx,e,p);
  if(phase==='scene')return paintSkillScene(ctx,e,p);
  if(phase==='fate')return paintFate(ctx,e,p);
  if(art.signature==='scorpio-dragon'&&phase==='travel'){
    drawIdentityEffect(ctx,{...e,style:'dragon'},p*.72);
    return;
  }
  const r=Math.min(innerWidth*.16,24+art.rank*14);
  ctx.save();
  ctx.globalAlpha=Math.min(1,p*12)*(1-p*.88);
  ctx.lineWidth=1.6+art.rank*.55;
  ctx.strokeStyle=e.color||art.color;
  ctx.fillStyle=e.color||art.color;
  ctx.lineJoin='round';
  ctx.lineCap='round';
  if(phase==='travel')drawCombatTravel(ctx,e,p,r);
  else{
    ctx.translate(e.x,e.y);
    if(phase==='cast')drawCombatCast(ctx,art,p,r);
    else drawCombatContact(ctx,e,p,r);
  }
  ctx.restore();
}

function drawCombatTravel(ctx,e,p,r){
  const {x,y,sx,sy,art}=e;
  const at=Math.min(1,p*1.04);
  const fx=sx+(x-sx)*at,fy=sy+(y-sy)*at-(art.weapon==='arrow'?Math.sin(at*Math.PI)*29:0);
  ctx.translate(fx,fy);ctx.rotate(Math.atan2(y-sy,x-sx));
  if(art.reaction){
    const sign=art.reaction==='assist'?1:-1;
    ctx.translate(0,sign*22*Math.sin(at*Math.PI));
    for(let i=0;i<2;i++){
      ctx.beginPath();ctx.moveTo(-26,sign*(6+i*5));
      ctx.quadraticCurveTo(-4,-sign*(11+i*3),10-i*7,0);ctx.stroke();
    }
    if(sign<0)arcCue(ctx,0,0,r*.45,p*3,3.8);
  }else if(['arrow','bolt','dart','spear'].includes(art.weapon)){
    const length={arrow:40,bolt:25,dart:17,spear:56}[art.weapon]+art.rank*5;
    ctx.beginPath();ctx.moveTo(-length,0);ctx.lineTo(12,0);ctx.lineTo(4,-4);
    ctx.moveTo(12,0);ctx.lineTo(4,4);ctx.stroke();
    if(art.weapon!=='dart'){
      ctx.beginPath();ctx.moveTo(-length,-5);ctx.lineTo(-length+6,0);ctx.lineTo(-length,5);ctx.stroke();
    }
  }else if(art.weapon==='water'||art.weapon==='wind'){
    for(let i=0;i<(art.signature==='twin-vortices'?4:2);i++){
      const y=(i-1)*r*.23;
      ctx.beginPath();ctx.moveTo(-r*.8,y);
      ctx.bezierCurveTo(-r*.6,y-r*.35,-r*.15,y+r*.25,r*.65,y);ctx.stroke();
    }
  }else if(art.weapon==='hex'||art.weapon==='poison'){
    ctx.rotate(p*4);drawGlyph(ctx,r*.27,art.weapon==='hex'?5:3);
    ctx.globalAlpha*=.55;drawGlyph(ctx,r*.42,3);
  }else{
    const grad=ctx.createRadialGradient(0,0,1,0,0,r*.5);
    grad.addColorStop(0,'#fff4d6');grad.addColorStop(.32,art.color);grad.addColorStop(1,'transparent');
    ctx.fillStyle=grad;ctx.beginPath();ctx.arc(0,0,r*.5,0,Math.PI*2);ctx.fill();
    ctx.beginPath();ctx.moveTo(-r*1.3,0);ctx.quadraticCurveTo(-r*.5,-r*.48,r*.17,0);
    ctx.quadraticCurveTo(-r*.56,r*.38,-r*1.3,0);ctx.stroke();
  }
}

function drawCombatCast(ctx,art,p,r){
  const grow=.48+p*.48;
  ctx.save();
  if(art.signature==='iron-verdict'){
    ctx.save();ctx.translate(0,r*.27);ctx.rotate(-1.5+1.85*p*p);
    ctx.strokeStyle='#ffda91';ctx.lineWidth=3;
    ctx.beginPath();ctx.moveTo(0,r*.48);ctx.lineTo(0,-r*.8);ctx.stroke();
    ctx.fillStyle='#75503b';ctx.fillRect(-r*.36,-r,r*.72,r*.33);
    ctx.strokeRect(-r*.36,-r,r*.72,r*.33);
    ctx.restore();
  }else if(art.signature==='thorn-vault'||art.signature==='double-thrust'){
    for(const dir of [-1,1]){
      const t=Math.max(0,Math.min(1,p*1.6-(dir>0?.55:0)));
      const x=dir*r*(.84-.68*t),y=-r*Math.sin(Math.PI*t)*.6;
      ctx.beginPath();ctx.moveTo(dir*r*.91,r*.52);
      ctx.quadraticCurveTo(dir*r*.51,-r*.85,x,y);
      ctx.lineTo(x+dir*r*.12,y+r*.23);ctx.stroke();
    }
  }else if(art.signature==='abyss-gate'||art.signature==='dread-wave'){
    for(let i=0;i<4;i++){
      const v=(p*1.25+i*.25)%1,spread=r*(.28+v*.65);
      ctx.save();ctx.globalAlpha*=1-v;
      if(art.signature==='abyss-gate'){
        ctx.beginPath();ctx.moveTo(-spread,r*.51);ctx.lineTo(-spread,-r*.18);
        ctx.quadraticCurveTo(0,-r*1.43,spread,-r*.18);ctx.lineTo(spread,r*.51);ctx.stroke();
      }else{
        ctx.beginPath();ctx.ellipse(0,-v*r*.64,spread,spread*.3,0,0,Math.PI*2);ctx.stroke();
      }
      ctx.restore();
    }
  }else if(art.signature==='blood-moon'||art.signature==='dark-turn'){
    ctx.rotate(p*5.6);
    for(const dir of [-1,1]){
      ctx.save();ctx.scale(dir,dir);
      ctx.beginPath();ctx.moveTo(0,-r*.82);ctx.bezierCurveTo(r,-r*.7,r*.82,r*.3,r*.25,r*.54);
      ctx.quadraticCurveTo(r*.8,-r*.47,0,-r*.82);ctx.fillStyle='#cf4663';ctx.fill();ctx.stroke();ctx.restore();
    }
  }else if(art.gesture==='clock'){
    arcCue(ctx,0,0,r*.86,-Math.PI/2,p*Math.PI*2);
    ctx.rotate(p*6.28);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-r*.66);ctx.stroke();
  }else if(art.gesture==='feint'||art.gesture==='spiral'){
    for(const dir of [-1,1])arcCue(ctx,dir*(1-p)*r*.6,0,r*.48,dir*3+p*3,2.1);
  }else if(art.gesture==='signal'||art.gesture==='wall'){
    for(const dir of [-1,1]){
      ctx.beginPath();ctx.moveTo(dir*r*.75,-r*p);ctx.lineTo(dir*r*.92,0);ctx.lineTo(dir*r*.75,r*p);ctx.stroke();
    }
  }else if(art.gesture==='rake'){
    for(let j=0;j<art.hits+1;j++)arcCue(ctx,0,-r*.3+j*6,r*.67,3.5+p,1.8);
  }else if(art.gesture==='seal'||art.gesture==='wave'){
    for(let i=0;i<3;i++)arcCue(ctx,0,0,r*(1.1-.4*p),p*2+i*2.094,1.2,true);
  }
  ctx.restore();
  if(art.weapon==='hector'){
    const colors=['#ffbe74','#78d6ff','#98e699','#e8a2ff','#ffdf85'];
    for(let i=0;i<5;i++){
      const angle=Math.PI*2*i/5+p*.85;
      ctx.save();ctx.translate(Math.cos(angle)*r*grow,Math.sin(angle)*r*grow*.54);
      ctx.strokeStyle=colors[i];ctx.rotate(angle-p);drawGlyph(ctx,5+art.rank*2,i+3);ctx.restore();
    }
  }else if(art.weapon==='hex'||art.weapon==='dragon'||art.weapon==='holy'){
    ctx.rotate((art.weapon==='holy'?-1:1)*p*.72);
    drawGlyph(ctx,r*.62*grow,art.weapon==='holy'?8:5);
    arcCue(ctx,0,0,r*.72*grow,-1.7,4.7);
  }else if(art.weapon==='shield'){
    traceShield(ctx,r*grow);
  }else{
    arcCue(ctx,0,8,r*grow,art.angle-p,1.3+p*1.8);
    if(art.rank)arcCue(ctx,0,8,r*grow*.82,art.angle+2,1.1+p*1.4);
  }
}

function drawCombatContact(ctx,e,p,r){
  const {kind,art}=e;
  const size=r*(.54+.7*p);
  if(art.signature==='blood-moon'&&['hit','crit'].includes(kind)){
    ctx.save();ctx.rotate(-.8+p*2);ctx.fillStyle='#ca2347';
    ctx.beginPath();ctx.arc(0,0,size*.68,-1.7,1.7);
    ctx.quadraticCurveTo(size*.62,0,-size*.09,-size*.68);ctx.fill();ctx.stroke();
    ctx.restore();
  }
  if(art.signature==='iron-verdict'&&['hit','crit'].includes(kind)){
    for(let i=0;i<3;i++){
      const wave=(p+i/3)%1;
      ctx.beginPath();ctx.ellipse(0,8,size*wave,size*wave*.24,0,0,Math.PI*2);ctx.stroke();
    }
  }
  if(kind==='crit'){
    ctx.save();ctx.rotate(art.angle+p*.32);
    for(let i=0;i<8;i++){
      ctx.rotate(Math.PI/4);ctx.beginPath();ctx.moveTo(0,-size*.2);
      ctx.lineTo(-2,-size*.4);ctx.lineTo(0,-size*(i%2?.82:1.28));ctx.fill();
    }
    ctx.restore();
  }
  if(art.signature==='scorpio-eclipse'&&kind==='curse'){
    ctx.save();ctx.fillStyle='#280723';ctx.beginPath();ctx.arc(0,0,size*.52,0,Math.PI*2);ctx.fill();
    arcCue(ctx,0,0,size*.56,p*4,5.6);ctx.restore();
  }
  if(kind==='guard'&&e.sx!==undefined){
    const dx=e.sx-e.x,dy=e.sy-e.y;
    ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(dx*.52,dy*.4-19,dx,dy);ctx.stroke();
    traceShield(ctx,size*.72);
  }else if(kind==='shield'||kind==='shieldHit'||kind==='shieldBreak'||kind==='guard'){
    if(kind==='shieldBreak'){
      for(let i=0;i<6;i++){
        const a=i*Math.PI/3,offset=size*(.35+p*.38);
        ctx.save();ctx.translate(Math.cos(a)*offset,Math.sin(a)*offset);ctx.rotate(a+p*2);
        ctx.beginPath();ctx.moveTo(-7,-3);ctx.lineTo(6,1);ctx.lineTo(0,8);ctx.closePath();ctx.stroke();ctx.restore();
      }
    }else{traceShield(ctx,size);if(kind==='shield')traceShield(ctx,size*.78);}
  }else if(kind==='evade'){
    for(let i=0;i<3;i++){
      ctx.beginPath();ctx.moveTo(-size*.8+i*7,4-i*5);ctx.lineTo(size*.5+i*7,-12-i*5);ctx.stroke();
    }
  }else if(kind==='stun'||kind==='skip'){
    for(let i=0;i<3;i++){
      const a=i*Math.PI*2/3+p*3;
      ctx.save();ctx.translate(Math.cos(a)*size*.38,Math.sin(a)*8-size*.28);
      ctx.rotate(a);drawGlyph(ctx,5,4);ctx.restore();
    }
    if(kind==='skip'){
      ctx.beginPath();ctx.moveTo(-8,-8);ctx.lineTo(8,8);ctx.moveTo(8,-8);ctx.lineTo(-8,8);ctx.stroke();
    }
  }else if(kind==='tempo'){
    if(e.amount<0)ctx.rotate(Math.PI);
    for(let i=0;i<3;i++){
      const y=(i-1)*8;
      ctx.beginPath();ctx.moveTo(-9,y+3);ctx.lineTo(0,y-3);ctx.lineTo(9,y+3);ctx.stroke();
    }
  }else if(kind==='heal'||kind==='story'||kind==='cleanse'){
    drawGlyph(ctx,size*.53,6);
    arcCue(ctx,0,-p*16,size*.65,-1.8,4.8);
  }else if(art.weapon==='axe'||art.weapon==='earth'||art.signature==='seismic-fault'){
    const wave=art.signature==='seismic-fault'?3:1;
    for(let i=0;i<wave;i++)arcCue(ctx,0,5,size*(1-i*.15),.14,2.85,true);
    for(let i=0;i<5;i++){
      const a=i*.76+.24;
      ctx.beginPath();ctx.moveTo(Math.cos(a)*size*.28,Math.sin(a)*size*.10);
      ctx.lineTo(Math.cos(a+.12)*size*.6,Math.sin(a)*size*.48);
      ctx.lineTo(Math.cos(a)*size,Math.sin(a)*size*.65);ctx.stroke();
    }
  }else if(art.weapon==='water'||art.weapon==='wind'){
    for(let i=0;i<(art.signature==='twin-vortices'?4:3);i++)
      arcCue(ctx,(i%2?7:-7),i*6-7,size*(1-i*.13),p*2+i,4,true);
  }else if(kind==='curse'){
    ctx.rotate(p*1.1);drawGlyph(ctx,size*.72,5);ctx.rotate(-p*2.35);drawGlyph(ctx,size*.48,3);
  }else if(art.signature==='net'||art.signature==='snare'){
    for(let i=-1;i<=1;i++){
      ctx.beginPath();ctx.moveTo(-size*.8,i*size*.34);ctx.lineTo(size*.8,-i*size*.34);
      ctx.moveTo(i*size*.34,-size*.68);ctx.lineTo(-i*size*.34,size*.68);ctx.stroke();
    }
  }else if(art.weapon==='dragon'||art.weapon==='hex'||art.weapon==='fire'||art.weapon==='poison'){
    if(art.weapon==='hex'||art.weapon==='dragon')drawGlyph(ctx,size*.8,5);
    for(let i=0;i<5;i++){
      const a=i*Math.PI*.4+art.angle;
      ctx.beginPath();ctx.moveTo(Math.cos(a)*size*.12,Math.sin(a)*size*.12);
      ctx.quadraticCurveTo(Math.cos(a+.55)*size*.54,Math.sin(a+.55)*size*.54,Math.cos(a+.22)*size,Math.sin(a+.22)*size);ctx.stroke();
    }
  }else{
    const turns=kind==='crit'||art.weapon==='blade'||art.signature==='twin-shields'?2:1;
    for(let i=0;i<turns;i++){
      ctx.save();ctx.rotate(art.angle+i*1.2-p*.76);
      ctx.beginPath();ctx.arc(0,0,size,-1.32,1.3);ctx.stroke();ctx.restore();
    }
  }
}

function arcCue(ctx,x,y,r,start,sweep,flat=false){
  ctx.beginPath();ctx.ellipse(x,y,r,flat?r*.48:r,0,start,start+sweep);ctx.stroke();
}
function drawGlyph(ctx,r,sides){
  ctx.beginPath();
  for(let i=0;i<sides;i++){
    const a=2*Math.PI*i/sides-Math.PI/2;
    const x=Math.cos(a)*r,y=Math.sin(a)*r;
    if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
  }
  ctx.closePath();ctx.stroke();
}
function traceShield(ctx,r){
  ctx.beginPath();ctx.moveTo(0,-r*.92);ctx.lineTo(r*.62,-r*.6);
  ctx.lineTo(r*.57,r*.2);ctx.quadraticCurveTo(r*.36,r*.58,0,r*.82);
  ctx.quadraticCurveTo(-r*.36,r*.58,-r*.57,r*.2);ctx.lineTo(-r*.62,-r*.6);ctx.closePath();ctx.stroke();
}
