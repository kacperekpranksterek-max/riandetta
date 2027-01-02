let guildViewId=0,guildState=null,guildQuery='',guildBusy=false,toroTeam=[];
let crestSerial=0;
function crest(style=0){
 const {ink:base,field,symbol,pattern,color}=GUILD_STYLES[style]||GUILD_STYLES[0];
 const metal=GUILD_COLORS[color][3],id='metal-'+(++crestSerial),ink=metal?'url(#'+id+')':base;
 const shade=metal===50?'#b57b19':'#8296b8';
 const foil=metal?`<defs><linearGradient id="${id}" x2="95%" y2="46%"><stop stop-color="${shade}"/><stop offset=".23" stop-color="${base}"/><stop offset=".38" stop-color="#fff"/><stop offset=".57" stop-color="${shade}"/><stop offset=".8" stop-color="${base}"/><stop offset="1" stop-color="#fff"/></linearGradient></defs>`:'';
 const sigils=['M15 27 43 41 50 26 57 41 85 27 74 47 55 56 50 76 45 56 26 47Z','M61 18A26 26 0 1 0 75 58A28 28 0 0 1 61 18Z','M50 14 74 41 50 76 26 41ZM50 27 39 42 50 59 61 42Z','M50 14Q80 48 60 66L47 77Q20 57 36 32L42 49Z','M20 31 39 44 50 20 61 44 80 31 68 62H32ZM35 67H65V72H35Z',
 'M50 12 57 29 74 22 67 39 85 46 67 53 74 70 57 63 50 80 43 63 26 70 33 53 15 46 33 39 26 22 43 29Z M50 36A10 10 0 1 0 50 56A10 10 0 1 0 50 36',
 'M50 13 59 26 55 56 74 52V62H55V76H45V62H26V52L45 56 41 26Z',
 'M50 13 69 37H61L76 54H64L80 68H55V80H45V68H20L36 54H24L39 37H31Z',
 'M50 12 58 36 83 36 63 51 71 76 50 60 29 76 37 51 17 36 42 36Z',
 'M12 46Q50 2 88 46Q50 90 12 46Z M50 30A16 16 0 1 0 50 62A16 16 0 1 0 50 30 M50 35 55 46 50 57 45 46Z',
 'M15 64 35 31 43 42 56 19 83 64Z M44 54 56 31 67 51 57 44Z',
 'M24 22H34V32H45V22H55V32H66V22H76V41H69L74 72H56V57Q50 47 44 57V72H26L31 41H24Z',
 'M50 12Q68 30 55 49Q77 17 81 43Q78 56 60 54L70 68 55 62 50 80 45 62 30 68 40 54Q22 56 19 43Q23 17 45 49Z',
 'M50 14A10 10 0 1 1 49 34H69V40H55V66L70 55 64 50 82 44 79 63 74 59 50 80 26 59 21 63 18 44 36 50 30 55 45 66V40H31V34H49A10 10 0 0 1 50 14Z',
 'M50 12 56 37 81 24 65 45 83 60 57 53 50 80 43 53 17 60 35 45 19 24 44 37Z',
 'M15 22 42 35 61 24 80 32 64 36 59 55 70 70 47 64 24 74 37 52 22 42Z',
 'M28 20H72Q72 50 54 54V66H70V73H30V66H46V54Q28 50 28 20Z',
 'M19 18 40 30 50 25 60 30 81 18 72 48 78 55 50 80 22 55 28 48Z M31 41 45 47 43 52Z M69 41 55 47 57 52Z',
 'M50 10 76 27 81 49 50 85 19 49 24 27Z M50 18 42 39 58 39Z M29 29 24 41 37 39 45 19Z M55 19 63 39 76 41 71 29Z M25 46 45 73 37 45Z M75 46 63 45 55 73Z M43 45 50 75 57 45Z',
 'M50 10 58 18 71 17 74 28 85 35 81 46 85 57 74 64 71 75 58 74 50 82 42 74 29 75 26 64 15 57 19 46 15 35 26 28 29 17 42 18Z M50 22A24 24 0 1 0 50 70A24 24 0 1 0 50 22Z M50 26 56 40 70 46 56 52 50 66 44 52 30 46 44 40Z'];
 const patternPath=['','M11 45 62 12 88 19 16 66Z M38 89 87 49Q84 73 50 97Z','M12 19H31V38H12ZM31 38H50V57H31ZM50 19H69V38H50ZM69 38H88V57H69ZM17 57H31V76Q21 69 17 57ZM50 57H69V76H50ZM31 76H50V96Z','M50 52 15 20 33 15ZM50 52 68 15 86 21ZM50 52 80 71 65 86ZM50 52 34 86 20 71Z','M38 15H62V88L50 95 38 88Z','M15 41 50 18 85 41V54L50 31 15 54ZM22 65 50 46 78 65 72 76 50 60 28 76Z','M42 13H58V38H88V54H58V91L50 96 42 91V54H12V38H42Z'][pattern];
 return `<svg class="guild-crest" viewBox="0 0 100 110" aria-hidden="true">${foil}<path fill="${field}" stroke="${ink}" stroke-width="3" d="M5 13 50 3 95 13V46Q95 80 50 105Q5 80 5 46Z"/><path fill="none" stroke="${ink}" d="M11 18 50 9 89 18V46Q89 76 50 98Q11 76 11 46Z"/><path fill="${ink}" opacity=".21" d="${patternPath}"/><path transform="${symbol===18?'translate(11 10) scale(.78)':symbol===19?'translate(5 6) scale(.9)':''}" fill-rule="evenodd" stroke="${field}" stroke-width="1.5" fill="${ink}" d="${sigils[symbol]}"/></svg>`;
}
async function refreshGuild(query=guildQuery){
 const token=++guildViewId,panel=document.getElementById('guildPanel');
 guildQuery=query;
 try{
  if(onlineSession){
   await pending;if(token!==guildViewId)return;
   const {profile,view}=await api('guildView',{query});
   if(token!==guildViewId)return;
   if(profile.rev>=revision)acceptProfile(profile);
   guildState=view;
  }else{
   const account=getAccounts()[currentUser];
   if(account&&revision!==(account.revision||0)){
    revision=account.revision||0;saveData=normalizeSave(account.save);updateTopBar();
   }
   guildState=localSeasons((players,a,dirty)=>{
     if(guildIncome(players,a,Date.now()))dirty.add(a);
     return guildView(players,a,query);
   });
  }
  drawGuild(panel,guildState);
 }catch(e){if(token===guildViewId)panel.innerHTML='<div class="box">'+escapeHtml(e.message)+' <button onclick="refreshGuild()">Odśwież</button></div>';}
}
async function guildDo(action,i){
 if(guildBusy)return;
 const v=guildState;
 if(action==='leave'&&!confirm(v.hall.size===1?'Rozwiązać gildię? Jej poziom i ozdoby przepadną. Do innej gildii dołączysz po 24 h.':'Opuścić gildię? Do innej gildii dołączysz po 24 h. Przywództwo przejmie ostatnio aktywny członek o najwyższej randze, jeżeli jesteś liderem.'))return;
 const p={action,order:crypto.randomUUID(),guild:v.hall?.id??v.inbox[i]?.id,target:v.candidates?.[i]?.id,
   style:i,name:document.getElementById('guildName')?.value};
 if(['apply','cancelApplication'].includes(action))p.guild=v.ranking[i]?.id;
 if(['approve','reject'].includes(action))p.target=v.requests[i]?.id;
 if(action==='description')p.description=document.getElementById('guildDescription').value;
 if(action==='role'||action==='kick'){
   const m=v.members[i];p.target=m.id;
   if(action==='role')p.role=+document.getElementById('role-'+i).value;
   if(action==='kick'&&!confirm('Usunąć gracza '+m.name+' z gildii?'))return;
 }
 if(action==='council'&&!confirm('Wydać '+COUNCIL_PRICE+' punktów rozwoju na Najwyższą Radę?'))return;
 if(action==='table'&&!confirm('Wydać '+TABLE_PRICE+' punktów rozwoju na Okrągły Stół? Poziom gildii pozostanie bez zmian.'))return;
 if(action==='crystal'&&!confirm('Odblokować godło Serce Godbergu za 1 własny Klejnot z Godbergu?'))return;
 if(action==='color'){
  p.color=i;
  if(!confirm('Odblokować kolor „'+GUILD_COLORS[i][0]+'” dla całej gildii za '+GUILD_COLORS[i][3]+' własnego złota?'))return;
 }
 const owner=currentUser;
 guildBusy=true;
 try{
  if(onlineSession)await syncPreferences('guild',p);
  else localSeasons((players,a,dirty)=>guildAction(players,a,p,dirty,()=>crypto.randomUUID()));
  if(owner===currentUser){SFX.click();await refreshGuild();}
 }catch(e){alert(e.message);}finally{guildBusy=false;}
}
function drawGuild(panel,v){
 const h=v.hall,esc=escapeHtml;
 const profileLink=(source,i,name)=>`<button type="button" class="guild-profile" onclick="showPublicProfile('${source}',${i})" title="Profil gracza">${esc(name)}</button>`;
 const button=(action,label,i,off=false)=>`<button class="btn-sm" ${off?'disabled':''} onclick="guildDo('${action}',${i??'undefined'})">${label}</button>`;
 const waiting=v.wait?.until>Date.now();
 const ranking=`<article class="guild-ranking"><h3>Ranking gildii</h3><small>Wybierz gildię, by poznać szczegóły. Ranking według WEB, następnie poziomu.</small>
 <div class="hall-scroll">${v.ranking.map((g,i)=>{
  const applied=v.applied?.includes(g.id),blocked=waiting&&v.wait.id!==g.id;
  return `<details class="guild-detail"><summary class="hall-row"><b>${i+1}.</b>${crest(g.style)}<span><strong>${esc(g.name)}</strong><small>Poziom ${g.level} · ${g.size}/20 ${applied?'· Wysłano podanie':''}</small></span><b>${g.web} WEB ▾</b></summary>
  <div><p>${esc(g.description)||'Brak opisu'}</p><p>Lider · <strong>${esc(g.leader)}</strong> · ${g.size}/20 osób · ${g.web} WEB</p>
  <div class="guild-roster">${g.roster.map(m=>'<span><b>'+esc(m.name)+'</b> · '+esc(m.role)+' · '+m.web+' WEB</span>').join('')}</div>
  ${h?'':applied?button('cancelApplication','Wycofaj podanie',i):button('apply',g.size>=20?'Brak miejsc':blocked?'Trwa przerwa':'Wyślij podanie',i,g.size>=20||blocked)}</div></details>`;
 }).join('')||'<p>Załóż pierwszą gildię.</p>'}</div></article>`;
 const levels=`<details class="guild-help"><summary aria-label="Poziomy i bonusy gildii">?</summary><div>
 <strong>Poziomy gildii</strong><p>I · ${GUILD_THRESHOLDS[0]} pkt · dostęp do Hordy Toro</p><p>II · ${GUILD_THRESHOLDS[1]} pkt · 1 złoto</p><p>III · ${GUILD_THRESHOLDS[2]} pkt · 2 złota i dostęp do Golema</p><p>IV · ${GUILD_THRESHOLDS[3]} pkt · 2 złota i 1 Xevik</p>
 <small>Progi są łączne. Nagroda trafia do Skarbca co 24 godziny po wejściu do gry, gildii lub Skarbca.</small></div></details>`;
 const header=`<div class="hall-head">${crest(h?.style)}<div><small>${h?'GILDIA · POZIOM '+h.level:'BRACTWA RIANDETTY'}</small><h2>${h?esc(h.name):'Gildie'}</h2>
 ${h?`${h.next?`<progress value="${h.score-h.floor}" max="${h.next-h.floor}"></progress>`:'<b>Maksymalny poziom</b>'}<p>${h.score}${h.next?' / '+h.next:''} pkt · ${h.size}/20 graczy</p>
 ${h.income&&v.payoutAt?'<p>Następna nagroda w Skarbcu · '+new Date(v.payoutAt).toLocaleString('pl-PL',{dateStyle:'short',timeStyle:'short'})+'</p>':''}
 <p>${esc(h.description)}</p>${v.mine?`<textarea maxlength="300" id="guildDescription" aria-label="Opis gildii" placeholder="Opis gildii">${esc(h.description)}</textarea>${button('description','Zapisz opis')}`:''}`:'<p>Wspólny herb, technologia i pięć punktów dziennie z zadań. Od III poziomu każdy gracz może zdobyć 2 dodatkowe punkty za Golema.</p>'}
 </div><button class="btn-sm" onclick="refreshGuild()">Odśwież</button>${levels}</div>`;
 const info=onlineSession?'Zapraszaj graczy z tego serwera.':'Tryb lokalny łączy konta z tej samej przeglądarki.';
 if(!h){
  panel.innerHTML=header+`${waiting?'<p>Do innej gildii możesz dołączyć od '+new Date(v.wait.until).toLocaleString('pl-PL')+'. Do poprzedniej możesz wrócić od razu.</p>':''}<div class="hall-grid"><article><h3>Załóż gildię</h3><p>${info}</p>
   <input id="guildName" minlength="3" maxlength="28" placeholder="Nazwa gildii" aria-label="Nazwa gildii">
   ${button('found','Załóż za 20 <i class=gold-coin role=img aria-label=złoto></i>',null,waiting||saveData.gold<20)}<p>Masz ${saveData.gold} złota. Przyjęcie zaproszenia jest bezpłatne.</p></article>
   <article><h3>Zaproszenia</h3>${v.inbox.map((g,i)=>'<div class="hall-row">'+crest(g.style)+'<b>'+esc(g.name)+' · poz. '+g.level+'<small>Lider · '+profileLink('inbox',i,g.leader)+'</small></b>'+button('accept','Dołącz',i,g.size>=20||waiting&&v.wait.id!==g.id)+button('decline','Odrzuć',i)+'</div>').join('')||'<p>Brak nowych zaproszeń.</p>'}</article></div>`+ranking;
  return;
 }
 const golemReady=h.level>=3&&!(saveData.golemUntil>Date.now());
 const done=k=>v.tasks.includes(k),full=v.tasks.length===4;
 panel.innerHTML=header+`<div class="hall-grid">
 <article><h3>Twój wkład · ${full?5:v.tasks.length}/5</h3>
 ${['Rozegraj bitwę na Arenie','Wesprzyj skarbiec','Zaatakuj Radiego','Pokonaj Hordę Toro','Premia za komplet zadań'].map((label,i)=>{
   const ok=i===4?full:done(GUILD_TASKS[i]);
   return '<div class="hall-row"><span>'+(ok?'✓':'◇')+' '+label+'</span>'+(ok?'<b>+1</b>':i===1?button('tribute','Wpłać 1 <i class=gold-coin role=img aria-label=złoto></i>',null,saveData.gold<1):(i===0||i===2)?'<button class="btn-sm" onclick="showScreen(\''+(i?'bossScreen':'arenaScreen')+'\')">Idź</button>':'')+'</div>';
 }).join('')}<small>Odnowienie o 00:00 czasu polskiego</small></article>
 ${crestControls(h,v.mine)}</div>
 <article class="table-tech"><small>TECHNOLOGIE · ${h.available} pkt do wydania</small><h3>Okrągły Stół</h3>
 <p>Wszyscy członkowie zadają o 1% więcej obrażeń na Arenie w ataku i obronie. Odblokowuje godło Krąg przysięgi. Zakup nie zmienia poziomu gildii.</p>
 ${h.roundTable?'<strong>✦ Technologia aktywna</strong>':v.rank>=3?button('table','Opracuj · '+TABLE_PRICE+' pkt',null,h.available<TABLE_PRICE):'<small>Koszt '+TABLE_PRICE+' pkt · decyduje lider lub zastępca</small>'}</article>
 <article class="table-tech"><small>TECHNOLOGIE · ${h.available} pkt do wydania</small><h3>Najwyższa Rada</h3>
 <p>Każdy członek gildii zadaje o 2% więcej obrażeń Trollowi Radiemu, Hordzie Toro i Golemowi.</p>
 ${h.council?'<strong>✦ Technologia aktywna</strong>':v.rank>=3?button('council','Opracuj · '+COUNCIL_PRICE+' pkt',null,h.available<COUNCIL_PRICE):'<small>Koszt '+COUNCIL_PRICE+' pkt · decyduje lider lub zastępca</small>'}</article>
 <article class="toro"><img src="img/horda-toro.png" alt="Horda Toro"><div><small>CODZIENNA WYPRAWA · 5 ZŁOTA</small>
 <h2>Horda Toro</h2><b>10 000 HP &nbsp; 222 ATK &nbsp; 300 INIT</b><p>Atak podstawowy wywołuje krwawienie. Specjalny zadaje 200 nieuchronnych obrażeń każdemu bohaterowi. Horda odzyskuje 5% zadanych obrażeń. Walczysz bez limitu ruchów na bohatera. Po porażce możesz spróbować ponownie.</p>
 ${done('toro')?'<strong>Wyprawa zakończona · nagroda odebrana</strong>':''}</div></article>
 <article class="toro golem"><img src="img/golem.jpg" alt="Golem wśród mokradeł"><div><small>WYPRAWA III · 2 ZŁOTA · +2 PKT ROZWOJU</small>
 <h2>Golem</h2><b>15 000 HP · ${GOLEM.atk} ATK · ${GOLEM.def} DEF · ${GOLEM.init} INIT</b>
 <p>Kamienny młot ogłusza na 1 turę. Połowa siły ciosu ignoruje DEF. Ziemie Zakazane, Łowcy i Paladyni zadają Golemowi o 20% więcej obrażeń.</p>
 <strong>${h.level<3?'Wymagany poziom III · 50 pkt':golemReady?'Odnowienie 24 h od zwycięstwa. Po porażce możesz spróbować od razu.':'Powrót · '+new Date(saveData.golemUntil).toLocaleString('pl-PL')}</strong></div></article>
 ${done('toro')&&!golemReady?'':'<article><h3>Drużyna na wyprawę</h3><div id="toroSavedBar" class="saved-teams-bar"></div><div id="toroPick"></div></article>'}
 <div class="hall-grid"><article><h3>Gracze · dziś / łącznie</h3>${v.members.map((m,i)=>{
 const change=v.rank===4&&!m.self||v.rank===3&&!m.rank;
 return `<div class="hall-row"><span>${m.leader?'♛ ':''}${esc(m.name)}${m.self?' (Ty)':''}<small>${GUILD_ROLES[m.rank]} · ${m.web} WEB</small></span><b>${m.today} / ${m.score}</b>
 ${change?`<select aria-label="Ranga gracza" id="role-${i}">${GUILD_ROLES.slice(0,v.rank===4?4:2).map((r,k)=>'<option value="'+k+'" '+(m.rank===k?'selected':'')+'>'+r+'</option>').join('')}</select>${button('role','Nadaj',i)}`:''}
 ${v.rank>=2&&v.rank>m.rank?button('kick','Usuń',i):''}</div>`;
 }).join('')}
 ${button('leave',h.size===1?'Rozwiąż gildię':'Opuść gildię')}</article>
 ${v.rank>=2?`<article><h3>Podania · ${v.requests.length}</h3>
 ${v.requests.map((m,i)=>'<div class="hall-row"><span>'+profileLink('requests',i,m.name)+' · '+m.web+' WEB</span>'+button('approve','Przyjmij',i,h.size>=20)+button('reject','Odrzuć',i)+'</div>').join('')||'<small>Brak nowych podań</small>'}
 <h3>Zaproszenia</h3><p>${info}</p>
 <form onsubmit="refreshGuild(this.elements.q.value);return false"><input name="q" placeholder="Nick gracza" aria-label="Nick gracza"><button class="btn-sm">Szukaj</button></form>
 <div class="hall-scroll">${v.candidates.map((c,i)=>'<div class="hall-row"><span>'+profileLink('candidates',i,c.name)+'</span>'+button(c.sent?'withdraw':'invite',c.sent?'Cofnij':'Zaproś',i,!c.sent&&h.size>=20)+'</div>').join('')||'Brak wolnych graczy.'}</div></article>`:''}</div><p>Po 14 dniach nieobecności lidera dowództwo przejmuje ostatnio aktywny gracz najwyższej rangi. Marszałek i zastępca zapraszają graczy i usuwają niższe rangi. Zastępca może awansować członka na weterana. Weteran to tytuł honorowy.</p>`+ranking;
 const input=panel.querySelector('[name=q]');if(input)input.value=guildQuery;
 if(!done('toro')||golemReady)renderToro();
}
function guildBattle(mode){
 const boss=mode==='golem'?GOLEM:HORDA_TORO;
 currentBattleMode=mode;
 launchBattle(toroTeam,[boss],currentDisplayName,boss.name);
}
function pickToro(i){
 const h=HEROES[i];
 if(toroTeam.includes(h))toroTeam=toroTeam.filter(a=>a!==h);
 else if(validTeam([...toroTeam,h],saveData.owned,25,saveData.fusion))toroTeam.push(h);
 else return alert('Sprawdź koszt, Fuzję i liczbę kart.');
 renderToro();
}
let toroSort='name';
function renderToro(){
 renderSavedTeamsBar('toro');
 const root=document.getElementById('toroPick'),scroll=root.querySelector('.toro-grid')?.scrollTop||0;
 const hero=h=>`<button class="btn-sm" aria-pressed="${toroTeam.includes(h)}" onclick="pickToro(${h.id})">${thumbImgTag(h.name)}${h.name} · ${h.cost}${toroSort==='trait'?' · '+h.trait:''}</button>`;
 root.innerHTML=`<div class="hall-row"><b>Koszt ${toroTeam.reduce((n,h)=>n+h.cost,0)} / 25 · ${toroTeam.length}/5</b>
 </div><div class="expeditions">${[['toro',HORDA_TORO,!guildState.tasks.includes('toro')],['golem',GOLEM,guildState.hall.level>=3&&!(saveData.golemUntil>Date.now())]].map(([mode,boss,show])=>show?`
 <div><button class="btn-sm" onclick="openForecast('${mode}')">Statystyki</button>
 <button class="btn-gold" id="${mode==='toro'?'startToro':'startGolem'}" onclick="guildBattle('${mode}')" ${toroTeam.length?'':'disabled'}>Atakuj · ${boss.name}</button></div>`:'').join('')}</div>
 <div class="toro-selection">${toroTeam.map(hero).join('')||'Wybierz bohaterów poniżej.'}</div>
 <label>Sortuj <select id="toroSort" onchange="toroSort=this.value;renderToro();document.querySelector('.toro-grid').scrollTop=0">
 ${Object.entries({name:'Nazwa A–Z',trait:'Trait',cost:'Koszt rosnąco',high:'Koszt malejąco'}).map(([key,title])=>'<option value="'+key+'" '+(key===toroSort?'selected':'')+'>'+title+'</option>').join('')}</select></label>
 <div class="toro-grid">${HEROES.filter(h=>saveData.owned.includes(h.name)).sort((a,b)=>{
    const byName=a.name.localeCompare(b.name,'pl');
    if(toroSort==='trait')return a.trait.localeCompare(b.trait,'pl')||byName;
    if(toroSort==='name')return byName;
    return (toroSort==='high'?-1:1)*(a.cost-b.cost)||byName;
 }).map(hero).join('')}</div>`;
 root.querySelector('.toro-grid').scrollTop=scroll;
}

