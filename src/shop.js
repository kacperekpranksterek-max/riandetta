// === SKLEP RIANDETTY ===
const SHOP_PRICE_BY_COST = { 2: 10, 3: 10, 4: 15, 5: 20, 6: 30, 7: 50 };
const XEVIK_SHOP_PRICE = 10;
const HISTORY_CARD_SHOP_PRICE = 10;

function getShopHeroes() {
  const campaignSet = new Set();
  Object.values(TREE_HEROES).forEach(arr => arr.forEach(nm => campaignSet.add(nm)));
  Object.values(FIRE_UNLOCKS).forEach(nm => campaignSet.add(nm));
  return HEROES.filter(h => !['Hector','Scorpio'].includes(h.name) && SHOP_PRICE_BY_COST[h.cost] && !campaignSet.has(h.name))
    .sort((a, b) => a.cost - b.cost || a.name.localeCompare(b.name));
}

function buyShopXevik() {
  if (!saveData) return;
  ensureCalendarData();
  if (saveData.gold < XEVIK_SHOP_PRICE) { alert("Za mało Złota!"); return; }
  saveData.gold -= XEVIK_SHOP_PRICE;
  saveData.items.xevik = (saveData.items.xevik || 0) + 1;

  writeSave("item");
  renderShop();
}

function buyRandomHistoryCard(number=1) {
  if (!saveData) return;
  if (saveData.gold < HISTORY_CARD_SHOP_PRICE) { alert("Za mało Złota!"); return; }
  if(onlineSession)return buyHistoryOnline(number);
  const pool=unownedStories(saveData.historyCards,number);
  if(!pool.length)return;
  const card=pool[Math.floor(Math.random()*pool.length)];
  if(!commitLocalPurchase(next=>{
    next.gold-=HISTORY_CARD_SHOP_PRICE;
    (next.historyCards[card.hero]??=[]).push(card.number);
  }))return;
  renderShop();
  openHeroModal(card.hero,null,card.number);
}

