function getActiveUnfinishedTreesCount() {
  return (saveData.unlockedTrees || []).filter(t => (saveData.cleared[t] || []).length < 20).length;
}

function openStarterPicker(canCancel) {
  if (canCancel) {
    const activeCount = getActiveUnfinishedTreesCount();
    if (activeCount >= 3) {
      alert("Możesz prowadzić maksymalnie 3 nieukończone drzewka jednocześnie! Ukończ jedno z nich (20/20), aby odblokować kolejne.");
      return;
    }
  }
  document.getElementById("starterTitle").textContent = canCancel
    ? "ODBLOKUJ KOLEJNE DRZEWKO KAMPANII"
    : "WYBIERZ SWOJĄ STARTOWĄ POSTAĆ (1 Z 11)";
  document.getElementById("btnCancelStarter").style.display = canCancel ? "inline-block" : "none";

  document.getElementById("starterGrid").innerHTML = STARTERS.map(nm => {
    const h = HERO_BY_NAME[nm];
    const isOwned = saveData.unlockedTrees.includes(h.trait);
    return `
      <div class="starter-card ${isOwned ? 'owned' : ''}" onclick="${isOwned ? '' : `pickStarter('${nm}')`}">
        <div class="starter-portrait">${portraitImgTag(h.name)}</div>
        <div class="r-top"><span style="font-size:0.95rem;">${h.name}</span><span style="color:var(--gold)">${h.cost}</span></div>
        <div style="font-size:0.76rem; color:var(--blue); font-weight:700;">Drzewko: ${h.trait}</div>
        <div class="r-stats"><span>❤️${h.hp}</span><span>⚔️${h.atk}</span><span>⚡${h.init}</span></div>
        <div style="font-size:0.72rem; color:${isOwned ? 'var(--green)' : 'var(--gold)'}; font-weight:800; margin-top:2px;">
          ${isOwned ? '✅ Odblokowane' : 'Kliknij, aby wybrać'}
        </div>
      </div>`;
  }).join("");

  showScreen("starterScreen");
}

function pickStarter(name) {
  if (!STARTERS.includes(name) || saveData.unlockedTrees.includes(HERO_BY_NAME[name].trait) || getActiveUnfinishedTreesCount() >= 3) return;
  const h = HERO_BY_NAME[name];
  if (!saveData.owned.includes(name)) saveData.owned.push(name);
  if (!saveData.unlockedTrees.includes(h.trait)) saveData.unlockedTrees.push(h.trait);
  if (!saveData.cleared[h.trait]) saveData.cleared[h.trait] = [];
  saveData.activeTree = h.trait;
  writeSave("starter",{name});
  showScreen("campaignScreen");
}

