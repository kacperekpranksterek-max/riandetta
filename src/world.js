// === KONFIGURACJA 11 DRZEWEK KAMPANII ===
const STARTERS = [
  "Joshua", "Dkabba", "Aio", "Catalyst", "Tiffany",
  "Dollut", "Aae", "Bon", "Hravik", "Nethsion", "Christopher"
];
const TREE_HEROES = {};
const UNLOCK_STAGES = [0, 1, 3, 8, 12, 20];
function campaignPressure(level){
  return level<5||level>17?0:Math.min(.045,.009*(18-level),.015*(level-4));
}
// Scales tested with the heroes earned up to each stage, without shop purchases.
const CAMPAIGN_SCALE_OVERRIDES={
 Asasyn:{18:.89,19:.88,20:.865},'Czarnoksiężnik':{18:.88,19:.895,20:.94},
 'Strażnik':{12:.84,18:.98,19:.98,20:.895},'Mroczny najemnik':{18:.82,19:.96,20:1},
 'Łowca':{18:1,19:1,20:1},'Ziemie Zakazane':{18:1,19:.92,20:.98},
 'Tancerz ostrzy':{18:.84,19:.84,20:1},Topornik:{17:.84,18:.83,19:.90,20:.79},
 Król:{18:.93,19:.81,20:.815},Paladyn:{18:.82,19:.98,20:.94}
};
function treeScale(trait,stage){
 const base=.68+campaignPressure(stage)+(stage-1)*(.22/19);
 const boost=trait==='Mag'||stage<5?0:Math.min(1,(stage-4)/8)*(['Łowca','Ziemie Zakazane'].includes(trait)?.064:.032);
 const scale=CAMPAIGN_SCALE_OVERRIDES[trait]?.[stage]??Number((base+boost).toFixed(3));
 return stage<18?scale:Number((scale+.014).toFixed(3));
}

STARTERS.forEach(stName => {
  const sh = HERO_BY_NAME[stName];
  const tr = sh.trait;
  if (tr === "Mroczny najemnik") {
    TREE_HEROES[tr] = ["Tiffany", "Gorathiel", "Xox", "Nymrael", "Eriaelis", "Diana"];
  } else {
    const others = HEROES.filter(h => h.trait === tr && h.name !== stName && h.cost >= 3)
      .sort((a, b) => a.cost - b.cost || a.id - b.id);
    TREE_HEROES[tr] = [stName, ...others.slice(0, 5).map(h => h.name)];
  }
});

function seededRand(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  const random = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  random.state = () => s;
  return random;
}

function getTreeStages(trait) {
  const stages = [];
  const treeChars = TREE_HEROES[trait];
  const seedBase = trait.split("").reduce((acc, c) => acc + c.charCodeAt(0) * 31, 101);
  const rand = seededRand(seedBase);

  // Tematyczny dobór przeciwników (spójne Traity lub Królestwa zamiast losowych mieszanek)
  const allEnemyTraits = [...new Set(HEROES.map(h => h.trait))].filter(t => t !== trait && t !== "Pentamag");
  const allEnemyKingdoms = ["Darkaban", "Noblius", "Forestilles", "Godberg", "Beledor", "Ziemie Zakazane", "Sandobis", "Jukatch", "Dorius", "Wyspy Dives"];

  const pickThemedEnemies = (stageNum, count, maxCost, maxTotalCost, allowDkabba = true) => {
    // Wybierz motyw przewodni dla danego poziomu (na zmianę: spójny Trait albo spójne Królestwo)
    const useKingdom = (stageNum % 2 === 0);
    const themePoolList = useKingdom ? allEnemyKingdoms : allEnemyTraits;
    const theme = themePoolList[(stageNum * 3 + Math.floor(rand() * themePoolList.length)) % themePoolList.length];

    const matchesTheme = h => useKingdom ? (h.subs || []).includes(theme) : (h.trait === theme);
    const baseFilter = h => h.trait !== trait && h.trait !== "Pentamag" && h.name !== "Celestin" && (allowDkabba || h.name !== "Dkabba");

    const res = [];
    const used = new Set();
    let total = 0;

    for (let i = 0; i < count; i++) {
      const rem = count - 1 - i;
      const allowedMax = Math.min(maxCost, Math.max(2, maxTotalCost - total - rem * 2));
      // Najpierw szukamy w wybranym motywie (Trait lub Królestwo)
      let cands = HEROES.filter(h => baseFilter(h) && matchesTheme(h) && h.cost >= 2 && h.cost <= allowedMax && !used.has(h.name));
      // Jeśli zabraknie kart w motywie w tym limicie kosztu, dobieramy z pokrewnego Traitu
      if (!cands.length) {
        cands = HEROES.filter(h => baseFilter(h) && h.cost >= 2 && h.cost <= allowedMax && !used.has(h.name));
      }
      cands.sort((a, b) => b.cost - a.cost);
      const topSlice = cands.slice(0, Math.max(1, Math.min(3, cands.length)));
      const chosen = topSlice[Math.floor(rand() * topSlice.length)] || HEROES[0];
      used.add(chosen.name);
      total += chosen.cost;
      res.push(chosen.name);
    }
    return { enemies: res, themeName: theme };
  };

  for (let s = 1; s <= 20; s++) {
    let pCount = 1, eCount = 1, picked = { enemies: [], themeName: "" };
    if (s === 1) {
      pCount = 1; eCount = 1;
      picked = (trait === "Mroczny najemnik") ? { enemies: ["Aae"], themeName: "Ziemie Zakazane" } : pickThemedEnemies(s, 1, 2, 2, false);
    } else if (s === 2) {
      pCount = 2; eCount = 1;
      picked = (trait === "Mroczny najemnik") ? { enemies: ["Bon"], themeName: "Sandobis" } : pickThemedEnemies(s, 1, 3, 3, false);
    } else if (s === 3) {
      pCount = 2; eCount = 2;
      picked = (trait === "Mroczny najemnik") ? { enemies: ["Dkabba", "Christopher"], themeName: "Noblius" } : pickThemedEnemies(s, 2, 2, 4, true);
    } else if (s <= 6) {
      pCount = 3; eCount = 2;
      picked = pickThemedEnemies(s, 2, 3, 5 + Math.floor((s - 4) / 2));
    } else if (s <= 8) {
      pCount = 3; eCount = 3;
      picked = pickThemedEnemies(s, 3, 3, 7 + (s - 7));
    } else if (s <= 10) {
      pCount = 4; eCount = 3;
      picked = pickThemedEnemies(s, 3, 4, 9 + (s - 9));
    } else if (s <= 12) {
      pCount = 4; eCount = 4;
      picked = pickThemedEnemies(s, 4, 4, 12 + (s - 11));
    } else if (s <= 15) {
      pCount = 5; eCount = 4;
      picked = pickThemedEnemies(s, 4, 5, 14 + (s - 13));
    } else if (s <= 17) {
      pCount = 5; eCount = 5;
      picked = pickThemedEnemies(s, 5, 5, 16 + (s - 16));
    } else {
      pCount = 5; eCount = 5;
      picked = pickThemedEnemies(s, 5, s === 20 ? 7 : 6, 21 + (s - 18) * 2);
    }

    const enemyScale = treeScale(trait,s);
    const unlockIdx = UNLOCK_STAGES.indexOf(s);
    const unlockHero = unlockIdx > 0 ? treeChars[unlockIdx] : null;
    if(s===19&&trait==='Łowca')picked.enemies=picked.enemies.map(n=>n==='Ryffon'?'Görnir':n);
    if(s===19&&trait==='Paladyn')picked.enemies=picked.enemies.map(n=>n==='Aio'?'Oxygen':n);
    stages.push({ num: s, pCount, eCount, enemies: picked.enemies, themeName: picked.themeName, unlockHero, enemyScale });
  }
  return stages;
}

