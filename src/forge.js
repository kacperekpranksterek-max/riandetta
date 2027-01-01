function singleGear(gear={},allowed=['sword','mail','amulet','tunic','ring'],owners=null){
 const result={},used=new Set();
 for(const kind of allowed){
  const hero=gear?.[kind];
  if(hero&&!used.has(hero)&&(!owners||owners.includes(hero))){result[kind]=hero;used.add(hero);}
 }
 return result;
}
const FORGE_ITEMS={
 ring:{name:'Pierścień Krwi',desc:'+'+BLOOD_RING_PP+' p.p. kradzieży życia',art:'<ellipse cx="50" cy="58" rx="33" ry="32" fill="none" stroke="#895029" stroke-width="14"/><ellipse cx="50" cy="57" rx="33" ry="32" fill="none" stroke="#ecbc73" stroke-width="8"/><path d="M12 47 28 24 50 12 72 24 88 47 67 40 50 56 33 40Z" fill="#723517" stroke="#ffe1a0" stroke-width="3"/><path d="M50 4 69 26 50 50 31 26Z" fill="#981736" stroke="#ffc46c" stroke-width="3"/><path fill="#fa3853" d="M50 7 50 27 34 26Z M50 27 66 26 50 46Z"/><path fill="#ffe2d2" d="M49 10 39 25 46 22Z"/>'},
 tunic:{name:'Tunika',desc:'+5 p.p. uniku (do limitu 50%)',art:'<path d="M37 9L22 15 5 41 21 51 31 37 21 89Q50 98 79 89L69 37 79 51 95 41 78 15 63 9Q50 23 37 9Z" fill="#287073" stroke="#ffe0a2" stroke-width="3"/><path d="M37 9 50 31 63 9M28 52H72M27 58H73M24 83Q50 92 76 83" fill="none" stroke="#eac77b" stroke-width="4"/><path d="M50 46 58 55 50 64 42 55Z" fill="#fff1ce"/>'},
 amulet:{name:'Amulet z Beledoru',desc:'Raz na walkę zostawia 1 HP, gdy jeden ruch wroga zabiłby bohatera z pełnym HP. Chroni też przed kolejnymi ciosami tego ruchu.',art:'<path d="M10 4Q50 90 90 4" fill="none" stroke="#d6af60" stroke-width="6" stroke-dasharray="6 2"/><circle cx="50" cy="50" r="9" stroke="#f9da8c" fill="#332542" stroke-width="4"/><path fill="#d8a34e" stroke="#fff1ba" stroke-width="2" d="M50 46 79 65 50 98 21 65Z"/><path fill="#25659a" d="M50 52 72 66 50 90 28 66Z"/><path fill="#64efe7" d="M50 52 56 66 50 90 41 66Z"/><path fill="#fff" d="M50 52 41 66 28 66Z"/>'},
 mail:{name:'Kolczuga',desc:'+5% HP i DEF',art:'<path d="M25 14 38 9Q50 29 62 9L75 14 94 37 78 51 71 42V87H29V42L22 51 6 37Z" fill="#758aa8" stroke="#f5d399" stroke-width="3"/>'+Array.from({length:7},(_,i)=>'<path transform="translate(0 '+(i*8)+')" d="M31 27q5 10 10 0q5 10 10 0q5 10 10 0q5 10 10 0" fill="none" stroke="#d8e6ff" stroke-width="2"/>').join('')},
 sword:{name:'Miecz',desc:'+5% ATK, +3 p.p. krytyka i przebicia',art:'<g transform="rotate(36 50 50)"><path fill="#cee7fa" stroke="#fefbde" stroke-width="2" d="M50 0 59 16 55 65H45L41 16Z"/><path fill="#7393bc" d="M50 5 57 16 54 62H50Z"/><path fill="#edb866" d="M29 61H71L74 70 54 67V91H46V67L26 70Z"/><path fill="#663832" d="M47 70H53V88H47Z"/><circle fill="#49ceeb" stroke="#fff1a8" stroke-width="2" cx="50" cy="93" r="5"/></g>'}
};
function forgeAction(s,{action,kind,hero}){
 if(action==='gild'){
  if(!s.owned.includes(hero)||s.gilded.includes(hero)||s.items.linen<10)throw Error('Potrzebujesz 10 sztuk lnu i karty bez pozłoty.');
  s.items.linen-=10;s.gilded.push(hero);return;
 }
 if(action==='pollen'){
  if(!s.owned.includes(hero)||s.pollen.includes(hero)||s.items.herbs<10)throw Error('Potrzebujesz 10 ziół i bohatera bez pyłku.');
  s.items.herbs-=10;s.pollen.push(hero);return;
 }
 if(typeof kind!=='string'||!Object.hasOwn(FORGE_ITEMS,kind))throw Error('Nieznany projekt.');
 if(action==='craft'){
  const steel=kind==='amulet'?0:kind==='ring'?2:kind==='tunic'?5:10,gems=kind==='amulet'?5:1,linen=kind==='tunic'?1:0;
  if(s.forged.includes(kind)||s.items.steel<steel||s.items.gems<gems||s.items.linen<linen)throw Error('Przedmiot został już wykuty lub brakuje materiałów.');
  s.items.linen-=linen;s.items.steel-=steel;s.items.gems-=gems;s.forged.push(kind);
 }else if(action==='equip'&&s.forged.includes(kind)&&(hero===null||s.owned.includes(hero))){
  if(hero===null)delete s.equipment[kind];
  else{
   for(const k of Object.keys(s.equipment))if(s.equipment[k]===hero)delete s.equipment[k];
   s.equipment[kind]=hero;
  }
 }else throw Error('Nie można wykonać tej czynności.');
}
function forgeArt(kind){return '<svg viewBox="0 0 100 100" aria-hidden="true">'+FORGE_ITEMS[kind].art+'</svg>';}
function ownerSelect(key,selected,options=saveData.owned){
 return '<select aria-label="Wybierz bohatera" id="owner-'+key+'">'+options.slice().sort((x,y)=>x.localeCompare(y,'pl')).map(name=>'<option '+(name===selected?'selected':'')+'>'+name+'</option>').join('')+'</select>';
}
function renderForge(){
 const s=saveData;
 document.getElementById('forgePanel').innerHTML=`<div class="hall-head forge-head">${crest(4)}<div><small>GODBERG · WARSZTAT</small><h2>Kuźnia Boemo</h2><p>Astralna Stal × ${s.items.steel} · Klejnoty z Godbergu × ${s.items.gems} · Królewski Len × ${s.items.linen}</p></div><button class="btn-sm" onclick="openBag()">Ekwipunek</button></div>
 <div class="hall-grid">${Object.entries(FORGE_ITEMS).map(([k,item])=>`<article class="forge-design">${forgeArt(k)}<h3>${item.name}</h3><b>${item.desc}</b><p>${k==='ring'?'2 szt. Astralnej Stali i 1 klejnot z Godbergu':k==='tunic'?'1 Królewski Len, 1 klejnot z Godbergu i 5 szt. Astralnej Stali':k==='amulet'?'5 Klejnotów z Godbergu':'10 szt. Astralnej Stali i 1 klejnot z Godbergu'} · 100 WEB</p>
 ${s.forged.includes(k)?gearPicker(k,'forge-'):`<button class="btn-gold" id="craft-${k}" onclick="forgeDo('craft','${k}')" ${(k==='ring'?s.items.steel>=2&&s.items.gems:k==='tunic'?s.items.linen&&s.items.gems&&s.items.steel>=5:k==='amulet'?s.items.gems>=5:s.items.steel>=10&&s.items.gems)?'':'disabled'}>Wykuj</button>`}</article>`).join('')}</div>
 <p>Możesz wykuć po jednym egzemplarzu. Bohater nosi jeden przedmiot. Przy wymianie poprzedni wraca do ekwipunku bez opłat.</p>`;
}
function gearPicker(k,prefix=''){
 const owner=saveData.equipment[k];
 return `<div class="gear-picker"><small>${owner?'Nosi · '+owner:'W ekwipunku'}</small>
 ${ownerSelect(prefix+k,owner)}
 <button class="btn-sm" onclick="forgeDo('equip','${k}',false,document.getElementById('owner-${prefix+k}').value)">Załóż</button>
 ${owner?`<button class="btn-sm" onclick="forgeDo('equip','${k}',true)">Zdejmij</button>`:''}</div>`;
}
function heroGear(h){
 const s=saveData,dust=s.pollen.includes(h.name);
 return `<div class="hero-gear"><small>Jeden przedmiot na bohatera. Po wymianie poprzedni wraca do ekwipunku.</small>
 <div>${SUPPLIES.linen.icon}<div><b>Królewska pozłota</b><small>Grawerowane narożniki, korona, złoty refleks i imię · len ${s.items.linen} / 10 · bez zmiany statystyk</small></div>
 <button class="btn-sm" data-gild onclick="forgeDo('gild','linen',false,'${h.name}')" ${s.gilded.includes(h.name)||s.items.linen<10?'disabled':''}>${s.gilded.includes(h.name)?'Pozłocono':'Użyj 10 lnu'}</button></div>
 <div>${SUPPLIES.herbs.icon}<div><b>Pyłek z Silvareth</b><small>${dust?'Stała ozdoba portretu':'Trwała ozdoba · zioła '+s.items.herbs+' / 10'}</small></div>
 <button class="btn-sm" data-pollen onclick="forgeDo('pollen','herbs',false,'${h.name}')" ${dust||s.items.herbs<10?'disabled':''}>${dust?'Nałożono':'Użyj 10 ziół'}</button></div>
 ${Object.entries(FORGE_ITEMS).map(([k,item])=>{
   const user=s.equipment[k],wearing=user===h.name,available=s.forged.includes(k);
   return `<div>${forgeArt(k)}<div><b>${item.name}</b><small>${item.desc}${user&&!wearing?' · nosi '+user:''}</small></div>
   ${available?`<button class="btn-sm" data-gear="${k}" onclick="forgeDo('equip','${k}',${wearing},'${h.name}')">${wearing?'Zdejmij':user?'Przenieś':'Załóż'}</button>`:`<button class="btn-sm" onclick="closeHeroModal();showScreen('forgeScreen')">Do Kuźni</button>`}</div>`;
 }).join('')}</div>`;
}
function bagForge(){
 return Object.entries(FORGE_ITEMS).map(([k,item])=>{
  return `<article class="bag-item"><div class="loot-art">${forgeArt(k)}</div><div><strong>${item.name}</strong><p>${item.desc}</p>
   ${saveData.forged.includes(k)?gearPicker(k):'<button class="btn-sm" onclick="showScreen(\'forgeScreen\')">Do kuźni</button>'}
   </div></article>`;
 }).join('');
}
let forgeBusy=false;
async function forgeDo(action,kind,remove=false,directHero){
 if(forgeBusy)return;
 const hero=remove?null:directHero,session=currentUser;
 if(action==='gild'&&!confirm('Zużyć 10 sztuk Królewskiego Lnu i pozłocić kartę '+hero+'?'))return;
 if(action==='pollen'&&!confirm('Zużyć 10 ziół i na stałe ozdobić kartę '+hero+'?'))return;
 const params={action,kind,hero,order:crypto.randomUUID()};
 forgeBusy=true;
 try{
  if(onlineSession){if(!await syncPreferences('forge',params))return;}
  else if(!commitLocalPurchase(next=>forgeAction(next,params)))return;
  if(currentUser!==session)return;
  SFX.click();renderForge();renderBag();refreshHeroSheet();
 }finally{forgeBusy=false;}
}
function royalFoil(active){
 if(!active)return '';
 const corner='<svg viewBox="0 0 42 42" aria-hidden="true"><path fill="#704310" stroke="#ffe597" stroke-width="1" d="M1 1H40L29 5 17 6 6 17 5 29 1 40Z"/><path fill="#ffe393" d="M3 3H21L12 6 6 12 3 21Z M9 17Q21 17 24 8L34 7Q28 13 23 14L18 20 14 23Q13 28 7 34L8 24Z"/><path fill="#9a671b" d="M5 5H13L5 13Z"/><path fill="#fff8d8" d="M6 6 9 10 14 11 10 12 9 17 7 12 3 11 7 10Z"/></svg>';
 return '<span class="royal-foil" aria-hidden="true">'+corner.repeat(4)+
 '<svg class="royal-seal" viewBox="0 0 84 26"><path d="M1 22Q20 21 24 14L34 19 29 5 38 11 42 2 46 11 55 5 50 19 60 14Q64 21 83 22L55 24H29Z" fill="#ba7822" stroke="#ffe6a5" stroke-width="1.6"/><path fill="#fff2b0" d="M31 8 38 13 42 5 46 13 53 8 49 18H35ZM27 20H57V22H27Z"/><path d="M42 10 47 16 42 23 37 16Z" fill="#134659" stroke="#ffdc74"/><path fill="#98f6ec" d="M42 12 45 16 39 16Z"/></svg></span>';
}
