const CAL_REWARDS = [
  { day: 1, type: "gold", amt: 2, label: "2 złota" },
  { day: 2, type: "gold", amt: 3, label: "3 złota" },
  { day: 3, type: "gold", amt: 4, label: "4 złota" },
  { day: 4, type: "gold", amt: 5, label: "5 złota" },
  { day: 5, type: "gold", amt: 6, label: "6 złota" },
  { day: 6, type: "gold", amt: 7, label: "7 złota" },
  { day: 7, type: "item", item: "xevik", amt: 1, label: "Xevik" }
];
const DAY_MS = 24 * 60 * 60 * 1000;

function ensureCalendarData() {
  if (!saveData) return;
  if (!saveData.calendar) saveData.calendar = { claimedCount: 0, lastClaimTs: 0 };
  if (!saveData.items) saveData.items = { xevik: 0 };
}

function canClaimDaily() {
  ensureCalendarData();
  if (!saveData) return false;
  const elapsed = Date.now() - (saveData.calendar.lastClaimTs || 0);
  return elapsed >= DAY_MS;
}

function updateCalendarDot() {
  const dot = document.getElementById("calDot");
  if (dot) dot.style.display = canClaimDaily() ? "inline-block" : "none";
  const xb = document.getElementById("xevikBadge");
  if (xb && saveData) {
    ensureCalendarData();
    const xCount = saveData.items.xevik || 0;
    xb.style.display = xCount > 0 ? "inline-block" : "none";
    xb.textContent = `🍑 ${xCount} Xevik`;
  }
}

function openCalendarModal() {
  SFX.click();
  ensureCalendarData();
  const ready = canClaimDaily();
  let nextIdx = saveData.calendar.claimedCount % 7;
  if (ready && saveData.calendar.claimedCount >= 7) {
    saveData.calendar.claimedCount = 0;
    nextIdx = 0;
    writeSave();
  }

  const timerEl = document.getElementById("calTimerText");
  const btn = document.getElementById("btnClaimCal");
  if (ready) {
    timerEl.innerHTML = `<span style="color:var(--green); font-weight:800;">✨ Dzisiejsza nagroda (Dzień ${nextIdx + 1}) jest gotowa do odbioru!</span>`;
    btn.disabled = false;
  } else {
    const remMs = DAY_MS - (Date.now() - saveData.calendar.lastClaimTs);
    const hrs = Math.floor(remMs / 3600000);
    const mins = Math.floor((remMs % 3600000) / 60000);
    timerEl.innerHTML = `⏳ Kolejna nagroda za: <strong style="color:var(--gold);">${hrs} godz. ${mins} min</strong> (odświeża się co 24h).`;
    btn.disabled = true;
  }

  document.getElementById("calGrid").innerHTML = CAL_REWARDS.map((r, i) => {
    const isClaimed = i < saveData.calendar.claimedCount;
    const isReady = ready && i === nextIdx;
    const cls = (r.day === 7 ? "day7 " : "") + (isClaimed ? "claimed" : (isReady ? "ready" : ""));
    const icon = r.type === "item" ? XEVIK_SVG : "<i class=gold-coin role=img aria-label=złoto></i>";
    const stTxt = isClaimed ? "✅ Odebrano" : (isReady ? "🎁 Odbierz!" : "🔒");
    return `
      <div class="cal-day ${cls}" onclick="${isReady ? 'claimDailyReward()' : ''}">
        <div class="cal-num">Dzień ${r.day}</div>
        <div class="cal-icon">${icon}</div>
        <div class="cal-rew">${r.label}</div>
        <div class="cal-st">${stTxt}</div>
      </div>`;
  }).join("");

  document.getElementById("calendarOverlay").classList.add("show");
}

function closeCalendarModal() {
  SFX.click();
  document.getElementById("calendarOverlay").classList.remove("show");
}

function claimDailyReward() {
  if (!canClaimDaily()) return;
  ensureCalendarData();
  if (saveData.calendar.claimedCount >= 7) saveData.calendar.claimedCount = 0;
  const idx = saveData.calendar.claimedCount;
  const r = CAL_REWARDS[idx];
  if (r.type === "gold") {
    saveData.gold += r.amt;
  } else if (r.type === "item") {
    saveData.items.xevik = (saveData.items.xevik || 0) + r.amt;
  }
  saveData.calendar.claimedCount = idx + 1;
  saveData.calendar.lastClaimTs = Date.now();

  SFX.click(true);writeSave("daily");
  openCalendarModal();
}



