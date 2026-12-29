// Local silhouettes are drawn in a 64-unit square with the tip pointing right.
const ultimateScenes = new Map();
function ultimateScene(name, movement, count, tint, path) {
  ultimateScenes.set(name, { movement, count, tint, silhouette:new Path2D(path) });
}

ultimateScene('Katharina','orbit',5,'#ff4979','M-25 8Q0 12 27-22Q21 8-8 15L-15 24-19 18-12 11Z');
ultimateScene('Gapison','fall',1,'#93b7ff','M-28-4H-18V-14H-13V-5L18-4 30 0 18 4-13 5V13H-18V4H-28Z');
ultimateScene('Reredrum','wave',3,'#b484ee','M-29 12Q-21-19-8-12Q0-32 10-13Q27-13 29 15Q16 3 12 20L5 12 0 24-6 10-13 18Q-16 2-29 12Z');
ultimateScene('Pervemal','collapse',5,'#a56aff','M-29 0Q-9-25 22-18Q0-10-2 2L22 18Q-8 25-29 0Z');
ultimateScene('Inferno','burst',7,'#ff862e','M-26 6Q-15-6-29-18Q-7-12-5-3L-2-26Q9-6 30 0Q11 3 0 20L-5 8Z');
ultimateScene('Oxygen','vortex',2,'#9bffcf','M-26-18Q20-33 29-16Q27-8-12-9Q13-18-26-18ZM-20-4Q5-14 20-5Q19 2-6 4Q6-3-20-4ZM-9 10Q11 2 12 10L0 29 2 13Z');
ultimateScene('Adamant','rise',5,'#e9b875','M-22 25-20-3-7-27 4-20 1-3 15-15 25 3 21 24Z');
ultimateScene('Getro III','fall',1,'#58aafa','M-25-6-4-7 0-19 5-6 23-5 30 0 22 5 5 6 0 19-4 7-25 6Z');
ultimateScene('Penwreth','burst',6,'#abdcff','M-21-12-9-6 27 0-10 5-22 15-17 1Z');
ultimateScene('Sentinelus','ward',3,'#93cbff','M-25 24V-19H-15V-10H-6V-23H6V-10H15V-19H25V24H8V8Q0-2-8 8V24Z');
ultimateScene('Layla','flight',1,'#ba85ef','M-31-9-18-6-12-1 8-1 6-7 30 0 6 7 8 2-12 2-20 8-30 9-22 0Z');
ultimateScene('Diana','focus',4,'#86ffc5','M-26-5H-11L-3-15 0-7 9 0 0 7-3 15-11 5H-26L-18 0Z');
ultimateScene('Spectrum','split',3,'#b5efff','M-24-2-4-4 3-17 30 0 4 17-4 4-24 2Z');
ultimateScene('Sceptile','flight',3,'#7be862','M-29 2Q-8-17 22-9L31-1Q10 1-9 19L-5 8Z');
ultimateScene('Garneksil','flight',1,'#ffbf6a','M-29-3H0L-5-15 29 0-5 15 0 3H-29Z');
ultimateScene('Syrius','split',2,'#90d7a1','M-29-4H-10L-17-12 0-7 5-16 30 0 5 16 0 7-17 12-10 4H-29Z');
ultimateScene('Ra Riwa','return',2,'#de494c','M-27-5-8-4Q5-26 29-22L20-10 30-7Q13 7 2 8L-4 3-27 6Z');
ultimateScene('Gigon','wave',4,'#e5a56a','M-30-3-13-8-8-21-1-8 8-13 12-3 30 2 13 4 9 20 1 7-8 10-13 3Z');
ultimateScene('Vax Rurr','rise',3,'#7fe4cf','M-26-24-7-12 7-12 26-24 23 0 13 13 11 22 4 18 0 27-5 18-12 22-13 12-23 0Z');
ultimateScene('Ra Garro','return',1,'#e2693a','M-29-5-13-7-5-23 2-13 22-22 29-8 17 4 21 13 7 10-8 3-28 6Z');
ultimateScene('Everell','ward',2,'#c9eeff','M-26-13Q-9-8 0-24Q8-8 26-13Q26 14 0 28Q-24 14-26-13Z');
ultimateScene('Matayas','vortex',4,'#efca61','M-29 7Q-13-15 18-18Q4-8-3 0Q13-8 27-3Q11 10-14 16Z');
ultimateScene('Avogardo','cross',7,'#9dfbd2','M-30 3Q4-1 30-17Q15 4-17 9L-25 15-22 8Z');
ultimateScene('Arnvald','fall',1,'#e3b4a1','M-24-25H24V9L-24 28ZM-30-29H30V-24H-30Z');
ultimateScene('Garmagorn','split',3,'#86b6ff','M-27 17-7 0-13-4 7-23 4-8 23-17 9 0 17 2-14 25-5 8Z');
ultimateScene('Olaf','cross',2,'#ff7548','M-28 5-5-1-6-12-1-23Q9-8 26-15Q29 3 16 15L3 6-26 11Z');
ultimateScene('Quebor','fall',1,'#f3c55f','M-28-5-17-6-14-14-10-6 4-7 1-14 15-11 19-20 28 0 19 20 15 11 1 14 4 7-10 6-14 14-17 6-28 5Z');
ultimateScene('Gonzales','flight',3,'#65ccec','M-30-2H7L-1-15 29 0-1 15 7 2H-30ZM-20-4V-24L-1-16-20-10Z');
ultimateScene('Kaladir','flight',1,'#f1da75','M-29-5-17-2H7L4-12 13-7 17-17 21-7 30 0 18 6 5 12 7 2-17 2-29 5-24 0Z');
ultimateScene('Gladiolus','ward',4,'#fbe7a1','M-18 20-2-5-8-13-1-10 9-22 14-23 12-15 5-5 13-1 6 2 0 0-13 24Z');
ultimateScene('Goszel','fall',1,'#d7c6ff','M-28-5H0V-18L9-24 26-18V18L9 24 0 18V5H-28Z');
ultimateScene('Celestin','rise',4,'#ffe9bd','M-24 17Q-30-2-26-23Q-6-17 0 0Q5-17 26-23Q29 2 17 14L20 4 9 15 7 9 0 26-7 10-18 18-16 9Z');