function renderShop() {
  if (!saveData) return;
  ensureCalendarData();
  document.getElementById("shopGold").innerHTML = `${saveData.gold} <i class=gold-coin role=img aria-label=złoto></i>`;

  renderInventory();
  const xCount = saveData.items.xevik || 0;
  const historyOffer=number=>{
    const roman='I'.repeat(number);
    const total=STORY_VOLUMES[number-1].length,missing=unownedStories(saveData.historyCards,number).length;
    const canBuy=missing&&!onlineSession?.historyBuying&&saveData.gold>=HISTORY_CARD_SHOP_PRICE;
    return `<div class="shop-special-card purple-card">
      <div class="goods-icon"><svg viewBox="0 0 64 64" aria-hidden="true">
      <path d="M12 12 50 5V52L12 60Q6 58 6 54V19Q6 15 12 12" fill="#57332e" stroke="#dc9859" stroke-width="2"/>
      <path d="M11 14 48 7V51L11 58Z" fill="#ffdfa3"/>
      <path d="M13 17 55 9V55L13 61Z" fill="${['#204c7d','#733885','#146154'][number-1]}" stroke="#ffca81" stroke-width="2"/>
      <path d="M19 21 50 15V50L19 55Z M21 37 34 21 47 34 34 50Z" fill="none" stroke="#ffd889"/>
      <text x="34" y="40" fill="#fffada" font-family="Georgia" font-size="15" font-weight="bold" text-anchor="middle">${roman}</text></svg></div>
      <strong>Losowa Karta Historii · ${roman}</strong>
      <small>Zebrano ${total-missing} / ${total} · bez powtórek</small>
      <button class="btn-gold" ${canBuy?'':'disabled'} onclick="buyRandomHistoryCard(${number===1?'':number})">${missing?'Kup za '+HISTORY_CARD_SHOP_PRICE+' <i class=gold-coin role=img aria-label=złoto></i>':'Komplet'}</button>
    </div>`;
  };
  document.getElementById("shopSpecialGrid").innerHTML = `
    ${chestOffer()}
    ${supplyCards()}
    <div class="shop-special-card">
      <div style="display:flex; justify-content:center; height:42px; align-items:center;">${XEVIK_SVG}</div>
      <div style="font-weight:900; font-size:1.05rem; color:var(--gold);">Xevik</div>
      <div style="font-size:0.78rem; color:var(--muted);">Złoty owoc dający 1 punkt ulepszeń bohatera. Posiadasz: <strong style="color:#fff;">${xCount}</strong></div>
      <button class="btn-gold" ${saveData.gold >= XEVIK_SHOP_PRICE ? '' : 'disabled'} onclick="buyShopXevik()">Kup za ${XEVIK_SHOP_PRICE} <i class=gold-coin role=img aria-label=złoto></i></button>
    </div>
    ${historyOffer(1)}
    ${historyOffer(2)}
    ${historyOffer(3)}
    ${(() => {
      ensureSavedTeamsData();
      const cur = saveData.teamSlotsUnlocked;
      if (cur >= 5) {
        return `<div class="shop-special-card"><div style="font-size:1.8rem; height:42px; display:flex; align-items:center; justify-content:center;"><svg width="48" height="44" viewBox="0 0 60 54" aria-hidden="true"><path fill="#324158" stroke="#ffe0a2" stroke-width="2" d="M4 5H56V49H4Z"/><g fill="#eac88d"><circle cx="17" cy="23" r="6"/><path d="M8 36Q16 21 26 36Z M31 17H51V20H31Z M31 25H51V28H31Z M31 33H51V36H31Z"/></g></svg></div><div style="font-weight:900; font-size:1.05rem; color:var(--green);">Sloty Drużyn (5/5)</div><div style="font-size:0.78rem; color:var(--muted);">Odblokowano wszystkie 5 slotów zapisu drużyn.</div><button class="btn-sm" disabled>✅ Maksimum</button></div>`;
      }
      const nextNum = cur + 1;
      const price = cur === 3 ? 40 : 50;
      return `<div class="shop-special-card"><div style="font-size:1.8rem; height:42px; display:flex; align-items:center; justify-content:center;"><svg width="48" height="44" viewBox="0 0 60 54" aria-hidden="true"><path fill="#324158" stroke="#ffe0a2" stroke-width="2" d="M4 5H56V49H4Z"/><g fill="#eac88d"><circle cx="17" cy="23" r="6"/><path d="M8 36Q16 21 26 36Z M31 17H51V20H31Z M31 25H51V28H31Z M31 33H51V36H31Z"/></g></svg></div><div style="font-weight:900; font-size:1.05rem; color:var(--blue);">Slot Drużyny #${nextNum}</div><div style="font-size:0.78rem; color:var(--muted);">Dodatkowy slot do zapisywania własnych drużyn (obecnie ${cur}/5).</div><button class="btn-gold" ${saveData.gold >= price ? '' : 'disabled'} onclick="buyTeamSlot()">Kup za ${price} <i class=gold-coin role=img aria-label=złoto></i></button></div>`;
    })()}
  `;

  const list = getShopHeroes();
  document.getElementById("shopGrid").innerHTML = list.map(h => {
    const owned = saveData.owned.includes(h.name);
    const price = SHOP_PRICE_BY_COST[h.cost];
    const canBuy = !owned && saveData.gold >= price;
    const kTxt = (h.subs || []).filter(s => s !== "Brak").join(", ");
    return `
      <div class="shop-card ${owned ? 'owned' : ''}">
        <div class="shop-pic" onclick="openHeroModal('${h.name.replace(/'/g, "\\'")}')" title="Kliknij, aby zobaczyć skille">${portraitImgTag(h.name)}</div>
        <div class="r-top"><span style="font-size:0.95rem;">${h.name}</span><span style="color:var(--gold);">Koszt ${h.cost}</span></div>
        <div style="font-size:0.74rem; color:var(--blue); font-weight:700;">${h.trait}${kTxt ? ` • ${kTxt}` : ''}</div>
        <div class="r-stats"><span>❤️${h.hp}</span><span>⚔️${h.atk}</span><span>🛡️${h.def}</span><span>⚡${h.init}</span></div>
        ${owned
          ? `<button class="btn-sm" disabled style="width:100%; color:var(--green); border-color:var(--green);">✅ Posiadasz</button>`
          : `<button class="btn-gold" ${canBuy ? '' : 'disabled'} style="width:100%; padding:7px 10px; font-size:0.82rem;" onclick="buyShopHero('${h.name.replace(/'/g, "\\'")}', ${price})">Kup za ${price} <i class=gold-coin role=img aria-label=złoto></i></button>`
        }
      </div>`;
  }).join("");
}

function buyShopHero(name) {
  const offer = getShopHeroes().find(h=>h.name===name);
  if(!offer) return;
  const price = SHOP_PRICE_BY_COST[offer.cost];
  if (!saveData || saveData.owned.includes(name)) return;
  if (saveData.gold < price) { alert("Za mało Złota!"); return; }
  saveData.gold -= price;
  saveData.owned.push(name);

  writeSave("hero",{name});
  renderShop();
}

async function buyHistoryOnline(number=1){
  const session=onlineSession;
  if(session.historyBuying||!unownedStories(saveData.historyCards,number).length)return;
  session.historyBuying=true;
  if(session.historyNumber!==number)session.historyOrder=null;
  session.historyNumber=number;session.historyOrder??=crypto.randomUUID();
  const old=saveData.historyCards;
  renderShop();
  try{
    const a=await syncPreferences("history",{number,order:session.historyOrder});
    if(!a||session!==onlineSession)return;
    session.historyOrder=null;
    const card=ALL_STORIES.find(c=>a.save.historyCards[c.hero]?.includes(c.number)&&!old[c.hero]?.includes(c.number));
    if(card&&document.getElementById("shopScreen").classList.contains("active"))openHeroModal(card.hero,null,card.number);
  }finally{
    session.historyBuying=false;
    if(session===onlineSession)renderShop();
  }
}

const SUPPLIES={
  linen:{price:1,name:'Królewski Len',icon:'<svg viewBox="0 0 64 64" aria-hidden="true"><path fill="#d2a757" stroke="#fef0a2" d="M5 22 43 6 59 16 48 53 12 57Z"/><path fill="#fff3cd" d="M5 22 33 12 48 22 39 56 10 54Q19 37 5 22"/><path fill="none" stroke="#b2854e" stroke-width="2" d="M10 26 44 24M10 29 44 27M11 49 40 51M22 30 25 48M34 28 31 49"/><path fill="#bf7928" d="M26 30 36 39 26 48 18 39Z"/></svg>',desc:'10 sztuk na pozłotę karty lub 1 do wykucia Tuniki.'},
  rename:{price:100,name:'Zmiana Nazwy',icon:'<svg viewBox="0 0 64 64" aria-hidden="true"><path fill="#90dbdf" stroke="#ffdf91" d="M15 46Q15 12 58 4L51 19 41 22 47 23 37 32 30 33 32 36Z"/><path stroke="#fff1c1" stroke-width="3" d="M8 56 48 15M27 57H57"/><path fill="#bf8944" d="M32 56 40 40H52L60 56Z"/></svg>',desc:'Jednorazowa zmiana nicku. Login pozostaje ten sam.'},
  fusion:{price:200,name:'Fuzja',icon:'<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke-width="3"><circle cx="23" cy="32" r="18" stroke="#a1e5ff"/><circle cx="41" cy="32" r="18" stroke="#f1b3ff"/></g><path fill="#ffe698" d="M32 0 38 26 58 32 38 38 32 64 26 38 6 32 26 26Z"/></svg>',desc:'Stały dostęp do dwóch Pentamagów. Do 3 bohaterów, 25 pkt i −5% HP i ATK zamiast Kotwicy. Zakup nie daje postaci. Scorpio czeka w Kręgu. Hector czeka w finale Konklawe Siedmiu.'},
  herbs:{price:5,name:'Zioła z Silvareth',icon:'<svg viewBox="0 0 64 64" aria-hidden="true"><path fill="#298e76" stroke="#87edab" d="M32 45Q6 42 5 15Q25 16 32 45M32 45Q35 18 61 19Q54 40 32 45"/><path fill="#85ce68" stroke="#e1ffae" d="M33 40Q18 19 34 2Q47 17 33 40"/><path fill="none" stroke="#ddf8a6" stroke-width="1.6" d="M34 10 31 60M16 25 36 58M51 27 26 58"/><path fill="#da8349" stroke="#ffda91" stroke-width="2" d="M23 45 39 48 39 43 23 49Z"/><path fill="#fff1a8" d="M11 1 13 7 19 9 13 11 11 17 9 11 3 9 9 7ZM50 41 52 46 57 48 52 50 50 55 48 50 43 48 48 46Z"/></svg>',desc:'10 ziół dodaje karcie trwały, ozdobny pyłek. Wybierz bohatera w Kolekcji.'},
  steel:{price:10,name:'Astralna Stal',icon:'<svg width="62" height="42" viewBox="0 0 84 54" aria-label="Sztabka ze znakiem gwiazdy"><path fill="#392f62" stroke="#dcbe81" d="M4 33 49 9 73 14 80 28 34 50 6 44Z"/><path fill="#9997e8" d="M6 33 49 10 72 15 34 37Z"/><path fill="#6a5ca4" d="m34 38 38-22 6 11-44 21Z"/><path fill="#fff5c3" d="m41 7 3 12 13 3-13 3-3 13-3-13-13-3 13-3ZM65 1l2 5 5 2-5 1-2 6-1-6-5-1 5-2Z"/></svg>',desc:'Materiał do wykuwania broni i zbroi u Boemo.'}
};
function buySupply(s,kind){
 if(typeof kind!=='string'||!Object.hasOwn(SUPPLIES,kind))throw Error('Nieznany przedmiot.');
 const offer=SUPPLIES[kind];
 if(kind==='linen'){
   if(!(s.items.xevik>=offer.price))throw Error('Potrzebujesz 1 Xevika.');
   s.items.xevik-=offer.price;
   s.items.linen=(s.items.linen||0)+1;
   return;
 }
 if(s.gold<offer.price||kind==='fusion'&&s.fusion)throw Error('Zakup niedostępny.');
 s.gold-=offer.price;
 if(kind==='fusion')s.fusion=true;else s.items[kind]++;
}
function renameValue(input,names){
 if(typeof input!=='string')throw Error('Podaj prawidłowy nick.');
 const name=input.trim().normalize('NFKC');
 if(!/^[\p{L}\p{N}][\p{L}\p{N}_. -]{2,11}$/u.test(name)||name.includes('  '))throw Error('Nick musi zaczynać się literą lub cyfrą i mieć od 3 do 12 znaków.');
 if(names.some(n=>n.normalize('NFKC').toLowerCase()===name.toLowerCase()))throw Error('Nazwa jest już zajęta.');
 return name;
}
function supplyCards(){
 return Object.entries(SUPPLIES).map(([k,o])=>{
  const unlocked=k==='fusion'&&saveData.fusion;
  return '<div class="shop-special-card"><div class="goods-icon">'+o.icon+'</div><strong>'+o.name+'</strong><small>'+o.desc+'</small><button class="btn-gold" onclick="orderSupply(\''+k+'\')" '+(unlocked||(k==='linen'?saveData.items.xevik:saveData.gold)<o.price?'disabled':'')+'>'+(unlocked?'Odblokowano':'Kup za '+o.price+(k==='linen'?' Xevik':' <i class=gold-coin role=img aria-label=złoto></i>'))+'</button></div>';
 }).join('');
}
function renderInventory(){
 const {rename,steel,xevik}=saveData.items;
 document.getElementById('inventory').innerHTML='<button class="btn-sm" onclick="openBag()">Skrzynie × '+saveData.items.chests+' · Ekwipunek</button><span>Klejnoty z Godbergu × '+saveData.items.gems+'</span><span>Xeviki × '+xevik+'</span><span>Astralna Stal × '+steel+'</span><span>Fuzja · '+(saveData.fusion?'aktywna':'zamknięta')+'</span><button class="btn-sm" onclick="openRename()" '+(!rename?'disabled':'')+'>Użyj · Zmiana Nazwy × '+rename+'</button>';
 if(!rename)document.getElementById('renameForm').hidden=true;
}
function openRename(){
 if(!saveData.items.rename)return;
 const f=document.getElementById('renameForm');f.reset();f.hidden=false;document.getElementById('newNickname').focus();
}
// Publish the new in-memory inventory only once the complete local entry is durable.
function commitLocalPurchase(change){
 try{
   const accounts=getAccounts(),entry=accounts[currentUser];
   if(!entry||(entry.revision||0)!==revision)throw Error('Zapis zmienił się. Odśwież grę.');
   const next=structuredClone(saveData);
   const name=change(next,accounts)||currentDisplayName;
   accounts[currentUser]={...entry,save:next,displayName:name,revision:revision+1};
   saveAccounts(accounts);
   revision++;saveData=next;currentDisplayName=name;
 }catch(e){alert('Nie zapisano zmiany. '+e.message);return false;}
 updateTopBar();return true;
}
async function orderSupply(kind){
 if(onlineSession)await syncPreferences('supply',{kind,order:crypto.randomUUID()});
 else if(!commitLocalPurchase(next=>buySupply(next,kind)))return;
 if(saveData)renderShop();
}
async function changeNickname(event){
 event.preventDefault();
 const name=document.getElementById('newNickname').value;
 if(!saveData.items.rename)return;
 if(onlineSession){
  if(!await syncPreferences('rename',{name,order:crypto.randomUUID()}))return;
 }else{
  if(!commitLocalPurchase((next,accounts)=>{
    const nick=renameValue(name,Object.entries(accounts).map(([id,e])=>e.displayName||id));
    next.items.rename--;
    return nick;
  }))return;
 }
 document.getElementById('renameForm').hidden=true;
 renderShop();
}
