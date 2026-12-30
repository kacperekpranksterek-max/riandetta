const treasureArt=`<svg viewBox="0 0 120 90" aria-hidden="true">
 <ellipse cx="60" cy="77" rx="48" ry="7" fill="#060b17" opacity=".7"/>
 <g stroke="#c48635" stroke-width="2" stroke-linejoin="round">
 <path fill="#342654" d="M14 42h92l-4 30-42 7-42-7Z"/>
 <path fill="#673f85" d="M21 46h78l-3 20-36 6-36-6Z"/>
 <path fill="#301c41" d="m23 54 37 4 37-4-1 8-36 5-36-5Z"/>
 <path fill="#f3c470" d="M28 44h6v29h-6Zm58 0h6v29h-6Z"/>
 <path fill="#fff3ac" stroke="#ffe597" d="M14 43Q60 28 106 43Z"/>
 <g class="chest-lid">
 <path fill="#8f5c27" d="M14 40Q13 14 30 14h60q17 0 16 26Z"/>
 <path fill="#714c98" d="M20 35q2-16 11-16h58q9 0 11 16Z"/>
 <path fill="#f3c470" d="M12 37h96v7H12ZM28 36q1-19 9-22h7q-8 4-9 22Zm64 0q-1-19-9-22h-7q8 4 9 22Z"/>
 <path fill="#ffdf90" d="m60 29 14 12-14 17-14-17Z"/><path fill="#19c9bd" stroke="#255574" d="m60 34 8 7-8 10-8-10Z"/></g>
 <path fill="#fff5c3" d="m91 3 2 9 10 2-10 2-2 10-2-10-10-2 10-2Z M24 27l1 5 6 1-6 2-1 6-1-6-6-2 6-1Z"/></g></svg>`;
