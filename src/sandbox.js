let practiceUpgrades=null;
function canDevelop(){return !!onlineSession?.admin||(!onlineSession&&location.protocol==='file:');}
async function openTestPrompt(){
 if(!canDevelop())return;
 if(onlineSession){
  try{
   const {panel}=await api('developer');
   if(!canDevelop())return;
   if(!document.getElementById('setupScreen')){
    document.getElementById('battleScreen').insertAdjacentHTML('beforebegin',panel);
    initSandboxData(true);
   }
  }catch(error){alert(error.message);return;}
 }
 showScreen('setupScreen');
}
function renderTestXevikPanel() {
  const sel = document.getElementById("testXevikHero");
  if (!sel || !saveData) return;
  practiceUpgrades??=structuredClone(saveData.xevikUpgrades);
  const prev = sel.value;
  sel.innerHTML = HEROES.slice().sort((a, b) => a.name.localeCompare(b.name, "pl"))
    .map(h => `<option value="${h.name}">${h.name} (Koszt ${h.cost} • ${h.trait})</option>`).join("");
  if (prev && HERO_BY_NAME[prev]) sel.value = prev;
  renderTestXevikSummary();
}
function renderTestXevikSummary() {
  const sel = document.getElementById("testXevikHero");
  const stSel = document.getElementById("testXevikStat");
  const sumEl = document.getElementById("testXevikSummary");
  if (!sel || !stSel || !sumEl || !saveData) return;
  const h = HERO_BY_NAME[sel.value];
  if (!h) return;
  const upg = Object.assign({ hp:0, atk:0, def:0, init:0, crt:0, evd:0, prc:0 }, (practiceUpgrades && practiceUpgrades[h.name]) || {});
  const total = upg.hp + upg.atk + upg.def + upg.init + upg.crt + upg.evd + upg.prc;
  const eff = getEffectiveHeroStats(h,practiceUpgrades);
  sumEl.textContent = `${h.name}: ${total}/21 pkt | HP ${eff.hp} • ATK ${eff.atk} • DEF ${eff.def} • INIT ${eff.init} • Kryt ${Math.round(eff.crt*100)}% • Unik ${Math.round(eff.evd*100)}% • Przeb. ${Math.round(eff.prc*100)}%`;
}
function testSetXevikStat() {
  if (!saveData) return;
  const hName = document.getElementById("testXevikHero").value;
  const stat = document.getElementById("testXevikStat").value;
  const val = Math.max(0, Math.min(7, parseInt(document.getElementById("testXevikPts").value || "0", 10)));
  if (!practiceUpgrades) practiceUpgrades=structuredClone(saveData.xevikUpgrades);
  const upg = Object.assign({ hp:0, atk:0, def:0, init:0, crt:0, evd:0, prc:0 }, practiceUpgrades[hName] || {});
  upg[stat] = val;
  if (!validPoints(upg)) return alert("Maksymalnie 21 Xevików na postać.");
  practiceUpgrades[hName] = upg;


  renderTestXevikSummary();
}
function testMaxXevikHero() {
  if (!saveData) return;
  const hName = document.getElementById("testXevikHero").value;
  if (!practiceUpgrades) practiceUpgrades=structuredClone(saveData.xevikUpgrades);
  practiceUpgrades[hName] = { hp:3, atk:3, def:3, init:3, crt:3, evd:3, prc:3 };


  renderTestXevikSummary();
}
function testClearXevikHero() {
  if (!saveData || !practiceUpgrades) return;
  const hName = document.getElementById("testXevikHero").value;
  delete practiceUpgrades[hName];
  SFX.click();

  renderTestXevikSummary();
}