// === OSIĄGNIĘCIA (NAGRODY: ZŁOTO I XEVIKI) ===
function currentSave(){return saveData;}
const ACHIEVEMENTS = [
  {id:'frame_fawn',title:'Więcej, więcej',desc:'Rozdaj po 21 Xevików co najmniej pięciu różnym bohaterom.',target:5,getVal:(s=currentSave())=>Object.values(s.xevikUpgrades||{}).filter(p=>Object.values(cleanPoints(p)).reduce((a,b)=>a+b,0)===21).length,reward:{type:'gold',amt:0,label:'Ramka „Leśne cętki”'}},
  {id:'frame_champion',title:'Champion Areny',desc:'Zajmij 1. miejsce na Arenie z co najmniej 1111 ELO.',target:1,getVal:(s=currentSave())=>s.stats.champion1111||0,reward:{type:'gold',amt:20,label:'Pozłacana ramka i 20 złota'}},
  {id:'guild_join',title:'Pod wspólnym sztandarem',desc:'Po raz pierwszy dołącz do gildii lub załóż własną.',target:1,getVal:(s=currentSave())=>s.stats.guildJoined||0,reward:{type:'gold',amt:5,xevik:1,label:'+5 złota i 1 Xevik'}},
  {id:'frame_guild',title:'W grupie siła!',desc:'Zdobądź 5/5 punktów gildii w jednym dniu.',target:1,getVal:(s=currentSave())=>s.stats.guildFull||0,reward:{type:'xevik',amt:5,label:'Ametystowa ramka i 5 Xevików'}},
  {id:'toro_win',title:'Połamane rogi',desc:'Pokonaj Hordę Toro.',target:1,getVal:(s=currentSave())=>s.stats.toroWins||0,reward:{type:'gold',amt:10,label:'10 złota'}},
  {id:'boemo_set',title:'Dzieło Boemo',desc:'Wykuj kolczugę i miecz.',target:2,getVal:(s=currentSave())=>['mail','sword'].filter(k=>s.forged?.includes(k)).length,reward:{type:'xevik',amt:3,label:'3 Xeviki'}},
  {id:'stone_beast',title:'Kamienny Stwór',desc:'Pokonaj Golema po raz pierwszy.',target:1,getVal:(s=currentSave())=>s.stats.golemWins||0,reward:{type:'gold',amt:7,label:'7 złota'}},
  {id:'pollen_first',title:'Blask Silvareth',desc:'Ozdób kartę pyłkiem.',target:1,getVal:(s=currentSave())=>s.pollen?.length||0,reward:{type:'gold',amt:10,label:'10 złota'}},
  {id:'story_duo',title:'Dwa rozdziały',desc:'Zbierz obie karty historii dla pięciu bohaterów.',target:5,getVal:(s=currentSave())=>Object.values(s.historyCards||{}).filter(c=>c.includes(1)&&c.includes(2)).length,reward:{type:'xevik',amt:2,label:'2 Xeviki'}},
  ...[[7,20,'Tydzień w Riandetcie'],[30,100,'Niezawodny'],[100,200,'Sto wschodów słońca']].map(([target,amt,title])=>({
    id:'login_'+target,title,desc:'Loguj się przez '+target+' dni z rzędu.',target,getVal:(s=currentSave())=>s.stats.bestLoginStreak||0,
    reward:{type:'gold',amt,label:'+'+amt+' złota'}
  })),
  ...[[1,3,'Pierwszy klucz'],[10,15,'Skarbnik']].map(([target,amt,title])=>({
    id:'open_'+target,title,desc:target===1?'Otwórz Skrzynię Aktywnych.':'Otwórz 10 Skrzyń Aktywnych.',target,getVal:(s=currentSave())=>s.stats.chestsOpened||0,
    reward:{type:'gold',amt,label:'+'+amt+' złota'}
  })),
  {id:'dual_penta',title:'Dwa oblicza magii',desc:'Zdobądź Hectora i Scorpio.',target:2,getVal:(s=currentSave())=>['Hector','Scorpio'].filter(n=>s.owned.includes(n)).length,reward:{type:'gold',amt:40,label:'+40 złota'}},
  {id:'radi_15',title:'Pęknięcie w skale',desc:'Zadaj Radiemu 15 000 obrażeń w jednej walce.',target:15000,getVal:(s=currentSave())=>s.stats.bestBossDmg||0,reward:{type:'gold',amt:30,label:'+30 złota'}},
  {id:'frame_black',title:'Czarno to widzę',desc:'Przegraj pięć kolejnych ataków na Arenie.',target:5,getVal:(s=currentSave())=>s.stats.lossRunBest||0,reward:{type:'xevik',amt:2,label:'Obsydian i 2 Xeviki'}},
  {id:'frame_white',title:'Wychodzę na prostą',desc:'Wygraj pięć kolejnych ataków na Arenie.',target:5,getVal:(s=currentSave())=>s.stats.winRunBest||0,reward:{type:'xevik',amt:2,label:'Biała ramka i 2 Xeviki'}},
  {id:'frame_stripe',title:'Tu i teraz',desc:'Zadaj Radiemu 10 000 obrażeń w jednej walce.',target:10000,getVal:(s=currentSave())=>s.stats.bestBossDmg||0,reward:{type:'gold',amt:10,label:'Pręgi Radiego i 10 złota'}},
  {id:'penta_one',title:'Pentamag 1',desc:'Odblokuj Scorpio.',target:1,getVal:(s=currentSave())=>Number(s.owned.includes('Scorpio')),reward:{type:'gold',amt:50,label:'50 złota'}},
  {id:'penta_two',title:'Pentamag 2',desc:'Odblokuj Hectora.',target:1,getVal:(s=currentSave())=>Number(s.owned.includes('Hector')),reward:{type:'gold',amt:50,label:'50 złota'}},
  { id: "first_win",    title: "Pierwsze Zwycięstwo", desc: "[PvP] Wygraj swoją pierwszą walkę z innym graczem.", target: 1,    getVal: (saveData=currentSave()) => (saveData.stats && saveData.stats.wins) || 0, reward: { type: "gold", amt: 5, label: "+5 złota" } },
  { id: "wins_10",      title: "Zaprawiony w Boju",   desc: "[PvP] Wygraj 10 walk z innymi graczami.", target: 10,   getVal: (saveData=currentSave()) => (saveData.stats && saveData.stats.wins) || 0, reward: { type: "gold", amt: 10, label: "+10 złota" } },
  { id: "wins_50",      title: "Weteran Riandetty",   desc: "[PvP] Wygraj 50 walk z innymi graczami.", target: 50,   getVal: (saveData=currentSave()) => (saveData.stats && saveData.stats.wins) || 0, reward: { type: "xevik", amt: 2, label: "+2 🍑 Xevik" } },
  { id: "wins_100",     title: "Niepokonany",         desc: "[PvP] Wygraj 100 walk z innymi graczami.", target: 100,  getVal: (saveData=currentSave()) => (saveData.stats && saveData.stats.wins) || 0, reward: { type: "xevik", amt: 3, label: "+3 🍑 Xevik" } },
  { id: "flawless",     title: "Bez Strat",           desc: "[PvP] Wygraj walkę (min. 3v3) bez utraty bohatera.", target: 1,    getVal: (saveData=currentSave()) => (saveData.stats && saveData.stats.flawlessWins) || 0, reward: { type: "gold", amt: 10, label: "+10 złota" } },
  { id: "flawless_10",  title: "Perfekcyjny Taktyk",  desc: "[PvP] Wygraj 10 walk (min. 3v3) bez utraty bohatera.", target: 10,   getVal: (saveData=currentSave()) => (saveData.stats && saveData.stats.flawlessWins) || 0, reward: { type: "xevik", amt: 2, label: "+2 🍑 Xevik" } },
  { id: "big_hit",      title: "Potężny Cios",        desc: "[PvP] Zadaj min. 800 obrażeń jednym uderzeniem.", target: 800,  getVal: (saveData=currentSave()) => (saveData.stats && saveData.stats.maxHit) || 0, reward: { type: "xevik", amt: 1, label: "+1 🍑 Xevik" } },
  { id: "big_hit_1400", title: "Niszczyciel",         desc: "[PvP] Zadaj min. 1400 obrażeń jednym uderzeniem.", target: 1400, getVal: (saveData=currentSave()) => (saveData.stats && saveData.stats.maxHit) || 0, reward: { type: "xevik", amt: 2, label: "+2 🍑 Xevik" } },
  { id: "crits_50",     title: "Mistrz Krytyków",     desc: "[PvP] Traf 50 ciosów krytycznych w walkach z graczami.", target: 50,   getVal: (saveData=currentSave()) => (saveData.stats && saveData.stats.crits) || 0, reward: { type: "gold", amt: 12, label: "+12 złota" } },
  { id: "ults_50",      title: "Władca Mocy",         desc: "[PvP] Użyj umiejętności Ultimate 50 razy w walkach z graczami.", target: 50,   getVal: (saveData=currentSave()) => (saveData.stats && saveData.stats.ultsUsed) || 0, reward: { type: "gold", amt: 12, label: "+12 złota" } },
  { id: "heroes_15",    title: "Rekruter",            desc: "Zbierz 15 bohaterów w kolekcji.", target: 15,   getVal: (saveData=currentSave()) => (saveData.owned || []).length, reward: { type: "gold", amt: 10, label: "+10 złota" } },
  { id: "heroes_35",    title: "Dowódca Armii",       desc: "Zbierz 35 bohaterów w kolekcji.", target: 35,   getVal: (saveData=currentSave()) => (saveData.owned || []).length, reward: { type: "xevik", amt: 2, label: "+2 🍑 Xevik" } },
  { id: "heroes_60",    title: "Legenda Kontynentu",  desc: "Zbierz 60 bohaterów w kolekcji.", target: 60,   getVal: (saveData=currentSave()) => (saveData.owned || []).length, reward: { type: "xevik", amt: 3, label: "+3 🍑 Xevik" } },
  { id: "heroes_92",    title: "Panteon Riandetty",   desc: "Zbierz wszystkich 92 bohaterów.", target: 92,   getVal: (saveData=currentSave()) => (saveData.owned || []).length, reward: { type: "xevik", amt: 5, label: "+5 🍑 Xevik" } },
  { id: "tree_1",       title: "Mistrz Traitu",       desc: "Ukończ 1 drzewko kampanii (20/20).", target: 1,    getVal: (saveData=currentSave()) => Object.values(saveData.cleared || {}).filter(a => (a || []).length >= 20).length, reward: { type: "xevik", amt: 1, label: "+1 🍑 Xevik" } },
  { id: "trees_3",      title: "Zdobywca Drzewek",    desc: "Ukończ 3 drzewka kampanii (20/20).", target: 3,    getVal: (saveData=currentSave()) => Object.values(saveData.cleared || {}).filter(a => (a || []).length >= 20).length, reward: { type: "xevik", amt: 2, label: "+2 🍑 Xevik" } },
  { id: "trees_6",      title: "Władca Szlaków",      desc: "Ukończ 6 drzewek kampanii (20/20).", target: 6,    getVal: (saveData=currentSave()) => Object.values(saveData.cleared || {}).filter(a => (a || []).length >= 20).length, reward: { type: "gold", amt: 25, label: "+25 złota" } },
  { id: "trees_11",     title: "Zjednoczyciel",       desc: "Ukończ wszystkie 11 drzewek kampanii (20/20).", target: 11,   getVal: (saveData=currentSave()) => Object.values(saveData.cleared || {}).filter(a => (a || []).length >= 20).length, reward: { type: "xevik", amt: 5, label: "+5 🍑 Xevik" } },
  { id: "fire_10",      title: "Chrzest Ognia",       desc: "Ukończ 10 poziomów „Riandetta w ogniu”.", target: 10,   getVal: (saveData=currentSave()) => (saveData.fireCleared || []).length, reward: { type: "gold", amt: 15, label: "+15 złota" } },
  { id: "fire_25",      title: "Serce Płomieni",      desc: "Ukończ 25 poziomów „Riandetta w ogniu”.", target: 25,   getVal: (saveData=currentSave()) => (saveData.fireCleared || []).length, reward: { type: "xevik", amt: 3, label: "+3 🍑 Xevik" } },
  { id: "fire_40",      title: "Pogromca Ognia",      desc: "Ukończ wszystkie 40 poziomów „Riandetta w ogniu”.", target: 40,   getVal: (saveData=currentSave()) => (saveData.fireCleared || []).length, reward: { type: "xevik", amt: 5, label: "+5 🍑 Xevik" } },
  { id: "hist_10",      title: "Kronikarz",           desc: "Zbierz 10 Kart Historii.", target: 10,   getVal: (saveData=currentSave()) => Object.values(saveData.historyCards || {}).reduce((s, a) => s + (a || []).length, 0), reward: { type: "gold", amt: 15, label: "+15 złota" } },
  { id: "xevik_21",     title: "Pełnia Mocy",         desc: "Rozwiń dowolnego bohatera do 21/21 pkt Xevika.", target: 21,   getVal: (saveData=currentSave()) => {
    const upgs = Object.values(saveData.xevikUpgrades || {});
    let mx = 0;
    upgs.forEach(u => { const s = (u.hp||0)+(u.atk||0)+(u.def||0)+(u.init||0)+(u.crt||0)+(u.evd||0)+(u.prc||0); if (s > mx) mx = s; });
    return mx;
  }, reward: { type: "gold", amt: 20, label: "+20 złota" } },
  { id: "xevik_team",   title: "Elitarna Piątka",     desc: "Rozwiń 5 bohaterów do 21/21 pkt Xevika.", target: 5,    getVal: (saveData=currentSave()) => {
    return Object.values(saveData.xevikUpgrades || {}).filter(u => ((u.hp||0)+(u.atk||0)+(u.def||0)+(u.init||0)+(u.crt||0)+(u.evd||0)+(u.prc||0)) >= 21).length;
  }, reward: { type: "xevik", amt: 4, label: "+4 🍑 Xevik" } }
];

