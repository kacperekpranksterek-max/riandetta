// The server accepts one rules version. Never replay a rejected action after an update.
let versionCheck=null,versionCheckedAt=0,refreshingGame=false;
function downloadGame(rules){
  if(refreshingGame)return;
  refreshingGame=true;
  const url=new URL(location.href);
  url.searchParams.set('wydanie',String(rules));
  url.searchParams.set('pobierz',String(Date.now()));
  location.replace(url.href);
}
function showGameUpdate(rules){
  let notice=document.getElementById('gameUpdate');
  if(!notice){
    notice=document.createElement('button');
    notice.id='gameUpdate';
    notice.type='button';
    notice.className='btn-gold';
    document.body.append(notice);
  }
  notice.textContent='Pobierz aktualizację gry · wersja '+rules;
  notice.onclick=()=>downloadGame(rules);
}
function checkGameVersion(){
  if(!hostedUrl)return Promise.resolve(false);
  if(versionCheck)return versionCheck;
  versionCheckedAt=Date.now();
  versionCheck=(async()=>{
    const res=await fetch(hostedUrl+'/functions/v1/riandetta',{cache:'no-store',signal:AbortSignal.timeout(6000)});
    if(!res.ok)return false;
    const {game,rules}=await res.json();
    if(game!=='Riandetta'||!Number.isSafeInteger(rules))return false;
    const url=new URL(location.href);
    if(rules===COMBAT_VERSION){
      document.getElementById('gameUpdate')?.remove();
      if(url.searchParams.has('wydanie')&&url.searchParams.has('pobierz')){
        url.searchParams.delete('wydanie');
        url.searchParams.delete('pobierz');
        history.replaceState(history.state,'',url);
      }
      return false;
    }
    // Pages can lag behind the server. Try only once, and never interrupt a game in progress.
    if(rules>COMBAT_VERSION&&url.searchParams.get('wydanie')!==String(rules)&&!currentUser
       &&document.getElementById('authScreen').classList.contains('active')){
      downloadGame(rules);
    }else if(!refreshingGame)showGameUpdate(rules);
    return true;
  })().catch(()=>false).finally(()=>{versionCheck=null;});
  return versionCheck;
}
