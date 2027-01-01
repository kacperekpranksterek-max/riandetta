// Warsaw calendar days, including 23- and 25-hour days. The week starts Monday.
const warsawDate=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Warsaw',year:'numeric',month:'2-digit',day:'2-digit'});
function periods(now=Date.now()){
 const day=warsawDate.format(new Date(now));
 const d=new Date(day+'T00:00:00Z');
 d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7);
 return {day,week:d.toISOString().slice(0,10)};
}
function dailyPrize(rank){
 return rank<1?0:rank===1?30:rank===2?25:rank===3?20:rank<=10?15:rank<=20?10:0;
}
function ladder(players){
 return players.filter(a=>Array.isArray(a.team_cards)&&validTeam(a.team_cards.map(n=>HERO_BY_NAME[n]),a.save.owned,25,a.save.fusion))
   .sort((a,b)=>b.elo-a.elo||((a.publicId||a.username)<(b.publicId||b.username)?-1:1));
}
function noteChampion(players,dirty){
 const first=ladder(players)[0];
 if(first&&first.elo>=1111&&!first.save.stats.champion1111){first.save.stats.champion1111=1;dirty.add(first);}
}
function resetPeriods(players,now){
 const next=periods(now),ranked=ladder(players);
 const changes=[];
 for(const a of players){
  const s=a.save,old=s.season;
  s.createdDay??=[s.lastLoginDay,old?.day,s.lastArena?.day,next.day].filter(Boolean).sort()[0];
  if(s.lastArena?.rank===1&&s.lastArena.elo>=1111)s.stats.champion1111=1;
  if(old?.day>=next.day)continue;
  const rank=ranked.indexOf(a)+1;
  const arena=old?.completed?dailyPrize(rank):0;
  // Earlier saves used Tuesday week labels. Derive the old Monday from the last active day.
  const reset=!!old&&periods(Date.parse(old.day+'T12:00:00Z')).week!==next.week;
  const radi=reset?Math.floor(old.best/500):0;
  if(old){
   if(rank===1&&a.elo>=1111)s.stats.champion1111=1;
   s.lastArena={day:old.day,rank,elo:a.elo,gold:arena};
   if(reset)s.lastRadi={week:old.week,best:old.best,gold:radi};
   s.arenaAccrued=(s.arenaAccrued||0)+arena;
   if(reset){
    bankReward(s,'arena',s.arenaAccrued);
    bankReward(s,'radi',radi);
    s.arenaAccrued=0;
   }
   if(reset)a.elo=1000;
  }
  s.season={...next,hits:{},used:0,completed:0,best:reset?0:old?.best||0};
  changes.push({a,rank,arena,radi,old,reset});
 }
 return changes;
}
function attackOptions(players,a){
 const ranked=ladder(players),at=ranked.findIndex(t=>t.username===a.username);
 if(at<0||a.save.season.used>=10)return [];
 const range=ranked.filter((_,i)=>i!==at&&Math.abs(i-at)<=3);
 return range.filter(x=>(a.save.season.hits[x.publicId||x.username]||0)<3);
}
function authorizeAttack(players,a,opponent){
 const candidate=attackOptions(players,a).find(o=>(o.publicId||o.username)===opponent);
 if(!candidate)throw Error('Atak niedostępny. Sprawdź obronę, bieżące pozycje i limit prób.');
 const day=a.save.season;
 day.used++;
 const repeat=day.hits[opponent]=(Object.hasOwn(day.hits,opponent)?day.hits[opponent]:0)+1;
 return {candidate,ticket:{day:day.day,guildMember:a.save.guild?.member,repeat,elo:a.elo,other:candidate.elo,opponent}};
}
function arenaRating(value){
 return Number.isFinite(value)?Math.max(800,value):1000;
}
function eloTransfer(elo,other,outcome,repeat,k=28){
 // Emphasize upsets gradually. Bound the maximum swing and keep repeat discounts.
 const expected=1/(1+10**((other-elo)/300));
 const scale=k+Math.min(6,Math.abs(elo-other)/60);
 const change=scale*(repeat<=1?1:repeat===2?.75:.25)*(outcome-expected);
 return Math.sign(change)*Math.round(Math.abs(change))||0;
}
function eloDelta(elo,other,outcome,repeat,k=28){
 const rating=arenaRating(elo);
 return Math.max(800-rating,eloTransfer(rating,arenaRating(other),outcome,repeat,k));
}
function finishAttack(a,other,ticket,result,now=Date.now()){
 const s=a.save;
 if(ticket.day!==s.season.day)throw Error('Dzienny okres tej walki już się zakończył.');
 const win=result==='ally',loss=result==='enemy';
 // A defense may have changed either current rating since the attack started.
 const exchange=eloTransfer(arenaRating(ticket.elo),arenaRating(ticket.other),win?1:loss?0:.5,ticket.repeat);
 const previous=arenaRating(a.elo),priorDefense=arenaRating(other.elo);
 a.elo=arenaRating(previous+exchange);
 other.elo=arenaRating(arenaRating(other.elo)-exchange);
 const delta=a.elo-previous;
 function log(owner,rival,attack,before,victory,defeat){
  if(!owner.save)return;
  const entry={at:now,opponent:visibleNick(rival),attack,result:victory?'win':defeat?'loss':'draw',delta:owner.elo-before,elo:owner.elo};
  owner.save.arenaLog=[entry,...(owner.save.arenaLog||[])].slice(0,20);
 }
 log(a,other,true,previous,win,loss);
 log(other,a,false,priorDefense,loss,win);
 const key=win?'wins':loss?'losses':'draws';
 a[key]=(a[key]||0)+1;
 s.season.completed++;
 if(ticket.guildMember&&ticket.guildMember===s.guild?.member)guildCredit(s,'arena');
 for(const [key,yes] of [['winRun',win],['lossRun',loss]]){
  s.stats[key]=yes?(s.stats[key]||0)+1:0;
  s.stats[key+'Best']=Math.max(s.stats[key+'Best']||0,s.stats[key]);
 }
 return delta;
}
function recordRadi(s,damage){
 s.season.best=Math.max(s.season.best,damage);
 s.stats.bestBossDmg=Math.max(s.stats.bestBossDmg||0,damage);
}
function seasonText(s){
 const x=s.season;
 return 'Ataki '+(10-x.used)+'/10 · punkty i próby odnawiają się o 00:00 (Warszawa). Co najmniej 1 zakończony atak. Miejsca 1 / 2 / 3 / 4–10 / 11–20 dają 30 / 25 / 20 / 15 / 10 złota. Dzienne nagrody trafiają do Skarbca w poniedziałek o 00:00. ELO wraca wtedy do 1000. Dolny próg to 800 ELO. Im silniejszy rywal, tym więcej zyskasz za zwycięstwo i mniej stracisz za porażkę.';
}
function localSeasons(action){
 const accounts=getAccounts(),players=Object.entries(accounts).map(([id,e])=>localPlayer(id,e));
 const self=players.find(a=>a.username===currentUser);
 if(!self||revision!==(accounts[currentUser].revision||0))throw Error('Odśwież grę po zmianie zapisu w innej karcie.');
 self.save=structuredClone(saveData);
 const rollovers=resetPeriods(players,Date.now());
 for(const {a,old,rank,arena,radi,reset} of rollovers)if(old){
  const summary={day:old.day,rank,arena,radi,reset,elo:a.save.lastArena.elo,best:old.best};
  const previous=Array.isArray(a.save.localPeriods)?a.save.localPeriods:[];
  a.save.localPeriods=[summary,...previous].slice(0,84);
 }
 const changed=new Set(rollovers.map(x=>x.a));
 guildSuccession(players,Date.now(),changed);
 if(!self.save.activeAt||Date.now()-self.save.activeAt>60000){self.save.activeAt=Date.now();changed.add(self);}
 const result=action?.(players,self,changed);
 if(changed.size)noteChampion(players,changed);
 if(changed.size){
  for(const a of changed){
   const e=accounts[a.username];
   a.save.arena={...a.save.arena,elo:a.elo,wins:a.wins,losses:a.losses,draws:a.draws};
   e.save=a.save;e.revision=(e.revision||0)+1;
  }
  saveAccounts(accounts);revision=accounts[currentUser].revision;
  saveData=self.save;updateTopBar();
 }
 return result;
}

