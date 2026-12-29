const hostedUrl=document.body.dataset.online;
let onlineSession=null, pending=Promise.resolve();
// Reopen a visible ladder on a fresh server day, even for an idle tab.
// The browser timer only requests data. The server decides the current period.
function refreshSeasonScreen(){
  if(!currentUser||document.hidden)return;
  if(document.getElementById('arenaScreen').classList.contains('active'))loadArenaData();
  if(document.getElementById('bossScreen').classList.contains('active'))renderBossScreen();
}
document.addEventListener('visibilitychange',refreshSeasonScreen);
setInterval(refreshSeasonScreen,60000);
async function refreshAccess(session){
  const res=await fetch(hostedUrl+'/auth/v1/token?grant_type=refresh_token',{
    method:'POST',headers:{apikey:document.body.dataset.publicKey,'Content-Type':'application/json'},
    body:JSON.stringify({refresh_token:session.refresh}),signal:AbortSignal.timeout(15000)
  });
  const next=await res.json();
  if(!res.ok||!next.access_token||session!==onlineSession)throw Error('Sesja wygasła. Zaloguj się ponownie.');
  session.token=next.access_token;session.refresh=next.refresh_token;
  session.expires=Date.now()+next.expires_in*1000;
}
async function api(cmd,params={},session=onlineSession){
  if(hostedUrl&&session?.refresh&&Date.now()+60000>=session.expires){
   session.renewal??=refreshAccess(session).finally(()=>{delete session.renewal;});
   await session.renewal;
  }
  const response=await fetch(hostedUrl?hostedUrl+'/functions/v1/riandetta':'/api',{method:'POST',headers:{'Content-Type':'application/json',...(session?{Authorization:'Bearer '+session.token}:{})},
    body:JSON.stringify({...params,cmd,rules:COMBAT_VERSION}),signal:AbortSignal.timeout(15000)});
  const data=await response.json();
  if(session!==onlineSession)throw Error('Zakończono sesję');
  if(!response.ok)throw Object.assign(Error(data.error||'Błąd serwera'),{status:response.status});
  return data;
}
function acceptProfile(a){
  if(!onlineSession||a.username!==currentUser||a.rev<revision)return;
  currentDisplayName=a.display_name;onlineSession.arena={wins:a.wins,losses:a.losses,draws:a.draws};
  revision=a.rev;saveData=normalizeSave(a.save);updateTopBar();
  if(document.getElementById('conclaveScreen').classList.contains('active'))renderConclave();
}
async function onlineLogin(email,password,register){
  let token,refresh,expires;
  if(hostedUrl){
    const byNick=!email.includes('@');
    if(byNick){
     const nick=loginNick(email);
     email=await nickAddress(nick);
     if(register)await api('registerNick',{nick,password},null);
    }else if(email.toLowerCase().endsWith('.invalid'))throw Error('Podaj nick albo prawidłowy e-mail.');
    const auth=await fetch(hostedUrl+'/auth/v1/'+(register&&!byNick?'signup':'token?grant_type=password'),{
     method:'POST',headers:{apikey:document.body.dataset.publicKey,'Content-Type':'application/json'},
     body:JSON.stringify({email,password}),signal:AbortSignal.timeout(15000)
    });
    const data=await auth.json();
    if(!auth.ok)throw Error(auth.status===429?'Spróbuj ponownie za kilka minut.':byNick?(register?'Konto utworzone. Przejdź do logowania.':'Sprawdź nick i hasło.'):register?'Sprawdź adres e-mail i hasło (minimum 6 znaków).':'Sprawdź adres, hasło i potwierdzenie e-mail.');
    token=data.access_token;refresh=data.refresh_token;expires=Date.now()+data.expires_in*1000;
  }else ({token}=await api('auth',{email,password,register}));
  if(!token)throw Error('Potwierdź konto przez e-mail i zaloguj się.');
  onlineSession={token,refresh,expires};
  try{
    const a=await api('signin');
    onlineSession.admin=a.admin;onlineSession.arena={wins:a.wins,losses:a.losses,draws:a.draws};
    loginUser(a.username,a.display_name,a.save);revision=a.rev;
    onlineSession.room=a.room;
    document.getElementById('resumeRoom').hidden=!a.room;
    recoverScore();
  }catch(e){onlineSession=null;throw e;}
}
function disconnectOnline(){
  onlineSession=null;pending=Promise.resolve();
  for(const id of ['resumeRoom','retryScore','retryEnd','scoreStatus'])document.getElementById(id).hidden=true;
}
function syncPreferences(cmd='prefs',params={}){
  const session=onlineSession;
  if(cmd==='prefs'){
    const {activeTree,favorites,frame,avatarHero,avatarPos,activeTitle,campaignTeams,treeOrder,savedTeams,notifiedAch}=saveData;
    params={prefs:structuredClone({activeTree,favorites,frame,avatarHero,avatarPos,activeTitle,campaignTeams,treeOrder,savedTeams,notifiedAch})};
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
  panel.hidden=!!onlineSession&&!onlineSession.admin;
  if(panel.hidden)return;
  try{
    const rows=onlineSession?await api('users'):[[currentUser,'Twój lokalny zapis']];
    sel.replaceChildren(...rows.map(([key,label])=>new Option(label,key)));
  }catch(e){document.getElementById('adminGrantMsg').textContent=e.message;}
}
async function adminGrantResource(kind){
  const amount=Number(document.getElementById('adminGrantAmt').value),uid=document.getElementById('adminUserSelect').value;
  if(!canDevelop()||!Number.isSafeInteger(amount)||amount<=0||amount>100000||!['gold','xevik'].includes(kind))return;
  if(onlineSession){
    if(!onlineSession.admin||!await syncPreferences('grant',{amount,uid,kind}))return;
  }else if(currentUser&&uid===currentUser){
    if(kind==='gold')saveData.gold+=amount;else saveData.items.xevik+=amount;
    writeSave();
  }else return;
  document.getElementById('adminGrantMsg').textContent='Dodano '+amount+' '+kind;
}
