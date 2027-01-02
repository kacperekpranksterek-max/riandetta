const hostedUrl=document.body.dataset.online;
let onlineSession=null, pending=Promise.resolve();
// Reopen a visible ladder on a fresh server day, even for an idle tab.
// The browser timer only requests data. The server decides the current period.
function refreshSeasonScreen(){
  if(!currentUser||document.hidden||(onlineSession&&!navigator.onLine))return;
  if(document.getElementById('collectionScreen').classList.contains('active')&&!document.getElementById('treasuryPane').hidden)refreshTreasury();
  if(document.getElementById('arenaScreen').classList.contains('active'))loadArenaData();
  if(document.getElementById('bossScreen').classList.contains('active'))renderBossScreen();
}
document.addEventListener('visibilitychange',refreshSeasonScreen);
setInterval(refreshSeasonScreen,60000);
async function authRequest(path,options){
  let res;
  try{
    res=await fetch(hostedUrl+'/auth/v1/'+path,options);
    if(res.status>=500)throw Error();
    return {res,data:await res.json()};
  }catch(cause){
    throw Object.assign(Error('Logowanie chwilowo niedostępne. Spróbuj ponownie za chwilę.'),{cause,network:!res||res.ok,status:res?.status});
  }
}
async function refreshAccess(session){
  const {res,data:next}=await authRequest('token?grant_type=refresh_token',{
    method:'POST',headers:{apikey:document.body.dataset.publicKey,'Content-Type':'application/json'},
    body:JSON.stringify({refresh_token:session.refresh}),signal:AbortSignal.timeout(15000)
  });
  if(res.status===429)throw Object.assign(Error('Spróbuj ponownie za kilka minut.'),{status:429});
  if(!res.ok||!next.access_token||session!==onlineSession)throw Object.assign(Error('Sesja wygasła. Zaloguj się ponownie.'),{status:res.status===400?401:res.status});
  session.token=next.access_token;session.refresh=next.refresh_token;
  session.expires=Date.now()+next.expires_in*1000;rememberSession();
}
const retryReads=new Set(['signin','me','receipt','arena','boss','guildView','archive','replay','arenaInsights','treasury']);
const confirmedOrders=new Set(['history','supply','rename','chestBuy','chestOpen','guild','forge','collect','lesson','giveStory','giveGuild','giveTree']);
function connectionFailure(error){
  return error.network===true||error.name==='TimeoutError'||(error.status>=500&&error.status<=504);
}
async function api(cmd,params={},session=onlineSession){
  if(session!==onlineSession)throw Error('Zakończono sesję');
  if(hostedUrl&&session?.refresh&&Date.now()+60000>=session.expires){
   session.renewal??=refreshAccess(session).finally(()=>{delete session.renewal;});
   await session.renewal;
  }
  const body=JSON.stringify({...params,cmd,rules:COMBAT_VERSION});
  try{return await gameRequest(cmd,body,session);}
  catch(e){
    if(session!==onlineSession||!session||!connectionFailure(e)||!navigator.onLine)throw e;
    // Retry once only for reads and orders deduplicated by the server, with the original payload.
    const recover=cmd==='start'&&params.order;
    if(!recover&&!retryReads.has(cmd)&&!(params.order&&confirmedOrders.has(cmd)))throw e;
    await new Promise(resolve=>setTimeout(resolve,650));
    if(session!==onlineSession||!navigator.onLine)throw e;
    if(recover)return gameRequest('recoverStart',JSON.stringify({cmd:'recoverStart',order:params.order,rules:COMBAT_VERSION}),session);
    return gameRequest(cmd,body,session);
  }
}
async function gameRequest(cmd,body,session){
  let response,data;
  try{
    response=await fetch(hostedUrl?hostedUrl+'/functions/v1/riandetta':'/api',{method:'POST',headers:{'Content-Type':'application/json',...(session?{Authorization:'Bearer '+session.token}:{})},
      body,signal:AbortSignal.timeout(cmd==='poll'?7000:15000)});
    data=await response.json();
  }catch(cause){
    throw Object.assign(Error('Nie udało się potwierdzić odpowiedzi serwera. Sprawdź połączenie.'),{cause,network:!response||response.ok,status:response?.status});
  }
  if(session!==onlineSession)throw Error('Zakończono sesję');
  if(!response.ok){
    const stale=response.status===409&&data.error==='Odśwież grę.';
    if(hostedUrl&&(stale||(cmd==='registerNick'&&response.status===401))){
      // Authentication succeeded before the rules check. Retain the tab's session, never the password.
      if(stale&&cmd==='signin')rememberSession();
      if(await checkGameVersion())throw Object.assign(Error('Pobierz aktualizację gry.'),{update:true});
    }
    throw Object.assign(Error(data.error||'Błąd serwera'),{status:response.status});
  }
  return data;
}
function acceptProfile(a){
  if(!onlineSession||a.username!==currentUser||a.rev<revision)return;
  updateSpeedGrant(a.speed);currentDisplayName=a.display_name;onlineSession.arena={wins:a.wins,losses:a.losses,draws:a.draws};
  revision=a.rev;saveData=normalizeSave(a.save);updateTopBar();
  if(document.getElementById('conclaveScreen').classList.contains('active'))renderConclave();
}
async function onlineLogin(email,password,register){
  clearTimeout(resumeTimer);resumeTries=0;
  let token,refresh,expires;
  if(hostedUrl){
    const byNick=!email.includes('@');
    if(byNick){
     const nick=loginNick(email,!register);
     email=await nickAddress(nick);
     if(register)await api('registerNick',{nick,password},null);
    }else if(email.toLowerCase().endsWith('.invalid'))throw Error('Podaj nick albo prawidłowy e-mail.');
    const {res:auth,data}=await authRequest(register&&!byNick?'signup':'token?grant_type=password',{
     method:'POST',headers:{apikey:document.body.dataset.publicKey,'Content-Type':'application/json'},
     body:JSON.stringify({email,password}),signal:AbortSignal.timeout(15000)
    });
    if(!auth.ok)throw Error(auth.status===429?'Spróbuj ponownie za kilka minut.':byNick?(register?'Konto utworzone. Przejdź do logowania.':'Sprawdź nick i hasło.'):register?'Sprawdź adres e-mail i hasło (minimum 6 znaków).':'Sprawdź adres, hasło i potwierdzenie e-mail.');
    token=data.access_token;refresh=data.refresh_token;expires=Date.now()+data.expires_in*1000;
  }else ({token}=await api('auth',{email,password,register}));
  if(!token)throw Error('Potwierdź konto przez e-mail i zaloguj się.');
  return startSession(token,refresh,expires);
}
async function startSession(token,refresh,expires){
  onlineSession={token,refresh,expires};
  try{
    const a=await api('signin');
    updateSpeedGrant(a.speed);onlineSession.admin=a.admin;onlineSession.arena={wins:a.wins,losses:a.losses,draws:a.draws};
    loginUser(a.username,a.display_name,a.save);revision=a.rev;
    onlineSession.room=a.room;
    document.getElementById('resumeRoom').hidden=!a.room;
    rememberSession();recoverScore();
  }catch(e){onlineSession=null;throw e;}
}
function disconnectOnline(){
  clearTimeout(onlineSession?.retryTimer);
  clearTimeout(resumeTimer);resumeTries=0;
  onlineSession=null;pending=Promise.resolve();rememberSession();
  showConnectionState();
  for(const id of ['resumeRoom','retryScore','retryEnd','scoreStatus'])document.getElementById(id).hidden=true;
}
function syncPreferences(cmd='prefs',params={}){
  const session=onlineSession;
  if(cmd==='prefs'){
    const {activeTree,favorites,frame,avatarHero,avatarPos,activeTitle,campaignTeams,treeOrder,savedTeams,teamNames,notifiedAch}=saveData;
    params={prefs:structuredClone({activeTree,favorites,frame,avatarHero,avatarPos,activeTitle,campaignTeams,treeOrder,savedTeams,teamNames,notifiedAch})};
  }
  updateTopBar();
  const task=pending.then(async()=>{
    if(session!==onlineSession)return;
    const a=await api(cmd,{...params,rev:revision},session);
    revision=a.rev;
    if(task===pending)acceptProfile(a);
    return a;
  }).catch(async e=>{
    if(session!==onlineSession)return;
    try{acceptProfile(await api('me'));}catch(err){console.warn('Synchronizacja',err);document.getElementById('storageError').hidden=false;}
    alert(e.message);
  });
  pending=task;
  return task;
}
async function renderAdminUsers(){
  const sel=document.getElementById('adminUserSelect');
  const panel=sel.closest('.box');
  const metrics=document.getElementById('arenaInsightPanel');
  metrics.hidden=!onlineSession?.admin;
  if(arenaDataForAdmin?.session!==onlineSession){
    arenaDataForAdmin=null;metrics.open=false;
    document.getElementById('insightList').replaceChildren();
    document.getElementById('insightInfo').textContent='';
  }
  panel.hidden=!!onlineSession&&!onlineSession.admin;
  if(panel.hidden)return;
  try{
    const rows=onlineSession?await api('users'):[[currentUser,'Twój lokalny zapis']];
    const previous=sel.value;
    sel.replaceChildren(...rows.map(([key,label,access])=>new Option(label+(access?.limit===4?' · ×4':access?.limit===2?access.remaining?' · ×2 do '+new Date(Date.now()+access.remaining).toLocaleString('pl-PL'):' · ×2 stale':''),key)));
    if(rows.some(r=>r[0]===previous))sel.value=previous;
    document.getElementById('adminSpeed').hidden=!onlineSession;
    document.getElementById('adminGifts').hidden=!onlineSession?.admin;
    const giftSelect=(id,options)=>{
      const el=document.getElementById(id),old=el.value;
      el.replaceChildren(...options.sort((a,b)=>a[0].localeCompare(b[0],'pl')).map(([name,value])=>new Option(name,value)));
      if(options.some(o=>o[1]===old))el.value=old;
    };
    const trees=document.getElementById('adminTrees'),select=document.getElementById('giftTree');
    trees.hidden=!onlineSession?.admin;
    if(!trees.hidden){
      select.replaceChildren(new Option('Wybierz drzewko',''),
        ...Object.keys(TREE_HEROES).sort((a,b)=>a.localeCompare(b,'pl')).map(t=>new Option(t,t)),
        new Option('Wszystkie zwykłe drzewka (11)','all'));
      const reset=()=>{
        document.getElementById('treeStatus').textContent='';
        document.getElementById('completeTree').disabled=!sel.value||!select.value;
      };
      sel.onchange=select.onchange=reset;reset();
    }
    giftSelect('giftHero',HEROES.map(h=>[h.name,h.name]));
    giftSelect('giftGuild',rows.filter(r=>r[3]).map(r=>[r[3].name,r[3].id]));
  }catch(e){document.getElementById('adminGrantMsg').textContent=e.message;}
}
async function adminGrantResource(kind){
  const amount=Number(document.getElementById('adminGrantAmt').value),uid=document.getElementById('adminUserSelect').value;
  if(!canDevelop()||!Number.isSafeInteger(amount)||amount<=0||amount>100000||!['gold','xevik','chests','linen','gems','steel'].includes(kind))return;
  if(onlineSession){
    if(!onlineSession.admin||!await syncPreferences('grant',{amount,uid,kind}))return;
  }else if(currentUser&&uid===currentUser){
    if(kind==='gold')saveData.gold+=amount;else saveData.items[kind]+=amount;
    writeSave();
  }else return;
  document.getElementById('adminGrantMsg').textContent='Dodano '+amount+' × '+({gold:'Złoto',xevik:'Xevik',chests:'Skrzynia',linen:'Królewski Len',gems:'Klejnot',steel:'Astralna Stal'})[kind];
}