const FIRE_UNLOCKS = {
  4: "Katharina",
  8: "Goszel",
  12: "Gonzales",
  20: "Layla",
  24: "Penwreth",
  28: "Garneksil",
  32: "Gigon",
  36: "Matayas",
  40: "Garmagorn"
};

// The cleared level also entitles older saves to the prize, once.
const FIRE_FORGE_STAGE=16;
function fireForgeReward(s){
  const kind=s.fire16Reward||(s.forged.includes('amulet')?'gems':'amulet');
  return {key:'fire16',title:'Riandetta w ogniu · poziom '+FIRE_FORGE_STAGE,
    gold:0,xevik:0,kind,extra:kind==='amulet'?FORGE_ITEMS.amulet.name:'5 × Klejnot z Godbergu'};
}

const FIRE_ARENA_MODS = [
  { id: "sandobis", name: "🏜️ Piaski Sandobis", desc: "Burza piaskowa: wszyscy bohaterowie mają +5% Uniku." },
  { id: "blood_mist", name: "🩸 Krwawa Mgła", desc: "Krwawa Mgła: zmęczenie leczeniem zaczyna się już od 3. rundy." },
  { id: "ancient_runes", name: "⚡ Starożytne Runy", desc: "Starożytne Runy: wszystkie Ulty zaczynają walkę z CD mniejszym o 1." },
  { id: "iron_bastion", name: "🛡️ Żelazny Bastion", desc: "Żelazny Bastion: wszyscy startują z Tarczą równą 10% maks. HP." }
];

const FIRE_VANGUARD=['Asasyn','Strażnik','Mroczny najemnik','Łowca','Mag','Tancerz ostrzy','Paladyn','Ziemie Zakazane'];
function getFireStages() {
  const stages = [];
  const rand = seededRand(7771999);
  for (let s = 1; s <= 40; s++) {
    let enemies = [];
    if (s <= 10) {
      // Silne składy z dolnej/środkowej części Top 50
      const idx = (49 - Math.floor((s - 1) * 2.5) + Math.floor(rand() * 3)) % TEAMS.length;
      enemies = [...TEAMS[Math.max(0, idx)].cards];
    } else if (s <= 25) {
      const idx = Math.max(0, 30 - Math.floor((s - 10) * 1.3) + Math.floor(rand() * 3));
      enemies = [...TEAMS[Math.min(TEAMS.length - 1, idx)].cards];
    } else {
      // Top Meta + Pentamagi na poziomach 26-40
      const idx = Math.max(0, 14 - Math.floor((s - 25) * 0.9));
      enemies = [...TEAMS[idx].cards];
    }
    const required=s%5===0?FIRE_VANGUARD[s/5-1]:null;
    const enemyScale=Math.min(1,.9+s*.003+(required?.02:0));
    const level=Math.min(7,2+Math.floor((s-1)/7)+(required?1:0));
    const opponent=Object.fromEntries(enemies.map(n=>[n,{atk:level,hp:level,init:Math.max(1,level-1)}]));
    const unlockHero = FIRE_UNLOCKS[s] || null;
    const arenaMod = (s % 5 === 0) ? FIRE_ARENA_MODS[((s / 5) - 1) % FIRE_ARENA_MODS.length] : null;
    stages.push({ num: s, enemies, enemyScale, unlockHero, arenaMod,required,opponent });
  }
  return stages;
}
