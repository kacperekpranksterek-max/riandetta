// No tokens or save data in the outbox. The server verifies the entire replay.
const scoreKey=()=> 'riandetta.pending.'+currentUser;
function persistScore(score){
  try{
    if(score)sessionStorage.setItem(scoreKey(),JSON.stringify(score));
    else sessionStorage.removeItem(scoreKey());
  }catch(error){reportStorage(error);}
}
function recoverScore(){
  try{
    const saved=JSON.parse(sessionStorage.getItem(scoreKey())||'null');
    if(saved&&typeof saved.id==='string'&&Array.isArray(saved.moves)){
      onlineSession.score=saved;
      retryScore();
    }
  }catch(error){reportStorage(error);}
}
function finishOnline(id,moves){
  const score={id,moves};
  onlineSession.score=score;
  persistScore(score);
  return retryScore(false);
}
function displayScore(score,message,retry=false,confirmed=false){
  const same=matchId===score.id;
  document.getElementById('retryScore').hidden=!retry;
  if(!same)return;
  const status=document.getElementById('scoreStatus');
  status.hidden=false;status.textContent=message;
  document.getElementById('retryEnd').hidden=!retry;
  document.getElementById('btnNextStage').disabled=!confirmed;
  document.getElementById('endRewards').hidden=!confirmed;
}
function retryScore(checkFirst=true){
  const session=onlineSession,score=session?.score;
  if(!score||session.sending)return pending;
  clearTimeout(session.retryTimer);
  session.sending=true;
  displayScore(score,'Potwierdzanie wyniku…');
  const task=pending.then(async()=>{
    if(session!==onlineSession)return;
    const receipt=()=>api('receipt',{id:score.id},session);
    let response=checkFirst?await receipt():null;
    if(!response||response.status==='pending'){
      try{
        const profile=await api('finish',score,session);
        response={status:'confirmed',profile};
      }catch(error){
        if(session!==onlineSession)return;
        // A missing HTTP response can mean a successful commit.
        response=await receipt();
        if(response.status==='pending'&&error.status!==409)throw error;
      }
    }
    if(session!==onlineSession)return;
    const ok=response.status==='confirmed';
    const message=ok?'Serwer potwierdził wynik.':'Nie udało się potwierdzić tej próby. Sprawdź aktualny postęp.';
    const hector=ok&&!saveData.owned.includes('Hector')&&response.profile.save.owned.includes('Hector');
    const unlocked=ok&&!saveData.owned.includes('Scorpio')&&response.profile.save.owned.includes('Scorpio');
    acceptProfile(response.profile);
    if(unlocked)revealScorpio();
    if(hector)revealHector();
    session.score=null;session.retryCount=0;
    persistScore(null);
    displayScore(score,message,false,ok);
    if(score.id!==matchId){
      if(!ok)alert(message);
      const screen=document.querySelector('.screen.active')?.id;
      if(screen==='campaignScreen')renderCampaign();
      if(screen==='conclaveScreen')renderConclave();
      if(screen==='circleScreen')renderCircle();
      if(screen==='fireScreen')renderFireCampaign();
      if(screen==='arenaScreen')loadArenaData();
      if(screen==='bossScreen')renderBossScreen();
    }
    return ok;
  }).catch(error=>{
    if(session!==onlineSession)return;
    let msg=error.status===401?'Zaloguj się ponownie w tej karcie.':'Brak potwierdzenia. Ponów po odzyskaniu połączenia.';
    if(error.update)msg=error.message;
    // A mobile data outage need not fire an 'online' event. Always check the receipt first.
    if(connectionFailure(error)){
      const delay=[2500,6000,15000][session.retryCount||0];
      if(!navigator.onLine)msg='Wynik czeka na połączenie. Zostaw tę kartę otwartą.';
      else if(delay){
        session.retryCount=(session.retryCount||0)+1;
        msg='Wynik czeka na zapis. Sprawdzę ponownie za '+Math.ceil(delay/1000)+' s.';
        session.retryTimer=setTimeout(()=>{
          if(onlineSession===session&&session.score===score&&navigator.onLine)retryScore();
        },delay);
      }
    }
    displayScore(score,msg,true);
    console.warn('Zapis wyniku',error.message);
  }).finally(()=>{session.sending=false;});
  pending=task;
  return task;
}
function resumePendingScore(){
  if(!onlineSession?.score||!navigator.onLine||document.hidden)return;
  retryScore();
}
window.addEventListener('online',resumePendingScore);
document.addEventListener('visibilitychange',resumePendingScore);