// === SANDBOX SETUP ===
let allyPick = [], enemyPick = [], editSide = "ally";
function initSandboxData(adminOnly=false) {
  const traits = [...new Set(HEROES.map(h => h.trait))].sort();
  ["traitFilter", "colTrait", "fireTraitFilter", "bossTraitFilter", "arenaTraitFilter", "pvpTraitFilter"].forEach(id => {
    const el = document.getElementById(id);
    if(!el||adminOnly&&id!=="traitFilter")return;
    traits.forEach(tr => { const o = document.createElement("option"); o.value = tr; o.textContent = tr; el.appendChild(o); });
  });
  if(!document.getElementById("setupScreen"))return;
  const subs = [...new Set(HEROES.flatMap(h => h.subs || []).filter(s => s && s !== "Brak"))].sort();
  const sf = document.getElementById("subFilter");
  subs.forEach(s => { const o = document.createElement("option"); o.value = s; o.textContent = s; sf.appendChild(o); });

  const ap = document.getElementById("allyPreset"), ep = document.getElementById("enemyPreset");
  const opts = `<option value="">-- Wybierz gotowy skład (Top 50) --</option>` +
    TEAMS.map((t, i) => `<option value="${i}">${t.m24 !== '—' ? '['+t.m24+'] ' : ''}${t.name} (${t.cost} pkt)</option>`).join("");
  ap.innerHTML = opts; ep.innerHTML = opts;

  const idx1 = TEAMS.findIndex(t => t.m24 === "#1");
  const idx2 = TEAMS.findIndex(t => t.m24 === "#2");
  ap.value = idx1 >= 0 ? idx1 : 0; ep.value = idx2 >= 0 ? idx2 : 1;
  allyPick=TEAMS[ap.value].cards.map(n=>HERO_BY_NAME[n]);
  enemyPick=TEAMS[ep.value].cards.map(n=>HERO_BY_NAME[n]);

  // Populate 1v1 Duel dropdowns
  const sortedH = [...HEROES].sort((a, b) => a.name.localeCompare(b.name));
  const hOpts = sortedH.map(h => `<option value="${h.name}">${h.name} (${h.trait}, Koszt ${h.cost})</option>`).join("");
  const da = document.getElementById("duelAllySelect");
  const de = document.getElementById("duelEnemySelect");
  if (da && de) {
    da.innerHTML = hOpts;
    de.innerHTML = hOpts;
    da.value = "Hector";
    de.value = "Scorpio";
  }
}

function randomDuel1v1() {
  SFX.click();
  const a = HEROES[Math.floor(Math.random() * HEROES.length)];
  const b = HEROES[Math.floor(Math.random() * HEROES.length)];
  document.getElementById("duelAllySelect").value = a.name;
  document.getElementById("duelEnemySelect").value = b.name;
}

