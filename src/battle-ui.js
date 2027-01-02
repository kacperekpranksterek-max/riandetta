let autoBattle=false,fastMode=false,battleSpeed=1;
function playTime(ms,reaction=false,speed=battleSpeed){
  return ms/(reaction?.5:.8)*MOTION_TIME/speed;
}
let units = [], turnQueue = [], currentRound = 1, activeUnitId = null, selectedTargetId = null, isBusy = false;
let lastAllyList = [], lastEnemyList = [], activeArenaMod = null, activeAllySyn = null, activeEnemySyn = null;
function showBattleSynergies(side) {
  const syn = side === 'ally' ? activeAllySyn : activeEnemySyn;
  if (!syn || !syn.tags || !syn.tags.length) return;
  SFX.click();
  document.getElementById('statusToastTitle').textContent = side === 'ally' ? '✨ Synergie Twojej Drużyny' : '✨ Synergie Wroga';
  document.getElementById('statusToastDesc').innerHTML = syn.tags.map(t => `• ${t.txt}`).join('<br>');
  showBattleNotice(5200);
}
function inspectPortrait(event,id){
  event.stopPropagation();
  const unit=getUnit(id);
  if(!unit)return;
  showPortrait(unit.name,getImgCandidates(unit.name)[0]);
}
function showPortrait(name,src){
  const dialog=document.getElementById('portraitView'),img=dialog.querySelector('img');
  dialog.querySelector('strong').textContent=img.alt=name;
  img.src=src;
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
}
function inspectActive(){
  const u=getUnit(activeUnitId);
  if(u)openHeroModal(u.name,u);
}
function inspectSelectedTarget() {
  const tgt = getUnit(selectedTargetId);
  if (tgt) openHeroModal(tgt.name,tgt);
}
function toggleBattleLog() {
  SFX.click();
  const wrap = document.getElementById('logWrap');
  const ch = document.getElementById('logChevron');
  if (!wrap) return;
  const open = wrap.classList.toggle('open');
  if (ch) ch.textContent = open ? '▴' : '▾';
}
function showActiveArenaModInfo() {
  if (!activeArenaMod) return;
  SFX.click();
  document.getElementById('statusToastTitle').textContent = activeArenaMod.name;
  document.getElementById('statusToastDesc').textContent = activeArenaMod.desc;
  showBattleNotice(4500);
}