function crestControls(h,leader){
 const current=GUILD_STYLES[h.style]||GUILD_STYLES[0];
 function choices(key,labels){
   return '<div class="crest-list crest-'+key+'">'+labels.map((label,j)=>{
     if(key==='symbol'&&(j===18&&!h.crystal||j===19&&!h.roundTable))return '';
     if(key==='color'&&GUILD_COLORS[j][3]&&!h.colors.includes(j))return '';
     const next={...current,[key]:j};
     const i=GUILD_STYLES.findIndex(s=>s.symbol===next.symbol&&s.color===next.color&&s.pattern===next.pattern);
     return `<button title="${label}" aria-label="${label}" aria-pressed="${i===h.style}" onclick="guildDo('style',${i})">${key==='color'?'<i style="background:'+GUILD_COLORS[j][2]+';border-color:'+GUILD_COLORS[j][1]+'"></i>':crest(i)}</button>`;
   }).join('')+'</div>';
 }
 return `<article><h3>Herb gildii</h3><p>${current.name}</p>
 ${leader?'<small>Zmieniaj bez opłat. Wybór zapisuje się od razu.</small><h4>Godło</h4>'+choices('symbol',GUILD_SIGILS)+(h.crystal?'':`<button class="btn-sm crest-offer" onclick="guildDo('crystal')" ${saveData.items.gems?'':'disabled'}>${crest(GUILD_STYLES.findIndex(s=>s.symbol===18))} Serce Godbergu · 1 klejnot</button>`)+(h.roundTable?'':`<div class="crest-offer">${crest(GUILD_STYLES.findIndex(s=>s.symbol===19))} Krąg przysięgi · odblokuj Okrągły Stół</div>`)+'<h4>Kolory</h4>'+choices('color',GUILD_COLORS.map(c=>c[0]))+GUILD_COLORS.map(([label,ink,field,price],j)=>price&&!h.colors.includes(j)?`<button class="btn-sm" style="color:${ink};background:${field}" onclick="guildDo('color',${j})" ${saveData.gold<price?'disabled':''}>✦ ${label} · ${price} złota</button>`:'').join('')+'<h4>Tło tarczy</h4>'+choices('pattern',GUILD_FIELDS):crest(h.style)+'<p>Herb wybiera lider.</p>'}</article>`;
}