function startDuel1v1() {
  const n1 = document.getElementById("duelAllySelect").value;
  const n2 = document.getElementById("duelEnemySelect").value;
  const h1 = HERO_BY_NAME[n1], h2 = HERO_BY_NAME[n2];
  if (!h1 || !h2) return;
  currentBattleMode = "duel1v1";
  activeCampaignStage = null;
  activeFireStage = null;
  launchBattle([h1], [h2], `POJEDYNEK 1v1: ${h1.name}`, `PRZECIWNIK: ${h2.name}`, 1.0);
}
function loadPreset(side, idxStr) {
  if (idxStr === "") return;
  const t = TEAMS[parseInt(idxStr)];
  if (!t) return;
  const picked = t.cards.map(nm => HERO_BY_NAME[nm]).filter(Boolean);
  if (side === "ally") allyPick = picked; else enemyPick = picked;
  renderSetup();
}
function clearSide(side) {
  if (side === "ally") { allyPick = []; document.getElementById("allyPreset").value = ""; }
  else { enemyPick = []; document.getElementById("enemyPreset").value = ""; }
  renderSetup();
}
function randomEnemy() {
  const idx = Math.floor(Math.random() * TEAMS.length);
  document.getElementById("enemyPreset").value = idx;
  loadPreset("enemy", idx);
}
function toggleEditSide() {
  editSide = editSide === "ally" ? "enemy" : "ally";
  document.getElementById("btnEditTarget").textContent = editSide === "ally" ? "Dodajesz do: TWOJA" : "Dodajesz do: WRÓG";
  renderSavedTeamsBar('sandbox');
  renderRoster();
}
function togglePickHero(name) {
  const arr = editSide === "ally" ? allyPick : enemyPick;
  const idx = arr.findIndex(h => h.name === name);
  if (idx >= 0) arr.splice(idx, 1);
  else {
    if (arr.length >= 5) return;
    const h = HERO_BY_NAME[name];
    const cost = arr.reduce((s, x) => s + x.cost, 0);
    if (cost + h.cost > 25) { alert(`Przekroczono limit 25 pkt! (${cost} + ${h.cost} > 25)`); return; }
    if(!allowPick(arr,h))return;
    arr.push(h);
  }
  renderSetup();
}
function removeSlot(side, i) { if (side === "ally") allyPick.splice(i, 1); else enemyPick.splice(i, 1); renderSetup(); }
function renderSetup() {
  const aCost = allyPick.reduce((s, h) => s + h.cost, 0), eCost = enemyPick.reduce((s, h) => s + h.cost, 0);
  document.getElementById("allyCostBadge").textContent = `Koszt: ${aCost} / 25 (${allyPick.length}/5)`;
  document.getElementById("enemyCostBadge").textContent = `Koszt: ${eCost} / 25 (${enemyPick.length}/5)`;
  document.getElementById("allySlots").innerHTML = [0,1,2,3,4].map(i => {
    const h = allyPick[i];
    return h ? `<div class="slot filled" onclick="removeSlot('ally', ${i})"><div class="s-name">${h.name}</div><div class="s-meta">${h.trait} • ${h.cost}</div><div class="s-meta" style="color:var(--blue)">${(h.subs||[]).filter(s=>s!=='Brak').join(', ') || '—'}</div></div>`
             : `<div class="slot"><span style="color:var(--muted)">Pusty</span></div>`;
  }).join("");
  document.getElementById("enemySlots").innerHTML = [0,1,2,3,4].map(i => {
    const h = enemyPick[i];
    return h ? `<div class="slot enemy-slot filled" onclick="removeSlot('enemy', ${i})"><div class="s-name">${h.name}</div><div class="s-meta">${h.trait} • ${h.cost}</div><div class="s-meta" style="color:var(--red)">${(h.subs||[]).filter(s=>s!=='Brak').join(', ') || '—'}</div></div>`
             : `<div class="slot"><span style="color:var(--muted)">Pusty</span></div>`;
  }).join("");
  const fmtSyn = s => s.tags.length ? s.tags.map(t => `<span class="syn-pill ${t.cls}">${t.txt}</span>`).join("") : `<span style="font-size:0.7rem; color:var(--muted);">Brak aktywnych synergii</span>`;
  document.getElementById("allySynergies").innerHTML = fmtSyn(calcTeamSynergies(allyPick));
  document.getElementById("enemySynergies").innerHTML = fmtSyn(calcTeamSynergies(enemyPick));
  document.getElementById("btnStart").disabled = (allyPick.length === 0 || enemyPick.length === 0);
  renderRoster();
}
function renderRoster() {
  const q = document.getElementById("searchInput").value.toLowerCase().trim();
  const tr = document.getElementById("traitFilter").value, sub = document.getElementById("subFilter").value, cs = document.getElementById("costFilter").value;
  const pickedNames = new Set((editSide === "ally" ? allyPick : enemyPick).map(h => h.name));
  const filtered = applySortAndFav(HEROES.filter(h => {
    const subStr = (h.subs || []).join(" ").toLowerCase();
    return (!q || h.name.toLowerCase().includes(q) || h.trait.toLowerCase().includes(q) || subStr.includes(q)) &&
           (!tr || h.trait === tr) && (!sub || (h.subs || []).includes(sub)) && (!cs || String(h.cost) === cs);
  }), "sand");
  document.getElementById("rosterGrid").innerHTML = filtered.map(h => {
    const kTxt = (h.subs || []).filter(s => s !== "Brak").join(", ");
    return `
    <div class="r-card ${pickedNames.has(h.name) ? 'picked' : ''}" onclick="togglePickHero('${h.name.replace(/'/g, "\\'")}')">
      <div class="r-card-inner">
        <div class="r-thumb">${thumbImgTag(h.name)}</div>
        <div class="r-info">
          <div class="r-top"><span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${h.name}</span><span>${favBtnHtml(h.name)}<span style="color:var(--gold)">${h.cost}</span></span></div>
          <div class="r-trait">${h.trait}${kTxt ? ` • <span style="color:var(--blue)">${kTxt}</span>` : ''}</div>
          <div class="r-stats"><span>❤️${h.hp}</span><span>⚔️${h.atk}</span><span>⚡${h.init}</span></div>
        </div>
      </div>
    </div>`;
  }).join("");
}
function startSandboxBattle() {
  currentBattleMode = "sandbox";
  activeCampaignStage = null;
  launchBattle(allyPick, enemyPick, "TWOJA DRUŻYNA (TEST)", "WRÓG (AI)", 1.0);
}

// Disposable presets. No reference in the save is ever modified by a test battle.
function applyPractice(options,allies,enemies){
 for(const [side,team,points,cards,dust,gear,foil] of [
  ['Ally',allies,'upgrades','histories','pollen','equipment','gilded'],
  ['Enemy',enemies,'opponent','opponentHistories','opponentPollen','opponentEquipment','opponentGilded']
 ]){
  const choice=document.getElementById('practice'+side)?.value;
  if(!choice||choice==='default')continue;
  if(choice==='custom'){
   options[points]=practiceUpgrades||saveData.xevikUpgrades;
   options[dust]=saveData.pollen;options[gear]=saveData.equipment;options[foil]=saveData.gilded;
   continue;
  }
  const names=team.map(h=>h.name);
  options[points]=choice==='base'?{}:Object.fromEntries(names.map(n=>[n,{hp:7,atk:7,init:7}]));
  options[cards]=choice==='full'?Object.fromEntries(names.map(n=>[n,[1,2,3]])):{};
  options[dust]=choice==='full'?names:[];
  options[gear]={};options[foil]=[];
 }
 return options;
}