function showSkillBanner(text) {
  const b = document.getElementById("skillBanner");
  b.textContent = text;
  b.classList.add("show");
  clearTimeout(bannerTimer); bannerTimer=setTimeout(() => b.classList.remove("show"), playTime(1250));
}
function getCardCenter(unitId) {
  const el = document.querySelector("#card_" + unitId+" .u-portrait-clean")||document.getElementById("card_" + unitId);
  if (!el) return { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}
function prepareBoard(aList, eList, aLabel, eLabel, enemyScale = 1.0, arenaMod = null) {
  setLandscape(currentBattleMode,arenaMod,eList);
  lastAllyList = aList; lastEnemyList = eList; activeArenaMod = arenaMod;
  const modBadge = document.getElementById("arenaModBadge");
  if (modBadge) {
    if (arenaMod) { modBadge.textContent = arenaMod.name; modBadge.title = arenaMod.desc; modBadge.style.display = "inline-block"; }
    else { modBadge.style.display = "none"; }
  }
  document.getElementById("endOverlay").classList.remove("show");
  document.getElementById("allyTeamName").textContent = aLabel;
  document.getElementById("enemyTeamName").textContent = eLabel;
  showScreen("battleScreen");

  const aSyn = lineupSynergies(aList,currentBattleMode);
  const eSyn = lineupSynergies(eList,currentBattleMode);
  activeAllySyn = aSyn; activeEnemySyn = eSyn;
  const aPill = document.getElementById("allySynPill"), ePill = document.getElementById("enemySynPill");
  if (aPill) { aPill.style.display = aSyn.tags.length ? "inline-block" : "none"; aPill.textContent = `✨ ${aSyn.tags.length}`; }
  if (ePill) { ePill.style.display = eSyn.tags.length ? "inline-block" : "none"; ePill.textContent = `✨ ${eSyn.tags.length}`; }
  const logWrapEl = document.getElementById("logWrap");
  if (logWrapEl) logWrapEl.classList.remove("open");
  const logChEl = document.getElementById("logChevron");
  if (logChEl) logChEl.textContent = "▾";
  document.querySelectorAll('button[onclick="restartCurrentBattle()"]').forEach(el=>el.hidden=['arena','boss','toro','golem','pvp_live'].includes(currentBattleMode));
  selectedTargetId=null;
  // A new battle can reuse a unit ID with a different side, gear or portrait.
  for(const id of ["allyGrid","enemyGrid","logBox"])document.getElementById(id).replaceChildren();
  document.getElementById("btnAuto").disabled=currentBattleMode==='pvp_live';
  afterEffect(35,()=>pentamagEntrance(aList,eList));
}
function restartCurrentBattle() {
  if(['arena','pvp_live'].includes(currentBattleMode))return exitBattle();
  if(currentBattleMode==="conclave")return startConclave(conclaveStage.num);
  if(currentBattleMode==="circle")return startCircle(circleStage.num);
  if (currentBattleMode === "campaign" && activeCampaignStage) startCampaignStage(activeCampaignStage.trait, activeCampaignStage.num);
  else if (currentBattleMode === "fire" && activeFireStage) startFireStage(activeFireStage.num);
  else if (['boss','toro','golem'].includes(currentBattleMode)) exitBattle();
  else if (currentBattleMode === "duel1v1") startDuel1v1();
  else startSandboxBattle();
}
function exitBattle() {
  if(currentBattleMode==="pvp_live")leavePvpRoom();
  document.getElementById("endOverlay").classList.remove("show");
  isBusy = false;
  if (currentBattleMode === "sandbox" || currentBattleMode === "duel1v1") showScreen("setupScreen");
  else if(currentBattleMode==="conclave")showScreen("conclaveScreen");
  else if(currentBattleMode==="circle")showScreen("circleScreen");
  else if (currentBattleMode === "fire") showScreen("fireScreen");
  else if(["toro","golem"].includes(currentBattleMode)) showScreen("guildScreen");
  else if (currentBattleMode === "boss") showScreen("bossScreen");
  else if (currentBattleMode === "arena") showScreen("arenaScreen");
  else if (currentBattleMode === "pvp_live") showScreen("pvpLiveScreen");
  else showScreen("campaignScreen");
}
function updateSpeedGrant(right){
 if(!onlineSession||!right)return;
 onlineSession.speed=right.limit;
 onlineSession.speedEnd=right.remaining?performance.now()+right.remaining:Infinity;
 refreshSpeed();
}
function maxBattleSpeed(){
 if(currentBattleMode==='pvp_live')return 1;
 if(!onlineSession)return location.protocol==='file:'?4:1;
 return performance.now()<onlineSession.speedEnd?onlineSession.speed:1;
}
function toggleSpeed(){
 SFX.click();refreshSpeed(true);
}
function refreshSpeed(toggle=false){
  const limit=maxBattleSpeed();
  if(battleSpeed>limit)battleSpeed=1;
  if(toggle)battleSpeed=battleSpeed%limit+1;
  document.getElementById('btnSpeed').hidden=limit===1;
  fastMode=battleSpeed>1;
  const btn = document.getElementById("btnSpeed");
  btn.textContent = "×"+battleSpeed;
  btn.classList.toggle("active", fastMode);
}
function getUnit(id) { return units.find(u => u.id === id); }
function getAlive(side) { return units.filter(u => u.side === side && u.alive); }

function addLog(text, type = "") {
  const box = document.getElementById("logBox");
  const div = document.createElement("div");
  div.className = "log-line " + (type === "ally" ? "log-ally" : type === "enemy" ? "log-enemy" : "log-sys");
  div.textContent = text;
  box.prepend(div);
  if(box.childElementCount>120)box.lastElementChild.remove();
  const prev = document.getElementById("logPreview");
  if (prev) prev.textContent = "📜 " + text;
}
function showFloat(unitId, text, color,reaction,speed) {
  const el = document.getElementById("card_" + unitId);
  if (!el) return;
  el.querySelector(".float-txt")?.remove();
  const ft = document.createElement("div");
  ft.className = "float-txt"+(text.includes('◆')?' pure-hit':''); ft.style.color = color; ft.textContent = text;
  el.appendChild(ft);
  ft.style.animationDuration=(playTime(1000,reaction,speed)+500)+'ms';
  afterEffect(playTime(1050,reaction,speed)+500,()=>ft.remove());
}
function selectTarget(id) {
  if(isBusy || !battle?.active || !battle.targets(battle.active,true,battle.active.special?.reveal).some(t=>t.id===id))return;
  const u = getUnit(id), act = getUnit(activeUnitId);
  if (currentBattleMode === "pvp_live" && pvpRole === "guest") {
    if (!u || !u.alive || u.side !== "ally" || !act || act.side !== "enemy") return;
    SFX.click();
    selectedTargetId = id;
    render();
    return;
  }
  if (!u || !u.alive || u.side !== "enemy" || !act || act.side !== "ally") return;
  SFX.click();
  selectedTargetId = id;
  render();
}
function checkEnd() {
  const guest=currentBattleMode==='pvp_live'&&pvpRole==='guest';
  const allyAlive=getAlive(guest?'enemy':'ally').length;
  if(battle?.result && !settled) {
    settled=true;
    cancelEffects();
    setMusicMode('menu');
    const draw=battle.result==='draw';
    const won=battle.result==='boss'||battle.result===(pvpRole==='guest'&&currentBattleMode==='pvp_live'?'enemy':'ally');

    const late=!onlineSession&&battle.ticket?.day&&battle.ticket.day!==periods().day;
    const trial=!onlineSession&&currentBattleMode==='boss'&&!battle.ticket;
    if(!onlineSession&&!late&&!trial){
      if(currentBattleMode!=='fire'||!saveData.fireUnlockedByTest||circleRequirements(saveData)[0]===11){
        noteBattle(saveData,battle,'ally');
        if(localFrames&&currentBattleMode!=='arena')saveLocalRecord(battle,localFrames);
      }
      if(currentBattleMode==='arena')updateArenaAfterMatch(won);
      if(['campaign','fire','circle','conclave'].includes(currentBattleMode)&&!won)writeSave();
    }
    SFX.result(draw?null:won);
    document.getElementById("endTitle").textContent = won ? "🏆 ZWYCIĘSTWO!" : "💀 PORAŻKA";
    document.getElementById("endDesc").textContent = won
      ? `Wygrałeś w ${currentRound}. rundzie! Przetrwało ${allyAlive}/${lastAllyList.length} bohaterów.`
      : `Przeciwnik wygrał w ${currentRound}. rundzie.`;

    if(draw){
      document.getElementById("endTitle").textContent="Remis";
      document.getElementById("endDesc").textContent="Walka zakończona bez zwycięzcy.";
    }
    let rewHtml = "";
    const btnNext = document.getElementById("btnNextStage");
    btnNext.style.display = "none";

    const progress=matchId?structuredClone(saveData):saveData;
    btnNext.disabled=false;
    for(const id of ['scoreStatus','retryEnd'])document.getElementById(id).hidden=true;
    document.getElementById("endRewards").hidden=false;
    if (won && currentBattleMode === "campaign" && activeCampaignStage) {
      const { trait, num, stageObj } = activeCampaignStage;
      if (!progress.cleared[trait]) progress.cleared[trait] = [];
      const firstClear = !progress.cleared[trait].includes(num);
      if (firstClear) {
        progress.cleared[trait].push(num);
        bankReward(progress,'campaign',campaignGold(num),+(num===20));
        rewHtml += `<div>+${campaignGold(num)} <i class=gold-coin role=img aria-label=złoto></i> złota ${num===20?"i 1 Xevik ":""}· odbierz w Skarbcu</div>`;
      } else {
        rewHtml += `<div style="color:var(--muted); font-size:0.78rem;">Poziom już wcześniej ukończony.</div>`;
      }
      if (stageObj.unlockHero && !progress.owned.includes(stageObj.unlockHero)) {
        progress.owned.push(stageObj.unlockHero);
        rewHtml += `<div style="color:var(--green); margin-top:4px;">🎁 ODBLOKOWANO BOHATERA: ${stageObj.unlockHero}!</div>`;
      }
      if(!onlineSession)writeSave();
      if (num < 20) btnNext.style.display = "inline-block";
    } else if (won && currentBattleMode === "fire" && activeFireStage) {
      const { num, stageObj } = activeFireStage;
      if (!progress.fireCleared) progress.fireCleared = [];
      const firstClear = !progress.fireCleared.includes(num);
      if (firstClear) {
        progress.fireCleared.push(num);
        bankReward(progress,'fire',2);
        if(num===FIRE_FORGE_STAGE&&!progress.fire16Reward){
          rewHtml+='<div class="fire-prize">'+fireForgeReward(progress).extra+' · odbierz w Skarbcu</div>';
        }
        rewHtml += `<div>+2 <i class=gold-coin role=img aria-label=złoto></i> złota · odbierz w Skarbcu</div>`;
      } else {
        rewHtml += `<div style="color:var(--muted); font-size:0.78rem;">Poziom już wcześniej ukończony.</div>`;
      }
      if (stageObj.unlockHero && !progress.owned.includes(stageObj.unlockHero)) {
        progress.owned.push(stageObj.unlockHero);
        rewHtml += `<div style="color:var(--green); margin-top:4px;">🎁 ODBLOKOWANO BOHATERA: ${stageObj.unlockHero}!</div>`;
      }
      if(!onlineSession)writeSave();
      if (num < 40) btnNext.style.display = "inline-block";
    } else if(won&&currentBattleMode==='conclave'){
      const fresh=completeConclave(progress,conclaveStage.num);
      if(!onlineSession){writeSave();if(fresh)revealHector();}
      if(conclaveStage.num<10)btnNext.style.display='inline-block';
      rewHtml=fresh?'Hector dołącza do kolekcji. Osiągnięcie Pentamag 2 czeka na odbiór.':'Próba Konklawe ukończona.';
    } else if(won&&currentBattleMode==='circle'){
      const fresh=completeCircle(progress,circleStage.num);
      if(!onlineSession){writeSave();if(fresh)revealScorpio();}
      if(circleStage.num<10)btnNext.style.display='inline-block';
      rewHtml=fresh?'Scorpio dołącza do kolekcji. Osiągnięcie Pentamag 1 czeka na odbiór.':'Próba ukończona.';
    } else if (currentBattleMode === "golem" && progress) {
      if(!onlineSession){finishGolem(saveData,battle.ticket,battle.result);writeSave();}
      rewHtml=won?'Golem pokonany · 2 złota w Skarbcu i +2 punkty rozwoju gildii.':'Możesz od razu spróbować ponownie.';
    } else if (currentBattleMode === "toro" && progress) {
      if(!onlineSession&&!late){finishToro(saveData,battle.ticket,battle.result);writeSave();}
      rewHtml=won?'Horda rozbita · 5 złota w Skarbcu i wykonane zadanie gildii.':'Możesz ponownie wyzwać Hordę Toro.';
    } else if (currentBattleMode === "boss" && progress) {
      const totalDmg = battle.bossDamage;
      if(late||trial)rewHtml=late?"Okres rozliczenia zakończony.":"Próba testowa bez zapisu.";
      ensureAchievementsData();
      const isNewRec = totalDmg > (progress.stats.bestBossDmg || 0);
      if(!onlineSession&&!late&&!trial){recordRadi(progress,totalDmg);writeSave();}
      document.getElementById("endTitle").textContent = "🏔️ KONIEC PRÓBY!";
      document.getElementById("endDesc").textContent = `Zadałeś Trollowi Radiemu łącznie ${totalDmg} DMG!`+(battle.radiLimit===totalDmg?' Osiągnięto limit drużyny z Aio.':'');
      if(!late&&!trial)rewHtml = isNewRec
        ? `<div>Nowy rekord!</div>`
        : `<div style="color:var(--muted); font-size:0.82rem;">Wynik zapisany. </div>`;
    }

    document.getElementById("endRewards").innerHTML = late?"Okres rozliczenia zakończony. Wynik poza rankingiem.":rewHtml;
    if(matchId)finishOnline(matchId,moves);
    const ownTeam = units.filter(u => u.side === (currentBattleMode==="pvp_live" && pvpRole==="guest"?"enemy":"ally"));
    const statsEl=document.getElementById('endStatsBox');
    if(statsEl)statsEl.replaceChildren();
    for(const allyUnits of [ownTeam,units.filter(u=>!ownTeam.includes(u))]){
    let mvpId = null, bestScore = -1;
    allyUnits.forEach(u => {
      const sc = (u.dmgDealt || 0) + (u.healDone || 0) * 1.2 + (u.shieldAbsorbed || 0) * 1.1;
      if (sc > bestScore) { bestScore = sc; mvpId = u.id; }
    });

    if (statsEl && allyUnits.length) {
      statsEl.innerHTML += `
        <div class="mvp-box">
          <div class="mvp-hdr"><span>${allyUnits===ownTeam?"Twoja drużyna":"Przeciwnicy"}</span><span>👑 MVP</span></div>
          <table class="mvp-table">
            <thead><tr><th>Bohater</th><th>⚔️ DMG</th><th>💚 Heal</th><th>🛡️ Tarcza</th></tr></thead>
            <tbody>
              ${allyUnits.map(u => `
                <tr class="${u.id === mvpId ? 'is-mvp' : ''}">
                  <td>${u.id === mvpId ? '👑 ' : ''}${u.name}</td>
                  <td>${u.dmgDealt || 0}${u.reflected?`<small class="reflected">w tym odbite ${u.reflected}</small>`:""}</td>
                  <td>${u.healDone || 0}</td>
                  <td>${u.shieldAbsorbed || 0}</td>
                </tr>`).join("")}
            </tbody>
          </table>
        </div>`;
    }
    }
    document.getElementById("endOverlay").classList.add("show");
    return true;
  }
  return false;
}
function storyDots(volumes=[]){
 const owned=[1,2,3].filter(n=>volumes.includes(n));
 if(!owned.length)return '';
 const label='Karty Historii · '+owned.map(n=>'I'.repeat(n)).join(', ');
 return `<span class="story-dots" title="${label}" role="img" aria-label="${label}">${owned.map(n=>'<i data-vol="'+n+'"></i>').join('')}</span>`;
}
function renderUnit(u) {
  const isAct = u.id === activeUnitId;
  const _isGL = (currentBattleMode === "pvp_live" && pvpRole === "guest");
  const _oppS = _isGL ? "ally" : "enemy";
  const isSel = u.id === selectedTargetId && u.side === _oppS;
  const hpPct = Math.max(0, Math.min(100, (u.hp / u.maxHp) * 100));
  const shPct = Math.max(0, Math.min(100, (u.shield / u.maxHp) * 100));
  const ready=u.alive&&battle?.active?.id===u.id;
  const meter=u.alive?(ready?100:Math.min(100,u.tm)):0;

  const badges = combatBadges(u);

  return `
    <div id="card_${u.id}" data-cost="${u.cost || 2}" data-trait="${u.trait || ''}" class="unit ${u.gilded?'gilded':''} ${u.side} ${!u.alive ? 'dead' : ''} ${isAct ? 'active-turn' : ''} ${isSel ? 'selected-target' : ''} ${u.stealth > 0 ? 'stealthed' : ''}"
         onclick="${u.side === _oppS ? `selectTarget('${u.id}')` : ''}">
      <div class="u-header">
        <span class="u-name" title="${u.name}">${u.name}</span>${storyDots(u.volumes)}
        <span class="u-cost">${u.cost}</span>
      </div>
      <div class="u-portrait-clean${u.decorated?' pollen':''}">${portraitImgTag(u.name)}${royalFoil(u.gilded)}${portraitMarks(u)}<button type="button" class="inspect-art" aria-label="Powiększ portret · ${u.name}" onclick="inspectPortrait(event,'${u.id}')"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6M7 10h6M10 7v6"/></svg></button></div>
      <div class="u-trait">${u.trait}</div>
      <div class="bar-wrap">
        <div class="hp-fill" style="width:${hpPct}%"></div>
        <div class="hp-overlay-txt">${u.hp}/${u.maxHp}${u.shield > 0 ? `<span class="sh-value"> (+${u.shield})</span>` : ''}</div>
      </div>
      <div class="sh-wrap" title="Tarcza ${u.shield}"><div class="sh-fill" style="width:${shPct}%"></div></div>
      <div class="tm-wrap" role="progressbar" aria-label="Pasek tury ${u.name}" aria-valuenow="${Math.floor(meter)}" title="Gotowość do tury">
        <div class="tm-fill" style="width:${meter}%"></div><span>${Math.floor(meter)}%</span>
      </div>
      <div class="statuses">${badges}</div>
      ${(currentBattleMode==="boss" && u.side === "ally") ? `<div class="moves-pill">⏳ Ruchy: ${u.movesLeft}/10</div>` : ""}
      <div class="u-stats"><span>⚔️${u.atk}</span><span>🛡️${u.def}</span><span>⚡${u.init}</span></div>
    </div>`;
}

function render(reaction=false,speed=battleSpeed) {
  const isGuestLive = (currentBattleMode === "pvp_live" && pvpRole === "guest");
  const topSide = isGuestLive ? "ally" : "enemy";
  const botSide = isGuestLive ? "enemy" : "ally";
  for(const [gridId,side] of [['enemyGrid',topSide],['allyGrid',botSide]]){
    const grid=document.getElementById(gridId);
    const group=units.filter(u=>u.side===side);
    if(grid.children.length!==group.length)grid.replaceChildren();
    group.forEach((unit,i)=>{
      const markup=renderUnit(unit);
      const old=grid.children[i];
      if(old?.markup===markup)return;
      const template=document.createElement('template');
      template.innerHTML=markup;
      const card=template.content.firstElementChild;
      card.markup=markup;
      if(old){
        if(statusAnchor&&old.contains(statusAnchor))hideStatusInfo();
        const from=old.querySelector('.tm-fill')?.style.width;
        const bar=card.querySelector('.tm-fill');
        if(old.id===card.id&&old.querySelector('.u-name').textContent===unit.name){
          // Keep the live portrait, foil and ongoing particles on their own animation timeline.
          old.markup=markup;
          old.className=card.className;
          for(const node of [...card.children]){
            const prev=old.querySelector(':scope > .'+node.classList[0]);
            if(!prev){old.append(node);continue;}
            if(node.classList.contains('u-portrait-clean')){
              prev.className=node.className;
              const effects=new Map([...prev.querySelectorAll('.affliction')].map(e=>[e.className,e]));
              for(const next of node.querySelectorAll('.affliction')){
                const current=effects.get(next.className);
                if(!current){prev.insertBefore(next,prev.querySelector('.inspect-art'));continue;}
                effects.delete(next.className);
                const size=next.childElementCount;
                while(current.childElementCount>size)current.lastElementChild.remove();
                while(current.childElementCount<size)current.append(next.lastElementChild);
              }
              for(const stale of effects.values())stale.remove();
            }else if(!node.isEqualNode(prev))prev.replaceWith(node);
          }
        }else old.replaceWith(card);
        if(from&&from!==bar.style.width&&!mix.reduce&&bar.animate)
          bar.animate([{width:from},{width:bar.style.width}],{duration:playTime(180,reaction,speed),easing:'ease-out'});
      }else grid.append(card);
    });
  }

  const act = getUnit(activeUnitId);
  const queueIds = [activeUnitId, ...turnQueue].filter(Boolean);
  document.getElementById("turnBar").title = "Przewidywana kolejność przy obecnym stanie. Ruch może ją zmienić.";
  document.getElementById("turnBar").innerHTML = `<span style="color:var(--muted); font-weight:700;">Prognoza:</span>` +
    queueIds.map((id, i) => {
      const u = getUnit(id);
      if (!u || !u.alive) return "";
      return `<span class="turn-pill ${u.side} ${i === 0 ? 'current' : ''}">${u.name}</span>`;
    }).join("");

  document.getElementById("turnBar").scrollLeft=0;
  const mySide = isGuestLive ? "enemy" : "ally";
  const isPlayerTurn = !isBusy && act && act.side === mySide && (!autoBattle || currentBattleMode === "pvp_live");
  const needsReveal=isPlayerTurn && getUnit(selectedTargetId)?.stealth && !battle.targets(act,true).some(t=>t.id===selectedTargetId);
  document.getElementById("turnHint").textContent = presentingMove?"Rozstrzyganie ruchu…":act
    ? (act.side === mySide ? `Twoja tura: ${act.name}` : `Ruch przeciwnika: ${act.name}...`)
    : "";

  const info=document.getElementById('battleStory');
  const benefits=act?storyBenefits(act):[];
  info.hidden=!benefits.length;
  info.textContent=benefits.join('   •   ');
  info.title=benefits.join('\n');
  const tgt = getUnit(selectedTargetId);
  document.getElementById("activeUnitLabel").textContent = act ? `${act.name} (${act.trait})` : "—";
  document.getElementById("targetLabel").textContent = tgt && tgt.alive ? `Cel: ${tgt.name}` : "Cel: —";
  const btnInsp = document.getElementById("btnInspectTarget");
  if (btnInsp) btnInsp.style.display = (tgt && tgt.alive) ? "inline-block" : "none";

  const btnB = document.getElementById("btnBasic"), btnS = document.getElementById("btnSpecial"), btnU = document.getElementById("btnUlt");
  if (act) {
    for(const [key,slot,button] of [['Basic','basic',btnB],['Special','special',btnS],['Ult','ult',btnU]]){
      const detail=act[slot]&&skillDetails(act,slot);
      if(slot==='special')button.hidden=!detail;
      button.classList.toggle('story-skill',!!detail?.modified);
      button.title=detail?.desc||'';
      if(!detail)continue;
      document.getElementById('lbl'+key).textContent=detail.name;
      document.getElementById('desc'+key).textContent=detail.desc;
    }
    document.getElementById("cdSpecial").textContent = act.spCd > 0 ? `CD ${act.spCd}` : "GOTOWY";
    btnB.disabled = !isPlayerTurn || !!needsReveal;
    btnS.disabled = !isPlayerTurn || act.spCd > 0;
    if (act.ult) {
      document.getElementById("cdUlt").textContent = act.bossDecaySpent ? "WYKORZYSTANO" : act.ult.cursedOnly&&!battle.opponents(act).some(t=>t.curse) ? "BRAK KLĄTWY" : act.ultBlock > 0 ? `BLOK (${act.timers.ultBlock})` : (act.ultCd > 0 ? `CD ${act.ultCd}` : "GOTOWY");
      btnU.disabled = !isPlayerTurn || !!needsReveal || !!act.bossDecaySpent || act.ultCd > 0 || act.ultBlock > 0 || (act.ult.cursedOnly&&!battle.opponents(act).some(t=>t.curse));
    } else {
      document.getElementById("lblUlt").textContent = "Ult";
      document.getElementById("descUlt").textContent = THIRD_CARDS.some(c=>c.hero===act.name&&c.effect.slot==='ult')?'III karta nieaktywna':'Brak Ultimate';
      document.getElementById("cdUlt").textContent = "—";
      btnU.disabled = true;
    }
  } else {
    btnB.disabled = true; btnS.disabled = true; btnU.disabled = true;
  }
}
