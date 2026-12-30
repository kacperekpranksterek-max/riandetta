// Arena is asynchronous. Live rooms read the authoritative server deadline on every poll.
let turnClock=null,liveTurnEnd=0;
function clearTurnClock(){
 clearInterval(turnClock?.timer);turnClock=null;
 document.getElementById('turnTimer').hidden=true;
}
function updateTurnClock(mine){
 if(!battle?.active||battle.result||!['arena','pvp_live'].includes(currentBattleMode)){clearTurnClock();return;}
 if(turnClock?.turn===battle.turn){
   turnClock.mine=mine;clockPulse();return;
 }
 clearTurnClock();
 if(currentBattleMode==='arena'&&!mine)return;
 const live=currentBattleMode==='pvp_live';
 turnClock={turn:battle.turn,end:live&&liveTurnEnd?liveTurnEnd:performance.now()+20000,live,mine,
   last:21,timer:setInterval(clockPulse,80)};
 clockPulse();
}
function clockPulse(){
 const t=turnClock;
 if(!t||!battle?.active||battle.result||battle.turn!==t.turn){clearTurnClock();return;}
 if(t.live&&liveTurnEnd)t.end=Math.min(t.end,liveTurnEnd);
 const sec=Math.max(0,Math.ceil((t.end-performance.now())/1000));
 if(t.last===sec)return;
 t.last=sec;
 const el=document.getElementById('turnTimer');el.hidden=false;el.textContent=sec+' s';el.classList.toggle('urgent',sec<=5);
 if(sec===0){
   if(t.live){clearInterval(t.timer);return;}
   clearTurnClock();clearTimeout(actionTimer);
   const move=decide(battle);resolveMove(move.type,move.id);
 }else if(sec<=5&&t.mine&&!document.hidden&&mix.sfxEnabled&&audioCtx&&mix.master&&mix.combat){
   const ctx=audioCtx,osc=ctx.createOscillator(),gain=ctx.createGain(),now=ctx.currentTime;
   osc.frequency.setValueAtTime(810,now);osc.frequency.exponentialRampToValueAtTime(460,now+.043);
   gain.gain.setValueAtTime((sec<=2?.14:.105)*mix.master*mix.combat/10000,now);gain.gain.exponentialRampToValueAtTime(.0001,now+.064);
   osc.connect(gain);gain.connect(ctx.destination);osc.start();osc.stop(now+.065);
 }
}
