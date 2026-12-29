// A trail of traces, not a new account of the wars. Never grant enemy stories here.
const CIRCLE_STAGES=[
 ['Ślady na piasku','Sandobis. Ślady urywają się przy wydmie. Rozpoznajesz kroki tancerzy.','Avogardo|Celira|Luthien|Ryffon|Lavelay',.84],
 ['Na skraju cienia','W mroku majaczą ostrza. Przetrwaj pierwszy skok asasynów.','Gapison|Lazaro|Katharina|Andyro|Asciril',.91],
 ['Krok w ciemność','Ślady na piasku tworzą krąg. Tancerze odpowiadają na każdy unik.','Avogardo|Everell|Matayas|Bon|Celira',1,'ancient_runes'],
 ['Za murem','Zza zaostrzonych tarcz padają rozkazy. Przełam obronę, zanim się odnowi.','Sentinelus|Getro III|Penwreth|Lee Baskar|Catalyst',.92],
 ['Wypalone znaki','Żar odsłania znak Kręgu. Ogień zabiera siły szybciej, niż wracają.','Inferno|Adamant|Oxygen|Oceanos II',.82,'blood_mist'],
 ['Milczące łuki','Strzały tną powietrze. Rozbij szyk łowców, zanim oznaczą cel.','Syrius|Garneksil|Sceptile|Ignotus|Dollut',1],
 ['Las bez echa','Wśród drzew błyska grot strzałki. Pierwsze sekundy zdecydują, kto utrzyma przewagę.','Gapison|Katharina|Venomus|Andyro|Asciril',1,'ancient_runes'],
 ['Ostatnia pieczęć','Za zasłoną cieni bronią przejścia najemnicy. Obserwuj linię strzału Spectrum.','Spectrum|Layla|Diana|Nymrael|Tiffany',1,'iron_bastion'],
 ['Głosy w jarze','Echo klątwy wraca ze skalnych ścian. Osłaniaj najsłabszych.','Pervemal|Ulric Garli|Wuzurro|Badshavir|Reredrum',1],
 ['Czerwony Smok','Krąg się zamyka. Scorpio unosi dłoń. W czerwonym świetle widać już zarys skrzydeł. Przerwij Klątwę przed atakiem Smoka.','Scorpio|Vax Rurr|Vax Nembro|Gubal|Aae',1]
].map(([title,text,names,enemyScale,mod],i)=>({num:i+1,title,text,enemies:names.split('|'),enemyScale,arenaMod:FIRE_ARENA_MODS.find(m=>m.id===mod)||null}));
function circleMember(h){return h?.trait==='Czarny Krąg'||h?.subs.includes('Czarny Krąg');}
function circleCard(s,h){return circleMember(h)&&s.owned.includes(h.name)&&s.historyCards[h.name]?.some(n=>[1,2,3].includes(n));}
function circleRequirements(s){
 const members=HEROES.filter(h=>circleMember(h)&&s.owned.includes(h.name));
 return [Object.keys(TREE_HEROES).filter(t=>s.cleared[t].length===20).length,s.fireCleared.length,members.length,members.filter(h=>circleCard(s,h)).length];
}
function circleOpen(s){
 const [trees,fire,members,cards]=circleRequirements(s);
 return trees===Object.keys(TREE_HEROES).length&&fire===40&&members>=3&&cards>=3;
}
function circleLegal(s,team,n){
 return circleOpen(s)&&stageOpen(s.circleCleared,n,10)&&validTeam(team,s.owned,25,s.fusion)&&team.length===5&&team.filter(h=>circleCard(s,h)).length>=3;
}
function completeCircle(s,n){
 if(!s.circleCleared.includes(n))s.circleCleared.push(n);
 if(n!==10||s.owned.includes('Scorpio'))return false;
 s.owned.push('Scorpio');return true;
}