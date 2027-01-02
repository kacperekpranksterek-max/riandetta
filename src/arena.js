let arenaTeamPick = [];
let activeArenaOpponent = null;


function renderArenaScreen() {
  if (!saveData) return;
  arenaTeamPick = arenaTeamPick.filter(h => saveData.owned.includes(h.name));
  const cost = arenaTeamPick.reduce((s, h) => s + h.cost, 0);
  document.getElementById("arenaCostBadge").textContent = `Koszt: ${cost} / 25 (${arenaTeamPick.length}/5)`;
  document.getElementById("arenaSlots").innerHTML = [0,1,2,3,4].map(i => {
    const h = arenaTeamPick[i];
    return h
      ? `<div class="slot filled" onclick="removeArenaSlot(${i})"><div class="s-name">${h.name}</div><div class="s-meta">${h.trait} • ${h.cost}</div></div>`
      : `<div class="slot"><span style="color:var(--muted)">Pusty</span></div>`;
  }).join("");
  const syn = lineupSynergies(arenaTeamPick,'arena');
  document.getElementById("arenaSynergies").innerHTML = syn.tags.length
    ? syn.tags.map(t => `<span class="syn-pill ${t.cls}">${t.txt}</span>`).join("")
    : `<span style="font-size:0.72rem; color:var(--muted);">Wybierz do 5 posiadanych postaci poniżej.</span>`;
  renderSavedTeamsBar("arena");
  renderArenaRoster();
  loadArenaData();
}

function renderArenaRoster() {
  if (!saveData) return;
  const q = (document.getElementById("arenaSearch").value || "").toLowerCase().trim();
  const tr = document.getElementById("arenaTraitFilter").value;
  const picked = new Set(arenaTeamPick.map(h => h.name));
  const list = HEROES.filter(h => saveData.owned.includes(h.name) && (!q || h.name.toLowerCase().includes(q) || h.trait.toLowerCase().includes(q)) && (!tr || h.trait === tr));
  document.getElementById("arenaRosterGrid").innerHTML = list.map(h => `
    <div class="r-card ${picked.has(h.name) ? 'picked' : ''}" onclick="toggleArenaHero('${h.name.replace(/'/g, "\'")}')">
      <div class="r-card-inner">
        <div class="r-thumb">${thumbImgTag(h.name)}</div>
        <div class="r-info">
          <div class="r-top"><span>${h.name}</span><span style="color:var(--gold)">${h.cost}</span></div>
          <div class="r-trait">${h.trait}</div>
          <div class="r-stats"><span>❤️${h.hp}</span><span>⚔️${h.atk}</span><span>⚡${h.init}</span></div>
        </div>
      </div>
    </div>`).join("");
}

function toggleArenaHero(name) {
  SFX.click();
  const idx = arenaTeamPick.findIndex(h => h.name === name);
  if (idx >= 0) arenaTeamPick.splice(idx, 1);
  else {
    if (arenaTeamPick.length >= 5) return;
    const h = HERO_BY_NAME[name];
    const cost = arenaTeamPick.reduce((s, x) => s + x.cost, 0);
    if (cost + h.cost > 25) { alert("Przekroczono limit 25 pkt!"); return; }
    if(!allowPick(arenaTeamPick,h))return;
    arenaTeamPick.push(h);
  }
  renderArenaScreen();
}
function removeArenaSlot(i) { SFX.click(); arenaTeamPick.splice(i, 1); renderArenaScreen(); }
function clearArenaTeam() { SFX.click(); arenaTeamPick = []; renderArenaScreen(); }

