// Canvas coordinates are sampled from the live cards. No wall clock or Battle RNG here.
const TAU_FX=Math.PI*2;
function aura(c,x,y,r,color,strength=1){
 const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,'#fffde6');g.addColorStop(.21,color);g.addColorStop(1,color+'00');
 c.save();c.globalAlpha*=strength;c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore();
}
function ribbon(c,color,w,trace){
 c.save();c.lineJoin='round';c.lineCap='round';c.beginPath();trace(c);
 for(const [width,alpha,stroke] of [[3.5,.15,color],[1.6,.65,color],[.48,1,'#fffae5']]){
  c.save();c.lineWidth=w*width;c.globalAlpha*=alpha;c.strokeStyle=stroke;c.stroke();c.restore();
 }
 c.restore();
}
function pinion(c,x,y,theta,len,color,wide=.2){
 c.save();c.translate(x,y);c.rotate(theta);const w=wide*len;
 c.fillStyle=color;c.strokeStyle='#fffbe7';c.lineWidth=.85;
 c.beginPath();c.moveTo(0,0);c.lineTo(-len,w);c.lineTo(-len*.76,0);c.lineTo(-len,-w);c.closePath();c.fill();c.stroke();
 c.fillStyle='#fffee6';c.beginPath();c.moveTo(0,0);c.lineTo(-len*.92,w*.43);c.lineTo(-len*.76,0);c.fill();c.restore();
}
// A second beat around the resolved target, kept local to the hit or blessing.
function paintSkillAccent(c,e,p,r){
 const {scene,identity,rank,support,weapon,gesture,group,angle,hits,trait}=e.art;
 const ink=scene.ink,turn=scene.spin,quality=mix.quality!=='low';
 const wave=clampFX((p-.27)/.73),flash=Math.sin(Math.PI*wave);
 if(!flash)return;
 const seal=gesture==='seal'||['hex','poison','dragon'].includes(weapon);
 const guard=support||['wall','signal'].includes(gesture);
 const cleave=gesture==='rake'||['blade','axe','spear','steel','blood'].includes(weapon);
 const count=quality?Math.min(14,(group?8:5)+rank*2+identity%3):4;
 const reach=r*(group?.85:.64),rotation=angle+turn*wave*.65;
 c.save();c.translate(e.x,e.y);c.globalAlpha*=flash*.83;
 c.globalCompositeOperation='screen';
 if(guard||seal){
   const sides=trait==='Pentamag'?5:4+identity%4;
   c.rotate(rotation*(guard?1:-1));
   const size=reach*(guard?.48+wave*.6:1-wave*.54);
   ribbon(c,ink,1.3,z=>{
     for(let i=0;i<=sides*2;i++){
       const a=i*Math.PI/sides,d=i%2?size*(seal?.62:.87):size;
       z[i?'lineTo':'moveTo'](Math.cos(a)*d,Math.sin(a)*d);
     }
   });
   for(let j=0;j<sides;j++){
     const a=TAU_FX*j/sides;
     pinion(c,size*Math.cos(a),size*Math.sin(a),a+(seal?Math.PI:0),6+rank*3,ink,.42);
   }
 }else if(cleave){
   const n=Math.min(3,Math.max(hits,gesture==='rake'?3:1));
   c.rotate(turn*(angle+.56));
   for(let j=0;j<n;j++){
     const q=clampFX(wave*1.46-j*.16),y=(j-(n-1)/2)*12;
     if(!q)continue;
     ribbon(c,ink,2+rank*.64,z=>{
       z.moveTo(-reach*1.25,y+reach*.46);
       z.quadraticCurveTo(-reach*(1-q),y-reach*.47,reach*(2.5*q-1.25),y+reach*(q-.5)**2);
     });
   }
 }else{
   const split=TAU_FX/3;
   for(let j=0;j<3;j++){
     const a=rotation+j*split;
     ribbon(c,ink,1.5,z=>z.ellipse(0,0,reach*(.34+wave),reach*(.18+wave*.66),angle,a,a+split*.68));
   }
 }
 if(quality)for(let i=0;i<count;i++){
   const a=TAU_FX*i/count+angle,d=reach*(.21+wave*(.63+.55*Math.sin(i*37+identity)**2));
   const x=d*Math.cos(a),y=d*Math.sin(a);
   if(guard)pinion(c,x,y-wave*reach*.4,-Math.PI/2,4+flash*6,ink,.25);
   else pinion(c,x,y+(weapon==='earth'?wave*wave*24:0),a,3+flash*(4+i%7),i%3?ink:e.art.color,.19);
 }
 c.restore();
}
function paintSkillScene(c,e,p){
 const {scene:s,rank}=e.art,{form:f,n,ink,spin}=s;
 const q=1-(1-p)**2,beat=Math.sin(p*Math.PI),phase=spin*p*TAU_FX;
 const dx=e.x-e.sx,dy=e.y-e.sy,angle=Math.atan2(dy,dx);
 const r=Math.min(65+rank*34,innerWidth*(.15+rank*.046)),px=e.sx+dx*p,py=e.sy+dy*p;

 c.save();c.globalCompositeOperation="source-over";c.globalAlpha=Math.min(1,p*9,(1-p)*13);c.lineCap='round';
 // All cinematics share a local, curved energy trail. Leave the scenery stationary.
 if(mix.quality!=='low'&&dx*dx+dy*dy>2500&&p<.85){
   const t=Math.min(1,p/.72),bend=spin*Math.min(44,Math.hypot(dx,dy)*.18);
   const point=k=>[e.sx+dx*k,e.sy+dy*k-bend*Math.sin(Math.PI*k)];
   c.save();c.globalAlpha*=.62*beat;
   ribbon(c,ink,1+rank,z=>{for(let j=0;j<=9;j++){
     const a=point(Math.max(0,t-(9-j)*.023));if(j)z.lineTo(...a);else z.moveTo(...a);
   }});
   pinion(c,...point(t),angle,9+rank*4,ink);c.restore();
 }
 if(!e.entrance)paintSkillAccent(c,e,p,r);
 const ultimate=rank===2&&ultimateScenes.get(e.art.mastery?.name);
 if(ultimate){
   masteryScene(c,e,p);
   paintUltimate(c,e,p,ultimate,r);
   c.restore();
   return;
 }
 if(e.art.mastery&&masteryScene(c,e,p)){c.restore();return;}
 if(f==='dragon'){paintDragon(c,e,p);c.restore();return;}
 c.globalCompositeOperation='screen';
 const loop=(m,fn)=>{for(let k=0;k<m;k++){const a=TAU_FX*k/m;c.save();fn(k,a);c.restore();}};
 const ring=(x,y,radius,w=2,flat=1,color=ink,start=0,end=TAU_FX)=>ribbon(c,color,w,t=>t.ellipse(x,y,Math.max(1,radius),Math.max(1,radius*flat),0,start,end));
 const line=(x,y,X,Y,w=2,color=ink)=>ribbon(c,color,w,t=>{t.moveTo(x,y);t.lineTo(X,Y)});
 const slash=(x,y,a,len,v=1,color=ink)=>{
  c.save();c.translate(x,y);c.rotate(a);const tip=Math.max(-.99,Math.min(1,v*2-1));
  c.beginPath();c.moveTo(-len,0);c.quadraticCurveTo(len*tip*.05,-len*.44,len*tip,0);
  c.quadraticCurveTo(len*tip*.09,-len*.18,len*-1,0);c.fillStyle=color;c.fill();
  ribbon(c,color,2,t=>{t.moveTo(-len,0);t.quadraticCurveTo(len*tip*.05,-len*.44,len*tip,0)});
  aura(c,len*tip,0,len*.25,color,.8);c.restore();
 };
 if(rank===2){
  aura(c,e.sx,e.sy,r*.85,ink,beat*.48);
  loop(7,(i,a)=>{const a0=a+phase*.28;ring(e.sx,e.sy,r*(.58+.16*beat),2,1,ink,a0,a0+.58);});
 }
 const spread=i=>(i-(n-1)/2)/Math.max(1,n-1);
 const trail=(i,offset=0)=>{
  const left=spread(i),v=Math.min(1,Math.max(0,(p-offset)/(1-offset)));
  const x=e.sx+dx*v-Math.sin(angle)*left*beat*r,y=e.sy+dy*v+Math.cos(angle)*left*beat*r;
  const a=angle-left*.64*Math.cos(p*Math.PI);
  const reach=f==='spear'?r*.88:r*.52;
  line(x,y,x-reach*Math.cos(a),y-reach*Math.sin(a),f==='spear'?3.4:2);
  pinion(c,x,y,a,reach*.45,ink,.24);aura(c,x,y,r*.2,ink,.7);
 };
 switch(f){
  case 'cut':case 'stab':case 'flurry':case 'rush':case 'cleave':case 'chop':case 'blood':case 'moon':case 'spin':
   if(['rush','stab','blood'].includes(f))line(e.sx,e.sy,px,py,beat*4+.2);
   if(f==='moon'){aura(c,e.x,e.y,r*1.25,'#fe184c',.48);ring(e.x,e.y,r*.7,6,1,'#fe184c',phase/4,phase/4+4.4);}
   loop(n,(i,a)=>{
    const start=i*.58/n,v=Math.min(1,Math.max(0,(p-start)/.42));if(!v)return;
    const turn=f==='spin'||f==='moon';
    c.globalAlpha*=Math.min(1,(1-p)*6,v*8);
    const x=e.x+r*.44*Math.cos(a)*beat,y=e.y+r*.44*Math.sin(a)*beat;
    if(f==='stab'){pinion(c,x,y,angle,r*q,ink,.075);return;}
    const direction=f==='chop'?1.5+spread(i)*.56:turn?a+phase:spin*(.55+(i%2)*1.78)+spread(i)*1.4;
    slash(x,y,direction,r*(turn?.79:f==='cleave'?1.3:1),v);
    if(f==='chop'||f==='cleave')slash(x+10,y,direction+.15,r*.83,v,'#ff9e48');
   });break;
  case 'spear':case 'bolt':case 'split':case 'hunt':case 'rain':case 'net':
   if(f==='hunt'||f==='net'){
    c.translate(e.x,e.y);c.rotate(phase*.4);
    ring(0,0,r*(1.15-.73*q),2.4);
    loop(f==='hunt'?4:6,(i,a)=>{c.rotate(a);const len=r*(1.15-.73*q);line(0,len,0,len*(f==='net'?-1:.58));if(f==='net')line(len*.5,len*.86,-len*.5,len*.86,1)});
    c.rotate(-phase*.4);c.translate(-e.x,-e.y);
   }
   if(f==='split'&&p<.5)trail((n-1)/2);
   else loop(n,i=>{
    if(f==='rain'){
     const v=Math.max(0,(p-i*.28/n)/(1-i*.28/n)),x=e.x+spread(i)*r*1.75+spin*(1-v)*r,y=e.y+(dy<0?1:-1)*r*1.9*(1-v);
     const a=Math.atan2(dy<0?-1.9:1.9,-spin);
     line(x,y,x-Math.cos(a)*r*.61,y-Math.sin(a)*r*.61);pinion(c,x,y,a,20,ink);
    }else trail(i,f==='bolt'?i*.38/n:0);
   });break;
  case 'gale':case 'tide':case 'vortex':case 'cyclone':
   if(f==='tide'||f==='gale'){
    c.translate(px,py);c.rotate(angle);
    loop(4+n,i=>{const z=(i-n*.5-2)*r*.18;slash(-Math.abs(z)*.6,z,1.57,r*(.34+beat*.31),q,i%2?ink:'#5cc5ff')});
   }else loop(f==='cyclone'?n:1,(i,a)=>{
    c.translate(px+spread(i)*r,py);c.rotate(Math.sin(phase)*.2);
    loop(10,(j,b)=>{
     const v=((j/10+p*1.4)%1),w=r*(.16+v*.63);
     ring(Math.sin(v*6+phase)*w*.22,r*(.62-v*1.34),w,2.4,.31,j%3?ink:'#cff9ff',phase*2+b,phase*2+b+4.6);
    });
   });break;
  case 'storm':case 'fissure':case 'bind':case 'drain':
   loop(n,(i,a)=>{
    const x0=f==='fissure'||f==='bind'?e.x+Math.cos(a)*r:e.sx,y0=f==='fissure'||f==='bind'?e.y+Math.sin(a)*r:e.sy;
    ribbon(c,ink,2+beat*2,t=>{
     t.moveTo(x0,y0);
     for(let j=1;j<=16;j++){
      const v=j/16,amp=Math.sin(v*Math.PI)*r;
      const wave=f==='drain'||f==='bind'?Math.sin(v*10+phase+a)*.25:Math.sin(j*57+i*41+Math.floor(p*14))*.15;
      const x=x0+(e.x-x0)*v+amp*(wave+Math.cos(a)*.37),y=y0+(e.y-y0)*v+amp*(wave*.8+Math.sin(a)*.34);
      t.lineTo(x,y);
      if(f==='bind'&&j%2)t.ellipse(x,y,6,4,a,0,TAU_FX);
      if(f==='drain'&&j===Math.ceil((1-p)*16))aura(c,x,y,17,ink);
     }
    });
   });break;
  case 'fire':case 'venom':case 'mist':case 'meteors':case 'nova':case 'stone':
   if(f==='nova'){
    aura(c,e.x,e.y,r*(.5+beat),ink);ring(e.x,e.y,r*q,5,.24);
    loop(n,(i,a)=>{c.translate(e.x,e.y);c.rotate(a+phase*.19);pinion(c,r*beat,0,0,r*.82,ink,.06)});
   }else loop(n,(i,a)=>{
    const falling=f==='meteors',sign=dy<0?1:-1;
    const x=falling?e.x+r*(spread(i)*1.7+(1-p)*spin):px+Math.cos(a+phase)*beat*r*.36;
    const y=falling?e.y+sign*(1-p*p)*r*(1.5+.7*(i%2)):py+Math.sin(a+phase)*beat*r*.36;
    const size=r*(f==='mist'?.4:.23);
    aura(c,x,y,size*1.6,ink,.9);
    c.translate(x,y);c.rotate(falling?Math.atan2(-sign*2,-spin):angle);
    if(f==='stone'){c.rotate(phase);pinion(c,size,0,0,size*2,ink,.68);return;}
    if(f==='venom'||f==='mist'){ring(0,0,size*.48,2);ring(size,-size*.5,size*.21,1);return;}
    for(let j=-1;j<2;j++)pinion(c,0,j*6,j*.16,size*(3.3+Math.sin(phase*3+j)),ink,.14);
   });break;
  case 'ward':case 'dome':case 'spines':case 'ram':case 'rampart':case 'mirror':
   c.translate(f==='ram'?px:e.x,f==='ram'?py:e.y);
   ring(0,r*.26,r*q,2,.29);
   loop(n,(i,a)=>{
    if(f==='spines'){c.rotate(a);pinion(c,r*beat,0,0,r*.65,ink);return;}
    const wall=f==='rampart',theta=a+phase*.35;
    c.translate(wall?r*spread(i)*1.8:Math.sin(theta)*r*.58,wall?r*(1-q):Math.cos(theta)*r*.34);
    const w=wall?.29*r:r*.42;
    c.scale(q,q);c.fillStyle=ink+'4f';c.strokeStyle=ink;c.lineWidth=2;
    c.beginPath();c.moveTo(-w,-w);c.lineTo(0,-w*1.3);c.lineTo(w,-w);c.quadraticCurveTo(w,w,0,w*1.52);c.quadraticCurveTo(-w,w,-w,-w);c.fill();c.stroke();
    line(0,-w,0,w,1.5);if(f==='mirror')line(-w,0,w,0,2);
   });break;
  case 'roar':case 'drum':case 'maul':case 'quake':
   if(f==='maul'){
    c.save();c.translate(e.x,e.y-(1-q)*r*1.75);c.rotate((q-1)*spin);line(0,0,r*.85,-r*.77,5);
    c.rotate(-.8);c.strokeStyle='#ffeed6';c.fillStyle=ink+'aa';c.lineWidth=3;
    c.fillRect(-r*.36,-r*.21,r*.72,r*.42);c.strokeRect(-r*.36,-r*.21,r*.72,r*.42);c.restore();
   }
   loop(n+2,(i,a)=>{
    const v=(p*1.45+i/(n+2))%1;c.globalAlpha*=1-v;
    ring(px,py,r*v*1.3,4,f==='roar'?1:.45);
    if(f==='quake'||f==='maul'){c.translate(e.x,e.y);c.rotate(a);pinion(c,r*q,0,0,r*.3,ink,.46);}
   });break;
  case 'rays':case 'renew':case 'verdict':case 'crown':case 'banner':case 'totem':
   c.translate(e.x,e.y);ring(0,r*.48,r*q,2,.23);
   loop(n+1,(i,a)=>{
    const x=spread(i-.5)*r*1.36,y=-r*(.5+.42*Math.cos(x/r*3));
    if(f==='rays'||f==='renew'||f==='verdict'){line(x,y*2.5,x,r*.38,1.7+beat*4);aura(c,x,r*.38,28,ink,.7);return;}
    if(f==='crown'){pinion(c,x,y,-Math.PI/2,r*.66,ink,.35);line(-r*.72,0,r*.72,0,1.3);return;}
    line(x,y,x,r*.48,2);
    if(f==='banner'){ribbon(c,ink,6,t=>{t.moveTo(x,y);t.bezierCurveTo(x+28,y-16*beat,x+24,y+16*beat,x+55,y)})}
    else {ring(x,y,11,2);pinion(c,x,y+34,1.57,26,ink,.42);}
   });break;
  default: // Shadow portals, the five seals, and the Pentamag star.
   c.translate(px,py);c.rotate(phase*.55);
   if(f==='eclipse'||f==='haze'){c.save();c.globalCompositeOperation='source-over';c.fillStyle='#170921da';c.beginPath();c.arc(0,0,r*beat*.7,0,TAU_FX);c.fill();c.restore();}
   ring(0,0,r*.68,3);
   loop(n,(i,a)=>{
    const color=f==='seals'||f==='star'?['#ff7839','#58dbff','#a9fb68','#e996ff','#ffdb51'][i%5]:ink;
    const x=r*.68*Math.cos(a),y=r*.68*Math.sin(a);
    aura(c,x,y,r*.34,color);ring(x,y,r*.15,2,1,color);
    if(f==='star')line(x,y,r*.68*Math.cos(a+TAU_FX*.4),r*.68*Math.sin(a+TAU_FX*.4),2,color);
    else if(f==='haze')slash(x,y,a,r*.5,q);
    else line(x,y,0,0,1.2,color);
   });
 }
 c.restore();
}