async function grantDouble(duration){
 const uid=document.getElementById('adminUserSelect').value,notice=document.getElementById('adminGrantMsg');
 if(!uid||!onlineSession?.admin)return;
 const panel=document.getElementById('adminSpeed');panel.disabled=true;
 try{
  const result=await api('doubleSpeed',{uid,duration});
  if(uid===currentUser)updateSpeedGrant(result.speed);
  await renderAdminUsers();
  notice.textContent=duration==='off'?'Odebrano ×2.':duration==='day'?'Przyznano ×2 na 24 godziny.':'Przyznano ×2 na stałe.';
 }catch(e){notice.textContent=e.message;}finally{panel.disabled=false;}
}
const gameSessionKey='riandetta.session.'+location.pathname.replace(/index[.]html$/,'');
function rememberSession(){
 if(!hostedUrl)return;
 try{
  if(!onlineSession?.refresh){sessionStorage.removeItem(gameSessionKey);return;}
  const {token,refresh,expires}=onlineSession;
  sessionStorage.setItem(gameSessionKey,JSON.stringify({token,refresh,expires}));
 }catch{} // A tab with disabled storage still works until the user reloads.
}
let resumeTimer,resumeTries=0;
function retryResume(){
  const button=document.getElementById('btnAuthSubmit');
  if(!resumeTries||currentUser||onlineSession||button.disabled||authMode!=='login'||document.getElementById('authPass').value)return;
  resumeSession();
}
async function resumeSession(){
 if(!hostedUrl||currentUser||onlineSession)return;
 let value;
 try{value=JSON.parse(sessionStorage.getItem(gameSessionKey)||'null');}catch{return;}
 if(typeof value?.token!=='string'||typeof value.refresh!=='string'||!Number.isFinite(value.expires))return;
 const button=document.getElementById('btnAuthSubmit'),msg=document.getElementById('authErr');
 button.disabled=true;msg.textContent='Wznawiam sesję…';
 try{
  clearTimeout(resumeTimer);
  await startSession(value.token,value.refresh,value.expires);
  resumeTries=0;
 }catch(e){
  if(e.status===401){rememberSession();resumeTries=0;}
  if(connectionFailure(e)&&resumeTries<3){
    msg.textContent='Przerwano połączenie. Spróbuję wznowić sesję.';
    resumeTimer=setTimeout(retryResume,[2000,5000,12000][resumeTries++]);
    return;
  }
  msg.textContent=e.update?e.message:e.status===401?'Sesja wygasła. Zaloguj się ponownie.':'Nie udało się wznowić gry. Odśwież stronę lub zaloguj się.';
 }finally{button.disabled=false;}
}