// Ordinal days use Warsaw calendar labels, so daylight saving changes don't break a streak.
function noteSignIn(s,day){
 if(s.lastLoginDay>=day)return false;
 const stats=s.stats;
 const consecutive=Date.parse(day)-Date.parse(s.lastLoginDay)===86400000;
 stats.loginStreak=consecutive?(stats.loginStreak||0)+1:1;
 stats.bestLoginStreak=Math.max(stats.bestLoginStreak||0,stats.loginStreak);
 s.lastLoginDay=day;
 return true;
}
function radiLeft(s,day){
 if(s.lastBossDate!==day)return 2;
 return s.bossAttempts===2?0:1; // Old saves only stored the date of the single attempt.
}
function takeRadiAttempt(s,day){
 const left=radiLeft(s,day);
 if(!left)throw Error('Obie dzisiejsze próby z Radim zostały wykorzystane.');
 s.lastBossDate=day;
 s.bossAttempts=3-left;
 if(s.guild)guildCredit(s,'radi',day);
 return {day};
}
function campaignGold(stage){return stage===20?5:1;}
const ACTIVE_LOOT=[
 {weight:40,kind:'gold',qty:4,label:'4 złota'},
 {weight:20,kind:'gold',qty:5,label:'5 złota'},
 {weight:15,kind:'steel',qty:1,label:'Astralna Stal'},
 {weight:10,kind:'gold',qty:3,label:'3 złota'},
 {weight:5,kind:'gold',qty:10,label:'10 złota'},
 {weight:10,kind:'gems',qty:1,label:'Klejnoty z Godbergu'}
];
function chestPrice(s,day){return s.chestDay===day?10:1;}
function buyChest(s,day,price){
 if(price!==chestPrice(s,day))throw Error('Cena skrzyni uległa zmianie. Sprawdź ofertę.');
 if(s.gold<price)throw Error('Za mało złota.');
 s.gold-=price;s.chestDay=day;s.items.chests++;
}
function openChest(s,roll){
 if(!s.items.chests)throw Error('Brak skrzyni w ekwipunku.');
 if(!Number.isInteger(roll)||roll<0||roll>=100)throw Error('Błąd losowania.');
 const index=ACTIVE_LOOT.findIndex(p=>(roll-=p.weight)<0);
 const prize=ACTIVE_LOOT[index];
 s.items.chests--;
 s.stats.chestsOpened=(s.stats.chestsOpened||0)+1;
 s.lastPrize=index;
 if(prize.kind==='gold')s.gold+=prize.qty;
 else s.items[prize.kind]+=prize.qty;
}

