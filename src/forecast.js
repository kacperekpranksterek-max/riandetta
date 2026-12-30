// Construct just the opening state. No authorization, turn, inventory or match history.
const forecastDialog=document.getElementById('forecast');
let forecastRun;
forecastDialog.addEventListener('close',()=>{forecastRun=null;});
function openForecast(mode,index){
 if(battle||!saveData)return;
 const practice=mode==='sandbox'||mode==='duel1v1';
 const hero=id=>HERO_BY_NAME[document.getElementById(id).value];
 const teams={
  campaign:()=>getCampaignTeam(saveData.activeTree),fire:()=>fireTeamPick,conclave:()=>conclaveTeam,
  golem:()=>toroTeam,toro:()=>toroTeam,circle:()=>circleTeam,arena:()=>arenaTeamPick,boss:()=>bossTeamPick,pvp_live:()=>pvpTeamPick,
  sandbox:()=>allyPick,duel1v1:()=>[hero('duelAllySelect')],solo:()=>[HEROES[index]]
 };
 const team=teams[mode]().slice();
 if(!team.length||team.some(h=>!h))return alert('Wybierz bohatera do podglądu.');
 const stages={
  campaign:()=>[getTreeStages(saveData.activeTree),saveData.cleared[saveData.activeTree]],
  fire:()=>[getFireStages(),saveData.fireCleared],
  conclave:()=>[CONCLAVE_STAGES,saveData.conclaveCleared],
  circle:()=>[CIRCLE_STAGES,saveData.circleCleared]
 };
 const [options,cleared]=stages[mode]?.()||[[],[]];
 const enemies=mode==='golem'?[GOLEM]:mode==='toro'?[HORDA_TORO]:mode==='boss'?[TROLL_RADI]:mode==='sandbox'?enemyPick.slice():mode==='duel1v1'?[hero('duelEnemySelect')]:
  [];
 const selector=document.getElementById('forecastStage');
 selector.replaceChildren(...options.map(s=>new Option('Poziom '+s.num+(s.title?' · '+s.title:''),s.num)));
 selector.parentElement.hidden=!options.length;
 if(options.length)selector.value=options.find(s=>!cleared.includes(s.num))?.num||options.at(-1).num;
 const points=document.getElementById('forecastPoints');
 points.replaceChildren(new Option('Przydzielone','own'),new Option('Bez Xevików','none'));
 if(practice&&practiceUpgrades){points.add(new Option('Testowe','practice'));points.value='practice';}
 const cards=document.getElementById('forecastCards');
 cards.value=practice&&!document.getElementById('practiceStories').checked?'none':'own';
 const preset=practice&&document.getElementById('practiceAlly')?.value;
 const fixed=preset&&preset!=='custom';
 points.disabled=cards.disabled=!!fixed;
 if(fixed){
  if(preset==='base')points.value='none';
  else{points.add(new Option('Testowe 21/21','max'));points.value='max';}
  cards.value=preset==='full'?'all':'none';
 }
 forecastRun={team,mode,enemies,options,practice};
 paintForecast();forecastDialog.showModal();forecastDialog.scrollTop=0;
}
const previewStats={hp:'HP',atk:'Atak',def:'Obrona',init:'Inicjatywa',crt:'Krytyk',evd:'Unik',prc:'Przebicie',cnt:'Kontra',ls:'Kradzież życia',flank:'Flanka',shield:'Tarcza'};
function previewRows(h,upgraded,formation,final,mod,withGear){
 const pct=['crt','evd','prc','cnt','ls','flank'];
 return Object.entries(previewStats).map(([k,label])=>{
  const percent=pct.includes(k);
  const number=unit=>{
   let n=unit[k]||0;
   if(k==='evd')n=Math.min(ENG.evdCap,n+(unit.side&&mod==='sandobis' ? .05 : 0));
   return Math.round(n*(percent?10000:100))/100;
  };
  const values=[h,upgraded,...(withGear?[withGear]:[]),formation,final].map(number);
  const fmt=(n,change=false)=>change&&!n?'·':(change&&n>0?'+':'')+n.toLocaleString('pl-PL',{maximumFractionDigits:2})+(percent?(change?'':'%'):'');
  const cells=values.slice(1).map((v,i)=>{
   const delta=Math.round((v-values[i])*100)/100;
   return '<td class="'+(delta>0?'plus':delta<0?'minus':'flat')+'">'+fmt(delta,true)+'</td>';
  });
  return '<tr data-stat="'+k+'"><th scope="row">'+label+'</th><td>'+fmt(values[0])+'</td>'+cells.join('')+'<td>'+fmt(values.at(-1))+'</td></tr>';
 }).join('');
}
function paintForecast(){
 const {mode,team,enemies,options,practice}=forecastRun;
 const stage=options.find(s=>s.num===+document.getElementById('forecastStage').value);
 const friends=mode==='campaign'?team.slice(0,stage.pCount):team;
 const foes=stage?stage.enemies.map(n=>HERO_BY_NAME[n]):enemies;
 const root=document.getElementById('forecastBody');
 if(!validTeam(friends,null,25,true)||foes.length&&!['boss','toro','golem'].includes(mode)&&!validTeam(foes,null,25,true)){
  root.textContent='Sprawdź koszt i liczbę postaci w obu składach.';return;
 }
 const source=document.getElementById('forecastPoints').value;
 let upgrades=source==='none'?{}:source==='practice'?practiceUpgrades:saveData.xevikUpgrades;
 const selection=document.getElementById('forecastCards').value;
 let histories=selection==='none'?{}:selection==='all'?Object.fromEntries(HEROES.map(h=>[h.name,ALL_STORIES.filter(c=>c.hero===h.name).map(c=>c.number)])):saveData.historyCards;
 const setup={mode,pollen:saveData.pollen,equipment:saveData.equipment,preview:true,seed:1,upgrades,mod:stage?.arenaMod,scale:stage?.enemyScale,opponent:stage?.opponent||forecastRun.opponent};
 const test={...setup,histories,opponentHistories:practice?histories:{}};
 if(practice){
  applyPractice(test,friends,foes);
  if(document.getElementById('practiceAlly').value==='custom')test.upgrades=upgrades;
  upgrades=test.upgrades;histories=test.histories;
 }
 const baseline=new Battle(friends,foes,{...test,histories:{},opponentHistories:{}});
 const start=new Battle(friends,foes,test);
 const random=start.units.some(u=>u.stories.some(id=>CARD_BY_ID[id].effect.opening?.target==='random'));
 const syn=lineupSynergies(friends,mode,upgrades).tags;
 const cohesion=competitiveMode(mode)&&formationCohesion(friends);
 const note=[
  start.factionBonus?'Korekta frakcji · HP i ATK '+(start.factionBonus>0?'+':'')+start.factionBonus.toFixed(1)+'%':'',
  cohesion?'Powiązania w drużynie · '+(cohesion.links.join(' / ')||'brak')+'. '+(cohesion.penalty?'Dodaj parę ze wspólną klasą lub królestwem albo połącz nakładanie efektu z premią za ten efekt.':'Pełne zgranie.'):'',
  competitiveMode(mode)?'Balans HP i ATK uwzględnia zgranie. Zależy też od składu i wydanych Xevików. Starcia dwóch jednolitych frakcji mają dodatkową korektę.':'',
  practice?'Przeciwnik AI · '+document.getElementById('practiceEnemy').selectedOptions[0].textContent:'',
  mode==='solo'?'Bohater solo. Warunki drużynowe sprawdzisz przy wyborze składu.':'',
  mode==='campaign'?'Kampania daje +8% HP i ATK. Ten etap wykorzystuje pierwsze '+friends.length+' postaci.':'',
  mode==='arena'?'Podgląd własnego składu. Ulepszenia rywala pozostają ukryte.':'',
  foes.length?'Przeciwnicy · '+foes.map(h=>h.name).join(', '):'Bez wskazanego rywala pomijamy premie zależne od przeciwnika.',
  random?'Pokazano przykładowego odbiorcę losowej tarczy. W walce może trafić do innej postaci.':'',
  selection==='all'?'Symulacja także niezdobytych kart.':'',
  'Podgląd nie zużywa prób ani przedmiotów. Zmiany procentów podano w punktach procentowych. Unik uwzględnia limit '+Math.round(100*ENG.evdCap)+'%.'
 ].filter(Boolean);
 const lines=note.map(t=>'<p>'+escapeHtml(t)+'</p>').join('');
 const rows=friends.map((h,i)=>{
  const unit=start.units[i],points=cleanPoints(upgrades[h.name]);
  const gear=Object.keys(test.equipment||{}).filter(k=>test.equipment[k]===h.name);
  const equipped=gear.length?{...h,...getEffectiveHeroStats(h,upgrades,test.equipment)}:null;
  const stats=previewRows(h,{...h,...getEffectiveHeroStats(h,upgrades)},baseline.units[i],unit,start.mod,equipped);
  const status=ALL_STORIES.filter(c=>c.hero===h.name).map(card=>{
  const included=unit.stories.includes(card?.id);
  const state=included?'Aktywna':selection==='none'?'Karty wyłączone':!histories[h.name]?.includes(card.number)?'Brak karty':card?.condition.enemy&&!foes.length?'Zależy od wroga':'Warunek niespełniony';
  return card?'<p class="forecast-card"><b class="'+(included?'plus':'')+'">'+('I'.repeat(card.number)+' · '+state)+'</b> · '+escapeHtml(card.unlock)+'<br>'+escapeHtml(describeStory(card))+'</p>':'';
  }).join('');
  return `<article><h3>${escapeHtml(h.name)} <small>${Object.values(points).reduce((a,b)=>a+b,0)}/21 Xevików</small></h3>
   ${gear.length?'<small>Wyposażenie · '+gear.map(k=>FORGE_ITEMS[k].name).join(' i ')+'</small>':''}
   <div class="forecast-scroll"><table aria-label="Statystyki ${escapeHtml(h.name)}"><thead><tr><th>Cecha</th><th>Baza</th><th>Xeviki</th>${gear.length?'<th>Sprzęt</th>':''}<th>Skład<br>i tryb</th><th>Karty</th><th>Start</th></tr></thead>
   <tbody>${stats}</tbody></table></div>${status}</article>`;
 }).join('');
 root.innerHTML=lines+'<div class="syn-bar">'+syn.map(t=>'<span class="syn-pill '+t.cls+'">'+escapeHtml(t.txt)+'</span>').join('')+'</div>'+rows;
}
