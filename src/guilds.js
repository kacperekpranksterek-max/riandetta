// Shared by the browser and the server. Membership lives on the player, and the
// leader owns only the hall. Departing members leave earned points in its treasury.
const GUILD_SIGILS=['Skrzydła','Księżyc','Kryształ','Płomień','Korona','Słońce','Miecz','Jodła','Gwiazda','Oko','Góry','Wieża'];
const GUILD_FIELDS=['Gładki','Pas ukośny','Szachownica'];
const GUILD_COLORS=[
 ['Miedź','#f6c288','#782e25'],['Srebro','#d9efff','#344871'],['Szmaragd','#79efcc','#07504b'],
 ['Ametyst','#e3acff','#572568'],['Rubin','#ffe194','#73213b'],['Noc','#fddd8c','#131b2b'],
 ['Koral','#ff9b83','#43243c'],['Lód','#cefbff','#14607a']
];
// Indeksy 0–4 zachowują dotychczasowe herby zapisanych gildii.
const GUILD_STYLES=[];
function addCrest(symbol,color,pattern){
 const [tone,ink,field]=GUILD_COLORS[color];
 GUILD_STYLES.push({symbol,color,pattern,ink,field,name:[GUILD_SIGILS[symbol],tone,GUILD_FIELDS[pattern]].join(' · ')});
}
for(let i=0;i<5;i++)addCrest(i,i,0);
GUILD_FIELDS.forEach((_,p)=>GUILD_COLORS.forEach((_,c)=>GUILD_SIGILS.forEach((_,s)=>{
 if(p||c>=5||s!==c)addCrest(s,c,p);
})));
// Preserve all 288 historic IDs before adding new combinations.
GUILD_SIGILS.push('Lilia','Kotwica','Zorza','Kruk','Kielich','Wilk');
GUILD_FIELDS.push('Promienie','Słup','Krokwie','Krzyż');
GUILD_COLORS.push(['Śliwka','#ffcae5','#481533'],['Sosna','#e8f1b1','#164c33'],['Bursztyn','#fff1ad','#9f4914'],['Kobalt','#bbe9ff','#183780'],['Porcelana','#18354b','#f2e8ce'],['Grafit','#b7d6de','#292f39'],['Złoto lśniące','#ffe184','#432309',50],['Srebro lśniące','#eef8ff','#162d40',20]);
GUILD_FIELDS.forEach((_,p)=>GUILD_COLORS.forEach((_,c)=>GUILD_SIGILS.forEach((_,s)=>{
 if(p>=3||c>=8||s>=12)addCrest(s,c,p);
})));
// Append, never reindex, so existing guilds keep the same crest.
GUILD_SIGILS.push('Serce Godbergu','Krąg przysięgi');
for(const symbol of [18,19])for(let color=0;color<GUILD_COLORS.length;color++)
 for(let pattern=0;pattern<GUILD_FIELDS.length;pattern++)addCrest(symbol,color,pattern);
