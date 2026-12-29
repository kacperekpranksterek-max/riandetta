// Store observable states, never credentials, profiles, inventory or internal RNG.
// Playback can survive a balance change and has no path to a settlement command.
function captureFrame(b){
 const index=id=>b.units.findIndex(u=>u.id===id);
 return [b.round,index(b.last?.actor),index(b.last?.target),b.last?.skill||'',
   b.units.map(u=>[u.hp,u.shield]),b.events.filter(e=>e.text).slice(0,20).map(e=>[index(e.id),e.text])];
}
function matchRecord(b,frames,side,time,id,stage){
 const line=b.units.map(u=>({name:u.name,mine:u.side===side,hp:u.maxHp,damage:u.dmgDealt,heal:u.healDone,shield:u.shieldAbsorbed}));
 const summary={id,time,stage:stage||0,mode:b.mode,rounds:b.round,turns:frames.length-1,
   outcome:b.result==='boss'?'boss':b.result==='draw'?'draw':b.result===side?'win':'loss',damage:b.bossDamage,
   own:line.filter(u=>u.mine).map(u=>u.name),enemy:line.filter(u=>!u.mine).map(u=>u.name)};
 return {summary,line,frames};
}
function performanceRows(record){
 const {mode,outcome}=record.summary;
 if(!['arena','pvp_live'].includes(mode))return [];
 return record.line.filter(u=>u.mine).map(u=>({name:u.name,n:1,w:+(outcome==='win'),d:+(outcome==='draw'),damage:u.damage,heal:u.heal,shield:u.shield}));
}