function paintDragon(c,e,p){
 const v=Math.min(1,p*1.52),r=Math.min(169,innerWidth*.285,e.span||Infinity);
 const x=e.sx+(e.x-e.sx)*v*.72,y=e.sy+(e.y-e.sy)*v*.64;
 const a=Math.atan2(e.y-y,e.x-x),beat=Math.sin(p*15);
 c.save();c.translate(x,y);c.rotate(a+Math.PI/2);c.scale(r/100,r/100);
 aura(c,0,0,132,'#f63210',.38);
 const shape=(d,fill,edge='#ffab62')=>{const path=new Path2D(d);c.fillStyle=fill;c.strokeStyle=edge;c.lineWidth=1.1;c.fill(path);c.stroke(path)};
 const jaw=Math.max(0,Math.sin((p-.38)*5));
 const scales=c.createLinearGradient(-24,0,24,0);
 for(const [x,color] of [[0,'#2c0610'],[.24,'#820f17'],[.47,'#e13f20'],[.71,'#8e1613'],[1,'#340818']])scales.addColorStop(x,color);
 for(const side of [-1,1]){
  c.save();c.scale(side,1);c.rotate(.15*beat);
  const reach=105+beat*19;
  const web=c.createLinearGradient(10,-36,reach,36);web.addColorStop(0,'#2d0814');web.addColorStop(.43,'#771629');web.addColorStop(.8,'#ce2e1f');web.addColorStop(1,'#ff9b37');
  shape('M7 25 Q22 -9 36 -35 L34 -54 L46 -43 Q83 -53 '+reach+' -20 Q91 -9 100 17 Q70 -8 75 40 Q54 19 43 51 Q26 28 8 41Z',web);
  for(const [u,w] of [[reach,-20],[100,17],[75,40],[43,51],[8,41]])ribbon(c,'#ee592d',1.25,t=>{t.moveTo(10,24);t.lineTo(42,-39);t.quadraticCurveTo(u-14,w-27,u,w)});
  shape('M8 16 Q20 -7 33 -39 L38 -49 Q65 -53 '+reach+' -20 Q74 -43 43 -37 L20 19Z','#5d1013','#ff7a37');
  shape('M34 -44 L22 -63 L40 -47 L44 -60 L45 -40Z','#ffb04c');
  for(let i=0;i<5;i++){
   c.strokeStyle='rgba(255,131,52,.51)';c.lineWidth=.55;c.beginPath();c.moveTo(44,-35);
   c.quadraticCurveTo(58+i*4,-30+i,52+i*7,6-i*3);c.stroke();
  }
  c.restore();
 }
 shape('M-16 -23 Q-39 6 -4 57 Q15 87 -23 104 Q25 100 14 53 Q5 24 24 8 L19 -24Z',scales);
 shape('M-24 104 L-11 88 L-12 97 L-3 100Z','#fa712f');
 for(let i=0;i<7;i++)pinion(c,3*Math.sin(p*9+i*.5),15+i*7,1.57,13-i,'#e6441f',.55);
 for(const side of [-1,1]){
  c.save();c.scale(side,1);
  shape('M6 4 Q27 0 32 19 L25 28 L21 43 L16 29 L9 42 L11 22Z',scales,'#c5522b');
  shape('M4 -16 L23 7 L31 8 L22 -8 L38 -5 L27 -22 L36 -24 L16 -41Z','#651221','#f8713d');
  shape('M16 -25 Q45 0 53 24 Q35 14 24 1 L22 9 L12 -14Z','#f4ac52','#ffda7a');
  shape('M13 -53 L25 -40 L21 -38 L33 -32 L22 -24 L29 -15 L13 -5 L0 0 L0 -58Z',scales,'#ff7138');
  shape('M2 -51 L24 -42 L16 -31 L5 -35Z','#280d14','#ff6621');
  shape('M7 -42 L20 -39 L14 -34Z','#fff7a2','#f90');
  aura(c,14,-38,7,'#ff9400',.7);
  for(let i=0;i<6;i++)shape('M1 '+(-24+i*7)+' l13 -4 l-4 6 l-9 4Z','#a62318','#e95324');
  c.restore();
 }
 shape('M-10 -58 L-7 -67 L7 -67 L10 -58 L4 -42 L0 -20 L-4 -42Z','#9b2218','#fe9c43');
 shape('M-8 -60 L-5 -64 L-4 -57Z M8 -60 L5 -64 L4 -57Z','#200008','#ff7633');
 if(jaw>0){
  aura(c,0,-66,18*jaw,'#ff4a0a',jaw);
  for(const side of [-1,1])for(let i=0;i<3;i++)pinion(c,side*(3+i*3),-65-jaw*(6-i),-1.57,7-i,'#ffe9b8');
 }
 c.restore();
 if(p>.48){
  const q=Math.min(1,(p-.48)*2),reach=Math.hypot(e.x-x,e.y-y);
  c.save();c.translate(x,y);c.rotate(a);c.globalCompositeOperation='screen';
  for(let i=0;i<8;i++){
   const k=i/7-.5,d=reach*q;
   ribbon(c,i%2?'#f5230a':'#fe8c15',3+3*q,t=>{t.moveTo(.48*r,0);t.quadraticCurveTo(d*.78,k*r*.4+7*Math.sin(42*p+i),Math.max(r*.55,d),k*r*.95*q)});
  }
  aura(c,reach*q,0,r*.58,'#ff4a18',q);
  for(let i=0;i<21;i++){
   const h=(i*.3337+p*2.7)%1;
   c.fillStyle=i%2?'#f94':'#ffce76';
   c.fillRect(reach*q*(.72+h*.4),Math.sin(i*17+p*6)*r*h*.6,2,2);
  }
  c.restore();
 }
}
// Secondary paths are derived from affected units, including redirected and shielded hits.
function paintSkillLink(c,e,p){
 const {ink,form,spin}=e.art.scene;
 const color=e.support?'#7bffca':ink;
 const v=Math.max(0,Math.min(1,(p-(e.support?.18:.50))/(e.support?.82:.50)));
 if(!v)return;
 const dx=e.x-e.sx,dy=e.y-e.sy,curve=Math.min(95,Math.hypot(dx,dy)*.28)*spin;
 const point=t=>[e.sx+dx*t,e.sy+dy*t-curve*4*t*(1-t)];
 const [x,y]=point(v);
 c.save();c.globalAlpha=.76*Math.min(1,v*6);c.globalCompositeOperation='screen';
 if(form==='rain'||form==='meteors'){
  const offset=(1-v)*112;
  ribbon(c,color,3,t=>{t.moveTo(x+spin*offset,y-offset-48);t.lineTo(e.x+spin*offset,y-offset)});
  aura(c,e.x+spin*offset,y-offset,24,color);
 }else{
  ribbon(c,color,2.4,t=>{
   t.moveTo(...point(Math.max(0,v-.54)));
   for(let j=1;j<=9;j++)t.lineTo(...point(Math.max(0,v-.54+.06*j)));
  });
  aura(c,x,y,22,color);
  if(e.support){
   c.fillStyle='#fffeec';c.fillRect(x-2,y-8,4,16);c.fillRect(x-8,y-2,16,4);
  }else if(['split','bolt','spear'].includes(form))pinion(c,x,y,Math.atan2(dy-curve*4*(1-2*v),dx),24,color);
 }
 c.restore();
}
function paintFate(c,e,p){
 const gone=e.kind==='death',shards=e.kind==='shieldBreak',r=Math.min(86,innerWidth*.18);
 c.save();c.translate(e.x,e.y);c.globalAlpha=Math.sin(p*Math.PI);c.globalCompositeOperation=gone?'source-over':'lighter';
 const tint=gone?'#9e7bc9':shards?'#8fe7ff':'#ffe6a5';
 aura(c,0,0,r,tint,.42);
 for(let i=0;i<18;i++){
  const a=i/18*TAU_FX;
  if(gone){c.fillStyle=i%3?'#1e1634':'#ccb6e8';c.fillRect(Math.sin(a*3+p)*r*(1-p),r*(Math.cos(a)-p*1.6),6*(1-p),10*(1-p));}
  else if(shards){const d=r*(.25+p)*(i%2?.7:1.3);pinion(c,d*Math.cos(a),d*Math.sin(a)+p*p*27,a+p,21,tint,.33);}
  else {const x=(i%2?1:-1)*r,y=r*(i/18-.75-p*.4);ribbon(c,tint,2,t=>{t.moveTo(0,25);t.quadraticCurveTo(x*.38,y,x*(1-i*.03),y-13)});}
 }
 c.restore();
}
function pentamagEntrance(allies,enemies){
 if(document.hidden||!battle)return;
 const speaker=[...allies,...enemies].find(h=>mageLines[h.name]?.entry);
 if(speaker)playMageVoice(speaker,'entry',battleSpeed);
 if(!mix.cinematic||mix.reduce)return;
 let index=0;
 for(const [side,team] of [['ally',allies],['enemy',enemies]])team.forEach((hero,i)=>{
  if(hero.cost<6||!hero.ult||!masteries.has(hero.name))return;
  const id=hero.side?hero.id:side+'_'+i,art=battleArt(hero,'ult');
  afterEffect(playTime(index++*51),()=>{
   if(presentingMove||!document.getElementById('card_'+id))return;
   const at=getCardCenter(id);
   const portrait=document.querySelector('#card_'+id+' .u-portrait-clean');
   portraitFlare(portrait,art,playTime(610));
   if(hero.cost!==9){
    battleCue(art,'cast',at,{dur:playTime(.43),entrance:true});
    if(hero.cost===7&&mix.quality!=='low')battleCue(art,'burst',at,{dur:playTime(.53),entrance:true});
    return;
   }
   const intro={...art,scene:{...art.scene,form:hero.name==='Hector'?'star':'eclipse',n:5}};
   battleCue(intro,'scene',at,{sx:at.x,sy:at.y,dur:playTime(.608),entrance:true});
   playBattleSample(hero.name==='Hector'?'crystal':'toll',{volume:.28,priority:2,rate:.82});
  });
 });
}
