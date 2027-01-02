let archiveData=null,archiveVersion=0,playbackTimer=0,playback=null,playbackAt=0;
const archiveModes={campaign:'Drzewka',fire:'Riandetta w ogniu',circle:'Czarny Krąg',conclave:'Konklawe',arena:'Arena',pvp_live:'PvP',boss:'Troll Radi',golem:'Golem',toro:'Horda Toro'};
const archiveOutcomes={win:'Wygrana',loss:'Porażka',draw:'Remis',boss:'Radi'};
const archiveKey=(owner=currentUser)=> 'riandetta.chronicle.'+owner;
const arenaDirection=r=>(r.attack?'Atak · Ty → ':'Obrona · ')+escapeHtml(r.opponent)+(r.attack?'':' → Ty');
const archiveBody=()=>document.getElementById('archiveContent');
const listTeams=row=>[row.own.join(' · '),row.enemy.join(' · ')].map(escapeHtml);
const battleCaption=r=>r.mode==='arena'?arenaDirection(r):escapeHtml(archiveModes[r.mode]||'Walka')+(r.stage?' · '+Number(r.stage):'');
function readLocalRecords(owner){
 const saved=JSON.parse(localStorage.getItem(archiveKey(owner))||'null');
 return saved&&Array.isArray(saved.records)&&Array.isArray(saved.heroes)?saved:{heroes:[],records:[]};
}
function saveLocalRecord(b,frames,owner=currentUser,side='ally'){
 try{
  const log=readLocalRecords(owner),stage=({campaign:activeCampaignStage,fire:activeFireStage,circle:circleStage,conclave:conclaveStage})[b.mode];
  const record=matchRecord(b,frames,side,Date.now(),crypto.randomUUID(),stage?.num);
  log.records.unshift(record);log.records.length=Math.min(12,log.records.length);
  if(side==='ally')for(const row of performanceRows(record)){
   const old=log.heroes.find(h=>h.name===row.name);
   if(old)for(const k of ['n','w','d','damage','heal','shield'])old[k]+=row[k];
   else log.heroes.push(row);
  }
  let payload=JSON.stringify(log);
  while(log.records.length>1&&payload.length>310000){log.records.pop();payload=JSON.stringify(log);}
  localStorage.setItem(archiveKey(owner),payload);
  return record.summary.id;
 }catch{document.getElementById('storageError').hidden=false;}
}
function pauseReplay(){
 clearTimeout(playbackTimer);playbackTimer=0;
 const toggle=document.getElementById('playReplay');if(toggle)toggle.textContent='Odtwórz';
}
function closeArchive(){
 archiveVersion++;pauseReplay();playback=archiveData=null;
 archiveBody()?.replaceChildren();
}
async function renderArchive(){
 const version=++archiveVersion;
 document.getElementById('archiveHint').textContent='Wczytywanie…';
 try{
  let data;
  if(onlineSession)data=await api('archive',{scope:'arena'});
  else{
   localSeasons();
   const local=readLocalRecords();
   data={...local,arenaLog:saveData.arenaLog,history:local.records.map(r=>r.summary),periods:saveData.localPeriods||[]};
  }
  if(version!==archiveVersion)return;
  // A replay can expire before its Arena entry. Never infer identity from timestamps.
  const available=new Map(data.history.filter(r=>r.mode==='arena').map(r=>[r.id,r]));
  data.history=(data.arenaLog||[]).slice(0,20).map(r=>({
    ...available.get(r.replayId),mode:'arena',time:r.at,opponent:r.opponent,attack:r.attack,
    outcome:r.result,delta:r.delta,elo:r.elo
  }));
  archiveData=data;switchArchive('history');
 }catch(error){if(version===archiveVersion)document.getElementById('archiveHint').textContent=error.message;}
}
function switchArchive(key){
 if(!archiveData)return;
 archiveVersion++;pauseReplay();playback=null;
 const body=archiveBody(),hint=document.getElementById('archiveHint'),rows=archiveData[key];
 document.querySelectorAll('[data-archive]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.archive===key)));
 if(key==='history'){
  hint.textContent='Ostatnie 20 walk na Arenie. Strzałka prowadzi od atakującego do obrońcy. Nick pochodzi z chwili walki.';
  body.innerHTML=rows.map((r,i)=>{
   const replay=r.id?'<button class="btn-sm" onclick="openReplay('+i+')">Powtórka · '+Number(r.turns)+' akcji</button>':'';
   const teams=r.id?listTeams(r):null;
   return '<article class="match-line"><div><strong>'+battleCaption(r)+'</strong><p>'+new Date(r.time).toLocaleString('pl-PL')+'</p>'+
    (teams?'<p>'+teams[0]+'</p><p class="archive-muted">Przeciwnik · '+teams[1]+'</p>':'')+'</div><b>'+
    escapeHtml(archiveOutcomes[r.outcome]||'')+' · '+(r.delta>0?'+':'')+Number(r.delta)+' ELO</b>'+replay+'</article>';
  }).join('');
 }else if(key==='heroes'){
  hint.textContent=(onlineSession?'Wyniki wszystkich graczy na tym serwerze.':'Wyniki Twojego konta lokalnego.')+' Od tej aktualizacji liczymy ataki Areny i obie strony PvP. Popularność to udział w obsadzonych miejscach. Obrażenia, leczenie i tarcze podano na występ.';
  const sum=rows.reduce((n,h)=>n+Number(h.n),0),pct=n=>(100*n).toFixed(1)+'%';
  body.innerHTML='<div class="archive-table"><table><thead><tr><th>Bohater</th><th>Walki</th><th>Popularność</th><th>Wygrane</th><th>Remisy</th><th>Obrażenia</th><th>Leczenie</th><th>Absorpcja</th></tr></thead><tbody>'+
    [...rows].sort((a,b)=>b.n-a.n||b.w/b.n-a.w/a.n).map(h=>'<tr><th>'+escapeHtml(h.name)+'</th>'+
    [h.n,pct(h.n/sum),pct(h.w/h.n),h.d,...['damage','heal','shield'].map(k=>Math.round(h[k]/h.n))].map(x=>'<td>'+escapeHtml(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
 }else{
  hint.textContent='Ostatnie 84 rozliczenia. ELO i miejsce pochodzą z końca danego dnia. Złoto za Radiego jest naliczane przy zamknięciu tygodnia.';
  body.innerHTML=rows.map(x=>'<article class="match-line"><strong>'+escapeHtml(x.day)+(x.reset?' · Koniec sezonu':'')+'</strong><span>Arena · '+(x.rank?'#'+Number(x.rank):'poza rankingiem')+' · '+Number(x.elo)+' ELO<br>Radi · '+Number(x.best||0)+' obrażeń</span><b>+'+Number(x.arena)+' złota do sumy tygodnia'+(x.reset?'<br>+'+Number(x.radi)+' za Radiego':'')+'</b></article>').join('');
 }
 if(!rows.length)body.textContent='Brak zapisanych wyników.';
}
async function openReplay(index){
 const v=++archiveVersion;
 try{
  const row=archiveData.history[index];
  const record=onlineSession?await api('replay',{id:row.id}):archiveData.records.find(t=>t.summary.id===row.id);
  if(v!==archiveVersion)return;
  playback=record;
  archiveBody().innerHTML='<div class="play-toolbar"><button class="btn-sm" onclick="switchArchive(\'history\')">← Lista</button><strong>'+battleCaption(row)+'</strong><button class="btn-sm" onclick="pauseReplay();showReplayFrame(playbackAt-1)">Wstecz</button><button class="btn-gold" id="playReplay" onclick="playReplay()">Odtwórz</button><button class="btn-sm" onclick="pauseReplay();showReplayFrame(playbackAt+1)">Dalej</button><select id="playRate" aria-label="Prędkość"><option value="1">1×</option><option value="2">2×</option><option value="3">3×</option></select></div><input id="playRange" type="range" min="0" max="'+(record.frames.length-1)+'" step="1" aria-label="Akcja" oninput="pauseReplay();showReplayFrame(+this.value)"><div id="playBoard"></div>';
  showReplayFrame(0);
 }catch(error){if(v===archiveVersion)document.getElementById('archiveHint').textContent=error.message;}
}
function showReplayFrame(i){
 const {line,frames}=playback;
 playbackAt=Math.max(0,Math.min(frames.length-1,i));
 const [round,actor,target,skill,health,events]=frames[playbackAt];
 document.getElementById('playRange').value=playbackAt;
 const name=i=>escapeHtml(line[i]?.name||'');
 const team=own=>'<div class="replay-side">'+line.map((u,k)=>{
  if(u.mine!==own||!(Object.hasOwn(HERO_BY_NAME,u.name)||u.name===TROLL_RADI.name||u.name===GOLEM.name||u.name===HORDA_TORO.name))return '';
  const [hp,shield]=health[k];
  return '<div class="replay-hero '+(hp?'':'fallen ')+(actor===k?'caster':target===k?'recipient':'')+'"><img alt="" src="'+getImgCandidates(u.name)[0]+'"><strong>'+name(k)+'</strong><meter value="'+Number(hp)+'" max="'+Number(u.hp)+'"></meter>'+Number(hp)+' HP'+(shield?' +'+Number(shield):'')+'</div>';
 }).join('')+'</div>';
 const last=playbackAt===frames.length-1;
 document.getElementById('playBoard').innerHTML=team(false)+'<div class="replay-caption">Runda '+Number(round)+' · '+playbackAt+'/'+(frames.length-1)+'<h3>'+(skill?name(actor)+' · '+escapeHtml(skill)+' → '+name(target):'Początek walki')+'</h3>'+
  events.map(([k,text])=>name(k)+' '+escapeHtml(text)).join(' • ')+'</div>'+team(true)+
  (last?'<p>'+escapeHtml(archiveOutcomes[playback.summary.outcome])+' · Obrażenia postaci</p>'+line.map((u,i)=>name(i)+' '+Number(u.damage)).join(' · '):'');
 if(last)pauseReplay();
}
function playReplay(){
 if(playbackTimer)return pauseReplay();
 if(playbackAt===playback.frames.length-1)showReplayFrame(0);
 document.getElementById('playReplay').textContent='Pauza';
 const next=()=>{playbackTimer=setTimeout(()=>{if(!playback)return;showReplayFrame(playbackAt+1);if(playbackTimer)next();},1100*MOTION_TIME/Number(document.getElementById('playRate').value))};
 next();
}
