let bossTeamPick = [],bossVersion=0;
function getTodayKey() { return onlineSession?saveData.season.day:periods().day; }
function canPlayBossToday() {
  if (!saveData) return false;
  if (!onlineSession&&saveData.bossUnlimitedByTest) return true;
  return radiLeft(saveData,getTodayKey())>0;
}

function toggleTestUnlimitedBoss() {
  if(onlineSession)return alert("Nieograniczone próby są dostępne na profilu lokalnym.");
  SFX.click();
  if (!saveData) return;
  saveData.bossUnlimitedByTest = !saveData.bossUnlimitedByTest;
  writeSave();
  updateTestBossBtn();
}

function updateTestBossBtn() {
  const b = document.getElementById("btnTestBossUnlim");
  if (!b || !saveData) return;
  const on = !!saveData.bossUnlimitedByTest;
  b.textContent = on ? "🏔️ Nielimitowany Troll Radi: ON" : "🏔️ Nielimitowany Troll Radi: OFF";
  b.classList.toggle("active", on);
}

async function renderBossLeaderboard() {
  const el = document.getElementById("bossLeaderboard");
  if (!el) return;
  let rows = [];
  const version=++bossVersion;
  if(onlineSession){
    try{
      const [ranking,me]=await Promise.all([api('boss'),api('me')]);
      if(version!==bossVersion)return;
      if(me.rev>revision){
        acceptProfile(me);
        renderBossStatus();
      }
      rows=ranking;
    }catch(error){if(version===bossVersion)el.textContent=error.message;return;}
  }
  else {
    const players=Object.entries(getAccounts()).map(([key,acc])=>localPlayer(key,acc));
    const profile=profilesForRanking(players,currentUser);
    rows=players.map(player=>{
      const sv=player.save;
      const dmg = (sv.stats && sv.stats.bestBossDmg) ? sv.stats.bestBossDmg : 0;
      return { profile:profile(player),week:sv.season?.best||0,key:player.username,dmg };
    }).filter(r => r.dmg > 0).sort((a, b) => b.week-a.week||b.dmg-a.dmg);
  }

  bossRows=rows;
  if (!rows.length) {
    el.innerHTML = `<div style="font-size:0.8rem; color:var(--muted); padding:6px 0;">Brak wyników w rankingu. Wejdź do Leża Trolla Radiego, aby ustanowić pierwszy rekord!</div>`;
    return;
  }

  el.innerHTML = `
    <table class="boss-lb-table radi-lb">
      <thead><tr><th style="width:46px;">#</th><th>Gracz</th><th>Tydzień / rekord</th></tr></thead>
      <tbody>
        ${rows.map((r, i) => {
          const medal = i === 0 ? "🥇" : (i === 1 ? "🥈" : (i === 2 ? "🥉" : `#${i + 1}`));
          return `
            <tr class="${r.key === currentUser ? 'me' : ''}">
              <td><strong>${medal}</strong></td>
              <td>${rankName(r.profile,i,"boss")}</td>
              <td><strong style="color:var(--gold);">${r.week.toLocaleString("pl-PL")} / ${r.dmg.toLocaleString('pl-PL')} DMG</strong></td>
            </tr>`;
        }).join("")}
      </tbody>
    </table>`;
}

function renderBossStatus() {
  if (!saveData) return;
  if(!onlineSession)localSeasons();
  const season=saveData.season;
  document.getElementById('radiInfo').textContent='Najlepsza próba tygodnia · '+season.best+' DMG · '+Math.floor(season.best/500)+' złota. Co pełne 500 DMG w Skarbcu pojawi się 1 złoto w poniedziałek o 00:00 w Warszawie.';
  ensureAchievementsData();
  const best = (saveData.stats && saveData.stats.bestBossDmg) || 0;
  document.getElementById("bossRecordBadge").textContent = `Rekord: ${best} DMG`;
  const avail = canPlayBossToday();
  document.getElementById("bossStatusText").textContent = saveData.bossUnlimitedByTest
    ? "🔑 Tryb Testowy: nielimitowane podejścia aktywne!"
    : 'Pozostałe próby dzisiaj · '+radiLeft(saveData,getTodayKey())+' / 2 · odnowienie o 00:00';
  document.getElementById("btnStartBoss").disabled = !avail || bossTeamPick.length === 0;

}

function renderBossScreen() {
  if(!saveData)return;
  bossTeamPick = bossTeamPick.filter(h => saveData.owned.includes(h.name));
  renderBossStatus();
  const bCost = bossTeamPick.reduce((s, h) => s + h.cost, 0);
  document.getElementById("bossCostBadge").textContent = `Koszt: ${bCost} / 25 (${bossTeamPick.length}/5)`;
  document.getElementById("bossSlots").innerHTML = [0,1,2,3,4].map(i => {
    const h = bossTeamPick[i];
    return h
      ? `<div class="slot filled" onclick="removeBossSlot(${i})"><div class="s-name">${h.name}</div><div class="s-meta">${h.trait} • ${h.cost}</div><div class="s-meta" style="color:var(--blue)">${(h.subs||[]).filter(s=>s!=='Brak').join(', ') || '—'}</div></div>`
      : `<div class="slot"><span style="color:var(--muted)">Pusty</span></div>`;
  }).join("");

  const bSyn = calcTeamSynergies(bossTeamPick);
  document.getElementById("bossSynergies").innerHTML = bSyn.tags.length
    ? bSyn.tags.map(t => `<span class="syn-pill ${t.cls}">${t.txt}</span>`).join("")
    : `<span style="font-size:0.72rem; color:var(--muted);">Wybierz do 5 posiadanych postaci na Trolla Radiego.</span>`;

  if(bossTeamPick.some(h=>h.name==='Aio'))document.getElementById('bossSynergies').insertAdjacentHTML('beforeend',
    '<strong style="color:#ffda8c">Z Aio próba kończy się przy 29 500 obrażeń całej drużyny, także bez karty III. Rozpad zadaje do 5 × 100 HP raz na walkę.</strong>');
  renderSavedTeamsBar("boss");
  renderBossRoster();
  renderBossLeaderboard();
}

function renderBossRoster() {
  const q = document.getElementById("bossSearch").value.toLowerCase().trim();
  const tr = document.getElementById("bossTraitFilter").value;
  const pickedNames = new Set(bossTeamPick.map(h => h.name));

  let ownedHeroes = HEROES.filter(h => saveData.owned.includes(h.name) &&
    (!q || h.name.toLowerCase().includes(q) || h.trait.toLowerCase().includes(q) || (h.subs||[]).join(" ").toLowerCase().includes(q)) &&
    (!tr || h.trait === tr)
  );
  ownedHeroes = applySortAndFav(ownedHeroes, "boss");

  document.getElementById("bossRosterGrid").innerHTML = ownedHeroes.map(h => {
    const kTxt = (h.subs || []).filter(s => s !== "Brak").join(", ");
    return `
      <div class="r-card ${pickedNames.has(h.name) ? 'picked' : ''}" onclick="toggleBossHero('${h.name.replace(/'/g, "\\'")}')">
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

