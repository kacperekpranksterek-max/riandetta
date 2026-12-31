let pvpTeamPick = [];

let pvpRoomCode = null;
let pvpRole = null;
let pvpMyReady = false;
let pvpPeerReady = false;
let pvpPeerName = "";
let roomEpoch=0, roomVersion=-1,roomTimer,pollingEpoch=-1,pollErrors=0;

function renderPvpLiveScreen() {
  if (!saveData) return;
  pvpTeamPick = pvpTeamPick.filter(h => saveData.owned.includes(h.name));
  const cost = pvpTeamPick.reduce((s, h) => s + h.cost, 0);
  document.getElementById("pvpCostBadge").textContent = `Koszt: ${cost} / 25 (${pvpTeamPick.length}/5)`;
  document.getElementById("pvpSlots").innerHTML = [0,1,2,3,4].map(i => {
    const h = pvpTeamPick[i];
    return h
      ? `<div class="slot filled" onclick="removePvpSlot(${i})"><div class="s-name">${h.name}</div><div class="s-meta">${h.trait} • ${h.cost}</div></div>`
      : `<div class="slot"><span style="color:var(--muted)">Pusty</span></div>`;
  }).join("");
  const syn = lineupSynergies(pvpTeamPick,'pvp_live');
  document.getElementById("pvpSynergies").innerHTML = syn.tags.length
    ? syn.tags.map(t => `<span class="syn-pill ${t.cls}">${t.txt}</span>`).join("")
    : `<span style="font-size:0.72rem; color:var(--muted);">Wybierz do 5 posiadanych postaci poniżej.</span>`;
  renderSavedTeamsBar('pvp');
  renderPvpRoster();
  updatePvpLobbyUi();
}

