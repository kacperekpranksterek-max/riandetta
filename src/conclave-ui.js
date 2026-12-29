let conclaveTeam=[],conclaveStage=null;
function renderConclave(){
 const s=saveData,[trees,fire,points]=conclaveRequirements(s),open=conclaveOpen(s);
 document.getElementById('conclaveProgress').textContent=s.conclaveCleared.length+' / 10';
 const requirements=[['Drzewka',trees,Object.keys(TREE_HEROES).length],['Riandetta w ogniu',fire,40],['Xeviki członka',points,21]];
 document.getElementById('conclaveGate').innerHTML=requirements.map(([label,n,max])=>'<span class="syn-pill '+(n>=max?'gold':'')+'">'+(n>=max?'✓ ':'○ ')+label+' '+n+'/'+max+'</span>').join('');
 const core=HEROES.filter(conclaveMember);
 document.getElementById('conclaveMembers').innerHTML=core.map(h=>'<button class="btn-sm" onclick="openHeroModal(HEROES['+h.id+'].name)"><span class="r-thumb">'+thumbImgTag(h.name)+'</span>'+h.name+'<small>'+(s.owned.includes(h.name)?conclavePoints(s,h)+'/21':'Nie posiadasz')+'</small></button>').join('');
 document.getElementById('conclaveChoice').hidden=!open;
 if(open){
  if(!conclaveTeam.length)conclaveTeam=core.filter(h=>conclavePoints(s,h)===21).slice(0,1);
  const cost=conclaveTeam.reduce((n,h)=>n+h.cost,0);
  document.getElementById('conclaveCost').textContent=cost+'/25 pkt · '+conclaveTeam.length+'/5 · '+(conclaveTeam.some(conclaveMember)?'✓ Konklawe':'Brak członka Konklawe');
  document.getElementById('conclaveSlots').innerHTML=conclaveTeam.map(h=>'<button class="btn-sm" onclick="pickConclave('+h.id+')">'+h.name+' ×</button>').join('');
  renderConclaveRoster();
 }
 document.getElementById('conclaveRoute').innerHTML=CONCLAVE_STAGES.map(st=>{
   const done=s.conclaveCleared.includes(st.num),available=open&&stageOpen(s.conclaveCleared,st.num,10);
   const legal=available&&conclaveLegal(s,conclaveTeam,st.num);
   return '<article class="circle-stage '+(done?'complete':available?'available':'')+'"><small>'+(done?'✓ ':available?'◆ ':'◇ ')+String(st.num).padStart(2,'0')+'</small><h3>'+st.title+'</h3><p>'+st.text+'</p><small>'+st.enemies.join(' · ')+'</small>'+(st.num>=9?'<small>Xeviki rywali · '+Object.values(Object.values(st.opponent)[0]).reduce((a,b)=>a+b,0)+'/21</small>':'')+(st.arenaMod?'<p>'+st.arenaMod.desc+'</p>':'')+'<button class="btn-gold" onclick="startConclave('+st.num+')" '+(legal?'':'disabled')+'>'+(legal?done?'Powtórz':'Walcz':available?'Uzupełnij skład':'Zamknięte')+'</button></article>';
 }).join('');
 chapterRoute('conclave',CONCLAVE_STAGES,s.conclaveCleared,open);
}
function renderConclaveRoster(){
 const q=document.getElementById('conclaveSearch').value.trim().toLowerCase();
 const pool=HEROES.filter(h=>saveData.owned.includes(h.name)&&!conclaveTeam.includes(h)&&[h.name,h.trait].join(' ').toLowerCase().includes(q));
 const cost=conclaveTeam.reduce((n,h)=>n+h.cost,0);
 document.getElementById('conclaveRoster').innerHTML=pool.sort((a,b)=>a.cost-b.cost).map(h=>
 '<button class="r-card" onclick="pickConclave('+h.id+')" '+(conclaveTeam.length>=5||cost+h.cost>25?'disabled':'')+'><span class="r-card-inner"><span class="r-thumb">'+thumbImgTag(h.name)+'</span><span>'+h.name+' · '+h.cost+'</span></span></button>').join('');
}
function pickConclave(id){
 const h=HEROES[id];
 if(conclaveTeam.includes(h))conclaveTeam=conclaveTeam.filter(x=>x!==h);
 else if(validTeam([...conclaveTeam,h],saveData.owned,25,saveData.fusion))conclaveTeam.push(h);
 renderConclave();
}
function startConclave(n){
 if(!conclaveLegal(saveData,conclaveTeam,n))return;
 currentBattleMode='conclave';activeCampaignStage=null;activeFireStage=null;conclaveStage=CONCLAVE_STAGES[n-1];
 launchBattle(conclaveTeam.slice(),conclaveStage.enemies.map(name=>HERO_BY_NAME[name]),'Konklawe · '+n,conclaveStage.title,conclaveStage.enemyScale,conclaveStage.arenaMod);
}
function revealHector(){
 const el=document.getElementById('revealHector');
 el.classList.toggle('still',mix.reduce);
 el.classList.add('show');
 el.querySelector('button').focus();
 playBattleSample('conclave',{priority:4,volume:.68,rate:1});
}