function showConnectionState(){
 const status=document.getElementById('networkStatus');
 status.hidden=navigator.onLine||!(hostedUrl||onlineSession);
}
window.addEventListener('offline',showConnectionState);
window.addEventListener('online',()=>{
 showConnectionState();
 retryResume();
 if(onlineSession)refreshSeasonScreen();
});
showConnectionState();

let arenaDataForAdmin=null;
async function loadArenaInsights(){
  const session=onlineSession;
  if(!session?.admin)return;
  const info=document.getElementById('insightInfo'),btn=document.querySelector('#arenaInsightPanel button');
  if(btn.disabled)return;
  btn.disabled=true;
  info.textContent='Pobieranie wyników…';
  try{
    const metrics=await api('arenaInsights');
    if(session!==onlineSession)return;
    arenaDataForAdmin={session,metrics};
    paintArenaInsights();
  }catch(e){if(session===onlineSession)info.textContent=e.message;}
  finally{btn.disabled=false;}
}
function paintArenaInsights(){
  if(!onlineSession?.admin||arenaDataForAdmin?.session!==onlineSession)return;
  const data=arenaDataForAdmin.metrics,kind=document.getElementById('insightKind');
  const box=document.getElementById('insightList'),rows=data[kind.value];
  document.getElementById('insightInfo').textContent='Wersja '+data.version+' · '+data.from+' – '+data.until+' · Ataki '+data.total;
  box.replaceChildren();
  if(!rows.length){
    box.textContent=kind.value==='alerts'?'Brak wyników do sprawdzenia.':'Brak danych w tej kategorii.';
    return;
  }
  const table=document.createElement('table');
  for(const [i,t] of [null,...rows].entries()){
    const row=table.insertRow();
    const values=i?[t.name,t.n,t.w+' / '+t.d+' / '+t.l,t.rate.toLocaleString('pl-PL')+'%']:[kind.selectedOptions[0].textContent,'Walki','W / R / P','Wygrane'];
    for(const value of values){
      const cell=document.createElement(i?'td':'th');
      cell.textContent=value;
      row.append(cell);
    }
  }
  box.append(table);
}

