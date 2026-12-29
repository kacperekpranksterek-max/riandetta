function lineupSynergies(list,mode,upgrades=typeof saveData==="undefined"?{}:saveData?.xevikUpgrades){
  const syn=calcTeamSynergies(list);
  if(competitiveMode(mode)&&list.length){
    const cohesion=formationCohesion(list);
    const value=arenaBonus(list,syn,upgrades,cohesion);
    if(cohesion){
      const {level,goal}=cohesion;
      const loss=Math.round((arenaBonus(list,syn,upgrades,null)-value)*10)/10;
      const effect=loss?' · −'+String(loss).replace('.',',')+' p.p. w bilansie':level===goal?' · pełne':'';
      syn.tags.push({txt:'Zgranie '+level+'/'+goal+effect,cls:level===goal?'gold':'blue'});
    }
    syn.tags.push({txt:'Łączny balans składu · '+(value>0?'+':'')+String(value).replace('.',',')+'% HP i ATK',cls:'gold'});
  }
  return syn;
}
// === SILNIK SYNERGII ===
function calcTeamSynergies(list) {
  const tags = [];
  if (!list.length) return { hpMult: 1, atkMult: 1, initMult: 1, hasVax: false, tags };
  const names = new Set(list.map(h => h.name));
  const traitCounts = {}, subCounts = {};
  list.forEach(h => {
    traitCounts[h.trait] = (traitCounts[h.trait] || 0) + 1;
    (h.subs || []).forEach(s => { subCounts[s] = (subCounts[s] || 0) + 1; });
  });
  let synMult = 1.0, teamSh = 0.0, teamAtk = 0.0, initMult = 1.0;
  const isArch4 = ["Oceanos II", "Inferno", "Oxygen", "Adamant"].every(n => names.has(n));
  const monoTrait = Object.entries(traitCounts).find(([t, c]) => c === 5);
  if (monoTrait) {
    synMult *= 1.02; tags.push({ txt: `Mono 5/5 ${monoTrait[0]} (+2% HP/ATK)`, cls: "gold" });
    if (monoTrait[0] === "Czarnoksiężnik") { synMult *= 1.01; tags.push({ txt: `Mroczny Krąg 5/5 (+1% HP/ATK)`, cls: "purple" }); }
    if (monoTrait[0] === "Łowca") { synMult *= 1.01; tags.push({ txt: `Zgranie Łowców (+1% HP/ATK)`, cls: "blue" }); }
    if (monoTrait[0] === "Król") { synMult *= 1.01; tags.push({ txt: `Rada Korony 5/5 (+1% HP/ATK)`, cls: "gold" }); }
  } else if (names.has("Hector") && names.has("Scorpio")) {
    synMult *= .95; tags.push({ txt: "Fuzja · 3 miejsca, bez Kotwicy, −5% HP/ATK", cls: "purple" });
  } else if (names.has("Hector") || names.has("Scorpio")) {
    synMult *= 1.01; tags.push({ txt: `Kotwica Pentamaga (+1% HP/ATK)`, cls: "purple" });
  }
  if (isArch4) { teamAtk += 0.04; teamSh += 0.04; initMult *= 1.02; tags.push({ txt: `4/4 Cztery Żywioły (+4% ATK/HP, +2% Init)`, cls: "blue" }); }
  if (["Quebor", "Atomus", "Gonzales"].every(n => names.has(n))) { teamAtk += 0.03; teamSh += 0.03; tags.push({ txt: `Trio Korony (+3% ATK/HP)`, cls: "gold" }); }
  if (names.has("Hector") && names.has("Gapison")) { teamAtk += 0.04; initMult *= 1.03; tags.push({ txt: `Hector + Gapison: Złoty Sojusz (+4% ATK, +3% Init)`, cls: "gold" }); }
  if (names.has("Scorpio") && names.has("Pervemal")) { teamAtk += 0.04; tags.push({ txt: `Scorpio + Pervemal: Zaćmienie Mroku (+4% ATK)`, cls: "purple" }); }
  if (names.has("Kaladir") && names.has("Diana")) { teamAtk += 0.03; initMult *= 1.02; tags.push({ txt: `Kaladir + Diana: Strzały Forestilles (+3% ATK, +2% Init)`, cls: "blue" }); }
  if (names.has("Celestin") && names.has("Elchanon")) { teamSh += 0.04; tags.push({ txt: `Celestin + Elchanon: Światło Doriusa (+4% HP)`, cls: "blue" }); }
  let bestSub = null;
  Object.entries(subCounts).forEach(([s, c]) => { if (s !== "Brak" && c >= 2 && (!bestSub || c > bestSub[1])) bestSub = [s, c]; });
  if (bestSub) {
    const [sName, cnt] = bestSub;
    const bonusPct = sName==="Ziemie Zakazane" && names.has("Scorpio") ? .015 : cnt === 2 ? 0.015 : (cnt === 3 ? 0.03 : (cnt === 4 ? 0.045 : 0.06));
    synMult *= (1 + bonusPct);
    tags.push({ txt: `${sName} ${cnt}/5 (+${(bonusPct*100).toFixed(1)}% HP/ATK)`, cls: "blue" });
    if (sName === "Noblius" && cnt >= 3) { synMult *= 1.01; tags.push({ txt: `Szyk Nobliusa (+1% HP/ATK)`, cls: "blue" }); }
  }
  if (names.has("Sentinelus")) { teamSh += 0.06; tags.push({ txt: `Sentinelus (+6% HP)`, cls: "blue" }); }
  if (names.has("Terra")) { teamSh += 0.04; tags.push({ txt: `Terra (+4% HP)`, cls: "blue" }); }
  if (names.has("Atomus")) { teamAtk += 0.05; tags.push({ txt: `Atomus (+5% ATK)`, cls: "gold" }); }
  if (names.has("Dorian")) { teamAtk += 0.05; tags.push({ txt: `Dorian (+5% ATK)`, cls: "gold" }); }
  if (names.has("Everell")) { teamAtk += 0.06; tags.push({ txt: `Everell (+6% ATK)`, cls: "gold" }); }
  const cap = (["Quebor", "Atomus", "Gonzales"].every(n => names.has(n))) ? 0.10 : 0.08;
  teamSh = Math.min(cap + (isArch4 ? 0.04 : 0), teamSh);
  teamAtk = Math.min(cap + (isArch4 ? 0.04 : 0), teamAtk);
  if ((traitCounts.Paladyn||0)+(traitCounts.Strażnik||0)>=2) {
    tags.push({txt:"Święta straż · pierwsza Klątwa trwa o turę krócej",cls:"blue"});
  }
  const hasVax = names.has("Vax Rurr");
  if (hasVax) tags.push({ txt: `Aura Vax Rurra (+2% ATK/HP/Init dla Ziem Zakazanych)`, cls: "purple" });
  return { hpMult: synMult * (1 + teamSh), atkMult: synMult * (1 + teamAtk), initMult, hasVax, tags };
}