function renderPvpRoster() {
  if (!saveData) return;
  const q = (document.getElementById("pvpSearch").value || "").toLowerCase().trim();
  const tr = document.getElementById("pvpTraitFilter").value;
  const picked = new Set(pvpTeamPick.map(h => h.name));
  const list = HEROES.filter(h => saveData.owned.includes(h.name) && (!q || h.name.toLowerCase().includes(q) || h.trait.toLowerCase().includes(q)) && (!tr || h.trait === tr));
  document.getElementById("pvpRosterGrid").innerHTML = list.map(h => `
    <div class="r-card ${picked.has(h.name) ? 'picked' : ''}" onclick="togglePvpHero('${h.name.replace(/'/g, "\'")}')">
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

function togglePvpHero(name) {
  if (pvpMyReady) return;
  SFX.click();
  const idx = pvpTeamPick.findIndex(h => h.name === name);
  if (idx >= 0) pvpTeamPick.splice(idx, 1);
  else {
    if (pvpTeamPick.length >= 5) return;
    const h = HERO_BY_NAME[name];
    const cost = pvpTeamPick.reduce((s, x) => s + x.cost, 0);
    if (cost + h.cost > 25) { alert("Przekroczono limit 25 pkt!"); return; }
    if(!allowPick(pvpTeamPick,h))return;
    pvpTeamPick.push(h);
  }
  renderPvpLiveScreen();
}
function removePvpSlot(i) { if (pvpMyReady) return; SFX.click(); pvpTeamPick.splice(i, 1); renderPvpLiveScreen(); }
function clearPvpTeam() { if (pvpMyReady) return; SFX.click(); pvpTeamPick = []; renderPvpLiveScreen(); }

function updatePvpLobbyUi() {
  const box = document.getElementById("pvpLobbyBox");
  const badge = document.getElementById("pvpRoomBadge");
  const btnLeave = document.getElementById("btnLeaveRoom");
  const btnReady = document.getElementById("btnPvpReady");
  if (!box) return;
  document.getElementById('pvpSavedBar').hidden=pvpMyReady;
  if (!pvpRoomCode) {
    box.style.display = "none";
    btnLeave.style.display = "none";
    badge.textContent = "Niepołączony";
    return;
  }
  box.style.display = "block";
  btnLeave.style.display = "inline-block";
  badge.textContent = `Pokój: ${pvpRoomCode} (${pvpRole === "host" ? "Host" : "Gość"})`;
  document.getElementById("pvpRoomCodeText").textContent = `Kod pokoju: ${pvpRoomCode}`;
  document.getElementById("pvpPeerStatus").textContent = pvpPeerName
    ? `Przeciwnik: ${pvpPeerName} ${pvpPeerReady ? "✅ GOTOWY" : "⏳ wybiera drużynę..."}`
    : "Czekam aż znajomy wpisze kod pokoju...";
  btnReady.disabled = !pvpPeerName || pvpTeamPick.length === 0;
  btnReady.textContent = pvpMyReady ? "⏳ Anuluj Gotowość" : "✅ GOTOWY DO WALKI";
}

function createPvpRoom(){connectRoom('create');}
function resumeRoom(){
  if(!onlineSession?.room||battle)return;
  showScreen('pvpLiveScreen');
  connectRoom('join',onlineSession.room);
}
function joinPvpRoom(){connectRoom('join',document.getElementById('pvpJoinCode').value.trim().toUpperCase());}
async function connectRoom(cmd,code){
  if(!onlineSession)return alert("Do gry na żywo zaloguj się online.");
  const epoch=++roomEpoch;
  clearTimeout(roomTimer);roomVersion=-1;pollErrors=0;
  try{
    const state=await api(cmd,{code});
    if(epoch!==roomEpoch)return;
    onlineSession.room=null;
    document.getElementById("resumeRoom").hidden=true;
    if(state.ready&&!state.battle){
      pvpTeamPick=state.team.map(n=>HERO_BY_NAME[n]);
      renderPvpLiveScreen();
    }
    receiveRoom(state);scheduleRoom(epoch);
  }catch(e){if(epoch===roomEpoch){leavePvpRoom(false);alert(e.message);}}
}
function scheduleRoom(epoch,immediate=false){
  if(epoch!==roomEpoch||!pvpRoomCode||battle?.result||pollingEpoch===epoch)return;
  clearTimeout(roomTimer);
  if(!navigator.onLine)return;
  const delay=document.hidden?4000:Math.min(4000,1000*2**pollErrors);
  roomTimer=setTimeout(async()=>{
    if(epoch!==roomEpoch||!navigator.onLine||battle?.result)return;
    pollingEpoch=epoch;
    try{
      const data=await api("poll",{code:pvpRoomCode,version:roomVersion});
      if(epoch!==roomEpoch)return;
      const recovered=pollErrors>0;
      pollErrors=0;
      if(recovered&&data.version===roomVersion){
        if(battle?.active)render();
        else updatePvpLobbyUi();
      }
      receiveRoom(data);
    }catch(e){
      if(epoch!==roomEpoch)return;
      if(e.status===401||e.message==="Pokój niedostępny"){
        const playing=currentBattleMode==="pvp_live"&&battle;
        leavePvpRoom(false);
        if(playing)showScreen("pvpLiveScreen");
        alert(e.status===401?e.message:"Pokój zamknięty.");return;
      }
      pollErrors=Math.min(2,pollErrors+1);
      document.getElementById("pvpPeerStatus").textContent="Ponawiam połączenie…";
      if(battle)document.getElementById("turnHint").textContent="Ponawiam połączenie…";
    }finally{if(pollingEpoch===epoch)pollingEpoch=-1;}
    scheduleRoom(epoch);
  },immediate?0:delay);
}
function reconnectRoom(){
  if(pvpRoomCode&&!document.hidden)scheduleRoom(roomEpoch,true);
}
window.addEventListener('online',reconnectRoom);
document.addEventListener('visibilitychange',reconnectRoom);
function receiveRoom(data){
  if(data.version>=roomVersion&&Number.isFinite(data.remaining))liveTurnEnd=performance.now()+data.remaining;
  if(data.version<=roomVersion)return;
  roomVersion=data.version;pvpRole=data.role;pvpRoomCode=data.code;
  pvpMyReady=data.ready;pvpPeerReady=data.peerReady;pvpPeerName=data.peer||"";
  updatePvpLobbyUi();
  const state=data.battle;
  if(!state)return;
  const guest=pvpRole==="guest";
  if(!battle || currentBattleMode!=="pvp_live"){
    stopBattle();settled=false;currentBattleMode="pvp_live";
    const own=state.units.filter(u=>u.side===(guest?"enemy":"ally"));
    prepareBoard(own,state.units.filter(u=>!own.includes(u)),currentDisplayName,pvpPeerName);
    logActiveStories(state.units);
  }
  const previous=structuredClone(units);
  const {queue,...snapshot}=state;
  battle=Object.assign(Object.create(Battle.prototype),snapshot,{remoteQueue:queue});
  battle.active=state.units.find(u=>u.id===state.activeId);
  if(data.profile)acceptProfile(data.profile);
  if(state.last)paintAction(previous);
  else present();
}
async function roomCommand(cmd,params){
  const epoch=roomEpoch;
  try{
    const state=await api(cmd,{code:pvpRoomCode,...params});
    if(epoch===roomEpoch)receiveRoom(state);
  }catch(e){
    if(epoch!==roomEpoch)return;
    roomVersion=-1;
    document.getElementById("pvpPeerStatus").textContent=e.message;
    if(battle)document.getElementById("turnHint").textContent=e.message;
  }
}
function togglePvpReady(){roomCommand("ready",{ready:!pvpMyReady,team:pvpTeamPick.map(h=>h.name)});}
function networkMove(type,target){
  isBusy=true;render();roomCommand("move",{type,target,turn:battle.turn});
}
function leavePvpRoom(notify=true){
  ++roomEpoch;clearTimeout(roomTimer);
  if(onlineSession&&pvpRoomCode&&notify)api("leave",{code:pvpRoomCode}).catch(e=>console.warn("Pokój",e.message));
  pvpRoomCode=pvpRole=null;pvpMyReady=pvpPeerReady=false;pvpPeerName="";roomVersion=-1;
  updatePvpLobbyUi();
}
