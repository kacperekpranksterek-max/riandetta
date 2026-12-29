// Trial order and gate shared by offline play, server validation and simulations.
const CONCLAVE_STAGES=[
 ['Ostrza tarcz','Sentinelus zagradza przejście. Przeczekaj prowokację, zanim uderzysz w drugą linię.','Sentinelus|Syrius|Sceptile|Holcus|Aio',.90],
 ['W rytmie kroków','Matayas prowadzi tancerzy. Zatrzymaj ich, zanim złapią rytm.','Matayas|Everell|Bon|Celira|Luthien',1],
 ['Kamienny próg','Garmagorn nie ustępuje. Uważaj na kontry jego towarzyszy.','Garmagorn|Grimuald|Ryffon|Olaf|Aragr',.94,'iron_bastion'],
 ['Linia strzału','Spectrum bierze na cel tylny szereg. Osłoń najsłabszą postać.','Spectrum|Layla|Diana|Nymrael|Tiffany',.85],
 ['Przyspieszenie','Avogardo zmienia tempo. Wykorzystaj runy, by wcześniej użyć Ult.','Avogardo|Everell|Matayas|Bon|Celira',.96,'ancient_runes'],
 ['Grot włóczni','Syrius obraca włócznię. Rozbij szyk łowców, zanim zasypią Cię pociskami.','Syrius|Garneksil|Sceptile|Ignotus|Dollut',1],
 ['Cichy znak','Wyrzutnia Gapisona cicho szczęka. Chroń sojuszników przed pierwszą salwą.','Gapison|Katharina|Venomus|Andyro|Asciril',.95],
 ['Dwie straże','Za tarczami Sentinelusa czeka Spectrum. Wybierz cel, zanim zamkną szyk.','Sentinelus|Spectrum|Layla|Naziya|Terra',.95,'iron_bastion'],
 ['Ostatnia próba','Gapison i Syrius zajmują pozycje. Powstrzymaj jednego, zanim drugi ruszy do ataku.','Gapison|Syrius|Sceptile|Naziya|Dollut',1,'ancient_runes'],
 ['Pięć pieczęci','Hector splata pięć rodzajów magii. Zwycięż, aby Pentamag dołączył do Twojej kolekcji.','Hector|Gapison|Throrg|Aio|Terra',1]
].map(([title,text,names,enemyScale,mod],i)=>({num:i+1,title,text,enemies:names.split('|'),enemyScale,opponent:i>=8?Object.fromEntries(names.split('|').map(n=>[n,i===9?{hp:7,atk:7,init:5}:{atk:7,hp:7,init:3}])):{},arenaMod:FIRE_ARENA_MODS.find(m=>m.id===mod)||null}));
function conclaveMember(h){return h?.trait==='Konklawe Siedmiu'||h?.subs.includes('Konklawe Siedmiu');}
function conclavePoints(s,h){
 const p=s.xevikUpgrades[h.name];
 return s.owned.includes(h.name)&&validPoints(p)?Object.values(p).reduce((a,b)=>a+b,0):0;
}
function conclaveRequirements(s){
 return [Object.keys(TREE_HEROES).filter(t=>s.cleared[t].length===20).length,s.fireCleared.length,
   Math.max(...HEROES.filter(conclaveMember).map(h=>conclavePoints(s,h)))];
}
function conclaveOpen(s){
 const [trees,fire,points]=conclaveRequirements(s);
 return trees===Object.keys(TREE_HEROES).length&&fire===40&&points===21;
}
function conclaveLegal(s,team,n){
 return conclaveOpen(s)&&stageOpen(s.conclaveCleared,n,10)&&validTeam(team,s.owned,25,s.fusion)&&team.some(conclaveMember);
}
function completeConclave(s,n){
 if(!s.conclaveCleared.includes(n))s.conclaveCleared.push(n);
 if(n!==10||s.owned.includes('Hector'))return false;
 s.owned.push('Hector');return true;
}
