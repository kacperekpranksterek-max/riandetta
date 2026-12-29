// === START APLIKACJI ===
initSandboxData();
const betaMode=document.body.dataset.beta;
if(hostedUrl){
 document.getElementById('onlineMode').checked=true;
 switchAccountMode();
 document.getElementById('authUser').addEventListener('input',onlineHint);
 onlineHint();
}else if(betaMode){
 const local=betaMode==='local';
 document.getElementById('onlineMode').checked=true;
 switchAccountMode();
 const panel=document.querySelector('.auth-card');
 panel.querySelector('.auth-sub').textContent=local?'Beta · próba lokalna':'Beta · tylko dla zaproszonych';
 if(local){
   const el=document.createElement('div');
   el.className='beta-choices';
   el.innerHTML='<p>Wybierz jedną ze straży. Każda ma własny zapis, wszystkich bohaterów i trzy gotowe składy.</p>'+
    ['Straż Świtu','Straż Zmierzchu'].map((label,i)=>'<button type="button" class="beta-entry" data-demo="demo-'+(i+1)+'">'+thumbImgTag(i?'Scorpio':'Hector')+'<span>'+label+'<small>Profil '+(i+1)+' · '+(i?'Scorpio':'Hector')+'</small></span><b>→</b></button>').join('')+
    '<a href="/" target="_blank" rel="noopener">Otwórz drugą kartę do PvP ↗</a>';
   panel.querySelector('.auth-tabs').before(el);
   el.addEventListener('click',async event=>{
     const button=event.target.closest('button');
     if(!button||currentUser)return;
     const group=el.querySelectorAll('button'),msg=document.getElementById('authErr');
     group.forEach(b=>b.disabled=true);
     try{ensureAudio();msg.textContent='Wczytuję profil…';await onlineLogin(button.dataset.demo,'',false);msg.textContent='';}
     catch(error){msg.textContent=error.message;}
     finally{group.forEach(b=>b.disabled=false);}
   });
 }
 document.getElementById('accountHint').textContent=local?'Zasoby testowe · tylko na tym komputerze':'Użyj adresu e-mail zaproszonego konta testowego.';
}else try {
  const key=sessionStorage.getItem(SESSION_KEY);
  if(key && getAccounts()[key]?.verifier)loginUser(key);
} catch(error){reportStorage(error);}

function onlineHint(){
 if(!hostedUrl)return;
 const user=document.getElementById('authUser'),reg=authMode==='register';
 user.placeholder='Nick lub e-mail';
 document.getElementById('authPass').autocomplete=reg?'new-password':'current-password';
 document.getElementById('accountHint').textContent=!reg?'Użyj nicku z rejestracji lub adresu e-mail.':user.value.includes('@')?
  'Potwierdź adres e-mail przed pierwszym logowaniem.':'Nick jest publiczny. Zapisz hasło (min. 8 znaków). Konta na nick nie odzyskasz e-mailem.';
}
function switchAccountMode(){
  const online=document.getElementById('onlineMode').checked;
  document.getElementById('authUser').placeholder=online?'E-mail':'Login';
  document.getElementById('accountHint').textContent=online?'Osobny profil online · Supabase Auth':'Postęp zostaje w tej przeglądarce.';
  document.getElementById('authErr').textContent='';
}
if(location.protocol==='file:')document.querySelector('.online-choice').hidden=true;
for(const [id,d] of Object.entries({
  navCampaign:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16',
  navFire:'M12 2c1 6-6 7-3 12-4-1-3-4-3-4-6 12 13 16 13 4 0-5-3-9-7-12z',
  navCollection:'M3 6l3 15 11-2M9 3h12v14H9zM15 7l2 3-2 3-2-3z',
  navCalendar:'M3 5h18v16H3zM3 10h18M8 3v4m8-4v4',
  navShop:'M4 8h16l1 13H3zM8 11V6a4 4 0 0 1 8 0v5',
  navArena:'M4 3l16 16M20 3L4 19M3 14l6 6m6 0 6-6',
  navAchievements:'M7 3h10v7a5 5 0 0 1-10 0zM7 5H3q0 7 4 7m10-7h4q0 7-4 7m-5 3v5m-4 1h8'
})){
  document.getElementById(id).insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="'+d+'"/></svg>');
}

// One shared, deterministic tile. The CSS mask keeps the centre of each portrait clear.
(function prepareSilvareth(){
 const tile=document.createElement('canvas'),ctx=tile.getContext('2d');
 tile.width=tile.height=192;
 const random=seededRand(95486),palette=['#ffbb34','#ffdf77','#fffac2','#d38b26'];
 for(let i=0;i<1160;i++){
   const x=random()*192,y=random()*192,r=.45+random()**3*1.65;
   ctx.fillStyle=palette[i%4];ctx.globalAlpha=.48+.52*random();
   ctx.fillRect(x,y,r,r*1.27);
   if(i%83===0){
     ctx.fillStyle='#ffea95';ctx.fillRect(x-3,y,7,1);ctx.fillRect(x,y-4,1,9);
   }
 }
 document.documentElement.style.setProperty('--silvareth','url('+tile.toDataURL()+')');
})();