// Accumulate rather than expiring unpaid rewards. The caller never specifies a payout.
const TREASURY_SOURCES={training:'Samouczek',arena:'Arena',radi:'Troll Radi',guild:'Dochód gildii',toro:'Horda Toro',golem:'Golem',campaign:'Drzewka kampanii',fire:'Riandetta w ogniu'};
function bankReward(s,key,gold,xevik=0){
 if(!gold&&!xevik)return;
 const row=((s.treasury??={})[key]??={gold:0,xevik:0,count:0});
 row.gold+=gold;row.xevik+=xevik;row.count++;
}
function availableRewards(s,now){
 const list=Object.entries(TREASURY_SOURCES).flatMap(([key,title])=>s.treasury?.[key]?[{key,title,...s.treasury[key]}]:[]);
 if(s.fireCleared.includes(FIRE_FORGE_STAGE)&&!s.fire16Reward)list.push(fireForgeReward(s));
 function add(key,title,r){
  list.push({key,title,gold:r.type==='gold'?r.amt:0,xevik:r.type==='gold'?(r.xevik||0):r.amt,extra:key==='ach:frame_fawn'?r.label:key.startsWith('ach:frame_')?'Ramka':''});
 }
 if(now-s.calendar.lastClaimTs>=DAY_MS){
  const i=s.calendar.claimedCount%7;
  add('daily','Kalendarz · dzień '+(i+1),CAL_REWARDS[i]);
 }
 for(const a of ACHIEVEMENTS)if(!s.claimedAch.includes(a.id)&&a.getVal(s)>=a.target)add('ach:'+a.id,a.title,a.reward);
 return list;
}
function claimTreasury(s,key,now){
 const list=availableRewards(s,now).filter(r=>key==='all'||r.key===key);
 if(!list.length)throw Error('Brak nagrody do odebrania.');
 for(const row of list){
  if(row.key==='fire16'){
   if(row.kind==='amulet')s.forged.push('amulet');
   else s.items.gems+=5;
   s.fire16Reward=row.kind;
  }else if(row.key==='daily'){
   s.calendar.lastClaimTs=now;
   s.calendar.claimedCount=s.calendar.claimedCount%7+1;
  }else if(row.key.startsWith('ach:'))s.claimedAch.push(row.key.slice(4));
  else delete s.treasury[row.key];
  s.gold+=row.gold;s.items.xevik+=row.xevik;
 }
 return list;
}