function renderCampaign() {
  if (!saveData.unlockedTrees.length) { openStarterPicker(false); return; }
  if (!saveData.activeTree || !saveData.unlockedTrees.includes(saveData.activeTree)) {
    saveData.activeTree = saveData.unlockedTrees[0];
  }
  const tr = saveData.activeTree;
  const clearedArr = saveData.cleared[tr] || [];
  const maxCleared = clearedArr.length ? Math.max(...clearedArr) : 0;
  document.getElementById('realmName').textContent=tr;
  document.getElementById('realmProgress').textContent='Pokonane etapy · '+clearedArr.length+' / 20   ✦   Bohaterowie · '+saveData.owned.length+' / '+HEROES.length;

  document.getElementById("treeTabs").innerHTML = saveData.unlockedTrees.map(t => {
    const c = (saveData.cleared[t] || []).length;
    return `<button class="btn-sm ${t === tr ? 'active' : ''}" onclick="switchTree('${t}')">${t} (${c}/20)</button>`;
  }).join("");

  const btnUT = document.getElementById("btnUnlockTree");
  const activeCount = getActiveUnfinishedTreesCount();
  const canUnlockMore = activeCount < 3;
  if (saveData.unlockedTrees.length >= STARTERS.length) {
    btnUT.style.display = "none";
  } else {
    btnUT.style.display = "inline-block";
    btnUT.disabled = !canUnlockMore;
    btnUT.textContent = canUnlockMore
      ? `➕ Odblokuj kolejne drzewko (aktywne: ${activeCount}/3)`
      : `🔒 Limit aktywnych drzewek (3/3) — ukończ jedno (20/20)`;
  }
  document.getElementById("currentTreeTitle").textContent = `DRZEWKO: ${tr.toUpperCase()}`;
  document.getElementById("currentTreeProgress").textContent = `Ukończono: ${clearedArr.length} / 20`;

  const tHeroes = getOrderedTreeHeroes(tr);
  const ownedInTree = tHeroes.filter(nm => saveData.owned.includes(nm)).map(nm => HERO_BY_NAME[nm]);
  const ownedCount = ownedInTree.length;
  document.getElementById("treeHeroesRow").innerHTML = tHeroes.map((nm, idx) => {
    const h = HERO_BY_NAME[nm];
    const unlocked = saveData.owned.includes(nm);
    const origIdx = TREE_HEROES[tr].indexOf(nm);
    const reqStage = UNLOCK_STAGES[origIdx >= 0 ? origIdx : idx];

    return `
      <div class="th-card ${unlocked ? 'unlocked' : 'locked'}" style="cursor:pointer;" onclick="openHeroModal('${nm.replace(/'/g, "\\'")}')">
        <div class="th-pic">${portraitImgTag(nm)}</div>
        <div style="font-weight:800; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${nm}</div>
        <div style="font-size:0.66rem; color:var(--muted);">Koszt ${h.cost} • ${unlocked ? '✅ Masz' : `🔒 Poz. ${reqStage}`}</div>
      </div>`;
  }).join("");

  const chosenTeam = getCampaignTeam(tr);
  const cCost = chosenTeam.reduce((s, h) => s + h.cost, 0);
  document.getElementById("campaignTeamTitle").textContent = `TWOJA DRUŻYNA: ${tr.toUpperCase()} (WYBIERZ POSIADANE KARTY)`;
  document.getElementById("campaignCostBadge").textContent = `Koszt: ${cCost} / 25 (${chosenTeam.length}/5)`;

  document.getElementById("campaignSlots").innerHTML = [0,1,2,3,4].map(i => {
    const h = chosenTeam[i];
    return h
      ? `<div class="slot filled" onclick="removeCampaignSlot('${tr}', ${i})" title="Kliknij, aby usunąć ze składu"><div class="s-name">#${i+1} ${h.name}</div><div class="s-meta">${h.trait} • ${h.cost}</div><div class="s-meta" style="color:var(--blue)">${(h.subs||[]).filter(s=>s!=='Brak').join(', ') || '—'}</div></div>`
      : `<div class="slot"><span style="color:var(--muted)">Slot #${i+1}</span></div>`;
  }).join("");

  const syn = calcTeamSynergies(chosenTeam);
  document.getElementById("campaignSynergies").innerHTML = syn.tags.length
    ? syn.tags.map(t => `<span class="syn-pill ${t.cls}">${t.txt}</span>`).join("")
    : `<span style="font-size:0.72rem; color:var(--muted);">Wybierz posiadane karty tego Traitu poniżej, aby aktywować synergie!</span>`;

  const pickedNames = new Set(chosenTeam.map(h => h.name));
  const ownedTraitHeroes = HEROES.filter(h => h.trait === tr && saveData.owned.includes(h.name))
    .sort((a, b) => a.cost - b.cost || a.name.localeCompare(b.name, "pl"));
  document.getElementById("campaignTraitRoster").innerHTML = ownedTraitHeroes.map(h => {
    const kTxt = (h.subs || []).filter(s => s !== "Brak").join(", ");
    const safeName = h.name.replace(/'/g, "\'");
    return `
      <div class="r-card ${pickedNames.has(h.name) ? 'picked' : ''}" onclick="toggleCampaignHero('${tr}', '${safeName}')">
        <div class="r-card-inner">
          <div class="r-thumb">${thumbImgTag(h.name)}</div>
          <div class="r-info">
            <div class="r-top"><span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${h.name}</span><span style="color:var(--gold)">${h.cost}</span></div>
            <div class="r-trait">${h.trait}${kTxt ? ` • <span style="color:var(--blue)">${kTxt}</span>` : ''}</div>
            <div class="r-stats"><span>❤️${h.hp}</span><span>⚔️${h.atk}</span><span>⚡${h.init}</span></div>
          </div>
        </div>
      </div>`;
  }).join("");

  const stages = getTreeStages(tr);
  const next=stages.find(st=>!clearedArr.includes(st.num));
  const go=document.getElementById('campaignGo');
  go.hidden=!next;
  if(next){
    go.textContent=(next.num===1?'⚔ Rozpocznij walkę':'⚔ Walcz')+' · Poziom '+next.num;
    go.onclick=()=>startCampaignStage(tr,next.num);
    document.getElementById('campaignFoes').textContent=next.pCount+' na '+next.eCount+'  ·  '+next.enemies.join(', ');
  }else document.getElementById('campaignFoes').textContent='Szlak ukończony';

  document.getElementById("stagesGrid").innerHTML = stages.map(st => {
    const isCleared = clearedArr.includes(st.num);
    const isUnlocked = st.num === 1 || clearedArr.includes(st.num - 1) || isCleared;
    const isCurrent = isUnlocked && !isCleared && (st.num === maxCleared + 1);
    const cls = isCleared ? "cleared" : (isCurrent ? "current" : (isUnlocked ? "" : "locked"));

    let rew = isCleared ? "✅ Złoto odebrane" : `+${campaignGold(st.num)} <i class=gold-coin role=img aria-label=złoto></i>${st.num===20?" i 1 Xevik":""}`;
    if (st.unlockHero) {
      const hasH = saveData.owned.includes(st.unlockHero);
      rew += ` • ${hasH ? '✅' : '🎁'} ${st.unlockHero}`;
    }

    return `
      <div class="stage-card ${cls}" onclick="${isUnlocked ? `startCampaignStage('${tr}', ${st.num})` : ''}">
        <div class="st-top">
          <span>${isCleared ? '✅' : (isUnlocked ? '⚔️' : '🔒')} Poziom ${st.num}${isCurrent?' · WALCZ':''}</span>
          <span class="st-fmt">${st.pCount}v${st.eCount}</span>
        </div>
        <div class="st-enemies"><span style="color:var(--blue); font-weight:700;">[${st.themeName}]</span> ${st.enemies.join(", ")}</div>
        <div class="st-reward">${rew}</div>
      </div>`;
  }).join("");
}

function switchTree(tr) {
  SFX.click();
  saveData.activeTree = tr;
  writeSave();
  renderCampaign();
}

function getDefaultCampaignTeam(tr) {
  const ordered = getOrderedTreeHeroes(tr).filter(nm => saveData.owned.includes(nm));
  const extraOwned = HEROES.filter(h => h.trait === tr && saveData.owned.includes(h.name) && !ordered.includes(h.name)).map(h => h.name);
  const pool = [...ordered, ...extraOwned];
  const res = [];
  let cost = 0;
  for (const nm of pool) {
    const h = HERO_BY_NAME[nm];
    if (!h) continue;
    if (res.length >= 5) break;
    if (cost + h.cost <= 25) {
      res.push(nm);
      cost += h.cost;
    }
  }
  return res;
}

function getCampaignTeam(tr) {
  if (!saveData) return [];
  if (!saveData.campaignTeams) saveData.campaignTeams = {};
  const selected=saveData.campaignTeams[tr]??getDefaultCampaignTeam(tr);
  const valid = [];
  let cost = 0;
  for (const nm of selected) {
    const h = HERO_BY_NAME[nm];
    if (!h || valid.includes(h) || h.trait !== tr || !saveData.owned.includes(nm)) continue;
    if (valid.length >= 5) break;
    if (cost + h.cost <= 25) {
      valid.push(h);
      cost += h.cost;
    }
  }
  return valid;
}

function toggleCampaignHero(tr, name) {
  SFX.click();
  if (!saveData) return;
  if (!saveData.campaignTeams) saveData.campaignTeams = {};
  const cur = getCampaignTeam(tr).map(h => h.name);
  const idx = cur.indexOf(name);
  if (idx >= 0) {
    cur.splice(idx, 1);
  } else {
    if (cur.length >= 5) return;
    const h = HERO_BY_NAME[name];
    const cost = cur.reduce((s, nm) => s + (HERO_BY_NAME[nm] ? HERO_BY_NAME[nm].cost : 0), 0);
    if (cost + h.cost > 25) {
      alert(`Przekroczono limit 25 pkt! (${cost} + ${h.cost} > 25)`);
      return;
    }
    cur.push(name);
  }
  saveData.campaignTeams[tr] = cur;
  writeSave();
  renderCampaign();
}

function removeCampaignSlot(tr, i) {
  SFX.click();
  if (!saveData) return;
  const cur = getCampaignTeam(tr).map(h => h.name);
  cur.splice(i, 1);
  if (!saveData.campaignTeams) saveData.campaignTeams = {};
  saveData.campaignTeams[tr] = cur;
  writeSave();
  renderCampaign();
}

function clearCampaignTeam() {
  SFX.click();
  if (!saveData || !saveData.activeTree) return;
  if (!saveData.campaignTeams) saveData.campaignTeams = {};
  saveData.campaignTeams[saveData.activeTree] = [];
  writeSave();
  renderCampaign();
}

function resetCampaignTeamToDefault() {
  SFX.click();
  if (!saveData || !saveData.activeTree) return;
  if (!saveData.campaignTeams) saveData.campaignTeams = {};
  delete saveData.campaignTeams[saveData.activeTree];
  writeSave();
  renderCampaign();
}

function startCampaignStage(trait, stageNum) {
  if (!saveData.unlockedTrees.includes(trait) || !stageOpen(saveData.cleared[trait], stageNum, 20)) return;
  const stages = getTreeStages(trait);
  const st = stages.find(s => s.num === stageNum);
  if (!st) return;

  const chosen = getCampaignTeam(trait);
  if (!chosen.length) {
    alert("Wybierz przynajmniej 1 posiadaną kartę tego Traitu do swojej drużyny kampanii!");
    return;
  }
  const playerTeam = chosen.slice(0, Math.min(5, st.pCount));
  const enemyTeam = st.enemies.map(nm => HERO_BY_NAME[nm]).filter(Boolean);

  currentBattleMode = "campaign";
  activeCampaignStage = { trait, num: stageNum, stageObj: st };
  launchBattle(playerTeam, enemyTeam, `DRZEWKO: ${trait} (Poziom ${stageNum})`, `WROGOWIE (${st.pCount}v${st.eCount})`, st.enemyScale);
}

function goNextStage() {
  if(currentBattleMode==="conclave")return startConclave(conclaveStage.num+1);
  if(currentBattleMode==="circle")return startCircle(circleStage.num+1);
  if (currentBattleMode === "fire" && activeFireStage) {
    const nextNum = activeFireStage.num + 1;
    if (nextNum <= 40) startFireStage(nextNum);
    else exitBattle();
    return;
  }
  if (!activeCampaignStage) return;
  const nextNum = activeCampaignStage.num + 1;
  if (nextNum <= 20) startCampaignStage(activeCampaignStage.trait, nextNum);
  else exitBattle();
}




// === KOLEJNOŚĆ KART W DRZEWKU KAMPANII ===
function getOrderedTreeHeroes(tr) {
  const base = TREE_HEROES[tr] || [];
  if (!saveData) return base;
  if (!saveData.treeOrder) saveData.treeOrder = {};
  const custom = saveData.treeOrder[tr];
  if (!Array.isArray(custom) || !custom.length) return base;
  const valid = custom.filter(nm => base.includes(nm));
  const missing = base.filter(nm => !valid.includes(nm));
  return [...valid, ...missing];
}

function moveTreeHero(tr, name, dir) {
  SFX.click();
  if (!saveData) return;
  if (!saveData.treeOrder) saveData.treeOrder = {};
  const list = getOrderedTreeHeroes(tr);
  const owned = list.filter(nm => saveData.owned.includes(nm));
  const locked = list.filter(nm => !saveData.owned.includes(nm));
  const idx = owned.indexOf(name);
  const targetIdx = idx + dir;
  if (idx < 0 || targetIdx < 0 || targetIdx >= owned.length) return;
  [owned[idx], owned[targetIdx]] = [owned[targetIdx], owned[idx]];
  saveData.treeOrder[tr] = [...owned, ...locked];
  writeSave();
  renderCampaign();
}

// === ULUBIENI BOHATEROWIE I SORTOWANIE ===
let fireTeamPick = [];
let activeFireStage = null;

function isAllTreesCleared() {
  if (!saveData) return false;
  if (saveData.fireUnlockedByTest) return true;
  return STARTERS.every(stName => {
    const tr = HERO_BY_NAME[stName].trait;
    return (saveData.cleared[tr] || []).length >= 20;
  });
}

function testUnlockFire() {
  if(onlineSession)return alert("Odblokowanie testowe jest dostępne na profilu lokalnym.");
  if (!saveData) return;
  saveData.fireUnlockedByTest = true;
  writeSave();
  alert("Odblokowano kampanię 'Riandetta w ogniu' dla obecnego konta (tryb testowy).");
  showScreen("fireScreen");
}

function renderFireCampaign() {
  if (!saveData.fireCleared) saveData.fireCleared = [];
  const clearedArr = saveData.fireCleared;
  const unlocked = isAllTreesCleared();
  document.getElementById("fireProgressBadge").textContent = `Ukończono: ${clearedArr.length} / 40`;

  const lockMsg = document.getElementById("fireLockMsg");
  const content = document.getElementById("fireContent");

  if (!unlocked) {
    const doneTrees = STARTERS.filter(st => (saveData.cleared[HERO_BY_NAME[st].trait] || []).length >= 20).length;
    lockMsg.innerHTML = `🔒 Kampania <strong>Riandetta w ogniu</strong> odblokuje się po ukończeniu wszystkich 11 drzewek podstawowych (20/20 w każdym).<br>Twój postęp drzewek: <strong style="color:var(--gold);">${doneTrees} / 11</strong>.`;
    content.style.display = "none";
    return;
  }

  lockMsg.innerHTML = `🔥 Wybierz dowolne <strong>5 posiadanych postaci</strong> (limit 25 pkt) i zmierz się z 40 elitarnymi poziomami. Za każde pierwsze przejście dostajesz <strong>+2 <i class=gold-coin role=img aria-label=złoto></i> Złota</strong>. Co 4 poziomy odblokowujesz bohatera, z wyjątkiem poziomu 16. Za ten etap w Skarbcu czeka Amulet z Beledoru lub 5 Klejnotów z Godbergu, jeśli masz już amulet.`;
  content.style.display = "flex";

  // Keep only owned heroes in fireTeamPick
  fireTeamPick = fireTeamPick.filter(h => saveData.owned.includes(h.name));

  const fCost = fireTeamPick.reduce((s, h) => s + h.cost, 0);
  document.getElementById("fireCostBadge").textContent = `Koszt: ${fCost} / 25 (${fireTeamPick.length}/5)`;

  document.getElementById("fireSlots").innerHTML = [0,1,2,3,4].map(i => {
    const h = fireTeamPick[i];
    return h
      ? `<div class="slot filled" onclick="removeFireSlot(${i})"><div class="s-name">${h.name}</div><div class="s-meta">${h.trait} • ${h.cost}</div><div class="s-meta" style="color:var(--blue)">${(h.subs||[]).filter(s=>s!=='Brak').join(', ') || '—'}</div></div>`
      : `<div class="slot"><span style="color:var(--muted)">Pusty</span></div>`;
  }).join("");

  const fSyn = calcTeamSynergies(fireTeamPick);
  document.getElementById("fireSynergies").innerHTML = fSyn.tags.length
    ? fSyn.tags.map(t => `<span class="syn-pill ${t.cls}">${t.txt}</span>`).join("")
    : `<span style="font-size:0.72rem; color:var(--muted);">Wybierz 5 postaci poniżej, aby aktywować synergie.</span>`;

  renderSavedTeamsBar('fire');
  renderFireRoster();

  const maxCleared = clearedArr.length ? Math.max(...clearedArr) : 0;
  const stages = getFireStages();
  document.getElementById("fireStagesGrid").innerHTML = stages.map(st => {
    const isCleared = clearedArr.includes(st.num);
    const isUnlocked = st.num === 1 || clearedArr.includes(st.num - 1) || isCleared;
    const isCurrent = isUnlocked && !isCleared && (st.num === maxCleared + 1);
    const cls = "fire-stage " + (isCleared ? "cleared" : (isCurrent ? "current" : (isUnlocked ? "" : "locked")));

    let rew = isCleared ? "✅ Ukończono" : "+2 <i class=gold-coin role=img aria-label=złoto></i>";
    if(st.num===FIRE_FORGE_STAGE){
      const label=fireForgeReward(saveData).extra;
      rew+=' · '+label+(saveData.fire16Reward?' (odebrano)':isCleared?' · Odbierz w Skarbcu':'');
    }
    if (st.unlockHero) {
      const hasH = saveData.owned.includes(st.unlockHero);
      rew += ` • ${hasH ? '✅' : '🎁'} ${st.unlockHero}`;
    }

    return `
      <div class="stage-card ${cls}" onclick="${isUnlocked ? `startFireStage(${st.num})` : ''}">
        <div class="st-top">
          <span>${isCleared ? '✅' : (isUnlocked ? '🔥' : '🔒')} Poziom ${st.num}${isCurrent?' · WALCZ':''}</span>
          <span class="st-fmt">5v5</span>
        </div>
        <div class="st-enemies">Wrogowie: ${st.enemies.join(", ")}</div>
        ${st.required?`<div class="st-mod-tag">Straż przednia · ${st.required} · ${fireTeamPick.filter(h=>h.trait===st.required).length}/2</div>`:''}
        ${st.arenaMod ? `<div class="st-mod-tag">${st.arenaMod.name}</div>` : ''}
        <div class="st-reward">${rew}</div>
      </div>`;
  }).join("");
}

function renderFireRoster() {
  const q = document.getElementById("fireSearch").value.toLowerCase().trim();
  const tr = document.getElementById("fireTraitFilter").value;
  const pickedNames = new Set(fireTeamPick.map(h => h.name));

  const ownedHeroes = applySortAndFav(HEROES.filter(h => saveData.owned.includes(h.name) &&
    (!q || h.name.toLowerCase().includes(q) || h.trait.toLowerCase().includes(q) || (h.subs||[]).join(" ").toLowerCase().includes(q)) &&
    (!tr || h.trait === tr)
  ), "fire");

  document.getElementById("fireRosterGrid").innerHTML = ownedHeroes.map(h => {
    const kTxt = (h.subs || []).filter(s => s !== "Brak").join(", ");
    return `
      <div class="r-card ${pickedNames.has(h.name) ? 'picked' : ''}" onclick="toggleFireHero('${h.name.replace(/'/g, "\\'")}')">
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

function toggleFireHero(name) {
  SFX.click();
  const idx = fireTeamPick.findIndex(h => h.name === name);
  if (idx >= 0) {
    fireTeamPick.splice(idx, 1);
  } else {
    if (fireTeamPick.length >= 5) return;
    const h = HERO_BY_NAME[name];
    const cost = fireTeamPick.reduce((s, x) => s + x.cost, 0);
    if (cost + h.cost > 25) {
      alert(`Przekroczono limit 25 pkt! (${cost} + ${h.cost} > 25)`);
      return;
    }
    if(!allowPick(fireTeamPick,h))return;
    fireTeamPick.push(h);
  }
  renderFireCampaign();
}
function removeFireSlot(i) { SFX.click(); fireTeamPick.splice(i, 1); renderFireCampaign(); }
function clearFireTeam() { SFX.click(); fireTeamPick = []; renderFireCampaign(); }

function startFireStage(stageNum) {
  if (!isAllTreesCleared() || !stageOpen(saveData.fireCleared, stageNum, 40)) return;
  if (fireTeamPick.length === 0) {
    alert("Najpierw wybierz drużynę (do 5 posiadanych postaci) powyżej!");
    return;
  }
  const st = getFireStages().find(s => s.num === stageNum);
  if(st?.required&&fireTeamPick.filter(h=>h.trait===st.required).length<2){
    showScreen('fireScreen');
    return alert('Poziom '+stageNum+' wymaga dwóch bohaterów klasy „'+st.required+'”. Zmień skład i spróbuj ponownie.');
  }
  if (!st) return;
  const enemyTeam = st.enemies.map(nm => HERO_BY_NAME[nm]).filter(Boolean);

  currentBattleMode = "fire";
  activeCampaignStage = null;
  activeFireStage = { num: stageNum, stageObj: st };
  launchBattle(fireTeamPick, enemyTeam, `RIANDETTA W OGNIU (Poziom ${stageNum})`, `ELITA WROGA (5v5)`, st.enemyScale, st.arenaMod);
}