let arenaVersion=0,arenaOpponents=[];
async function saveArenaDefense(){
  if(!validTeam(arenaTeamPick,saveData.owned,25,saveData.fusion))return alert("Wybierz prawidłowy skład.");
  const team=arenaTeamPick.map(h=>h.name);
  if(onlineSession){
    if(!await syncPreferences("defense",{team}))return;
  }else{
    localSeasons((players,a,dirty)=>{a.team_cards=team;a.save.arena={...a.save.arena,team};dirty.add(a);});
  }
  document.getElementById("arenaStatusMsg").textContent="Zapisano obronę.";
  loadArenaData();
}
function updateArenaAfterMatch(won){
  localSeasons((players,a,changed)=>{
    const target=players.find(x=>x.username===battle.ticket.opponent);
    finishAttack(a,target,battle.ticket,battle.result);
    if(localFrames){
      a.save.arenaLog[0].replayId=saveLocalRecord(battle,localFrames);
      target.save.arenaLog[0].replayId=saveLocalRecord(battle,localFrames,target.username,'enemy');
    }
    changed.add(a);changed.add(target);
  });
  for(const u of units.filter(u=>u.side==="ally")){
    saveData.stats.maxHit=Math.max(saveData.stats.maxHit||0,u.maxHit);
    for(const key of ["ultsUsed","crits"])saveData.stats[key]=(saveData.stats[key]||0)+u[key];
  }
  if(won){
    saveData.stats.wins=(saveData.stats.wins||0)+1;
    if(lastAllyList.length>=3&&lastEnemyList.length>=3&&getAlive("ally").length===lastAllyList.length)saveData.stats.flawlessWins=(saveData.stats.flawlessWins||0)+1;
  }
  writeSave();
}
async function loadArenaData(){
  const version=++arenaVersion;
  const oppEl=document.getElementById("arenaOpponentsList"),lbEl=document.getElementById("arenaLeaderboard");
  let list,season,history;
  try{
    if(onlineSession){
      const response=await api('arena');
      list=response.ranking;season=response.season;history=response.history;
      if(version===arenaVersion&&season.day!==saveData.season.day)acceptProfile(await api('me'));
    }else{
      localSeasons();
      const players=Object.entries(getAccounts()).map(([key,e])=>localPlayer(key,e)),a=players.find(x=>x.username===currentUser);
      const available=attackOptions(players,a),profile=profilesForRanking(players,currentUser);
      list=ladder(players).map(x=>({...x,profile:profile(x),attack:available.includes(x),xevik_upgrades:x.save.xevikUpgrades,history_cards:x.save.historyCards}));
      season=saveData.season;
    }
    if(version===arenaVersion)document.getElementById('seasonInfo').textContent=seasonText({season})+' Atakuj w zasięgu ±3 miejsc. Maksymalnie 3 ataki na każdego rywala dziennie.';
  }catch(e){if(version===arenaVersion)oppEl.textContent=e.message;return;}
  if(version!==arenaVersion||!currentUser)return;
  arenaRows=list;
  document.getElementById('arenaLog').innerHTML=(history||saveData.arenaLog||[]).map(r=>{
    const verdict={win:'Wygrana',loss:'Porażka',draw:'Remis'}[r.result];
    const stamp=new Date(r.at).toLocaleString('pl-PL',{dateStyle:'short',timeStyle:'short'});
    return '<article><div><b>'+arenaDirection(r)+'</b><small>'+stamp+'</small></div><div style="text-align:right;color:'+(r.result==='win'?'#86e1af':r.result==='loss'?'#ff9b86':'#e9cd9b')+'">'+verdict+'<small>'+(r.delta>0?'+':'')+r.delta+' → '+r.elo+' ELO</small></div></article>';
  }).join('')||'<p>Tu zobaczysz swoje ataki i obrony od tej aktualizacji.</p>';
  const me=list.find(a=>onlineSession?a.self:a.username===currentUser);
  document.getElementById("arenaEloBadge").textContent="ELO "+(me?.elo??1000)+(onlineSession?"":" · lokalnie");
  const others=arenaOpponents=list.filter(a=>a.attack);
  const jump=document.getElementById('jumpRivals');
  jump.textContent='⚔ Dostępni rywale · '+others.length+'  ↓';
  jump.classList.toggle('ready',!!others.length);
    oppEl.innerHTML = others.length ? others.map((o, i) => `
      <div class="stage-card rival">
        <div class="st-top">
          <span>⚔️ ${escapeHtml(o.display_name)}</span>
          <span class="st-fmt">ELO ${o.elo}</span>
        </div>
        <div class="st-enemies">Pozostałe ataki na gracza · ${3-(season.hits[o.username]||0)}/3</div>
        <button class="btn-gold" style="margin-top:6px; padding:6px 10px; font-size:0.76rem;" onclick="startArenaMatch(${i})">Atakuj</button>
        <button class="btn-sm" onclick="openForecast('arena',${i})">Podgląd mojego składu</button>
      </div>`).join("") : `<div style="font-size:0.8rem; color:var(--muted);">Brak dostępnych celów. Sprawdź limit prób i zapisz obronę.</div>`;

    lbEl.innerHTML = list.length ? `
      <table class="boss-lb-table arena-lb">
        <thead><tr><th>#</th><th>Gracz</th><th>ELO</th></tr></thead>
        <tbody>
          ${list.map((r, i) => `
            <tr class="${(onlineSession?r.self:r.username === currentUser) ? 'me' : ''}">
              <td><strong>${i === 0 ? '🥇' : (i === 1 ? '🥈' : (i === 2 ? '🥉' : '#'+(i+1)))}</strong></td>
              <td>${rankName(r.profile,i,"arena")}</td>
              
              <td><strong style="color:var(--gold);">${r.elo}</strong></td>
            </tr>`).join("")}
        </tbody>
      </table>` : `<div style="font-size:0.8rem; color:var(--muted);">Ranking jest jeszcze pusty.</div>`;
}
function startArenaMatch(idx) {
  if (!arenaTeamPick.length) { alert("Najpierw wybierz swoją drużynę Areny powyżej!"); return; }
  const opp = arenaOpponents[idx];
  if (!opp) return;
  const eTeam = onlineSession?[]:opp.team_cards.map(nm => HERO_BY_NAME[nm]).filter(Boolean);
  if (!onlineSession&&!eTeam.length) return;
  activeArenaOpponent = opp;

  currentBattleMode = "arena";
  activeCampaignStage = null; activeFireStage = null;
  launchBattle(arenaTeamPick, eTeam, `TY (${currentDisplayName})`, `ARENA: ${opp.display_name} (ELO ${opp.elo})`, 1.0, null);
}