function toggleBossHero(name) {
  SFX.click();
  const idx = bossTeamPick.findIndex(h => h.name === name);
  if (idx >= 0) bossTeamPick.splice(idx, 1);
  else {
    if (bossTeamPick.length >= 5) return;
    const h = HERO_BY_NAME[name];
    const cost = bossTeamPick.reduce((s, x) => s + x.cost, 0);
    if (cost + h.cost > 25) { alert(`Przekroczono limit 25 pkt! (${cost} + ${h.cost} > 25)`); return; }
    if(!allowPick(bossTeamPick,h))return;
    bossTeamPick.push(h);
  }
  renderBossScreen();
}
function removeBossSlot(i) { SFX.click(); bossTeamPick.splice(i, 1); renderBossScreen(); }
function clearBossTeam() { SFX.click(); bossTeamPick = []; renderBossScreen(); }

function startBossBattle() {
  if (!canPlayBossToday()) { alert("Obie próby z Trollem Radim zostały już wykorzystane!"); return; }
  if (!bossTeamPick.length) { alert("Wybierz przynajmniej 1 bohatera!"); return; }
  currentBattleMode = "boss";
  activeCampaignStage = null;
  activeFireStage = null;
  launchBattle(bossTeamPick, [TROLL_RADI], "TWOJA DRUŻYNA (10 RUCHÓW / POSTAĆ)", "🏔️ LEŻE TROLLA RADIEGO", 1.0, null);
}
