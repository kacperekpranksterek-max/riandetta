// Installation is optional. Only public, immutable images may be cached by the worker.
(()=>{
 if(!document.body.dataset.online)return;
 const dialog=document.getElementById('installGame'),button=document.getElementById('installNow');
 const hint=document.getElementById('installStatus'),link=document.getElementById('installLink');
 const installed=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
 let prompt=null;
 link.hidden=installed();
 if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).catch(()=>{hint.textContent='Otwórz tę stronę w przeglądarce telefonu.';});
 window.addEventListener('beforeinstallprompt',event=>{
  event.preventDefault();prompt=event;button.hidden=false;
 });
 window.addEventListener('appinstalled',()=>{
  link.hidden=true;button.hidden=true;hint.textContent='Gotowe. Ikona Riandetty jest na ekranie głównym.';
 });
 button.addEventListener('click',async()=>{
  if(!prompt)return;
  const event=prompt;prompt=null;button.hidden=true;
  await event.prompt();const {outcome}=await event.userChoice;
  if(outcome==='accepted')hint.textContent='Instalacja rozpoczęta. Gra otworzy się z ikony na ekranie głównym.';
 });
 function show(){
  if(!dialog.open)dialog.showModal();
 }
 link.addEventListener('click',show);
 if(new URLSearchParams(location.search).has('instaluj')&&!installed())show();
 dialog.addEventListener('close',()=>{
  const url=new URL(location.href);
  if(url.searchParams.has('instaluj')){url.searchParams.delete('instaluj');history.replaceState(null,'',url);}
 });
})();