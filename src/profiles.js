const FRAMES=[
 {id:'',name:'Bez ramki',hint:'Dostępna od początku'},
 {id:'black',name:'Obsydian',hint:'Czarno to widzę · 5 porażek z rzędu na Arenie'},
 {id:'white',name:'Kość słoniowa',hint:'Wychodzę na prostą · 5 zwycięstw z rzędu na Arenie'},
 {id:'guild',name:'Ametyst gildii',hint:'W grupie siła! · 5/5 punktów w jeden dzień'},
 {id:'champion',name:'Złoto Areny',hint:'Champion Areny · zajmij 1. miejsce z co najmniej 1111 ELO'},
 {id:'fawn',name:'Leśne cętki',hint:'Więcej, więcej · 5 bohaterów z 21/21 Xevików'},
 {id:'stripe',name:'Pręgi Radiego',hint:'Tu i teraz · 10 000 obrażeń w jednej próbie'}
];
function framedPortrait(frame,html){
 return frame==='champion'?'<span class="champion-crop">'+html+'</span>':html;
}
function canFrame(s,id){
 return id===''||FRAMES.some(f=>f.id===id&&s.claimedAch.includes('frame_'+id));
}
function noteBattle(s,b,side){
 if(!b.result||!['campaign','fire','circle','conclave','boss','toro','golem','arena','pvp_live'].includes(b.mode))return;
 const team=new Set(b.units.filter(u=>u.side===side).map(u=>u.name));
 for(const name of team)s.uses[name]=(s.uses[name]||0)+1;
 const key=[...team].map(n=>HERO_BY_NAME[n]?.id).filter(Number.isInteger).sort((a,b)=>a-b).join('-');
 if(key){s.teamUse??={};s.teamUse[key]=(s.teamUse[key]||0)+1;}
 s.stats.played=(s.stats.played||0)+1;
}
function visibleNick(a){
 const name=typeof a.display_name==='string'?a.display_name.trim():'';
 return !name||name.includes('@')||a.publicId&&name===a.username?'Gracz '+(a.publicId?.slice(0,6)||'gość'):name;
}
function toggleWebHelp(button){
 const info=button.closest('.profile-stats').nextElementSibling;
 info.hidden=!info.hidden;
 button.setAttribute('aria-expanded',String(!info.hidden));
}
function webScore(s){
 const days=Math.max(0,Math.floor((Date.parse(s.season?.day)-Date.parse(s.createdDay))/86400000)||0);
 const achievements=ACHIEVEMENTS.filter(a=>s.claimedAch.includes(a.id)||a.getVal(s)>=a.target).length;
 const sum=obj=>Object.values(obj).reduce((a,b)=>a+b,0);
 return s.owned.reduce((n,name)=>n+18+4*HERO_BY_NAME[name].cost+3*sum(s.xevikUpgrades[name]||{}),0)
   +Object.values(s.historyCards).reduce((n,c)=>n+14*(Number(c.includes(1))+Number(c.includes(2))+Number(c.includes(3))),0)
   +(s.forged?.length||0)*100+5*achievements+days;
}
// Only the leader stores the guild name. Resolve it once per leaderboard, including non-ranked leaders.
function profilesForRanking(players,viewer){
 const names=new Map();
 for(const {save:{guild}} of players)if(guild?.hall)names.set(guild.id,guild.hall.name);
 return player=>publicProfile(player,player.username===viewer,names.get(player.save.guild?.id));
}
function publicProfile(a,own=false,guildName=null){
 const s=a.save,counts=s.uses;
 const ranked=s.owned.map(name=>{
   const upgrades=Object.values(s.xevikUpgrades[name]||{}).reduce((a,b)=>a+b,0)
    +[1,2,3].filter(n=>s.historyCards[name]?.includes(n)).length
    +Object.values(s.equipment||{}).filter(n=>n===name).length
    +Number(!!s.gilded?.includes(name))+Number(!!s.pollen?.includes(name));
   return {name,upgrades,uses:counts[name]||0,id:HERO_BY_NAME[name].id};
 });
 const best=ranked.filter(h=>h.upgrades).sort((a,b)=>b.upgrades-a.upgrades||b.uses-a.uses||a.id-b.id)[0];
 const wins=a.wins||0,losses=a.losses||0,draws=a.draws||0,total=wins+losses+draws;
 const top=HEROES.filter(h=>counts[h.name]>0).sort((a,b)=>counts[b.name]-counts[a.name]||Number(b.name===best?.name)-Number(a.name===best?.name)||a.id-b.id).slice(0,5);
 return {web:webScore(s),team:top.map(h=>h.name),teamCount:s.stats.played||0,name:visibleNick(a),avatar:s.avatarHero,avatarPos:s.avatarPos,frame:s.frame,heroes:s.owned.length,
   ...(own?{xeviks:s.owned.reduce((n,h)=>n+Object.values(s.xevikUpgrades[h]||{}).reduce((a,b)=>a+b,0),0),
   cards:Object.values(s.historyCards).reduce((n,t)=>n+t.length,0),
   wins,losses,draws,ratio:total?wins/total:null}:{guild:guildName}),
   favorite:best?.name||null};
}
function localPlayer(key,entry){
 const s=normalizeSave(entry.save),a=s.arena||{};
 return {username:key,display_name:visibleNick({display_name:entry.displayName||key}),save:s,team_cards:a.team||[],elo:arenaRating(a.elo),wins:a.wins||0,losses:a.losses||0,draws:a.draws||0};
}
function rankName(p,index,source){
 return '<button class="rank-name" onclick="showPublicProfile(\''+source+'\','+index+')"><span class="user-av-mini ring-'+p.frame+'">'+
 framedPortrait(p.frame,p.avatar?avatarImgHtml(p.avatar,p.avatarPos):'♟')+'</span><span class="rank-label">'+escapeHtml(p.name)+'</span></button>';
}
let bossRows=[],arenaRows=[];
function profileStats(p){
 const own=p.xeviks!=null;
 const ratio=!own||p.ratio===null?'Brak walk':(p.ratio*100).toFixed(1)+'% · '+p.wins+' W / '+p.losses+' P / '+p.draws+' R';
 return '<div class="profile-stats">'+[['WEB',p.web],['Bohaterowie',p.heroes],...(own?[['Wydane Xeviki',p.xeviks],['Karty Historii',p.cards],['Arena',ratio]]:[['Gildia',p.guild||'Bez gildii']]),['Ulubiony bohater',p.favorite||'Brak ulepszeń']].map(([k,v])=>'<span>'+(k==='WEB'?'<button type="button" class="web-help" aria-expanded="false" onclick="toggleWebHelp(this)">WEB</button>':k)+'<strong>'+escapeHtml(v)+'</strong></span>').join('')+'</div>'+
 '<small class="web-info" hidden>WEB mierzy rozwój kolekcji. Bohater daje 18 + 4 × koszt, wydany Xevik 3, każda karta I, II lub III 14, a wykuty przedmiot 100 punktów. Każde odblokowane osiągnięcie daje 5 WEB, każdy dzień od założenia konta daje 1 WEB.</small>'+
 '<h3>Najczęściej grani bohaterowie</h3><div class="top-lineup">'+(p.team.map(n=>'<span title="'+n+'">'+thumbImgTag(n)+'</span>').join('')||'Lista pojawi się po pierwszej walce.')+'</div>';
}
function showPublicProfile(source,i){
 const rows=['candidates','requests','inbox'].includes(source)?guildState?.[source]:source==='arena'?arenaRows:bossRows;
 const p=rows?.[i]?.profile;
 if(!p)return;
 flushAvatar();dragController?.abort();
 document.getElementById('profileBody').innerHTML='<div class="public-intro"><div class="prof-av-preview ring-'+p.frame+'">'+framedPortrait(p.frame,p.avatar?avatarImgHtml(p.avatar,p.avatarPos):'♟')+'</div><h2>'+escapeHtml(p.name)+'</h2></div>'+profileStats(p);
 document.getElementById('profileOverlay').classList.add('show');
}
function frameOptions(){
 const a=onlineSession?.arena||saveData.arena||{};
 const p=publicProfile({...a,save:saveData,display_name:currentDisplayName},true);
 return profileStats(p)+'<h3>Ramki portretu</h3><div class="frames">'+FRAMES.map(f=>
   '<button class="btn-sm" '+(canFrame(saveData,f.id)?'':'disabled')+' aria-pressed="'+(saveData.frame===f.id)+'" onclick="equipFrame(\''+f.id+'\')"><span class="user-av-mini ring-'+f.id+'">'+framedPortrait(f.id,p.avatar?avatarImgHtml(p.avatar,p.avatarPos):'♟')+'</span>'+f.name+'<small>'+f.hint+'</small></button>').join('')+'</div>';
}
function equipFrame(id){
 if(!canFrame(saveData,id))return;
 saveData.frame=id;writeSave();openProfileModal();
}
