const ENG = Object.freeze(window.RIANDETTA_ENGINE);
const pointKeys = ['hp','atk','def','init','crt','evd','prc'];
const caps = window.RIANDETTA_XEVIK_CAP;
const templates = new Map();
for (const row of window.RIANDETTA_BALANCE_CSV.trim().split(/\r?\n/).slice(1)) {
  const [name,...fields] = row.split(';').map(x=>x.trim());
  const h = HERO_BY_NAME[name], template = fields.pop(), stats = fields.map(Number);
  if (!h || templates.has(name) || stats.length !== 15 || !stats.every(Number.isFinite))
    throw Error('Błąd danych balansu '+name);
  [h.cost,h.hp,h.atk,h.def,h.init,h.crt,h.evd,h.prc,h.ls,h.flank,h.cnt,h.special.cd,,h.special.mult] = stats;
  if (h.ult) [h.ult.cd,h.ult.mult] = [stats[12],stats[14]];
  const config = window.RIANDETTA_XEVIK_CUSTOM[name] || window.RIANDETTA_XEVIK_TEMPLATES[template];
  if (!config) throw Error('Brak szablonu '+name);
  // Scale per-point bonuses once, including the individual hero templates.
  const scaled={...config};
  for(const [key,factor] of Object.entries({hpPct:1.6,atkPct:1.45,defPct:1.6,initFlat:1.3,crtPp:1.45,evdPp:1.35,prcPp:1.5}))
    scaled[key]=Math.round(config[key]*factor*10000)/10000;
  templates.set(name,Object.freeze(scaled));
}
if (templates.size!==HEROES.length) throw Error('Niepełny arkusz balansu');
// The dossier and action bar share the coefficients used in Battle.act.
const limitedTargetFactor=.72;
for(const h of [...HEROES,TROLL_RADI])for(const s of [h.basic,h.special,h.ult].filter(Boolean)){
  if(s.aoe)s.desc+=' Mnożnik obszarowy ×'+ENG.aoeMult.toLocaleString('pl-PL')+'. Kolejne AoE przed końcem tury trafionego zadają mu 14% mniej obrażeń.';
  if(s.targets)s.desc+=' Mnożnik wielocelowy ×'+limitedTargetFactor.toLocaleString('pl-PL')+'.';
  if(s.mult>0&&s.mult<.2)s.desc+=' Zadaje też '+Math.round(s.mult*100)+'% ATK w wybrany cel.';
  if(h.isRhythm&&s===h.ult&&!s.rhythmBonus&&!s.rhythmCrit)s.desc+=' +10% obrażeń za ładunek Rytmu.';
  Object.freeze(s);
}
function getHeroXevikTemplate(h){ return templates.get(h.name); }
function validPoints(p) {
  return !!p && typeof p==='object' && !Array.isArray(p) &&
    Object.keys(p).every(k=>pointKeys.includes(k) && Number.isInteger(p[k]) && p[k]>=0 && p[k]<=caps.perStat) &&
    Object.values(p).reduce((a,b)=>a+b,0)<=caps.maxTotal;
}
function cleanPoints(p) {
  const result={};
  let left=caps.maxTotal;
  for (const k of pointKeys) if (Number.isInteger(p?.[k]) && p[k]>0) {
    result[k]=Math.min(left,caps.perStat,p[k]);
    left-=result[k];
  }
  return result;
}
function validTeam(team,owned=null,limit=25,fusion=false) {
  return Array.isArray(team) && team.length>=1 && team.length<=5 &&
    team.every(h=>h && HERO_BY_NAME[h.name]===h && (!owned || owned.includes(h.name))) &&
    new Set(team).size===team.length && legalFusion(team,fusion) && team.reduce((n,h)=>n+h.cost,0)<=limit;
}
function legalFusion(team,fusion){
  const count=team.filter(h=>h.trait==='Pentamag').length;
  return count<=1||(count===2&&fusion===true&&team.length<=3);
}
function allowPick(team,h){
  if(legalFusion([...team,h],saveData.fusion))return true;
  alert('Dwóch Pentamagów wymaga Fuzji i składu do 3 postaci.');
  return false;
}
function stageOpen(cleared=[],n,max){
  return Number.isInteger(n) && n>=1 && n<=max && (n===1 || cleared.includes(n-1) || cleared.includes(n));
}
function normalizeSave(input) {
  const obj=v=>v && typeof v==='object' && !Array.isArray(v)?v:{};
  const s={...obj(input)};
  const list=(a,test)=>[...new Set(Array.isArray(a)?a.filter(test):[])];
  const count=v=>Number.isSafeInteger(v) && v>=0?v:0;
  const names=a=>list(a,n=>typeof n==='string' && Object.hasOwn(HERO_BY_NAME,n));
  const levels=(v,max)=>list(v,n=>Number.isInteger(n)&&n>=1&&n<=max);
  const trees=Object.keys(TREE_HEROES);
  const byTree=fn=>Object.fromEntries(trees.map(t=>[t,fn(t)]));
  s.gold=count(s.gold);
  s.lesson=Math.min(TRAINING.length,count(s.lesson));
  s.arenaLog=Array.isArray(s.arenaLog)?s.arenaLog.filter(r=>r&&typeof r.attack==='boolean'&&Number.isSafeInteger(r.at)&&Number.isSafeInteger(r.delta)&&Number.isSafeInteger(r.elo)&&typeof r.opponent==='string'&&['win','loss','draw'].includes(r.result)).slice(0,20):[];
  s.arenaAccrued=count(s.arenaAccrued);
  s.treasury=Object.fromEntries(Object.entries(obj(s.treasury)).flatMap(([k,r])=>
    Object.hasOwn(TREASURY_SOURCES,k)&&(count(r?.gold)||count(r?.xevik))?[[k,{gold:count(r.gold),xevik:count(r.xevik),count:count(r.count)||1}]]:[]));
  if(!s.createdDay&&s.season?.day)s.createdDay=[s.lastLoginDay,s.lastArena?.day,s.season.day].filter(Boolean).sort()[0];
  if(s.lastArena?.rank===1&&s.lastArena.elo>=1111||s.claimedAch?.includes?.('frame_champion'))s.stats={...s.stats,champion1111:1};
  if(s.guild||s.guildDay)s.stats={...s.stats,guildJoined:1};
  s.owned=names(s.owned);
  s.favorites=names(s.favorites);
  s.avatarHero=s.owned.includes(s.avatarHero)?s.avatarHero:null;
  const position=obj(s.avatarPos);
  const bound=(x,min,max,fallback)=>Number.isFinite(x)?Math.max(min,Math.min(x,max)):fallback;
  s.avatarPos={x:bound(position.x,0,100,50),y:bound(position.y,0,100,15),zoom:bound(position.zoom,100,400,100)};
  s.unlockedTrees=list(s.unlockedTrees,t=>trees.includes(t));
  if(!s.unlockedTrees.includes(s.activeTree)) s.activeTree=s.unlockedTrees[0]||null;
  s.cleared=byTree(t=>levels(s.cleared?.[t],20));
  s.treeOrder=byTree(t=>names(s.treeOrder?.[t]));
  s.campaignTeams=byTree(t=>Array.isArray(s.campaignTeams?.[t])?names(s.campaignTeams[t]):undefined);
  s.conclaveCleared=levels(s.conclaveCleared,10);
  s.circleCleared=levels(s.circleCleared,10);
  s.fireCleared=levels(s.fireCleared,40);
  if(!['amulet','gems'].includes(s.fire16Reward))delete s.fire16Reward;
  s.teamNames=Array.from({length:5},(_,i)=>cleanTeamName(s.teamNames?.[i]));
  s.savedTeams=Array.from({length:5},(_,i)=>names(s.savedTeams?.[i]));
  s.teamSlotsUnlocked=Math.min(5,Math.max(3,count(s.teamSlotsUnlocked)));
  s.xevikUpgrades=Object.fromEntries(names(Object.keys(obj(s.xevikUpgrades))).map(n=>[n,cleanPoints(s.xevikUpgrades[n])]));
  const maxCard=Math.max(3,...STORY_CARDS.map(card=>card.number));
  s.historyCards=Object.fromEntries(names(Object.keys(obj(s.historyCards))).map(n=>[n,levels(s.historyCards[n],maxCard)]));
  s.forged=list(s.forged,k=>['mail','sword','amulet','tunic','ring'].includes(k));
  s.equipment=singleGear(s.equipment,s.forged,s.owned);
  s.gilded=names(s.gilded).filter(name=>s.owned.includes(name));
  s.pollen=names(s.pollen).filter(name=>s.owned.includes(name));
  s.teamUse=Object.fromEntries(Object.entries(obj(s.teamUse)).filter(([k,v])=>count(v)&&/^\d{1,2}(-\d{1,2}){0,4}$/.test(k)&&k.split('-').every(i=>HEROES[i])));
  s.fusion=s.fusion===true;
  s.items={...obj(s.items),linen:count(s.items?.linen),herbs:count(s.items?.herbs),xevik:count(s.items?.xevik),rename:count(s.items?.rename),steel:count(s.items?.steel),chests:count(s.items?.chests),gems:count(s.items?.gems)};
  s.stats=Object.fromEntries(Object.entries(obj(s.stats)).map(([k,v])=>[k,count(v)]));
  s.calendar={claimedCount:Math.min(count(s.calendar?.claimedCount),7),lastClaimTs:count(s.calendar?.lastClaimTs)};
  for(const key of ['claimedAch','notifiedAch']) s[key]=list(s[key],id=>ACHIEVEMENTS.some(a=>a.id===id));
  if(!ACHIEVEMENTS.some(a=>a.title===s.activeTitle&&s.claimedAch.includes(a.id)))s.activeTitle='';
  s.frame=canFrame(s,s.frame)?s.frame:"";
  s.uses=Object.fromEntries(names(Object.keys(obj(s.uses))).map(n=>[n,count(s.uses[n])]));
  return s;
}

function cleanTeamName(value){
 if(typeof value!=='string')return '';
 const name=value.normalize('NFKC').trim().replace(/\s+/gu,' ');
 return /^[\p{L}\p{M}\p{N} _.'’+-]{1,20}$/u.test(name)?name:'';
}
