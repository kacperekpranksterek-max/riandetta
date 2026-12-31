const escapeHtml = value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function getAccounts(){
  const raw=localStorage.getItem(ACCOUNTS_KEY);
  const accounts=raw===null?{}:JSON.parse(raw);
  if (!accounts || typeof accounts!=='object' || Array.isArray(accounts)) throw Error('Niepoprawny plik kont');
  return Object.assign(Object.create(null),accounts);
}
function reportStorage(error){
  console.error('Zapis lokalny',error);
  document.getElementById('storageError').hidden=false;
}
function saveAccounts(accounts){
  localStorage.setItem(ACCOUNTS_KEY,JSON.stringify(accounts));
}
let revision=0;
function writeSave(command,params){
  if(!currentUser || !saveData)return;
  if (onlineSession) return syncPreferences(command,params);
  try{
    const accounts=getAccounts(),entry=accounts[currentUser];
    if(!entry || (entry.revision||0)!==revision)throw Error('Zapis zmienił się w innej karcie. Odśwież grę.');
    entry.displayName=currentDisplayName;
    entry.save=saveData;
    entry.revision=revision+1;
    saveAccounts(accounts);
    revision++;
    updateTopBar();
  }catch(error){ reportStorage(error); }
}
async function localVerifier(pass,salt){
  const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(pass),'PBKDF2',false,['deriveBits']);
  const result=await crypto.subtle.deriveBits({name:'PBKDF2',salt:new Uint8Array(salt),iterations:600000,hash:'SHA-256'},key,256);
  return Array.from(new Uint8Array(result)).join('.');
}
async function submitAuth(){
  const el=id=>document.getElementById(id);
  const button=el('btnAuthSubmit'),msg=el('authErr');
  if(button.disabled || currentUser)return;
  ensureAudio();
  const user=el('authUser').value.trim(),key=user.toLowerCase(),pass=el('onlineMode').checked?el('authPass').value:el('authPass').value.trim(),register=authMode==='register';
  const fail=text=>{msg.textContent=text;};
  if(hostedUrl&&register&&pass.length<6)return fail('Użyj nowego hasła mającego co najmniej 6 znaków.');
  if(user.length<3||pass.length<3)return fail('Login i hasło muszą mieć min. 3 znaki.');
  button.disabled=true;
  msg.textContent='Sprawdzam konto…';
  try{
    if(hostedUrl||el('onlineMode').checked) return await onlineLogin(user,pass,register);
    const old=getAccounts()[key];
    if(register && old)return fail('Ten login jest już zajęty.');
    if(register && (!/^[\p{L}\p{N}_. -]{3,12}$/u.test(user) || Object.hasOwn(Object.prototype,key)))return fail('Użyj liter, cyfr, spacji, kropki, _ lub - (3–12 znaków).');
    if(!register && !old)return fail('Nieprawidłowy login lub hasło.');
    const salt=old?.salt || Array.from(crypto.getRandomValues(new Uint8Array(16)));
    const verifier=await localVerifier(pass,salt);
    if(!register && (old.verifier ? old.verifier!==verifier : old.pass!==pass))return fail('Nieprawidłowy login lub hasło.');
    const accounts=getAccounts();
    if(JSON.stringify(accounts[key])!==JSON.stringify(old))return fail('Konto zmieniło się. Spróbuj ponownie.');
    if(old && !old.verifier) localStorage.setItem('riandetta_backup_'+key,JSON.stringify(old.save));
    if(old&&(!old.save||typeof old.save!=='object'||Array.isArray(old.save)))return fail('Uszkodzony zapis. Zachowano oryginał.');
    if(register&&Object.values(accounts).some(e=>e.displayName?.normalize('NFKC').toLowerCase()===user.normalize('NFKC').toLowerCase()))return fail('Nazwa jest już zajęta.');
    const entry={...old,displayName:old?.displayName||user,salt,verifier,save:old?old.save:normalizeSave({gold:5})};
    delete entry.pass;
    accounts[key]=entry;
    saveAccounts(accounts);
    loginUser(key,entry.displayName,entry.save);
  }catch(e){
    fail(e.message || 'Nie można odczytać danych.');
    if(!el('onlineMode').checked)reportStorage(e);
  }finally{button.disabled=false;}
}
