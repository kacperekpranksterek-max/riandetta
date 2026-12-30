// === ZAPISYWANIE WŁASNYCH DRUŻYN (3 DARMOWE, 4. ZA 40 ZŁOTA, 5. ZA 50 ZŁOTA) ===
let activeSavedSlot = 0;

function ensureSavedTeamsData() {
  if (!saveData) return;
  if (typeof saveData.teamSlotsUnlocked !== "number" || saveData.teamSlotsUnlocked < 3) {
    saveData.teamSlotsUnlocked = 3;
  }
  if (!Array.isArray(saveData.savedTeams)) {
    saveData.savedTeams = [null, null, null, null, null];
  }
  while (saveData.savedTeams.length < 5) saveData.savedTeams.push(null);
}

function renderSavedTeamsBar(mode) {
  const el = document.getElementById(mode+"SavedBar");
  if (!el || !saveData) return;
  ensureSavedTeamsData();
  const maxSlots = saveData.teamSlotsUnlocked;
  if (activeSavedSlot >= maxSlots) activeSavedSlot = 0;

  let html = `<span style="color:var(--muted); font-weight:700;">Sloty:</span>`;
  for (let i = 0; i < 5; i++) {
    const unlocked = i < maxSlots;
    const hasTeam = Array.isArray(saveData.savedTeams[i]) && saveData.savedTeams[i].length > 0;
    const isAct = i === activeSavedSlot;
    if (unlocked) {
      html += `<button class="st-slot-btn ${hasTeam ? 'has-team' : ''} ${isAct ? 'active' : ''}" onclick="selectSavedSlot('${mode}', ${i})" title="${hasTeam ? saveData.savedTeams[i].join(', ') : 'Pusty slot'}">${i + 1}${hasTeam ? '•' : ''}</button>`;
    } else {
      const price = i === 3 ? 40 : 50;
      html += `<button class="st-slot-btn locked" onclick="alert('Slot #${i + 1} możesz odblokować w Sklepie za ${price} 🪙 Złota.')" title="Odblokuj w Sklepie (${price} 🪙)">🔒${i + 1}</button>`;
    }
  }
  html += `<button class="st-save-btn" onclick="saveCurrentTeamToSlot('${mode}')">💾 Zapisz #${activeSavedSlot + 1}</button>`;
  if(mode==='pvp')html+='<small>Wczytaj zapisany skład przed zgłoszeniem gotowości.</small>';
  if(mode==='arena')html+='<small>Wybierz numer, aby wczytać skład. Obrona jest zapisywana osobno.</small>';
  el.innerHTML = html;
}

function selectSavedSlot(mode, idx) {
  if(mode==='pvp'&&pvpMyReady)return;
  SFX.click();
  ensureSavedTeamsData();
  if (!Number.isInteger(idx) || idx < 0 || idx >= saveData.teamSlotsUnlocked) return;
  const saved = saveData.savedTeams[idx];
  if (Array.isArray(saved) && saved.length > 0) {
    if (!validTeam(saved.map(n=>HERO_BY_NAME[n]),mode==="sandbox"?null:saveData.owned,25,saveData.fusion)) return alert("Nieprawidłowy skład lub brak kart.");
    activeSavedSlot = idx;
    if(mode==='pvp'){pvpTeamPick=saved.map(n=>HERO_BY_NAME[n]);renderPvpLiveScreen();return;}
    if(mode==='toro'){toroTeam=saved.map(n=>HERO_BY_NAME[n]);renderToro();return;}
    if(mode==="arena"){
      arenaTeamPick=saved.map(n=>HERO_BY_NAME[n]);
      renderArenaScreen();
      return;
    }
    if (mode === "fire") {
      fireTeamPick = saved.map(nm => HERO_BY_NAME[nm]).filter(h => h && saveData.owned.includes(h.name)).slice(0, 5);
      renderFireCampaign();
      return;
    } else if (mode === "boss") {
      bossTeamPick = saved.map(nm => HERO_BY_NAME[nm]).filter(h => h && saveData.owned.includes(h.name)).slice(0, 5);
      renderBossScreen();
      return;
    } else {
      allyPick = saved.map(nm => HERO_BY_NAME[nm]).filter(Boolean).slice(0, 5);
      document.getElementById("allyPreset").value = "";
      renderSetup();
      return;
    }
  }
  activeSavedSlot = idx;
  renderSavedTeamsBar(mode);
}

