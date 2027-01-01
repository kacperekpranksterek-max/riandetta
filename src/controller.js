let battle=null, actionTimer, bannerTimer, generation=0, settled=false, matchId=null, moves=[];
let localFrames=null;
let presentingMove=false;
const presentationTimers=new Set();
function stopBattle(){
  clearTurnClock();
  if(battle?.result&&!settled){
    units=battle.units;currentRound=battle.round;
    checkEnd();
  }
  document.getElementById('endOverlay').classList.remove('show');
  skipReveal();document.getElementById('portraitView').close();
  generation++;
  clearTimeout(actionTimer);
  clearTimeout(bannerTimer);
  for(const timer of presentationTimers)clearTimeout(timer);
  presentationTimers.clear();
  presentingMove=false;
  document.getElementById('skillBanner').classList.remove('show');
  localFrames=null;battle=null; activeUnitId=null; isBusy=false; units=[]; turnQueue=[]; matchId=null; moves=[];
  cancelEffects();
}
async function launchBattle(...args){
  const session=onlineSession;
  if(!session)return prepareBattleStart(...args);
  if(session.starting)return;
  session.starting=true;
  try{return await prepareBattleStart(...args);}
  finally{session.starting=false;}
}
async function prepareBattleStart(aList,eList,aLabel,eLabel,scale=1,mod=null){
  const mode=currentBattleMode;
  const practice=['duel1v1','sandbox'].includes(mode);
  if(practice&&!canDevelop())return;
  if(practice&&onlineSession){
    try{await api('developer');}catch(e){alert(e.message);return;}
  }
  if(!validTeam(aList,practice?null:saveData.owned,25,saveData.fusion)||(!(onlineSession&&mode==='arena')&&!validTeam(eList,null,25,mode==='arena'||saveData.fusion)&&!['boss','toro','golem'].includes(mode)))return alert('Sprawdź koszt, liczbę i dostępność kart.');
  stopBattle();
  const ticket=generation;
  let seed=crypto.getRandomValues(new Uint32Array(1))[0];
  const stories=practice&&!document.getElementById('practiceStories').checked?{}:saveData.historyCards;
  const options={mode,mod,scale,equipment:saveData.equipment,pollen:saveData.pollen,gilded:saveData.gilded,upgrades:(practice&&practiceUpgrades)||saveData.xevikUpgrades,histories:stories,
    opponent:mode==='fire'?activeFireStage.stageObj.opponent:mode==='conclave'?conclaveStage.opponent:mode==='arena'?activeArenaOpponent?.xevik_upgrades:{},
    opponentHistories:mode==='arena'?activeArenaOpponent?.history_cards:practice?stories:{}};
  if(practice)applyPractice(options,aList,eList);
  let localTicket;
  if(!onlineSession&&['boss','toro','golem'].includes(mode))options.council=localSeasons((players,a)=>hasCouncil(players,a.save));
  if(!onlineSession&&mode==='arena'){
    try{
      const data=localSeasons((players,a,changed)=>{
        options.table=[hasTable(players,a.save),hasTable(players,activeArenaOpponent.save)];
        const result=authorizeAttack(players,a,activeArenaOpponent.username);
        changed.add(a);return result;
      });
      localTicket=data.ticket;
      eList=data.candidate.team_cards.map(n=>HERO_BY_NAME[n]);
      options.opponentEquipment=data.candidate.save.equipment;options.opponentPollen=data.candidate.save.pollen;options.opponentGilded=data.candidate.save.gilded;
      options.opponent=data.candidate.save.xevikUpgrades;options.opponentHistories=data.candidate.save.historyCards;
    }catch(error){alert(error.message);return;}
  }else if(!onlineSession&&mode==='boss'&&!saveData.bossUnlimitedByTest){
    try{
      localTicket=localSeasons((players,self,changed)=>{
        changed.add(self);return takeRadiAttempt(self.save,self.save.season.day);
      });
    }catch(error){alert(error.message);return;}
  }
  if(mode==='golem'&&!onlineSession){
    try{localTicket=localSeasons((players,a)=>golemTicket(players,a.save));}
    catch(e){alert(e.message);return;}
  }
  if(mode==='toro'&&!onlineSession){
    try{localTicket=localSeasons((players,a)=>toroTicket(a.save));}
    catch(e){alert(e.message);return;}
  }
  if(onlineSession&&!practice){
    try{
      await pending;
      if(onlineSession?.score){
        await retryScore();
        if(onlineSession?.score)return alert('Najpierw potwierdź wynik poprzedniej walki po odzyskaniu połączenia.');
      }
      if(ticket!==generation)return;
      const data=await api('start',{mode,order:crypto.randomUUID(),rev:revision,team:aList.map(h=>h.name),trait:activeCampaignStage?.trait,
        stage:mode==='campaign'?activeCampaignStage?.num:mode==='conclave'?conclaveStage?.num:mode==='circle'?circleStage?.num:activeFireStage?.num,opponent:activeArenaOpponent?.username});
      if(ticket!==generation)return;
      if(data.profile)acceptProfile(data.profile);
      updateSpeedGrant(data.speed);seed=data.seed;matchId=data.id;
      Object.assign(options,{council:data.council,table:data.table,equipment:data.equipment,pollen:data.pollen,gilded:data.gilded,opponentGilded:data.opponentGilded,opponentEquipment:data.opponentEquipment,opponentPollen:data.opponentPollen,upgrades:data.upgrades,opponent:data.opponent,histories:data.histories,
        opponentHistories:data.opponentHistories,scale:data.scale,mod:data.mod});
      eList=data.enemies.map(n=>n===GOLEM.name?GOLEM:n===TROLL_RADI.name?TROLL_RADI:n===HORDA_TORO.name?HORDA_TORO:HERO_BY_NAME[n]);
    }catch(error){if(ticket===generation){alert(error.message);try{acceptProfile(await api('me'));}catch{}if(mode==='arena')loadArenaData();}return;}
  }
  battle=new Battle(aList,eList,{...options,seed});battle.ticket=localTicket;
  localFrames=!onlineSession&&!practice?[captureFrame(battle)]:null;
  settled=false;
  prepareBoard(aList,eList,aLabel,eLabel,scale,mod);
  addLog('Początek walki · ziarno '+seed);
  if(battle.factionBonus)addLog('Kontra frakcji · HP i ATK drużyny '+(battle.factionBonus>0?'+':'')+battle.factionBonus.toFixed(1)+'%');
  logActiveStories(battle.units);
  present();
}
function logActiveStories(fighters){
  for(const side of ['ally','enemy']){
    for(const u of fighters.filter(u=>u.side===side&&u.stories.length)){
      addLog('Karty Historii · '+u.name+' · '+storyBenefits(u).join(' / '),side);
    }
  }
}
function present(){
  clearTimeout(actionTimer);
  units=battle.units;turnQueue=battle.queue;currentRound=battle.round;
  activeUnitId=battle.active?.id||null;
  const player=currentBattleMode==='pvp_live'&&pvpRole==='guest'?'enemy':'ally';
  const u=battle.active;
  const myTurn=u?.side===player;
  const automatic=currentBattleMode!=='pvp_live'&&(!myTurn||autoBattle);
  isBusy=!myTurn||automatic;
  if(myTurn){
    const options=battle.targets(u,true);
    if(!options.some(t=>t.id===selectedTargetId))selectedTargetId=battle.targets(u)[0]?.id;
  }
  const penalty=Math.round(100*(1-battle.damp()));
  document.getElementById('roundBadge').textContent='Runda '+currentRound+(penalty?' · Leczenie −'+penalty+'%':'');
  render();
  if(battle.result){checkEnd();return;}
  updateTurnClock(myTurn&&!automatic);
  if(automatic){
    const ticket=generation,turn=battle.turn;
    actionTimer=setTimeout(()=>{
      if(ticket!==generation||battle.turn!==turn)return;
      const choice=decide(battle);
      resolveMove(choice.type,choice.id);
    },playTime(1000));
  }
}
function toggleAuto(){
  if(!battle||battle.result||currentBattleMode==='pvp_live')return;
  autoBattle=!autoBattle;
  const btn=document.getElementById('btnAuto');
  btn.textContent=autoBattle?'Auto · wł.':'Auto · wył.';
  btn.classList.toggle('active',autoBattle);
  if(!presentingMove&&(!isBusy||!autoBattle))present();
}
function playerAction(type){
  if(isBusy||!battle||!battle.ready(battle.active,type))return;
  if(turnClock&&performance.now()>=turnClock.end){clockPulse();return;}
  if(currentBattleMode==='pvp_live')return networkMove(type,selectedTargetId);
  resolveMove(type,selectedTargetId);
}
function resolveMove(type,id){
  const previous=structuredClone(battle.units);
  const turn=battle.turn;
  if(!battle.act(type,id,turn)){
    selectedTargetId=battle.targets(battle.active)[0]?.id;
    present();
    return;
  }
  moves.push([turn,type,id]);localFrames?.push(captureFrame(battle));
  isBusy=true;
  paintAction(previous);
}
function afterPresentation(ms,run){
  if(!ms){run();return;}
  const timer=setTimeout(()=>{presentationTimers.delete(timer);run();},ms);
  presentationTimers.add(timer);
}
function paintAction(previous){
  clearTurnClock();
  for(const timer of presentationTimers)clearTimeout(timer);
  presentationTimers.clear();
  presentingMove=true;
  isBusy=true;
  const {actor,type,target,skill}=battle.last;
  activeUnitId=actor;turnQueue=[battle.active?.id,...battle.queue];
  const actorUnit=battle.units.find(u=>u.id===actor);
  const targetUnit=battle.units.find(u=>u.id===target);
  addLog(actorUnit.name+' · '+skill+' → '+targetUnit.name,actorUnit.side);
  if(type!=='basic')showSkillBanner(actorUnit.name+' · '+skill);
  units=previous?.length?previous:structuredClone(battle.units);
  render();
  const art=battleArt(actorUnit,type);
  refreshSpeed();
  const speed=battleSpeed;
  const wait=(ms,reaction=false)=>mix.reduce||document.hidden?0:playTime(ms,reaction,speed);
  const duration=wait(art.windup);
  playMageVoice(actorUnit,type,speed);
  if(duration)prepareEffects(actorUnit,type,target,duration);
  // A reaction starts a new group even when several assists share an index.
  const sequence=[{events:[],step:0}];
  for(const event of battle.events){
    const step=Math.min(event.index??0,3);
    const reaction=event.kind==='counter'||event.kind==='assist';
    if(reaction||step>sequence.at(-1).step)sequence.push({events:[],step,reaction});
    sequence.at(-1).events.push(event);
  }
  const fractures=battle.units.filter(u=>u.alive&&u.abreak&&!previous?.find(v=>v.id===u.id)?.abreak);
  let end=duration;
  sequence.forEach(({events,reaction},i)=>{
    if(i)end+=wait(reaction?REACTION_PAUSE:78,!!reaction);
    if(reaction){
      const e=events[0],source=battle.units.find(u=>u.id===e.id);
      const flight=wait(REACTION_FLIGHT,true);
      if(flight)afterPresentation(end,()=>reactionEffects(source,e,flight));
      end+=flight;
    }
    afterPresentation(end,()=>{
      for(const e of events){
        const shown=getUnit(e.id);
        if(shown&&typeof e.hp==='number')Object.assign(shown,{hp:e.hp,shield:e.shield,alive:e.alive});
      }
      if(i===sequence.length-1)units=battle.units;
      render(!!reaction,speed);paintResults(events,!!reaction,speed);
      if(i===sequence.length-1&&fractures.length){
        for(const v of fractures)battleCue(art,'fracture',getCardCenter(v.id),{kind:'armor',span:28,dur:wait(.58)});
        playBattleSample('cleave',{volume:.29,rate:1.13,priority:2});
      }
      const source=reaction?battle.units.find(u=>u.id===events[0].id):actorUnit;
      contactEffects(source,reaction?'basic':type,reaction?events[0].sourceId:target,events,reaction?battleArt(source,'basic'):art,i===0,speed,!!reaction);
    });
  });
  const last=battle.result&&battle.events.findLast(e=>e.kind==='death'&&battle.units.some(u=>u.id===e.id&&!u.alive&&u.side!==battle.result));
  if(last){
    const ms=wait(745);
    if(ms)afterPresentation(end+wait(40),()=>endingSeal(last.id,art,ms));
    end+=ms+wait(75);
  }else end+=wait(160,!!sequence.at(-1).reaction);
  afterPresentation(end,()=>{
    presentingMove=false;
    present();
  });
}
function paintResults(events,reaction,speed){
  const messages=new Map(),pure=new Set();
  for(const event of events){
    const {id,text,kind}=event;
    const entries=messages.get(id)||[];
    const points=event.amount&&['hit','crit','dot','redirected'].includes(kind)?
      (event.trueDamage?event.amount:Math.min(event.amount,event.truePart||0)):0;
    if(points)pure.add(id);
    const label=points?'◆ '+text:text;
    const source=({decay:'Rozpad',poison:'Trucizna',bleed:'Krwawienie',burn:'Podpalenie'})[event.dotKind];
    entries.push(label);
    messages.set(id,entries);
    addLog(getUnit(id).name+' · '+label+(points?' · '+(source?source+' · ':'')+points+' nieuchronnych'+(kind==='crit'?' · krytyk':''):' ('+kind+')'),getUnit(id).side);
  }
  for(const [id,parts] of messages)showFloat(id,parts.join(' '),pure.has(id)?'#9dfaff':parts[0].startsWith('+')?'#8affb0':'#ffce94',reaction,speed);
}