async function giveTree(){
 const el=id=>document.getElementById(id),users=el('adminUserSelect'),trees=el('giftTree'),panel=el('adminTrees');
 const uid=users.value,trait=trees.value;
 if(!onlineSession?.admin||!uid||!trait||panel.disabled)return;
 const label=trees.selectedOptions[0].text+' → '+users.selectedOptions[0].text;
 const msg=el('treeStatus');
 panel.disabled=users.disabled=true;
 msg.textContent='Zapisywanie…';
 try{
   const ok=await syncPreferences('giveTree',{uid,trait,order:crypto.randomUUID()});
   msg.textContent=ok?'Ukończono · '+label:'Nie potwierdzono zmiany.';
   trees.value='';el('completeTree').disabled=true;
 }finally{panel.disabled=users.disabled=false;}
}
async function giveGift(guild){
 if(!onlineSession?.admin)return;
 const el=id=>document.getElementById(id),panel=el('adminGifts'),msg=el('adminGrantMsg');
 if(panel.disabled)return;
 const amount=el('giftPoints').valueAsNumber,hero=el('giftHero').value,number=+el('giftVolume').value;
 const choice=el(guild?'giftGuild':'adminUserSelect');
 if(!choice.value){msg.textContent='Wybierz odbiorcę.';return;}
 if(guild&&(!Number.isInteger(amount)||amount<1||amount>100000)){msg.textContent='Podaj od 1 do 100 000 punktów.';return;}
 const label=(guild?amount+' pkt rozwoju':hero+' · '+['','I','II','III'][number])+' → '+choice.selectedOptions[0].text;
 if(!confirm('Przyznać '+label+'?'))return;
 panel.disabled=true;msg.textContent='Zapisywanie…';
 try{
  const args=guild?{guild:choice.value,amount}:{uid:choice.value,hero,number};
  const ok=await syncPreferences(guild?'giveGuild':'giveStory',{...args,order:crypto.randomUUID()});
  msg.textContent=ok?'Przyznano '+label:'Sprawdź stan odbiorcy przed ponowną próbą.';
 }finally{panel.disabled=false;}
}
