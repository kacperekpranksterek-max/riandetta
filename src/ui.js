function heroInitials(name) {
  const parts = name.trim().split(/\s+/);
  return parts.length > 1 ? (parts[0][0] + parts[1][0]).toUpperCase() : name.slice(0, 2).toUpperCase();
}
function getImgCandidates(name) { if(name===GOLEM.name)return ['img/golem.jpg']; if(name===HORDA_TORO.name)return ["img/horda-toro.png"]; return ["img/" + encodeURIComponent(name) + (name === "Troll Radi" ? ".jpeg" : ".jpg")]; }
function nextImgExt(img, name, displayMode) {
  const list = getImgCandidates(name);
  const idx = parseInt(img.dataset.extIdx || '0', 10) + 1;
  if (idx < list.length) {
    img.dataset.extIdx = String(idx);
    img.src = list[idx];
  } else {
    img.style.display = 'none';
    if (img.nextElementSibling) img.nextElementSibling.style.display = displayMode;
  }
}
function portraitImgTag(name) {
  const safeName = name.replace(/'/g, "\\'");
  const firstSrc = getImgCandidates(name)[0];
  const init = heroInitials(name);
  return `<img decoding="async" loading="lazy" src="${firstSrc}" data-ext-idx="0" alt="${name}" onerror="nextImgExt(this, '${safeName}', 'flex')"><span class="u-monogram" style="display:none; width:100%; height:100%; align-items:center; justify-content:center;">${init}</span>`;
}
function thumbImgTag(name) {
  const safeName = name.replace(/'/g, "\\'");
  const firstSrc = getImgCandidates(name)[0];
  const init = heroInitials(name);
  return `<img decoding="async" loading="lazy" src="${firstSrc}" data-ext-idx="0" alt="${name}" onerror="nextImgExt(this, '${safeName}', 'inline')"><span style="display:none;">${init}</span>`;
}
function getAvatarPos(sv) {
  const p = (sv && sv.avatarPos) || {};
  return {
    x: typeof p.x === "number" ? p.x : 50,
    y: typeof p.y === "number" ? p.y : 15,
    zoom: typeof p.zoom === "number" ? p.zoom : 100
  };
}
function avatarImgHtml(name, pos, idAttr = "") {
  const safeName = name.replace(/'/g, "\\'");
  const firstSrc = getImgCandidates(name)[0];
  const init = heroInitials(name);
  const p = pos || { x: 50, y: 15, zoom: 100 };
  const st = `width:100%; height:100%; object-fit:cover; object-position:${p.x}% ${p.y}%; transform:scale(${(p.zoom || 100) / 100}); transform-origin:${p.x}% ${p.y}%;`;
  return `<img ${idAttr ? `id="${idAttr}"` : ""} src="${firstSrc}" data-ext-idx="0" alt="${name}" style="${st}" onerror="nextImgExt(this, '${safeName}', 'inline')"><span style="display:none;">${init}</span>`;
}
function updateTopBar() {
  if (!saveData) return;
  document.getElementById("goldBadge").textContent = `🪙 ${saveData.gold} Złota`;
  document.getElementById("shopGold").textContent = `${saveData.gold} 🪙`;
  const ub = document.getElementById("userBadge");
  if (ub && currentUser) {
    const disp = escapeHtml(currentDisplayName);
    const av = saveData.avatarHero;
    const ttl = saveData.activeTitle ? ` • ${saveData.activeTitle}` : "";
    ub.innerHTML = av
      ? `<span class="user-av-mini ring-${saveData.frame}">${framedPortrait(saveData.frame,avatarImgHtml(av, getAvatarPos(saveData)))}</span><span>${disp}${ttl}</span>`
      : `👤 ${disp}${ttl}`;
  }
  document.getElementById('navShop').classList.toggle('daily-ready',chestPrice(saveData,getTodayKey())===1);
  updateCalendarDot();
  updateAchDot();
  drawTreasury();
}
// === NAWIGACJA ===
let currentBattleMode = "campaign";
let activeCampaignStage = null;

function toggleNavigation(open=!document.getElementById('mainNav').classList.contains('expanded')){
  document.getElementById('mainNav').classList.toggle('expanded',open);
  document.getElementById('navToggle').setAttribute('aria-expanded',String(open));
}
function showScreen(id) {
  if(id==='setupScreen'&&(!canDevelop()||!document.getElementById(id)))return;
  closeArchive();
  toggleNavigation(false);
  if(id!=="battleScreen") stopBattle();
  if(pvpRoomCode && !["battleScreen","pvpLiveScreen"].includes(id))leavePvpRoom();
  window.scrollTo(0,0);
  SFX.click();
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  document.getElementById(id).classList.add("active");

  const inBattle = (id === "battleScreen");
  if(inBattle)refreshSpeed();
  const finale=inBattle&&currentBattleMode==='circle'&&circleStage?.num===10;
  document.getElementById('battleScreen').classList.toggle('dragon-finale',finale);
  const seals=inBattle&&currentBattleMode==='conclave'&&conclaveStage?.num===10;
  document.getElementById('battleScreen').classList.toggle('conclave-finale',seals);
  document.getElementById('navConclave').classList.toggle('active',id==='conclaveScreen');
  if(id==='conclaveScreen')renderConclave();
  document.getElementById('navArchive').classList.toggle('active',id==='archiveScreen');
  if(id==='archiveScreen')renderArchive();
  setMusicMode(inBattle?(finale||seals||['boss','arena','pvp_live'].includes(currentBattleMode)?'featured':'battle'):['guildScreen','forgeScreen'].includes(id)?'guild':'menu');
  document.getElementById('navCircle').classList.toggle('active',id==='circleScreen');
  if(id==='circleScreen')renderCircle();
  document.getElementById("mainNav").style.display = inBattle ? "none" : "flex";
  document.getElementById("battleControls").style.display = inBattle ? "flex" : "none";

  document.getElementById("navCampaign").classList.toggle("active", id === "campaignScreen");
  document.getElementById("navFire").classList.toggle("active", id === "fireScreen");
  const nb = document.getElementById("navBoss");
  if (nb) nb.classList.toggle("active", id === "bossScreen");
  const na = document.getElementById("navArena");
  if (na) na.classList.toggle("active", id === "arenaScreen" || id === "archiveScreen");
  const np = document.getElementById("navPvpLive");
  if (np) np.classList.toggle("active", id === "pvpLiveScreen");
  document.getElementById("navCollection").classList.toggle("active", id === "collectionScreen");
  document.getElementById("navShop").classList.toggle("active", id === "shopScreen");
  document.getElementById("navTest").classList.toggle("active", id === "setupScreen");

  const nav=document.getElementById('mainNav');
  const current=nav.querySelector('button.active[id^=nav]');
  if(current)nav.scrollLeft=Math.max(0,current.offsetLeft-nav.offsetLeft-16);
  if (id === "campaignScreen") renderCampaign();
  if (id === "fireScreen") renderFireCampaign();
  for(const [tab,nav] of [['guildScreen','navGuild'],['forgeScreen','navForge']])document.getElementById(nav).classList.toggle('active',id===tab);
  if(id==='guildScreen')refreshGuild();
  if(id==='forgeScreen')renderForge();
  if (id === "bossScreen") renderBossScreen();
  if (id === "arenaScreen") renderArenaScreen();
  if (id === "pvpLiveScreen") renderPvpLiveScreen();
  if (id === "collectionScreen") collectionTab(!document.getElementById('treasuryPane').hidden?'treasury':!document.getElementById('itemsPane').hidden);
  if (id === "shopScreen"){renderShop();refreshChestPrice();}
  if (id === "setupScreen") { renderSetup(); renderAdminUsers(); updateTestBossBtn(); renderTestXevikPanel(); }
}

const favFilterState = { col: false, fire: false, sand: false, boss: false };

function ensureFavoritesData() {
  if (!saveData) return;
  if (!Array.isArray(saveData.favorites)) saveData.favorites = [];
}

function isFavorite(name) {
  if (!saveData || !Array.isArray(saveData.favorites)) return false;
  return saveData.favorites.includes(name);
}

function toggleFavorite(name, ev) {
  if (ev) ev.stopPropagation();
  SFX.click();
  if (!saveData) return;
  ensureFavoritesData();
  const idx = saveData.favorites.indexOf(name);
  if (idx >= 0) saveData.favorites.splice(idx, 1);
  else saveData.favorites.push(name);
  writeSave();
  const act = document.querySelector(".screen.active");
  if (act) {
    if (act.id === "collectionScreen") renderCollection();
    else if (act.id === "fireScreen") renderFireRoster();
    else if (act.id === "bossScreen") renderBossRoster();
    else if (act.id === "setupScreen") renderRoster();
  }
}

function toggleFavFilter(scope) {
  SFX.click();
  favFilterState[scope] = !favFilterState[scope];
  const btn = document.getElementById(scope + "FavBtn");
  if (btn) btn.classList.toggle("active", favFilterState[scope]);
  if (scope === "col") renderCollection();
  else if (scope === "fire") renderFireRoster();
  else if (scope === "boss") renderBossRoster();
  else if (scope === "sand") renderRoster();
}

function applySortAndFav(list, scope) {
  let out = [...list];
  if (favFilterState[scope]) out = out.filter(h => isFavorite(h.name));
  const sortEl = document.getElementById(scope + "Sort");
  const mode = sortEl ? sortEl.value : "default";
  const [stat,order]=mode.split('_');
  if(['atk','hp','init'].includes(stat)){
    const value=h=>getEffectiveHeroStats(h)[stat];
    return out.sort((a,b)=>(order==='asc'?1:-1)*(value(a)-value(b))||a.name.localeCompare(b.name,'pl'));
  }
  out.sort((a, b) => {
    const fa = isFavorite(a.name) ? 0 : 1;
    const fb = isFavorite(b.name) ? 0 : 1;
    if (fa !== fb) return fa - fb;
    if (mode === "az") return a.name.localeCompare(b.name, "pl");
    if (mode === "za") return b.name.localeCompare(a.name, "pl");
    if (mode === "cost_asc") return a.cost - b.cost || a.name.localeCompare(b.name, "pl");
    if (mode === "cost_desc") return b.cost - a.cost || a.name.localeCompare(b.name, "pl");
    return a.id - b.id;
  });
  return out;
}

function favBtnHtml(name) {
  const fav = isFavorite(name);
  const safe = name.replace(/'/g, "\\'");
  return `<button class="fav-btn ${fav ? 'is-fav' : ''}" onclick="toggleFavorite('${safe}', event)" title="${fav ? 'Usuń z ulubionych' : 'Dodaj do ulubionych'}">${fav ? '★' : '☆'}</button>`;
}

// === PROFIL GRACZA (AWATAR I TYTUŁY) ===
function openProfileModal() {
  SFX.click();
  if (!saveData) return;
  ensureAchievementsData();
  ensureCalendarData();
  const disp = escapeHtml(currentDisplayName);
  const titles = ACHIEVEMENTS.filter(a => saveData.claimedAch.includes(a.id)).map(a => a.title);
  const ownedList = HEROES.filter(h => saveData.owned.includes(h.name));
  const bestBoss = (saveData.stats && saveData.stats.bestBossDmg) || 0;
  const avPos = getAvatarPos(saveData);

  const posControls = saveData.avatarHero ? `
    <div class="av-pos-box">
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <span style="color:var(--gold); font-weight:800;">🎯 Kadrowanie awatara (przeciągnij kółko lub użyj suwaków)</span>
        <button class="btn-sm" style="padding:2px 7px; font-size:0.7rem;" onclick="resetAvatarPos()">Reset</button>
      </div>
      <div class="av-pos-row">
        <label>Lewo / Prawo</label>
        <input type="range" id="avPosX" min="0" max="100" value="${avPos.x}" oninput="updateAvatarPos()">
        <span id="avPosXVal" style="width:32px; text-align:right; color:#fff;">${avPos.x}%</span>
      </div>
      <div class="av-pos-row">
        <label>Góra / Dół</label>
        <input type="range" id="avPosY" min="0" max="100" value="${avPos.y}" oninput="updateAvatarPos()">
        <span id="avPosYVal" style="width:32px; text-align:right; color:#fff;">${avPos.y}%</span>
      </div>
      <div class="av-pos-row">
        <label>Przybliżenie</label>
        <input type="range" id="avPosZoom" min="100" max="400" value="${avPos.zoom}" oninput="updateAvatarPos()">
        <span id="avPosZoomVal" style="width:36px; text-align:right; color:#fff;">${avPos.zoom}%</span>
      </div>
    </div>` : "";

  document.getElementById("profileBody").innerHTML = `
    <div style="display:flex; gap:12px; align-items:center; background:rgba(7,10,18,0.75); border:1px solid var(--border); border-radius:10px; padding:10px; margin-bottom:10px;">
      <div class="prof-av-preview ring-${saveData.frame}" id="profAvPreview" title="Przeciągnij, aby przesunąć obrazek">
        ${framedPortrait(saveData.frame,saveData.avatarHero ? avatarImgHtml(saveData.avatarHero, avPos, "profAvImg") : '<span style="font-size:1.8rem;">👤</span>')}
      </div>
      <div style="flex:1;">
        <div style="font-weight:900; font-size:1.1rem; color:#fff;">${disp}</div>
        <div style="font-size:0.78rem; color:var(--gold); font-weight:800;">${saveData.activeTitle || 'Brak wybranego tytułu'}</div>
        <div style="font-size:0.72rem; color:var(--muted); margin-top:3px;">
          🃏 ${saveData.owned.length}/${HEROES.length} • <span title="Liczba osiągnięć z odebraną nagrodą spośród wszystkich osiągnięć">🏆 Odebrane osiągnięcia ${saveData.claimedAch.length}/${ACHIEVEMENTS.length}</span> • 🏔️ Rekord Radiego: ${bestBoss} DMG
        </div>
      </div>
    </div>
    ${posControls}
    ${frameOptions()}

    <div class="hm-section-title" style="margin-bottom:6px;">Wybierz Tytuł (z odebranych osiągnięć)</div>
    <select onchange="setProfileTitle(this.value)" style="margin-bottom:10px;">
      <option value="">-- Brak tytułu --</option>
      ${titles.map(t => `<option value="${t}" ${saveData.activeTitle === t ? 'selected' : ''}>${t}</option>`).join("")}
    </select>

    <div class="hm-section-title" style="margin-bottom:6px;">Wybierz Awatar (posiadani bohaterowie)</div>
    <div class="prof-av-grid">
      ${ownedList.map(h => `
        <div class="prof-av-item ${saveData.avatarHero === h.name ? 'sel' : ''}" onclick="setProfileAvatar('${h.name.replace(/'/g, "\\'")}')" title="${h.name}">
          ${thumbImgTag(h.name)}
        </div>`).join("")}
    </div>
  `;
  if (saveData.avatarHero) bindAvatarDrag();
  document.getElementById("profileOverlay").classList.add("show");
}

let dragController;
function bindAvatarDrag() {
  const box = document.getElementById("profAvPreview");
  dragController?.abort(); if (!box) return;
  dragController = new AbortController(); const {signal} = dragController;
  let dragging = false, startX = 0, startY = 0, baseX = 50, baseY = 15;
  const onDown = (e) => {
    dragging = true;
    const pt = e.touches ? e.touches[0] : e;
    startX = pt.clientX; startY = pt.clientY;
    const p = getAvatarPos(saveData);
    baseX = p.x; baseY = p.y;
  };
  const onMove = (e) => {
    if (!dragging) return;
    const pt = e.touches ? e.touches[0] : e;
    const dx = pt.clientX - startX;
    const dy = pt.clientY - startY;
    const nx = Math.max(0, Math.min(100, Math.round(baseX - dx * 0.8)));
    const ny = Math.max(0, Math.min(100, Math.round(baseY - dy * 0.8)));
    const ix = document.getElementById("avPosX");
    const iy = document.getElementById("avPosY");
    if (ix && iy) { ix.value = nx; iy.value = ny; updateAvatarPos(); }
  };
  const onUp = () => { dragging = false; };
  box.onmousedown = onDown;
  box.ontouchstart = onDown;
  window.addEventListener("mousemove", onMove, { signal });
  window.addEventListener("touchmove", onMove, { passive: true, signal });
  window.addEventListener("mouseup", onUp, { signal });
  window.addEventListener("touchend", onUp, { signal });
}

let avatarTimer;
function flushAvatar(){
  if(!avatarTimer)return;
  clearTimeout(avatarTimer);avatarTimer=null;
  writeSave();
}
window.addEventListener('pagehide',flushAvatar);
function updateAvatarPos() {
  if (!saveData || !saveData.avatarHero) return;
  const x = parseInt(document.getElementById("avPosX").value, 10);
  const y = parseInt(document.getElementById("avPosY").value, 10);
  const zoom = parseInt(document.getElementById("avPosZoom").value, 10);
  saveData.avatarPos = { x, y, zoom };
  const img = document.getElementById("profAvImg");
  if (img) {
    img.style.objectPosition = `${x}% ${y}%`;
    img.style.transform = `scale(${zoom / 100})`;
    img.style.transformOrigin = `${x}% ${y}%`;
  }
  const xv = document.getElementById("avPosXVal"); if (xv) xv.textContent = x + "%";
  const yv = document.getElementById("avPosYVal"); if (yv) yv.textContent = y + "%";
  const zv = document.getElementById("avPosZoomVal"); if (zv) zv.textContent = zoom + "%";
  clearTimeout(avatarTimer);avatarTimer=setTimeout(flushAvatar,250);
}

function resetAvatarPos() {
  SFX.click();
  if (!saveData) return;
  saveData.avatarPos = { x: 50, y: 15, zoom: 100 };
  writeSave();
  openProfileModal();
}

function closeProfileModal() {
  flushAvatar();
  dragController?.abort();
  SFX.click();
  document.getElementById("profileOverlay").classList.remove("show");
}
function setProfileAvatar(name) {
  if(!saveData.owned.includes(name))return;
  SFX.click();
  saveData.avatarHero = name;
  saveData.avatarPos = { x: 50, y: 15, zoom: 100 };
  writeSave();
  openProfileModal();
}
function setProfileTitle(title) {
  if(title&&!ACHIEVEMENTS.some(a=>a.title===title&&saveData.claimedAch.includes(a.id)))return;
  SFX.click();
  saveData.activeTitle = title || "";
  writeSave();
  openProfileModal();
}

// === ŚCIĄGAWKA MECHANIK (?) ===
function openGuideModal() {
  SFX.click();
  document.getElementById("guideOverlay").classList.add("show");
}
function closeGuideModal() {
  SFX.click();
  document.getElementById("guideOverlay").classList.remove("show");
}

// === BANER POWIADOMIENIA O OSIĄGNIĘCIU ===
let achBannerTimer = null;
function showAchBanner(title) {
  const el = document.getElementById("achBanner");
  if (!el) return;
  el.textContent = `🏆 Osiągnięcie gotowe: ${title}!`;
  el.classList.add("show");
  clearTimeout(achBannerTimer);
  achBannerTimer = setTimeout(() => el.classList.remove("show"), 3200);
}

// === TRYB DZIENNY: LEŻE TROLLA RADIEGO ===
// === PODGLĄD KARTY BOHATERA I SYNERGII ===
function getHeroSynergyNotes(h) {
  const notes = [];
  if(h.openingGuard)notes.push(`Przysięga przed starciem. Do pierwszej tury Christopher przejmuje ${h.openingGuard}% obrażeń w HP najsłabszego innego sojusznika.`);
  if(h.openingIntercept)notes.push(`Warta. Do pierwszej tury Fineomir przejmuje ${h.openingIntercept}% obrażeń obszarowych w HP wymierzonych w sojuszników.`);
  if(h.name===GOLEM.name)return ['+20% obrażeń od Ziem Zakazanych, Łowców i Paladynów'];
  if(h.name===HORDA_TORO.name)return ["Wyprawa gildii · kradzież życia 5%"];
  if(h.trait==="Boss")return ["Troll Radi · dwie próby dziennie"];
  if (h.name === "Hector") notes.push("⚔️ <strong>Z Gapisonem:</strong> Złoty Sojusz (+4% ATK i +3% Inicjatywy dla drużyny).");
  if (h.name === "Gapison") notes.push("⚔️ <strong>Z Hectorem:</strong> Złoty Sojusz (+4% ATK i +3% Inicjatywy dla drużyny).");
  if (h.name === "Scorpio") notes.push("🌑 <strong>Z Pervemalem:</strong> Zaćmienie Mroku (+4% ATK dla drużyny).");
  if (h.name === "Pervemal") notes.push("🌑 <strong>Ze Scorpio:</strong> Zaćmienie Mroku (+4% ATK dla drużyny).");
  if (h.name === "Kaladir") notes.push("🏹 <strong>Z Dianą:</strong> Strzały Forestilles (+3% ATK i +2% Inicjatywy).");
  if (h.name === "Diana") notes.push("🏹 <strong>Z Kaladirem:</strong> Strzały Forestilles (+3% ATK i +2% Inicjatywy).");
  if (h.name === "Celestin" || h.name === "Elchanon") notes.push("✨ <strong>Celestin + Elchanon:</strong> Światło Doriusa (+4% HP dla drużyny).");
  if (["Oceanos II", "Inferno", "Oxygen", "Adamant"].includes(h.name)) notes.push("🌊🔥💨🪨 <strong>Cztery Żywioły (4/4):</strong> +4% ATK/HP i +2% Inicjatywy dla drużyny.");
  if (["Quebor", "Atomus", "Gonzales"].includes(h.name)) notes.push("👑 <strong>Trio Korony (3/3):</strong> +3% ATK/HP oraz wyższy limit aur drużynowych.");
  if (h.name === "Hector" || h.name === "Scorpio") notes.push("🔮 <strong>Kotwica Pentamaga:</strong> +1% HP i ATK dla drużyny z jednym Pentamagiem. Fuzja dwóch Pentamagów zastępuje Kotwicę karą 5% do HP i ATK.");
  if (h.name === "Vax Rurr") notes.push("🩸 <strong>Aura Wodza:</strong> +2% ATK/HP/Init dla wszystkich sojuszników z Ziem Zakazanych.");
  if (h.name === "Sentinelus") notes.push("🛡️ <strong>Bastion Konklawe:</strong> +6% HP dla całej drużyny.");
  if (h.name === "Terra") notes.push("🪨 <strong>Osłona Ziemi:</strong> +4% HP dla całej drużyny.");
  if (h.name === "Atomus") notes.push("⚡ <strong>Złota Korona:</strong> +5% ATK dla całej drużyny.");
  if (h.name === "Dorian") notes.push("☀️ <strong>Wezwanie Paladyna:</strong> +5% ATK dla całej drużyny.");
  if (h.name === "Everell") notes.push("🗡️ <strong>Mistrz Ostrzy:</strong> +6% ATK dla całej drużyny.");
  const subs = (h.subs || []).filter(s => s && s !== "Brak");
  if (subs.length) {
    notes.push(`🏰 <strong>Królestwo / Frakcja (${subs.join(", ")}):</strong> od 2 do 5 kart tej samej frakcji daje od +1.5% do +6% HP i ATK.`);
  }
  if(h.trait!=="Pentamag")notes.push(`🃏 <strong>Mono Trait (${h.trait} 5/5):</strong> +2% HP/ATK dla pełnego składu tego samego Traitu.`);
  return notes;
}

function storyMarkup(hero,inspected=null){
  return ALL_STORIES.filter(c=>c.hero===hero.name).map(card=>storyVolume(hero,card,inspected)).join('');
}
function storyVolume(hero,card,inspected){
  const owned=saveData?.historyCards?.[hero.name]||[];
  if(!card)return owned.length?'<p>Posiadane numery kart: '+owned.join(', ')+'.</p>':'';
  const has=owned.includes(card.number);
  const screen=document.querySelector('.screen.active')?.id;
  const byScreen={campaignScreen:()=>getCampaignTeam(saveData.activeTree),fireScreen:()=>fireTeamPick,
    conclaveScreen:()=>conclaveTeam,circleScreen:()=>circleTeam,
    guildScreen:()=>toroTeam,bossScreen:()=>bossTeamPick,arenaScreen:()=>arenaTeamPick,pvpLiveScreen:()=>pvpTeamPick,setupScreen:()=>allyPick};
  const selected=saveData&&byScreen[screen]?.()||[];
  const synergy=calcTeamSynergies(selected);
  const team=selected.map(h=>({...h,init:Math.round(getEffectiveHeroStats(h).init*synergy.initMult*
    (synergy.hasVax&&h.trait==='Ziemie Zakazane'?1.02:1))}));
  const unit=team.find(h=>h.name===hero.name);
  const live=inspected||battle?.units.find(u=>u.name===hero.name&&u.side===(pvpRole==='guest'?'enemy':'ally'));
  let active='Dodaj bohatera do składu, aby sprawdzić warunek.';
  if(live)active=live.stories.includes(card.id)?'Aktywna w tej walce.':'Efekt nieaktywny w tej walce.';
  else if(unit&&card.condition.enemy)active='Warunek zależy od przeciwnika w walce.';
  else if(unit||!Object.keys(card.condition).length){
    active=storyCondition(card,Object.assign(unit||{...hero},{decorated:saveData?.pollen?.includes(hero.name)}),team,[],cleanPoints(saveData?.xevikUpgrades?.[hero.name]),owned)?
      'Warunek spełniony.':'Warunek niespełniony w aktualnym składzie.';
  }
  const legacy=owned.filter(n=>n===3&&card.number===2&&!THIRD_CARDS.some(c=>c.hero===hero.name));
  return '<article class="story-card"><div class="story-cover">'+portraitImgTag(hero.name)+'</div><div>'+
    '<strong class="story-heading">'+escapeHtml(hero.name)+' · '+'I'.repeat(card.number)+' Karta Historii</strong>'+
    '<p>'+escapeHtml(card.lore)+'</p><p><strong>'+escapeHtml(describeStory(card))+'</strong></p>'+
    '<p>'+escapeHtml(card.unlock.replace(/\.$/,''))+'.</p><p>'+(inspected?'':has?'Posiadasz kartę. ':'Karta nieodblokowana. ')+escapeHtml(active)+'</p>'+
    (legacy.length?'<p>Zachowane numery III: '+legacy.join(', ')+'.</p>':'')+'</div></article>';
}

function jumpHeroPanel(selector){
  const body=document.getElementById('heroModalBody');
  const panel=body.querySelector(selector);
  if(!panel)return;
  const modal=body.parentElement;
  const nav=body.querySelector('.hero-jumps');
  modal.scrollTop+=panel.getBoundingClientRect().top-modal.getBoundingClientRect().top-(nav?.offsetHeight||0)-10;
}
function refreshHeroSheet(){
  const body=document.getElementById("heroModalBody");
  if(document.getElementById('collectionScreen').classList.contains('active'))renderCollection();
  if(!battle&&body.closest('.show')&&body.dataset.hero){
    const y=body.parentElement.scrollTop;
    openHeroModal(body.dataset.hero);
    body.parentElement.scrollTop=y;
  }
  if(document.getElementById("imgZoomOverlay").classList.contains("show")){
    const key=document.getElementById("imgZoomEl").dataset.hero;
    if(key)openImgZoom(document.getElementById("imgZoomEl").parentElement,key);
  }
}
function openHeroModal(name,inspected=null,newVolume=0) {
  SFX.click();
  const base = name===GOLEM.name?GOLEM:name===HORDA_TORO.name?HORDA_TORO:name===TROLL_RADI.name?TROLL_RADI:HERO_BY_NAME[name];
  if (!base) return;
  const h=inspected?{...base,...inspected,id:base.id,hp:inspected.maxHp}:{...base,...getEffectiveHeroStats(base)};
  const owned = saveData && saveData.owned.includes(h.name);
  const subs = (h.subs || []).filter(s => s && s !== "Brak");
  const synNotes = getHeroSynergyNotes(h);

  const ultimate=h.ult&&skillDetails(h,"ult"),special=h.special&&skillDetails(h,"special");
  const unlockUlt=THIRD_CARDS.find(c=>c.hero===name&&c.effect.slot==='ult'&&!base.ult);
  const ultHtml = h.ult
    ? `<div class="hm-skill ult">
         <div class="hm-sk-hdr"><span>⚡ Ult: ${ultimate.name}</span><span style="color:var(--purple);">CD ${h.ult.cd}</span></div>
         <div class="hm-sk-desc">${escapeHtml(ultimate.desc)}</div>
       </div>`
    : base.trait==='Boss'?'':`<div class="hm-skill basic" style="opacity:0.65;">
         <div class="hm-sk-hdr"><span>⚡ Ult</span><span>${unlockUlt?'III Karta Historii':'Brak'}</span></div>
         <div class="hm-sk-desc">${unlockUlt?escapeHtml(unlockUlt.effect.skill.name+' · '+unlockUlt.unlock):'Bohater nie ma umiejętności Ultimate.'}</div>
       </div>`;

  const modalBody=document.getElementById('heroModalBody');
  modalBody.dataset.hero=name;
  modalBody.innerHTML = `
    ${!battle&&!inspected?`<nav class="hero-jumps" aria-label="Sekcje bohatera">
     ${owned?`<button onclick="jumpHeroPanel('.workshop')">Xeviki</button>
     <button onclick="jumpHeroPanel('.hero-gear')">Zioła i sprzęt</button>`:''}
     <button onclick="jumpHeroPanel('.hero-abilities')">Zdolności</button>
     <button onclick="jumpHeroPanel('.story-card')">Karty</button>
     <button onclick="closeHeroModal()" aria-label="Zamknij kartę bohatera">×</button></nav>`:''}
    ${newVolume?'<div class="story-reveal"><small>NOWA KARTA · TOM '+'I'.repeat(newVolume)+'</small>'+storyVolume(h,ALL_STORIES.find(c=>c.hero===name&&c.number===newVolume))+'</div>':''}
    <div class="hm-top${saveData?.gilded?.includes(h.name)?' gilded':''}">
      <div class="hm-portrait${saveData?.pollen?.includes(h.name)?' pollen':''}" title="Kliknij, aby powiększyć" onclick="openImgZoom(this, '${h.name.replace(/'/g, "\\'")}')">${portraitImgTag(h.name)}${royalFoil(saveData?.gilded?.includes(h.name))}</div>
      <div class="hm-meta">
        <div class="hm-name">
          <span>${h.name}</span>
          <span class="u-cost" style="font-size:0.85rem;">Koszt ${h.cost}</span>
        </div>
        <div class="hm-tags">
          <span class="syn-pill blue">${h.trait}</span>
          ${subs.map(s => `<span class="syn-pill">${s}</span>`).join("")}
          <span class="syn-pill" style="border-color:${owned ? 'var(--green)' : 'var(--red)'}; color:${owned ? 'var(--green)' : 'var(--red)'};">${owned ? '✅ W kolekcji' : '🔒 Zablokowany'}</span>
        </div>
        <div class="hm-stats-grid">
          <div>❤️ HP: <strong>${h.hp}</strong></div>
          <div>⚔️ ATK: <strong>${h.atk}</strong></div>
          <div>🛡️ DEF: <strong>${h.def}</strong></div>
          <div>⚡ INIT: <strong>${h.init}</strong></div>
          <div>💥 Kryt: <strong>${Math.round((h.crt||0.12)*100)}%</strong></div>
          <div>💨 Unik (maks. ${Math.round(ENG.evdCap*100)}%): <strong>${Math.round((h.evd||0)*100)}%</strong></div>
          ${h.prc ? `<div>🎯 Przebicie: <strong>${Math.round(h.prc*100)}%</strong></div>` : ''}
          ${h.ls ? `<div>🩸 Lifesteal: <strong>${Math.round(h.ls*100)}%</strong></div>` : ''}
          ${h.flank ? `<div>🗡️ Flanka: <strong>${Math.round(h.flank*100)}%</strong></div>` : ''}
          ${h.cnt ? `<div>↩️ Kontra: <strong>${Math.round(h.cnt*100)}%</strong></div>` : ''}
        </div>
      </div>
    </div>

    ${owned&&!battle&&!inspected?'<section class="workshop">'+heroUpgrades(base)+heroGear(h)+'</section>':''}
    ${inspected&&h.stories?.length?'<aside class="story-summary"><b>Aktywne Karty Historii</b>'+storyBenefits(h).map(line=>'<p>'+escapeHtml(line)+'</p>').join('')+'</aside>':''}
    <div class="hm-section-title hero-abilities">Umiejętności ${!battle?'<button type="button" class="btn-sm" id="showSkillDemo" onclick="openSkillDemo('+h.id+')">▶ Zobacz efekty</button>':''}</div>
    <div class="hm-skill basic">
      <div class="hm-sk-hdr"><span>🗡️ Basic: ${skillDetails(h,"basic").name}</span><span style="color:var(--muted);">CD 0</span></div>
      <div class="hm-sk-desc">${h.basic.desc}</div>
    </div>
    ${special?`<div class="hm-skill">
      <div class="hm-sk-hdr"><span>✨ Special: ${special.name}</span><span style="color:var(--blue);">CD ${h.special.cd}</span></div>
      <div class="hm-sk-desc">${escapeHtml(special.desc)}</div>
    </div>` : ''}
    ${ultHtml}
    ${!battle&&saveData&&base.trait!=="Boss"?'<button type="button" class="btn-sm dry-button" onclick="openForecast(\'solo\','+h.id+')">Statystyki · solo</button>':''}
    ${ALL_STORIES.filter(c=>c.hero===name&&c.number!==newVolume).map(c=>storyVolume(h,c,inspected)).join("")}

    <div class="hm-section-title">Synergie i powiązania</div>
    <div class="hm-syn-list">
      ${synNotes.map(n => `<div class="hm-syn-item">${n}</div>`).join("")}
    </div>
  `;
  document.getElementById("heroModalOverlay").classList.add("show");
  modalBody.parentElement.scrollTop=0;
}

function closeHeroModal() {
  SFX.click();
  document.getElementById("heroModalOverlay").classList.remove("show");
  if(document.getElementById('conclaveScreen').classList.contains('active'))renderConclave();
}


// === OPISY EFEKTÓW (KLIKALNE STATUSY W WALCE) ===

// === POWIĘKSZANIE PORTRETU W KOLEKCJI + PANEL ULEPSZEŃ (XEVIK) ===
function openImgZoom(containerEl, heroName) {
  const img = containerEl.querySelector("img");
  if (!img || img.style.display === "none") return;
  SFX.click();
  const h = HERO_BY_NAME[heroName];
  document.getElementById("imgZoomEl").src = img.src;
  document.getElementById("imgZoomCaption").textContent = h ? `${h.name} (${h.trait})` : heroName;

  if(!h){document.getElementById("zoomUpgPanel").replaceChildren();document.getElementById("zoomHistPanel").replaceChildren();}
  if (h) {
    ensureCalendarData();
    document.getElementById("zoomHistPanel").innerHTML=storyMarkup(h);
    document.getElementById("zoomUpgPanel").innerHTML=battle?'':heroUpgrades(h);
  }
  document.getElementById('imgZoomEl').dataset.hero=heroName;
  document.getElementById('imgZoomOverlay').classList.add('show');
}
function heroUpgrades(h){
    if (!saveData.xevikUpgrades) saveData.xevikUpgrades = {};
    const upg = Object.assign({ hp: 0, atk: 0, def: 0, init: 0, crt: 0, evd: 0, prc: 0 }, saveData.xevikUpgrades[h.name] || {});
    const spent = upg.hp + upg.atk + upg.def + upg.init + upg.crt + upg.evd + upg.prc;
    const xeviks = (saveData && saveData.items && saveData.items.xevik) ? saveData.items.xevik : 0;
    const stats = getEffectiveHeroStats(h);
    const rows = [
      { key: "hp",   lbl: "❤️ HP",        val: stats.hp,   pts: upg.hp,   cap: 7 },
      { key: "atk",  lbl: "⚔️ ATK",       val: stats.atk,  pts: upg.atk,  cap: 7 },
      { key: "def",  lbl: "🛡️ DEF",       val: stats.def,  pts: upg.def,  cap: 7 },
      { key: "init", lbl: "⚡ INIT",      val: stats.init, pts: upg.init, cap: 7 },
      { key: "crt",  lbl: "💥 Kryt",      val: Math.round(stats.crt * 100) + "%", pts: upg.crt, cap: 7 },
      { key: "evd",  lbl: "💨 Unik",      val: Math.round(stats.evd * 100) + "%", pts: upg.evd, cap: 7 },
      { key: "prc",  lbl: "🎯 Przebicie", val: Math.round(stats.prc * 100) + "%", pts: upg.prc, cap: 7 }
    ];
    const safeHero = h.name.replace(/'/g, "\\'");
    return `
      <div class="zoom-upg-title">
        <span>Rozwój · Xeviki</span>
        <span style="font-size:0.78rem; color:var(--gold);">${spent} / 21 pkt</span>
      </div>
      <div style="font-size:0.76rem; color:var(--muted); display:flex; justify-content:space-between;">
        <span>Koszt: <strong>1 pkt = 1 Xevik</strong></span>
        <span>Posiadasz: <strong style="color:var(--gold);">${xeviks} 🍑</strong></span>
      </div>
      <div class="upgrade-list">${rows.map(r => {
        const canAdd = saveData.owned.includes(h.name) && xeviks > 0 && spent < 21 && r.pts < r.cap;
        return `
        <div class="zoom-upg-row">
          <span>${r.lbl}: <strong style="color:#fff;">${r.val}</strong> <span style="font-size:0.7rem; color:var(--muted);">(${r.pts}/${r.cap})</span></span>
          <button class="zoom-upg-btn" ${canAdd ? 'style="background:linear-gradient(180deg,#fcd34d,#d97706);color:#0f172a;border-color:#fef08a;cursor:pointer;opacity:1;"' : 'disabled'} onclick="applyXevikUpgrade('${safeHero}', '${r.key}')">+1</button>
        </div>`;
      }).join("")}</div>
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-top:2px;">
        <span style="font-size:0.7rem; color:var(--muted);">Bonusy działają w kampanii i walkach.</span>
        <button class="btn-sm" ${spent > 0 && (saveData.gold || 0) >= 20 ? '' : 'disabled'} onclick="refundXevikUpgrades('${safeHero}')" title="Koszt resetu: 20 🪙 Złota">↩️ Reset (20 🪙)</button>
      </div>
    `;
}

function closeImgZoom() {
  SFX.click();
  document.getElementById("imgZoomOverlay").classList.remove("show");
}

// === KALENDARZ CODZIENNYCH NAGRÓD (7 DNI, CO 24H + XEVIK) ===
const XEVIK_SVG = `<svg width="34" height="34" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="xevGrad" cx="38%" cy="32%" r="65%">
      <stop offset="0%" stop-color="#fef08a"/>
      <stop offset="50%" stop-color="#f59e0b"/>
      <stop offset="85%" stop-color="#fb7185"/>
      <stop offset="100%" stop-color="#b45309"/>
    </radialGradient>
  </defs>
  <path d="M32 16 C22 10, 10 20, 12 36 C14 50, 24 58, 32 56 C40 58, 50 50, 52 36 C54 20, 42 10, 32 16 Z" fill="url(#xevGrad)" stroke="#fef08a" stroke-width="2"/>
  <path d="M32 17 C33 10, 38 6, 44 7 C42 13, 37 16, 32 17 Z" fill="#4ade80" stroke="#15803d" stroke-width="1.5"/>
  <path d="M32 17 Q30 11 27 8" stroke="#78350f" stroke-width="2.5" fill="none" stroke-linecap="round"/>
  <ellipse cx="23" cy="27" rx="4" ry="7" fill="rgba(255,255,255,0.45)" transform="rotate(-20 23 27)"/>
</svg>`;

for(const event of ['selectstart','dragstart','contextmenu']){
 document.addEventListener(event,e=>{
  if(!e.target.closest?.('input,textarea,[contenteditable=true],a[href]'))e.preventDefault();
 });
}
