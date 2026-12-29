let circleTeam=[],circleStage=null;
function renderCircle(){
 const s=saveData,[trees,fire,members,cards]=circleRequirements(s),open=circleOpen(s);
 document.getElementById('circleProgress').textContent=s.circleCleared.length+' / 10';
 const requirements=[['Drzewka kampanii',trees,Object.keys(TREE_HEROES).length],['Riandetta w ogniu',fire,40],['Członkowie Kręgu',members,3],['Członkowie z kartą',cards,3]];
 document.getElementById('circleGate').innerHTML=requirements.map(([label,n,max])=>'<span class="syn-pill '+(n>=max?'gold':'')+'">'+(n>=max?'✓ ':'○ ')+label+' '+n+'/'+max+'</span>').join('');
 const core=HEROES.filter(circleMember);
 document.getElementById('circleMembers').innerHTML=core.map(h=>'<button class="btn-sm" onclick="openHeroModal(\''+h.name+'\')"><span class="r-thumb">'+thumbImgTag(h.name)+'</span>'+h.name+'<small>'+(circleCard(s,h)?'✓':s.owned.includes(h.name)?'brak karty':'brak postaci')+'</small></button>').join('');
 document.getElementById('circleChoice').hidden=!open;
 if(open){
  if(!circleTeam.length)circleTeam=core.filter(h=>circleCard(s,h)).slice(0,3);
  const cost=circleTeam.reduce((n,h)=>n+h.cost,0);
  document.getElementById('circleCost').textContent=cost+'/25 pkt · '+circleTeam.length+'/5 · Krąg z kartą '+circleTeam.filter(h=>circleCard(s,h)).length+'/3';
  document.getElementById('circleSlots').innerHTML=circleTeam.map(h=>'<button class="btn-sm" onclick="pickCircle('+h.id+')">'+h.name+' ×</button>').join('');
  renderCircleRoster();
 }
 document.getElementById('circleRoute').innerHTML=CIRCLE_STAGES.map(st=>{
   const done=s.circleCleared.includes(st.num),available=open&&stageOpen(s.circleCleared,st.num,10);
   const legal=available&&circleLegal(s,circleTeam,st.num);
   return '<article class="circle-stage '+(done?'complete':available?'available':'')+'"><small>'+(done?'✓ ':available?'◆ ':'◇ ')+String(st.num).padStart(2,'0')+'</small><h3>'+st.title+'</h3><p>'+st.text+'</p><small>'+st.enemies.join(' · ')+'</small>'+(st.arenaMod?'<p>'+st.arenaMod.desc+'</p>':'')+'<button class="btn-gold" onclick="startCircle('+st.num+')" '+(legal?'':'disabled')+'>'+(legal?done?'Powtórz':'Walcz':available?'Uzupełnij skład':'Zamknięte')+'</button></article>';
 }).join('');
 chapterRoute('circle',CIRCLE_STAGES,s.circleCleared,open);
}
function renderCircleRoster(){
 const q=document.getElementById('circleSearch').value.trim().toLowerCase();
 const pool=HEROES.filter(h=>saveData.owned.includes(h.name)&&!circleTeam.includes(h)&&[h.name,h.trait].join(' ').toLowerCase().includes(q));
 const cost=circleTeam.reduce((n,h)=>n+h.cost,0);
 document.getElementById('circleRoster').innerHTML=pool.sort((a,b)=>a.cost-b.cost).map(h=>
 '<button class="r-card" onclick="pickCircle('+h.id+')" '+(circleTeam.length>=5||cost+h.cost>25?'disabled':'')+'><span class="r-card-inner"><span class="r-thumb">'+thumbImgTag(h.name)+'</span><span>'+h.name+' · '+h.cost+'</span></span></button>').join('');
}
function pickCircle(id){
 const h=HEROES[id];
 if(circleTeam.includes(h))circleTeam=circleTeam.filter(x=>x!==h);
 else if(validTeam([...circleTeam,h],saveData.owned,25,saveData.fusion))circleTeam.push(h);
 renderCircle();
}
function startCircle(n){
 if(!circleLegal(saveData,circleTeam,n))return;
 currentBattleMode='circle';activeCampaignStage=null;activeFireStage=null;circleStage=CIRCLE_STAGES[n-1];
 launchBattle(circleTeam.slice(),circleStage.enemies.map(name=>HERO_BY_NAME[name]),'Czarny Krąg · '+n,circleStage.title,circleStage.enemyScale,circleStage.arenaMod);
}
function revealScorpio(){
 const el=document.getElementById('revealScorpio');
 el.classList.toggle('still',mix.reduce);
 el.classList.add('show');
 el.querySelector('button').focus();
 playBattleSample('ascension',{priority:4,volume:.69,rate:1});
}
function skipReveal(){
 document.querySelectorAll('#revealScorpio,#revealHector').forEach(el=>el.classList.remove('show'));stopImpacts();
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.querySelector('#revealScorpio.show,#revealHector.show'))skipReveal()});