function ensureAchievementsData() {
  if (!saveData) return;
  if (!saveData.stats) saveData.stats = { wins: 0, flawlessWins: 0, maxHit: 0 };
  if (!Array.isArray(saveData.claimedAch)) saveData.claimedAch = [];
}

function updateAchDot() {
  const dot = document.getElementById("achDot");
  if (!dot || !saveData) return;
  ensureAchievementsData();
  if (!Array.isArray(saveData.notifiedAch)) saveData.notifiedAch = [];
  const readyList = ACHIEVEMENTS.filter(a => !saveData.claimedAch.includes(a.id) && a.getVal() >= a.target);
  dot.style.display = readyList.length ? "inline-block" : "none";
  const newlyReady = readyList.find(a => !saveData.notifiedAch.includes(a.id));
  if (newlyReady) {
    saveData.notifiedAch.push(newlyReady.id);
    showAchBanner(newlyReady.title);
  }
}

function openAchievementsModal() {
  SFX.click();
  if (!saveData) return;
  ensureAchievementsData();
  const doneCount = saveData.claimedAch.length;
  document.getElementById("achSummaryText").textContent = `Odebrane ${doneCount} / ${ACHIEVEMENTS.length} · Seria logowań ${saveData.stats.loginStreak||0} dni · Rekord ${saveData.stats.bestLoginStreak||0} dni · Nowy dzień o 00:00 (Warszawa)`;

  const claimable=a=>!saveData.claimedAch.includes(a.id)&&a.getVal()>=a.target;
  const ordered=[...ACHIEVEMENTS].sort((a,b)=>Number(claimable(b))-Number(claimable(a)));
  document.getElementById("achList").innerHTML = ordered.map(a => {
    const val = Math.min(a.target, a.getVal());
    const claimed = saveData.claimedAch.includes(a.id);
    const ready = !claimed && val >= a.target;
    const cls = claimed ? "claimed" : (ready ? "ready" : "");
    return `
      <div class="ach-item ${cls}">
        <div class="ach-info">
          <div class="ach-title">${claimed ? '✅ ' : (ready ? '🎁 ' : '🔒 ')}${a.title}</div>
          <div class="ach-desc">${a.desc}</div>
          <div class="ach-prog">Postęp: ${val} / ${a.target}</div>
        </div>
        <div class="ach-act">
          <span class="ach-rew">${a.reward.label.replace(' złota',' <i class=gold-coin role=img aria-label=złoto></i>')}</span>
          ${claimed
            ? `<button class="btn-sm" disabled style="color:var(--green);">Odebrano</button>`
            : (ready
                ? `<button class="btn-gold" style="padding:5px 10px; font-size:0.76rem;" onclick="claimAchievement('${a.id}')">Odbierz</button>`
                : `<button class="btn-sm" disabled>W toku</button>`)
          }
        </div>
      </div>`;
  }).join("");

  document.getElementById("achievementsOverlay").classList.add("show");
}

function closeAchievementsModal() {
  SFX.click();
  document.getElementById("achievementsOverlay").classList.remove("show");
}

function claimAchievement(id) {
  if (!saveData) return;
  ensureAchievementsData();
  ensureCalendarData();
  const a = ACHIEVEMENTS.find(x => x.id === id);
  if (!a || saveData.claimedAch.includes(id) || a.getVal() < a.target) return;
  saveData.claimedAch.push(id);
  if (a.reward.type === "gold") {saveData.gold += a.reward.amt;saveData.items.xevik+=a.reward.xevik||0;}
  else if (a.reward.type === "xevik") saveData.items.xevik = (saveData.items.xevik || 0) + a.reward.amt;

  SFX.click(true);writeSave("claim",{id});
  openAchievementsModal();
}