const gemArt=`<svg viewBox="0 0 100 74" aria-hidden="true"><path fill="#206a85" stroke="#c3ffff" d="m10 30 17-17h46l17 17-40 38Z"/><path fill="#32d5cd" d="m11 30 39 37-17-37 17-16-22 0Zm56 0-17 37 39-37-15-16Z"/><path fill="#acfbed" d="M11 30h78L73 14l-6 16-17-16-17 16-6-16Z"/><path fill="#f6fff1" d="m67 3 2 11 12 3-12 3-2 11-3-11-11-3 11-3Z"/></svg>`;
function collectionTabReset(){
 document.getElementById('shopMessage').textContent='';
 document.getElementById('itemsPane').hidden=true;
}
function collectionTab(items){
 document.getElementById('heroesTab').setAttribute('aria-pressed',!items);
 document.getElementById('itemsTab').setAttribute('aria-pressed',items);
 document.getElementById('itemsPane').hidden=!items;
 document.getElementById('heroesPane').hidden=items;
 document.getElementById('collectionCount').hidden=items;
 if(items)renderBag();else renderCollection();
}
function openBag(){showScreen('collectionScreen');collectionTab(true);}
function chestOdds(){
 return '<details class="chest-odds"><summary>Szanse na nagrody</summary>'+ACTIVE_LOOT.map(p=>'<div><span>'+p.label+'</span><b>'+p.weight+'%</b></div>').join('')+'</details>';
}
let chestBusy=false;
function chestOffer(){
 const price=chestPrice(saveData,getTodayKey());
 return `<article class="shop-special-card chest-offer ${price===1?"daily-chest":""}">
 <div class="loot-art">${treasureArt}</div><strong>Skrzynia Aktywnych</strong>
 <small>Pierwsza za 1 złoto każdego dnia, kolejne po 10. Odnowienie o 23:59 w Warszawie.</small>
 ${chestOdds()}
 <button class="btn-gold" id="buyChest" data-price="${price}" onclick="chestAction(${price})" ${chestBusy||saveData.gold<price?'disabled':''}>Kup za ${price} 🪙</button>
 <button class="btn-sm" onclick="openBag()">W ekwipunku · ${saveData.items.chests}</button></article>`;
}
const goldMedal='<svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="35" fill="#ad6428" stroke="#fff1a9" stroke-width="4"/><circle cx="40" cy="39" r="28" fill="#ffce55" stroke="#a56a24" stroke-width="2"/><path d="M40 11 47 32 64 40 47 46 40 67 33 46 16 40 33 32Z" fill="#ffe999" stroke="#cd8528" stroke-width="3"/></svg>';
function showTreasure(prize){
 const chest=document.querySelector('.bag-chest');
 const scene=chest.querySelector('.loot-art');
 const icons={gold:goldMedal,steel:SUPPLIES.steel.icon,gems:gemArt};
 const burst=document.createElement('span');
 burst.className='reward-burst '+prize.kind;
 burst.setAttribute('aria-hidden','true');
 burst.innerHTML='<span class="relic">'+icons[prize.kind]+'</span>'+Array.from({length:14},(_,i)=>
  '<i style="--spin:'+Math.round(360*i/14)+'deg;--reach:'+(36+i%4*7)+'%"></i>').join('');
 scene.append(burst);
 if(scene.getBoundingClientRect().top<104)chest.scrollIntoView({block:'center',behavior:'instant'});
 chest.classList.add('revealed');
}
function renderBag(){
 const items=saveData.items;
 const last=ACTIVE_LOOT[saveData.lastPrize];
 document.getElementById('bagGrid').innerHTML=`
 <article class="bag-chest">
  <div class="loot-art">${treasureArt}</div>
  <div><small>SKRZYNIE &nbsp; / &nbsp; ${items.chests} szt.</small><h2>Skrzynia Aktywnych</h2>
  <p>W środku czeka jedna nagroda. Otwarte skrzynie · ${saveData.stats.chestsOpened||0}</p>
  ${chestOdds()}
  <div class="bag-buttons"><button class="btn-gold" id="openChest" onclick="chestAction()" ${!items.chests||chestBusy?'disabled':''}>Otwórz skrzynię</button>
  <button class="btn-sm" onclick="showScreen('shopScreen')">Do sklepu</button></div>
  <div id="lastLoot" role="status">${last?'Ostatnia nagroda · '+last.label:''}</div></div>
 </article>`+[
  [SUPPLIES.linen.icon,SUPPLIES.linen.name,items.linen||0,SUPPLIES.linen.desc],
  [SUPPLIES.herbs.icon,SUPPLIES.herbs.name,items.herbs,SUPPLIES.herbs.desc,`<button class="btn-sm" onclick="collectionTab(false)">Wybierz bohatera</button>`],
  [gemArt,'Klejnoty z Godbergu',items.gems,'Materiał do Kuźni Boemo. Do zdobycia w Skrzyni Aktywnych.'],
  [SUPPLIES.steel.icon,'Astralna Stal',items.steel,SUPPLIES.steel.desc],
  [XEVIK_SVG,'Xevik',items.xevik,'Wybierz bohatera w Kolekcji, aby przydzielić punkt ulepszeń.'],
  [SUPPLIES.rename.icon,'Zmiana Nazwy',items.rename,SUPPLIES.rename.desc,items.rename?'<button class="btn-sm" onclick="showScreen(\'shopScreen\');openRename()">Zmień nick</button>':''],
  [SUPPLIES.fusion.icon,'Fuzja',saveData.fusion?'Aktywna':'Zamknięta',SUPPLIES.fusion.desc]
 ].map(([icon,name,value,info,action])=>`<article class="bag-item"><div class="loot-art">${icon}</div>
 <div><strong>${name}</strong><b>${typeof value==='number'?'× ':''}${value}</b><p>${info}</p>${action||''}</div></article>`).join('')+bagForge();
}
function chestRoll(){
 const byte=new Uint8Array(1);
 do{crypto.getRandomValues(byte);}while(byte[0]>=200);
 return byte[0]%100;
}
async function chestAction(price){
 if(chestBusy||!saveData||!currentUser)return;
 const user=currentUser,session=onlineSession,buying=price!==undefined;
 let settled=false;
 chestBusy=true;ensureAudio();
 document.getElementById('shopMessage').textContent='';
 document.getElementById(buying?'buyChest':'openChest').disabled=true;
 try{
  if(session){
   const result=await syncPreferences(buying?'chestBuy':'chestOpen',{price,order:crypto.randomUUID()});
   if(!result||session!==onlineSession)return;
   await pending;
   if(session!==onlineSession)return;
  }else if(!commitLocalPurchase(next=>{
    if(buying)buyChest(next,periods().day,price);else openChest(next,chestRoll());
  }))return;
  settled=true;
  if(buying){
   SFX.click();
   document.getElementById('shopMessage').textContent='Dodano do ekwipunku · Skrzynia Aktywnych × 1 za '+price+' 🪙';
  }else{
   document.getElementById('shopMessage').textContent='';
   playBattleSample('treasure',{volume:.46,priority:3,channel:'ui'});
  }
 }finally{
  chestBusy=false;
  if(currentUser===user&&session===onlineSession){
   renderShop();renderBag();
   if(settled&&!buying&&!mix.reduce&&!document.hidden)showTreasure(ACTIVE_LOOT[saveData.lastPrize]);
  }
 }
}
// A displayed discount must expire even if the shop stayed open overnight.
async function refreshChestPrice(){
 const button=document.getElementById('buyChest');
 if(!button||!saveData||chestBusy||!button.closest('.active')||document.hidden)return;
 if(onlineSession&&saveData.season.day!==periods().day){
  try{acceptProfile(await api('me'));}catch{return;}
 }
 if(saveData&&+button.dataset.price!==chestPrice(saveData,getTodayKey()))renderShop();
}
setInterval(refreshChestPrice,30000);
document.addEventListener('visibilitychange',refreshChestPrice);