async function saveCurrentTeamToSlot(mode) {
  SFX.click();
  ensureSavedTeamsData();
  if(mode==='pvp'&&pvpMyReady)return;
  const list = mode==="pvp"?pvpTeamPick:mode==="toro"?toroTeam:mode==="arena"?arenaTeamPick:(mode === "fire") ? fireTeamPick : (mode === "boss" ? bossTeamPick : allyPick);
  if (!list || list.length === 0) {
    alert("Najpierw wybierz przynajmniej 1 bohatera do drużyny!");
    return;
  }
  if(!validTeam(list,mode==="sandbox"?null:saveData.owned,25,saveData.fusion))return alert("Nielegalny skład. Sprawdź Fuzję i koszt.");
  const slot=activeSavedSlot,names=list.map(h=>h.name);
  if(slot<0||slot>=saveData.teamSlotsUnlocked)return;
  if(onlineSession){
    const session=onlineSession;
    saveData.savedTeams[slot]=names;
    const saved=await writeSave();
    if(session!==onlineSession)return;
    if(!saved){renderSavedTeamsBar(mode);return;}
  }else if(!commitLocalPurchase(next=>{next.savedTeams[slot]=names;}))return;
  renderSavedTeamsBar(mode);
  if(mode==='arena')document.getElementById('arenaStatusMsg').textContent='Zapisano skład #'+(slot+1)+' · '+names.join(', ')+'. Obrona bez zmian.';
}

function buyTeamSlot() {
  if (!saveData) return;
  ensureSavedTeamsData();
  const cur = saveData.teamSlotsUnlocked;
  if (cur >= 5) return;
  const price = (cur === 3) ? 40 : 50;
  if (saveData.gold < price) { alert("Za mało Złota!"); return; }
  saveData.gold -= price;
  saveData.teamSlotsUnlocked = cur + 1;

  writeSave("slot");
  renderShop();
}

// === KAMPANIA ELITARNA: RIANDETTA W OGNIU (40 POZIOMÓW) ===
// === KOLEKCJA ===
const ownedFilterState = { col: false };
function toggleOwnedFilter(scope) {
  SFX.click();
  ownedFilterState[scope] = !ownedFilterState[scope];
  const btn = document.getElementById(scope + "OwnedBtn");
  if (btn) btn.classList.toggle("active", ownedFilterState[scope]);
  if (scope === "col") renderCollection();
}

function renderCollection() {
  const q = document.getElementById("colSearch").value.toLowerCase().trim();
  const tr = document.getElementById("colTrait").value;
  const onlyOwned = !!ownedFilterState.col;
  document.getElementById("collectionCount").textContent = `${saveData.owned.length} / ${HEROES.length}`;

  const filtered = applySortAndFav(HEROES.filter(h => {
    const subStr = (h.subs || []).join(" ").toLowerCase();
    const isOwn = saveData.owned.includes(h.name);
    return (!onlyOwned || isOwn) &&
           (!q || h.name.toLowerCase().includes(q) || h.trait.toLowerCase().includes(q) || subStr.includes(q)) &&
           (!tr || h.trait === tr);
  }), "col");

  const markup = filtered.map(base => {
    const owned=saveData.owned.includes(base.name);
    const h=owned?{...base,...getEffectiveHeroStats(base)}:base;
    const points=Object.values(saveData.xevikUpgrades[h.name]||{}).reduce((a,b)=>a+b,0);
    const cards=saveData.historyCards[h.name]||[];
    const kTxt = (h.subs || []).filter(s => s !== "Brak").join(", ");
    return `
      <div data-trait="${h.trait}" class="r-card ${saveData.gilded.includes(h.name)?'gilded':''} ${owned ? 'picked' : 'col-locked'}" style="cursor:pointer;" onclick="openHeroModal('${h.name.replace(/'/g, "\\'")}')">
        <div class="r-card-inner">
          <div class="r-thumb${saveData.pollen?.includes(h.name)?' pollen':''}">${thumbImgTag(h.name)}${royalFoil(saveData.gilded.includes(h.name))}</div>
          <div class="r-info">
            <div class="r-top"><span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${owned ? '' : '🔒 '}${h.name}</span>${storyDots(saveData.historyCards[h.name])}<span>${favBtnHtml(h.name)}<span style="color:var(--gold)">${h.cost}</span></span></div>
            <div class="r-trait" title="${kTxt}">${h.trait}</div>
            ${owned?`<div class="col-progress"><span>Xeviki ${points}/21</span>${(THIRD_CARDS.some(c=>c.hero===h.name)?[1,2,3]:[1,2]).map(n=>'<b class="'+(cards.includes(n)?'has':'')+'">'+'I'.repeat(n)+'</b>').join('')}</div>
            <div class="col-gear">${Object.keys(FORGE_ITEMS).filter(k=>saveData.equipment[k]===h.name).map(forgeArt).join('')}</div>`:''}
            <div class="r-stats"><span>❤️${h.hp}</span><span>⚔️${h.atk}</span><span>⚡${h.init}</span></div>
          </div>
        </div>
      </div>`;
  }).join("");
  const grid = document.getElementById("collectionGrid");
  if (grid.rendered !== markup) { grid.innerHTML = markup; grid.rendered = markup; }
}