// Staggered anticipation, attack and recovery, evaluated on the existing effect clock.
function paintUltimate(c,e,p,scene,r) {
  const {movement,count,tint,silhouette}=scene;
  const impact=.68;
  const distanceX=e.x-e.sx, distanceY=e.y-e.sy;
  const aim=Math.atan2(distanceY,distanceX);
  c.save();
  c.lineJoin='round';
  c.globalAlpha*=Math.min(1,p*9,(1-p)*9);
  const number=mix.quality==='low'?Math.min(count,3):count;
  for(let i=0;i<number;i++){
    const slot=number===1?0:i/(number-1)-.5;
    const angle=i*TAU_FX/number;
    const t=clampFX((p-.07-i*.19/number)/impact), ease=t*t*(3-2*t);
    const arc=Math.sin(t*Math.PI);
    let x=e.x,y=e.y,rotation=aim,size=r*(number===1?.60:.34);
    switch(movement){
      case 'flight': case 'split': case 'return': {
        const travel=movement==='return'&&p>impact?1-clampFX((p-impact)/.32):ease;
        const spread=(movement==='split'?Math.max(0,2*t-1):arc)*slot*r*1.65;
        x=e.sx+distanceX*travel-Math.sin(aim)*spread;
        y=e.sy+distanceY*travel+Math.cos(aim)*spread-arc*r*.38;
        rotation+=movement==='return'?3.2*t:slot*arc*.7;
        break;
      }
      case 'fall':
        x+=r*.48*(1-ease);y-=r*1.15*(1-t*t);rotation=e.art.mastery.name==='Arnvald'?0:1.55*ease-.45;break;
      case 'rise': case 'ward':
        x+=slot*r*1.48;y+=movement==='rise'?r*(.78-ease*1.3):r*.42*Math.abs(slot);
        rotation=movement==='ward'?slot*(1-ease):slot*.4;size*=.25+.75*ease;break;
      case 'orbit': case 'vortex': case 'collapse': case 'focus': {
        const phase=angle+(movement==='focus'?0:movement==='orbit'?6.4:3.1)*t;
        const rad=r*((movement==='vortex'?.22:.06)+(1-ease)*.87);
        x+=Math.cos(phase)*rad;y+=Math.sin(phase)*rad*(movement==='vortex'?.45:.9);
        rotation=phase+Math.PI;break;
      }
      case 'cross':
        rotation=angle+.52;
        x+=Math.cos(rotation)*r*(t*2-1);y+=Math.sin(rotation)*r*(t*2-1);break;
      case 'burst': case 'wave':
        rotation=angle;x+=Math.cos(angle)*r*ease;y+=Math.sin(angle)*r*ease*(movement==='wave'?.42:.86);break;
    }
    c.save();c.translate(x,y);c.rotate(rotation);c.scale(size/32,size/32);
    const metal=c.createLinearGradient(-18,-24,14,24);
    metal.addColorStop(0,'#fffada');metal.addColorStop(.38,tint);metal.addColorStop(.48,'#493f55');metal.addColorStop(.82,tint);metal.addColorStop(1,'#261e36');
    c.fillStyle=metal;c.strokeStyle='#fff4d5';c.lineWidth=1.35;
    c.fill(silhouette);c.stroke(silhouette);c.restore();
  }
  if(p>impact){
    const t=(p-impact)/(1-impact);
    c.globalAlpha*=1-t;
    ribbon(c,tint,2,pen=>pen.ellipse(e.x,e.y,r*(.22+t*.78),r*(.08+t*.32),0,0,TAU_FX));
  }
  c.restore();
}