const GUILD_ROLES=['Członek','Weteran','Marszałek','Zastępca','Lider'];
function guildRank(g){return g?.hall?4:[1,2,3].includes(g?.role)?g.role:0;}
function guildSuccessor(members){
 return members.slice().sort((a,b)=>guildRank(b.save.guild)-guildRank(a.save.guild)||
  (b.save.activeAt||0)-(a.save.activeAt||0)||guildKey(a).localeCompare(guildKey(b)))[0];
}
function guildSuccession(players,now,dirty){
 for(const leader of players.filter(a=>a.save.guild?.hall)){
   const g=leader.save.guild,h=g.hall;
   if(!h.leadSince){h.leadSince=leader.save.activeAt||Date.parse(leader.save.lastLoginDay)||now;dirty.add(leader);}
   if(now-Math.max(h.leadSince,leader.save.activeAt||0)<14*86400000)continue;
   const next=guildSuccessor(guildList(players,g.id).filter(m=>m!==leader));
   if(!next)continue;
   next.save.guild.hall=h;h.leadSince=now;delete g.hall;g.role=0;
   dirty.add(leader);dirty.add(next);
 }
}
const TABLE_PRICE=200,COUNCIL_PRICE=200;
const GUILD_TASKS=['arena','tribute','radi','toro'];
function guildCheck(value,message){
 if(!value)throw Error(message||'Nie można wykonać tej czynności gildii.');
}
function guildKey(a){return a.publicId||a.username;}
function guildToday(s,day=s.season.day){
 return s.guildDay?.day===day?s.guildDay.tasks:[];
}
function guildCredit(s,task,day=s.season.day){
 if(!s.guild||!GUILD_TASKS.includes(task)||day!==s.season.day)return 0;
 const before=guildToday(s,day);
 if(before.includes(task))return 0;
 const tasks=[...before,task],earned=tasks.length===4?2:1;
 s.guildDay={day,tasks};s.guild.score+=earned;
 if(earned===2)s.stats.guildFull=(s.stats.guildFull||0)+1;
 return earned;
}
function toroTicket(s){
 guildCheck(s.guild,'Dołącz do gildii, aby walczyć z Hordą Toro.');
 guildCheck(!guildToday(s).includes('toro'),'Dzisiejsza wyprawa została już ukończona.');
 return {day:s.season.day,guild:s.guild.id,member:s.guild.member};
}
function finishToro(s,ticket,result){
 const now=toroTicket(s);
 guildCheck(ticket.day===now.day&&ticket.guild===now.guild&&ticket.member===now.member,'Wyprawa wygasła.');
 if(result!=='ally')return 0;
 const points=guildCredit(s,'toro');
 s.stats.toroWins=(s.stats.toroWins||0)+1;
 bankReward(s,'toro',5);return points;
}
function golemTicket(players,s,now=Date.now()){
 guildCheck(s.guild,'Dołącz do gildii, aby wyzwać Golema.');
 const hall=hallInfo(guildList(players,s.guild.id));
 guildCheck(hall.level>=3,'Wymagany III poziom gildii.');
 guildCheck(!(s.golemUntil>now),'Golem jeszcze się nie odrodził.');
 return {guild:s.guild.id,member:s.guild.member};
}
function finishGolem(s,ticket,result,now=Date.now()){
 guildCheck(s.guild&&ticket.guild===s.guild.id&&ticket.member===s.guild.member&&!(s.golemUntil>now),'Wyprawa wygasła.');
 if(result!=='ally')return;
 bankReward(s,'golem',2);s.guild.score+=2;
 s.stats.golemWins=(s.stats.golemWins||0)+1;
 s.golemUntil=now+86400000;
}
function hasCouncil(players,s){
 return !!s.guild&&players.some(p=>p.save.guild?.id===s.guild.id&&p.save.guild.hall?.council);
}
function hasTable(players,s){
 return !!s.guild&&players.some(p=>p.save.guild?.id===s.guild.id&&p.save.guild.hall?.roundTable);
}
const GUILD_CAP=20;
const GUILD_THRESHOLDS=[0,10,50,120];
function guildEligible(s,id,now){
 return !(s.guildWait?.until>now&&s.guildWait.id!==id);
}
function guildList(players,id){return players.filter(a=>a.save.guild?.id===id);}
function hallInfo(members){
 const leader=members.find(a=>a.save.guild.hall);
 guildCheck(leader,'Nie znaleziono siedziby gildii.');
 const {id,hall}=leader.save.guild;
 const score=members.reduce((n,a)=>n+a.save.guild.score,hall.stored);
 let level=1;
 while(level<GUILD_THRESHOLDS.length&&score>=GUILD_THRESHOLDS[level])level++;
 return {id,name:hall.name,style:hall.style,leader:visibleNick(leader),size:members.length,score,level,
  roundTable:!!hall.roundTable,council:!!hall.council,available:Math.max(0,score-(hall.council?COUNCIL_PRICE:0)-(hall.roundTable?(hall.tablePaid??50):0)),crystal:!!hall.crystal,
  roster:members.map(p=>({name:visibleNick(p),role:GUILD_ROLES[guildRank(p.save.guild)],web:webScore(p.save)})).sort((a,b)=>b.web-a.web),
  description:hall.description||'',colors:hall.colors||[],web:members.reduce((n,a)=>n+webScore(a.save),0),
  floor:GUILD_THRESHOLDS[level-1],next:GUILD_THRESHOLDS[level]??null,income:Math.min(2,level-1),xevik:level===4?1:0};
}
function guildIncome(players,a,now){
 const s=a.save;
 if(!s.guild||now<(s.guildPayoutAt||0))return false;
 const {income,xevik}=hallInfo(guildList(players,s.guild.id));
 if(!income)return false;
 bankReward(s,'guild',income,xevik);
 s.guildPayoutAt=now+86400000;
 return true;
}
function guildView(players,a,query=''){
 const s=a.save,group=s.guild,day=s.season.day;
 const groups=new Map();
 for(const p of players)if(p.save.guild){
  const id=p.save.guild.id;
  if(!groups.has(id))groups.set(id,[]);
  groups.get(id).push(p);
 }
 const ranking=[...groups.values()].map(hallInfo).sort((a,b)=>b.web-a.web||b.level-a.level||a.name.localeCompare(b.name,'pl'));
 const view={day,tasks:guildToday(s),inbox:[],ranking,rank:guildRank(group)};
 if(!group){
  view.applied=s.guildApplications||[];
  view.wait=s.guildWait;
  for(const owner of players){
   const g=owner.save.guild;
   if(g?.hall?.sent.includes(guildKey(a)))view.inbox.push({...hallInfo(guildList(players,g.id)),profile:publicProfile(owner,false,g.hall.name)});
  }
  return view;
 }
 const list=guildList(players,group.id);
 view.hall=hallInfo(list);view.payoutAt=s.guildPayoutAt||0;view.mine=!!group.hall;
 view.members=list.map(m=>{
  const tasks=guildToday(m.save,day);
  return {id:guildKey(m),rank:guildRank(m.save.guild),web:webScore(m.save),name:visibleNick(m),leader:!!m.save.guild.hall,self:m.username===a.username,
    score:m.save.guild.score,today:tasks.length+(tasks.length===4?1:0),avatar:m.save.avatarHero};
 }).sort((x,y)=>y.rank-x.rank||y.score-x.score);
 if(view.rank>=2){
  const hall=list.find(m=>m.save.guild.hall).save.guild.hall;
  view.requests=players.filter(p=>!p.save.guild&&p.save.guildApplications?.includes(group.id))
    .map(p=>({id:guildKey(p),name:visibleNick(p),web:webScore(p.save),profile:publicProfile(p)}));
  const search=String(query).toLocaleLowerCase('pl').trim().slice(0,40);
  view.candidates=players.filter(p=>!p.save.guild&&visibleNick(p).toLocaleLowerCase('pl').includes(search))
    .map(p=>({id:guildKey(p),name:visibleNick(p),sent:hall.sent.includes(guildKey(p)),player:p}))
    .sort((x,y)=>Number(y.sent)-Number(x.sent)||x.name.localeCompare(y.name,'pl')).slice(0,40)
    .map(({player,...entry})=>({...entry,profile:publicProfile(player)}));
 }
 return view;
}
// The caller persists all dirty accounts in one commit, including the fee.
function guildAction(players,a,p,dirty,uuid,now=Date.now()){
 const s=a.save,g=s.guild;
 const account=id=>players.find(player=>guildKey(player)===id);
 const capacity=id=>guildCheck(guildList(players,id).length<GUILD_CAP,'Gildia liczy już 20 osób.');
 const eligible=(save,id)=>guildCheck(guildEligible(save,id,now),'Po odejściu trzeba odczekać 24 godziny przed zmianą gildii.');
 const join=(id,hall,player=a)=>{
   const save=player.save;
   guildCheck(!save.guild);eligible(save,id);capacity(id);
   clearMail(player);delete save.guildApplications;delete save.guildWait;
   save.guild={id,member:uuid(),score:0,...(hall?{hall}:{})};
   save.stats.guildJoined=1;dirty.add(player);
 };
 const drop=(leader,key)=>{
  const hall=leader.save.guild.hall;
  hall.sent=hall.sent.filter(id=>id!==key);dirty.add(leader);
 };
 const clearMail=player=>{
  for(const owner of players)if(owner.save.guild?.hall?.sent.includes(guildKey(player)))drop(owner,guildKey(player));
 };
 if(p.action==='found'){
  guildCheck(!g,'Możesz należeć tylko do jednej gildii.');
  const name=typeof p.name==='string'?p.name.normalize('NFC').trim().replace(/ +/g,' '):'';
  guildCheck(/^[\p{L}\p{N}][\p{L}\p{N} ._-]{2,27}$/u.test(name),'Nazwa wymaga 3–28 znaków. Zacznij od litery lub cyfry.');
  guildCheck(!players.some(x=>x.save.guild?.hall?.name.toLocaleLowerCase('pl')===name.toLocaleLowerCase('pl')),'Taka gildia już istnieje.');
  guildCheck(s.gold>=20,'Założenie gildii kosztuje 20 złota.');
  join(uuid(),{name,leadSince:now,style:0,stored:0,sent:[]});s.gold-=20;
 }else if(p.action==='apply'||p.action==='cancelApplication'){
  guildCheck(!g&&players.some(x=>x.save.guild?.hall&&x.save.guild.id===p.guild),'Gildia jest niedostępna.');
  const ids=s.guildApplications||[];
  if(p.action==='apply'){
    eligible(s,p.guild);capacity(p.guild);
    guildCheck(!ids.includes(p.guild),'Już wysłano podanie.');
    s.guildApplications=[...ids,p.guild];
  }else s.guildApplications=ids.filter(id=>id!==p.guild);
 }else if(p.action==='accept'||p.action==='decline'){
  const owner=players.find(x=>x.save.guild?.hall&&x.save.guild.id===p.guild);
  guildCheck(!g&&owner?.save.guild.hall.sent.includes(guildKey(a)),'To zaproszenie jest już nieaktualne.');
  if(p.action==='accept')join(p.guild);
  else drop(owner,guildKey(a));
 }else{
  guildCheck(g&&p.guild===g.id,'Gildia uległa zmianie. Odśwież widok.');
  const members=guildList(players,g.id);
  if(p.action==='tribute'){
   guildCheck(!guildToday(s).includes('tribute'),'Dzisiejszy punkt został już kupiony.');
   guildCheck(s.gold>=1,'Potrzebujesz 1 złota.');
   s.gold--;guildCredit(s,'tribute');
  }else if(p.action==='leave'){
   const rest=members.filter(m=>m.username!==a.username);
   if(g.hall&&rest.length){
    const next=guildSuccessor(rest);g.hall.leadSince=now;
    next.save.guild.hall=g.hall;dirty.add(next);
   }
   if(rest.length){
    const leader=rest.find(m=>m.save.guild.hall);
    leader.save.guild.hall.stored+=g.score;dirty.add(leader);
   }
   s.guildWait={id:g.id,until:now+86400000};delete s.guild;
  }else{
   const rank=guildRank(g),leader=members.find(m=>m.save.guild.hall),hall=leader.save.guild.hall;
   guildCheck(rank>=2,'Wymagana ranga Marszałka lub wyższa.');
   if(p.action==='council'){
    guildCheck(rank>=3,'Technologie rozwija lider albo zastępca.');
    guildCheck(!hall.council&&hallInfo(members).available>=COUNCIL_PRICE,'Wymagane '+COUNCIL_PRICE+' niewydanych punktów.');
    hall.council=true;
   }else if(p.action==='table'){
    guildCheck(rank>=3,'Technologie rozwija lider albo zastępca.');
    guildCheck(!hall.roundTable&&hallInfo(members).available>=TABLE_PRICE,'Wymagane '+TABLE_PRICE+' niewydanych punktów.');
    hall.roundTable=true;hall.tablePaid=TABLE_PRICE;
   }else if(p.action==='approve'||p.action==='reject'){
    const other=account(p.target);
    guildCheck(other&&!other.save.guild&&other.save.guildApplications?.includes(g.id),'Podanie jest już nieaktualne.');
    if(p.action==='approve')join(g.id,null,other);
    else other.save.guildApplications=other.save.guildApplications.filter(id=>id!==g.id);
    dirty.add(other);
   }else if(p.action==='invite'){
    capacity(g.id);
    const other=account(p.target);
    guildCheck(other&&!other.save.guild&&!hall.sent.includes(p.target),'Gracz jest niedostępny albo ma już zaproszenie.');
    hall.sent.push(p.target);
   }else if(p.action==='withdraw'){
    guildCheck(hall.sent.includes(p.target));drop(leader,p.target);
   }else if(p.action==='role'||p.action==='kick'){
    const target=members.find(m=>guildKey(m)===p.target),other=target?.save.guild;
    guildCheck(other&&rank>guildRank(other),'Możesz zarządzać wyłącznie niższą rangą.');
    if(p.action==='kick'){
     hall.stored+=other.score;target.save.guildWait={id:g.id,until:now+86400000};delete target.save.guild;
    }else{
     guildCheck((rank===4&&[0,1,2,3].includes(p.role))||(rank===3&&guildRank(other)===0&&p.role===1),'Brak uprawnień do zmiany rangi.');
     other.role=p.role;
    }
    dirty.add(target);
   }else{
    guildCheck(rank===4,'Tylko lider może zmieniać opis i herb.');
    if(p.action==='crystal'){
     guildCheck(!hall.crystal&&s.items.gems>=1,'Potrzeba 1 Klejnotu z Godbergu.');
     s.items.gems--;hall.crystal=true;
    }else if(p.action==='description'){
     guildCheck(typeof p.description==='string'&&p.description.length<=300,'Opis może mieć do 300 znaków.');
     hall.description=p.description.trim().normalize('NFC');
    }else if(p.action==='color'){
     const price=Number.isInteger(p.color)&&GUILD_COLORS[p.color]?.[3];
     guildCheck(price&&!(hall.colors||[]).includes(p.color)&&s.gold>=price,'Kolor jest już dostępny albo brakuje złota.');
     s.gold-=price;(hall.colors??=[]).push(p.color);
    }else if(p.action==='style'){
     const style=Number.isInteger(p.style)&&GUILD_STYLES[p.style];
     guildCheck(style&&(!GUILD_COLORS[style.color][3]||hall.colors?.includes(style.color)),'Wybierz dostępny kolor herbu.');
     guildCheck((style.symbol!==18||hall.crystal)&&(style.symbol!==19||hall.roundTable),'Najpierw odblokuj to godło.');
     hall.style=p.style;
    }else guildCheck(false);
   }
   dirty.add(leader);
  }
 }
 dirty.add(a);
}
