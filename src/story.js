const COMBAT_VERSION=21;
const STORY_CARDS=[...Object.entries(officialStories),...Object.entries(originalStories)].map(
  ([hero,[lore,unlock,condition,effect]])=>{
    const h=HERO_BY_NAME[hero];
    if(!h)throw Error('Karta bez bohatera: '+hero);
    return {id:'hero-'+h.id+'-1',hero,number:1,lore,unlock,condition,effect,official:Object.hasOwn(officialStories,hero)};
  }
);
function third(hero,lore,unlock,condition,effect){return {hero,lore,unlock,condition,effect};}
function thirdSkill(slot,name,desc,props,extra={}){
  return {...extra,slot,skill:{name,desc:desc+' ✦ III',...props},text:'„'+name+'” · '+desc};
}
const THIRD_CARDS=[
  third('Reredrum','Odkąd Reredrum włada Darkabanem, nawet najgłośniejsze rody składają broń przed bramą rady. Chaos, który przez pokolenia rozdzierał królestwo, niemal ucichł.',
    'W drużynie jest Pervemal, Scorpio lub Lazaro.',{allies:['Pervemal','Scorpio','Lazaro']},{stats:{hp:30,evd:.04}}),
  {hero:'Aae',lore:'Niegdyś król ludzi, teraz król szkieletów z ludzką koroną.',unlock:'Pyłek z Silvareth na portrecie Aae.',condition:{pollen:true},
    effect:{extraRevive:true,text:'Odrodzi się dodatkowy raz z 20% HP. Po ostatnim odrodzeniu dostaje pełny pasek tury.'}},
  {hero:'Terra',lore:'Młody adept magii ziemi wciąż ćwiczy stawianie murów. Gdy zabraknie czasu, zamyka się w kamiennym pancerzu.',unlock:'Topornik, Mag lub Pentamag w drużynie przeciwnika.',condition:{enemy:['Topornik','Mag','Pentamag']},effect:{stats:{hp:250}}},
  {hero:'Sentinelus',lore:'Każde imię wyryte na tarczy przypomina mu, komu przyrzekł utrzymać bramę do świtu.',unlock:'Gdy polegnie sojusznik.',condition:{},
    effect:{fallenHeal:4,text:'Po każdej śmierci sojusznika odzyskuje 4% maks. HP.'}},
  third('Dkabba','Dkabba zawiesił na każdym kolcu morgenszternu imię jednego z przeklętych. Gdy obraca rękojeść, kolce same odnajdują ofiary.',
    'Posiadanie kart I i II Dkabby.',{first:true,second:true},
    thirdSkill('ult','Przeklęty Morgensztern','120% ATK w każdego wroga z Klątwą. CD 3, start 2/3.',{cd:3,startCd:2,mult:1.2,aoe:true,cursedOnly:true})),
  third('Trhorgius','Trhorgius i jego brat Throrg od dzieciństwa ścigali się do bramy koszar. Dziś tak się nie znoszą, że nawet na wojnie każdy chce uderzyć pierwszy.',
    'W drużynie jest Throrg, Lee Baskar lub Hastan.',{allies:['Throrg','Lee Baskar','Hastan']},
    thirdSkill('ult','Braterska rywalizacja','220% ATK w jeden cel. 100% szansy na Ogłuszenie na turę. Przedłuża własną aktywną Prowokację o turę.',{mult:2.2,stun:100,extendTaunt:true})),
  third('Bon','Bon ćwiczy do pierwszego nacięcia. Potem zmienia partnera, bo ten zna już jego ulubiony krok.',
    'Od pierwszego własnego ruchu.',{},{passive:'firstStrike',text:'Pierwszy ruch zawsze trafia krytycznie. Po każdym trafieniu krytycznym zyskuje 1 p.p. uniku do końca walki.'}),
  third('Joshua','Krnąbrny Joshua nigdy nie czeka na sygnał do ataku. Dwaj pozostali asasyni nauczyli się ruszać, gdy tylko przestaje narzekać.',
    'Co najmniej dwóch innych Asasynów w drużynie.',{group:'Asasyn',count:2},{stats:{crt:.08}}),
  third('Mortis','Mortis rozpoznaje po kolorze płomieni, w którym domu ukryto oliwę. Tam właśnie zaczyna łowy.',
    'Bez dodatkowych warunków.',{},thirdSkill('basic','Żagiew','100% ATK w jeden cel i 100% szansy na Podpalenie na 2 rundy. Na początku własnej tury odzyskuje 5% maks. HP za każdego płonącego wroga, do 25%.',{mult:1,burn:100},{passive:'embers'})),
  third('Pervemal','Jedyną istotą, do której Pervemal czuje respekt, jest pradawny smok Si Pac Dora Ki.',
    'Wśród wrogów jest Pentamag lub Czarnoksiężnik.',{enemy:['Pentamag','Czarnoksiężnik']},{stats:{atk:20}}),
  third('Vax Rurr','Ludzie zabili rodziców Vax Rurra. Jego dawny nauczyciel Vax Nembro wciąż pomaga mu okiełznać gniew, który budzi w nim widok człowieka.',
    'Vax Nembro jest w drużynie.',{allies:['Vax Nembro']},{stats:{hp:50}}),
  third('Oxygen','Głos Oxygena dobiega ze wszystkich stron naraz. Nawet w szczerym polu jego szept brzmi eterycznie.',
    'W drużynie jest Oceanos II, Aio, Atomus lub Hector.',{allies:['Oceanos II','Aio','Atomus','Hector']},{stats:{atk:15}}),
  third('Tiffany','Kruk Tiffany nauczył się wypatrywać szczelin w zbroi. Zatacza nad wrogiem jeden krąg i wskazuje dziobem miejsce strzału.',
    'Bez dodatkowych warunków.',{},{passive:'raven',stats:{crt:.02},text:'Połowa obrażeń trafienia krytycznego to obrażenia nieuchronne.'}),
  third('Gubal','Gubal przeszedł boso przez pola zastygłej lawy. Dziś kruszy ostrza pułapek twardą skórą stóp.',
    'Gigon jest w drużynie.',{allies:['Gigon']},{passive:'stoneFeet',immune:['dot','stun','buffBlock','ultBlock'],text:'Na początku własnej tury odzyskuje 5% brakującego HP.'}),
  third('Azanellox','Azanellox ćwiczy technikę „No Vision” na skrzypiących deskach sali w Andorfie. Po samym dźwięku poznaje, na której nodze przeciwnik opiera ciężar.',
    'W drużynie jest inny bohater Andorfu lub Avogardo.',{group:'Andorf',allies:['Avogardo'],any:true},
    thirdSkill('special','No Vision','Trzy ciosy po 60% ATK w jeden cel. Zyskuje 1 ładunek Rytmu.',{mult:1.8,hits:3,rhythmGain:1},{stats:{evd:.02}})),
  third('Everell','Everell nie boi się ran ani krwi. Gdy na rękawie zakwita czerwień, z uśmiechem wyzywa kolejnego przeciwnika.',
    'Bez dodatkowych warunków.',{},thirdSkill('special','Krwawy ukłon','30% ATK w wybrany cel. Na 2 tury zyskuje Prowokację, +15 p.p. uniku i +10% DEF. Cała drużyna zyskuje +10% ATK na 2 tury.',{mult:.3,taunt:2,selfDodge:15,selfArmor:10,power:10,scope:'all',time:2})),
  third('Hravik','Hravik nosi pod pancerzem ciężkie ogniwo z dawnej bramy. Przysiągł, że kolejny wyłom zatrzyma własnym ciałem.',
    'W drużynie jest Olaf lub Quebor.',{allies:['Olaf','Quebor']},{stats:{def:70}}),
  third('Harlingan','Harlingan, król Beledoru, zachowuje chłodny spokój nawet pod gradem strzał. Rozkaz odwetu wydaje ledwie dostrzegalnym skinieniem głowy.',
    'W drużynie jest drugi bohater Beledoru.',{group:'Beledor'},{passive:'royalCounter',text:'100% szansy na kontratak za 30% ATK. Każda kontra daje mu tarczę równą 1% maks. HP.'}),
  third('Atomus','Atomus najchętniej przebywa pod Złotym Drzewem. Tam odprawia straże i słucha szelestu liści aż do zmierzchu.',
    '21/21 Xevików.',{total:21},thirdSkill('special','Głos Złotego Drzewa','30% ATK w wybrany cel. Na 2 tury cała drużyna zyskuje +15% ATK i +10 p.p. krytyka. Wzywa do 2 sojuszników ze Złotego Lasu do Asysty po 65% ATK.',{mult:.3,power:15,crit:10,scope:'all',time:2,assist:65,helpers:2,helper:'Złoty Las'})),
  third('Dorian','Dorian opatruje rannych w pełnej zbroi. Nauczył się osłaniać ich własnym ciałem, nie przerywając modlitwy.',
    'Co najmniej 6/7 Xevików w HP i 6/7 w DEF.',{minimum:{hp:6,def:6}},{stats:{hp:120}}),
  third('Venomus','Mistrz trucizn Venomus latami rozpoznawał mikstury po oparach. Od tego wąchania stał się takim dziwakiem, że dziś przedstawia każdą fiolkę po imieniu.',
    'W drużynie jest Gapison lub Katharina.',{allies:['Gapison','Katharina']},{passive:'venom',text:'Odzyskuje 50 HP za każdy nałożony ładunek Trucizny, maksymalnie 200 HP na turę.'}),
  third('Aio','Aio, młody adept magii powietrza, płata kolegom dziecinne figle. Gdy trzeba ich bronić, pierwszy staje do walki.',
    'W drużynie jest Oxygen, Hector lub Atomus.',{allies:['Oxygen','Hector','Atomus']},
    thirdSkill('ult','Brak Tlenu','Nakłada Rozpad do końca walki. Na początku każdej własnej tury cel traci 10% maks. HP. Każdy impuls daje Aio +2 p.p. uniku do końca walki. CD 5, start 3/5.',{cd:5,startCd:3,mult:0,decay:true})),
  third('Oceanos II','Oceanos II każdą wolną chwilę spędza nad księgami. Na marginesach starych map zapisuje zaklęcia poznane podczas podróży.',
    'W drużynie jest Holcus lub Adamant.',{allies:['Holcus','Adamant']},thirdSkill('basic','Zaklęcie z marginesu','120% ATK w jeden cel. 50% szansy na przywrócenie najbardziej rannemu Magowi 5% brakującego HP.',{mult:1.2,mageHeal:true})),
  third('Hastan','Hastan pamięta świst pierwszej strzały, która minęła jego wartę. Od tamtej pory podnosi tarczę jeszcze przed sygnałem do bitwy.',
    '7/7 Xevików w DEF.',{points:{def:7}},{opening:{target:'self',percent:10}}),
  third('Lee Baskar','Lee Baskar nigdy nie rozstaje się ze swoją tarczą. Podczas noclegu opiera o nią głowę, by obudził go najlżejszy stuk.',
    'Bez dodatkowych warunków.',{},thirdSkill('ult','Uderzenie tarczą','170% ATK w dwóch wrogów, mnożnik wielocelowy ×0,75. 100% szansy na Przełamanie na 2 tury. Otrzymuje tarczę 18% maks. HP.',{mult:1.7,targets:2,targetFactor:.75,abreak:100,duration:2,selfShield:18 })),
  third('Vax Nembro','Zmęczony życiem ork naostrzył topór. Na jedną ostatnią wojnę starczy mu jeszcze sił.','Czworo innych bohaterów Ziem Zakazanych.',{group:'Ziemie Zakazane',count:4},{stats:{hp:150}}),
  third('Asciril','Kiedy przeciwnik zaczyna liczyć jego noże, Asciril pozwala mu doliczyć się o jeden za mało.','7/7 Xevików w ATK.',{points:{atk:7}},thirdSkill('basic','As z rękawa','110% ATK w jeden cel. Poniżej 70% HP celu +50 p.p. krytyka. Każde trafienie nakłada Oznaczenie.',{mult:1.1,lowCrit:50,mark:100})),
  third('Dush','Mroczne kolce Dusha wyrastają z cienia ofiary. Każdy unik zabiera cień ze sobą.','Zawsze.',{},{ignoreEvasion:true,passive:'spikes',text:'20% obrażeń umiejętności jest nieuchronne.'}),
  third('Dives V','Bogaty król wyspy odziedziczył po legendarnym Divesie zwierciadło z pierwszej monety królewskiego skarbca.','Inny Król w drużynie.',{group:'Król'},{passive:'mirror',text:'Po każdym Ultimate odbija w całości następne obrażenia w ich źródło.'}),
  third('Andyro','Gdy płoną dachy portu, Andyro przemyka pod dymem. Błysk zakrzywionego ostrza zdradza go o chwilę za późno.','Dives V lub inny Asasyn w drużynie.',{group:'Asasyn',allies:['Dives V'],any:true},{stats:{hp:100}}),
  third('Adamant','Raz wstrząsnął ziemią tak potężnie, że pogrzebał własnych ludzi. Od tej bitwy przed każdym zaklęciem sprawdza, gdzie stoją przyjaciele.','Terra, Oxygen lub Quebor w drużynie.',{allies:['Terra','Oxygen','Quebor']},{stats:{hp:50}}),
  third('Garmagorn','Już na pierwszej lekcji walki toporem Garmagorn rozłupał pień razem z kowadłem. Mistrzowie długo milczeli.','Pyłek z Silvareth.',{pollen:true},{passive:'bark',text:'+30 DEF przeciw atakom Paladynów, Ziem Zakazanych i Strażników.'}),
  third('Eriaelis','W mroku Forestilles Eriaelis trzykrotnie przysłania latarnię. Zanim cięciwa ucichnie, odpowiadają mu strzały z gęstwiny.','Kaladir lub Spectrum w drużynie.',{allies:['Kaladir','Spectrum']},thirdSkill('special','Światło między pniami','50% ATK z łuku w jeden cel. Wzywa do 3 losowych Mrocznych najemników lub sojuszników z Forestilles do Asysty po 60% ATK.',{mult:.5,assist:60,helpers:3,helperGroups:['Mroczny najemnik','Forestilles']})),
  third('Quebor','Król Godbergu ostatni opuszcza salę audiencji. Nawet najuboższy górnik ma prawo stanąć przed tronem i zostać wysłuchany.','Zawsze.',{},{stats:{hp:50}}),
  third('Vulcana','Płomienie oplatają jej przedramiona jak złote bransolety. W rozcięciach ciemnej sukni żarzy się popiół.','Pyłek z Silvareth.',{pollen:true},{stats:{atk:25}}),
  third('Catalyst','Nad srebrnym naramiennikiem wznosi okutą maczugę. Małą tarczę trzyma zawsze od strony towarzyszy.','Sojuszniczy Strażnik lub bohater Darkabanu.',{groupAny:['Strażnik','Darkaban']},{passive:'sentinel',text:'Przejmuje 30% obrażeń Strażników i sojuszników z Darkabanu. Sam otrzymuje połowę przejętych obrażeń.'}),
  third('Matayas','Matayas uwielbia ćwiczyć walkę na miecze z przyjacielem Hectorem. Przegrany stawia śniadanie, więc ćwiczą zawsze o świcie.','Zawsze.',{},thirdSkill('ult','Pojedynek o świcie','250% ATK w jeden cel z pominięciem Prowokacji. Każdy ładunek Rytmu daje +15% obrażeń i 10% paska tury. CD 5, start 3/5.',{mult:2.5,flank:true,rhythmBonus:15,rhythmInit:10,cd:5,startCd:3})),
  third('Throrg','Na przełęczy Throrg wbija miecz w śnieg. Za jego szerokimi plecami podróżni ze Złotego Lasu przeczekują nawałnicę.','Inny bohater Złotego Lasu lub Paladyn.',{groupAny:['Złoty Las','Paladyn']},thirdSkill('special','Próba stali','Przez 2 tury zyskuje Prowokację, +30% DEF i odbija 50% otrzymanych obrażeń.',{mult:0,taunt:2,armor:30,reflect:50,time:2,fullReflect:true},{stats:{hp:30}})),
  third('Badshavir','Fioletowe wstęgi płyną między palcami Badshavira. Kiedy zaciska dłonie, każdy splot staje się klątwą.','Zawsze.',{},thirdSkill('ult','Węzły zmierzchu','170% ATK we wszystkich wrogów ×0,45. 80% szansy na Klątwę i 50% na Spowolnienie na 2 tury. Kolejne ataki obszarowe do końca tury trafionego zadają mu o 14% mniej.',{mult:1.7,aoe:true,curse:80,slow:50,duration:2})),
  third('Ra Duq','Ra Duq kocha zapach ludzkiej krwi. Gdy wiatr przynosi go do obozu, syn Ra Garro pierwszy chwyta za broń.','Ra Garro lub Gigon w drużynie.',{allies:['Ra Garro','Gigon']},{stats:{hp:50}}),
  third('Benitor IV','Benitor IV wie, że od jego kroku zależy cały szyk. Pod ostrzałem przesuwa tarczę o szerokość ramienia, by osłonić jeszcze jednego żołnierza.','Wróg z Ziem Zakazanych lub Pentamag.',{enemyGroups:['Pentamag','Ziemie Zakazane']},{stats:{hp:50,def:25}}),
  third('Katharina','Katharina przeskakuje nad wystawioną włócznią. Zanim dotknie ziemi, zdąży zadać oba ciosy. Litości nigdy się nie uczyła.','Zawsze.',{},thirdSkill('basic','Podwójny skok','2 ciosy po 60% ATK. 50% szansy na Flankę. Drugi cios ma +50 p.p. krytyka.',{mult:1.2,hits:2,flankChance:.5,secondCrit:50})),
  third('Christopher','Za miecz Christophera można kupić warownię. Wykuto go z Astralnej Stali w Pradawnej Riandecie.','Najniższa INIT w drużynie, także przy remisie.',{slowest:true},thirdSkill('ult','Straż Pradawnej Riandetty','Przez 2 własne tury przejmuje 30% obrażeń w HP najbardziej rannego innego sojusznika. Dostaje Tarczę 12% maks. HP i na stałe +20 ATK, do 3 razy. CD 5, start 3/5.',{cd:5,startCd:3,mult:0,guard:30,selfShield:12,oath:true})),
  third('Naziya','Maska Naziyi ma wąskie otwory na oczy. Z murów miasta widać tylko dwa złote błyski i już po chwili dach jest pusty.','Minimum 6/7 w krytyku i INIT.',{minimum:{crt:6,init:6}},{stats:{hp:100}}),
  third('Syrius','Syrius i Sceptile kłócą się przy każdym ognisku. Gdy któryś wraca późno z łowów, drugi już dawno ruszył mu na spotkanie.','Sceptile w drużynie.',{allies:['Sceptile']},{stats:{hp:75},passive:'friend',text:'+5 ATK na początku każdej własnej tury, maksymalnie +25 ATK.'}),
  third('Gigon','Podobno Gigon sam pokonał Trolla. Gubal zawsze się uśmiecha, gdy ktoś pyta, skąd o tym wie.','Gubal w drużynie.',{allies:['Gubal']},{twin:true,text:'Na początku walki Gigon otrzymuje Tarczę 15% swojego maks. HP, a Gubal 5% swojego.'}),
  third('Kaladir','Dobry łucznik zna odległość do celu. Kaladir oblicza jeszcze, gdzie cel postawi stopę, gdy usłyszy świst strzały.','Diana lub Atomus w drużynie.',{allies:['Diana','Atomus']},thirdSkill('ult','O krok przed celem','270% ATK z łuku w jeden cel. Omija Prowokację, +10 p.p. przebicia. Na Oznaczeniu +30% obrażeń i +15% INIT drużyny na 1 turę.',{mult:2.7,flank:true,pierce:10,bonus:'mark',extra:30,markTeamHaste:15})),
  third('Getro III','Getro III kazał ustawić na dziedzińcu siedem coraz węższych tarcz. Ostatnią trafia nawet w deszczu.','7/7 Xevików w ATK.',{points:{atk:7}},{stats:{crt:.10}}),
  third('Olaf','Olaf kocha pojedynki z topornikami. Na dźwięk drugiego topora śmieje się i od razu proponuje rewanż.','Pyłek z Silvareth.',{pollen:true},{stats:{init:25}}),
  third('Arnvald','Arnvald rozpoznaje druhów po odgłosie ostrzy. Każdy kolejny topór wybija mu szybszy rytm marszu.','Pyłek z Silvareth i inny Topornik.',{pollen:true,group:'Topornik'},{axeSpeed:true,text:'+8 INIT za każdego innego Topornika w drużynie.'})
].map(card=>({...card,number:3,id:'hero-'+HERO_BY_NAME[card.hero].id+'-3'}));
const STORY_VOLUMES=[STORY_CARDS,SECOND_CARDS,THIRD_CARDS];
const ALL_STORIES=STORY_VOLUMES.flat();
const CARD_BY_ID=Object.fromEntries(ALL_STORIES.map(c=>[c.id,c]));
function unownedStories(history={},number=1){
  return (STORY_VOLUMES[number-1]||[]).filter(c=>!history[c.hero]?.includes(c.number));
}
function storyCondition(card,unit,team,enemies,points,owned=[]){
  const c=card.condition,others=team.filter(a=>a!==unit);
  const group=c.group&&others.filter(a=>member(a,c.group)).length>=(c.count||1);
  const named=c.allies&&others.some(a=>c.allies.includes(a.name));
  if(c.groupAny&&!others.some(a=>c.groupAny.some(g=>member(a,g))))return false;
  if(c.enemyGroups&&!enemies?.some(a=>c.enemyGroups.some(g=>member(a,g))))return false;
  if(c.slowest&&others.some(a=>a.init<unit.init))return false;
  if(c.pollen&&!unit.decorated)return false;
  if(c.first&&!owned.includes(1)||c.second&&!owned.includes(2))return false;
  if(c.traits&&!others.some(a=>c.traits.includes(a.trait)))return false;
  if(c.minimum&&Object.entries(c.minimum).some(([k,v])=>(points[k]||0)<v))return false;
  if(c.pair)return group||c.pair.every(name=>others.some(a=>a.name===name));
  if(c.any){if(!group&&!named)return false;}
  else if((c.group&&!group)||(c.allies&&!named))return false;
  if(c.enemy&&!enemies?.some(e=>c.enemy.includes(e.trait)))return false;
  if(c.fastest&&team.some((other,i)=>other.init>unit.init||(i<team.indexOf(unit)&&other.init===unit.init)))return false;
  if(c.points&&Object.entries(c.points).some(([k,v])=>points[k]!==v))return false;
  return !c.total||Object.values(points).reduce((a,b)=>a+b,0)===c.total;
}
function applyStories(b,own,opponent,upgrades,enemyUpgrades){
  const choices=[];
  for(const [side,history,xevik] of [['ally',own,upgrades],['enemy',opponent,enemyUpgrades]]){
    const team=b.living(side), enemies=b.living(side==='ally'?'enemy':'ally');
    for(const unit of team)unit.volumes=[1,2,3].filter(n=>history[unit.name]?.includes(n));
    for(const c of ALL_STORIES){
      const unit=team.find(u=>u.name===c.hero);
      if(!unit||!history[c.hero]?.includes(c.number)||!storyCondition(c,unit,team,enemies,cleanPoints(xevik[c.hero]),history[c.hero]))continue;
      choices.push({card:c,unit,team});
    }
  }
  for(const {card,unit,team} of choices){
    const e=card.effect;
    unit.stories.push(card.id);
    addStoryStats(unit,e.stats);
    if(e.axeSpeed)unit.init+=8*team.filter(a=>a!==unit&&a.trait==='Topornik').length;
    if(e.extraRevive)unit.extraRevive=true;
    if(e.fallenHeal)unit.fallenHeal=e.fallenHeal;
    if(e.gift)unit.gift=e.gift;
    if(e.passive)unit.passive=e.passive;
    if(e.slot){
      const {name,cd,startCd}=unit[e.slot]||{};
      unit[e.slot]={name,cd,startCd,...e.skill};
      if(e.slot==='ult'&&(startCd==null||e.skill.startCd!==undefined))unit.ultCd=Math.max(0,unit.ult.startCd-(b.mod==='ancient_runes'?1:0));
    }
    if(e.allyStats)addStoryStats(team.find(a=>a.name===e.allyStats.name),e.allyStats.stats);
    if(e.immune)unit.immunities.push(...e.immune);
    if(e.ignoreEvasion)unit.ignoreEvasion=true;
  }
  for(const {card,unit,team} of choices){
    if(card.effect.twin)for(const t of team)if(t===unit||t.name==='Gubal')b.storyShield(t,Math.round(t.maxHp*(t===unit?.15:.05)),card.id);
    const opening=card.effect.opening;
    if(!opening)continue;
    let recipients;
    if(opening.target==='team')recipients=team;
    else if(opening.target==='random')recipients=b.sample(team,1);
    else if(opening.target==='self')recipients=[unit];
    else recipients=team.filter(t=>opening.target!=='other'||t!==unit).sort((a,c)=>a.maxHp-c.maxHp).slice(0,1);
    for(const target of recipients)b.storyShield(target,opening.flat??Math.round(target.maxHp*opening.percent/100),card.id);
  }
}
function addStoryStats(unit,stats={}){
  if(!unit)return;
  for(const [key,value] of Object.entries(stats)){
    unit[key]+=value;
    if(key==='hp')unit.maxHp+=value;
  }
}
function storyReaction(b,u,trigger,t){
  if(!u.alive)return;
  for(const id of u.stories){
    const effect=CARD_BY_ID[id].effect[trigger];
    const key=id+':'+trigger;
    if(!effect||u.storyUsed.includes(key))continue;
    if(effect.condition&&!storyHitCondition(effect.condition,t))continue;
    u.storyUsed.push(key);
    if(effect.meter)b.shiftMeter(u,effect.meter);
    if(effect.shield)b.storyShield(u,Math.round(u.maxHp*effect.shield/100),id+':'+trigger);
    b.event(u,'Karta Historii I','story');
  }
}
function storyHitCondition(condition,t){
  if(['burn','bleed','poison'].includes(condition))return t.dots.some(d=>d.kind===condition);
  return !!t[condition];
}
function skillWithStory(unit,type){
  const skill=unit[type];
  if(type!=='ult'||!skill)return skill;
  const changes=unit.stories.map(id=>CARD_BY_ID[id].effect.ultMod).filter(Boolean);
  if(!changes.length)return skill;
  return {...skill,stun:Math.max(skill.stun||0,...changes.map(e=>e.stun||0)),
    addAtk:changes.reduce((sum,e)=>sum+(e.addAtk||0),skill.addAtk||0)};
}
function describeStory(card){
  const e=card.effect, parts=[];
  if(e.text)parts.push((e.skill?.desc?.includes('✦ II')?'':e.slot==='basic'?'Nowy atak podstawowy · ':e.slot==='special'?'Nowy special · ':e.slot?'Nowe Ultimate · ':'')+e.text.replace(/\.$/,''));
  const synonyms={ls:'kradzieży życia',hp:'HP',atk:'ATK',def:'DEF',init:'INIT',crt:'krytyka',cnt:'kontry',evd:'uniku',prc:'przebicia'};
  const stats=stats=>Object.entries(stats).map(([k,v])=>
    ['crt','cnt','evd','prc','ls'].includes(k)?'+'+Math.round(v*100)+' p.p. '+synonyms[k]:'+'+v+' '+synonyms[k]).join(', ');
  if(e.stats)parts.push(stats(e.stats)+(e.allyStats?' dla właściciela i '+e.allyStats.name:''));
  if(e.immune)parts.push('Odporność na '+e.immune.map(x=>({dot:'DoT',buffBlock:'blokadę wzmocnień',stun:'ogłuszenie',ultBlock:'blokadę Ultimate',curse:'Klątwę'}[x])).join(', '));
  if(e.ignoreEvasion)parts.push('Każdy atak ignoruje statystykę uniku celu');
  if(e.opening){
    const {target,flat,percent}=e.opening;
    const who={team:'każdego członka drużyny',self:'właściciela',random:'losowego członka drużyny',
      weakest:'członka drużyny z najniższym maks. HP',other:'innego sojusznika z najniższym maks. HP'}[target];
    parts.push('Na początku walki osłania '+who+' tarczą '+(flat?flat+' pkt':percent+'% maks. HP'));
  }
  if(e.ultMod)parts.push('Ultimate ma 100% szansy na ogłuszenie i zadaje dodatkowe obrażenia równe 10% ATK');
  for(const verb of ['ultimate','crit','kill','evade','hit']){
    const r=e[verb];
    const trigger={ultimate:'po użyciu Ultimate',crit:'po krytyku',kill:'po pokonaniu wroga',evade:'po uniku',hit:'przy trafieniu'}[verb];
    const condition={bleed:'krwawiącego celu',burn:'płonącego celu',poison:'zatrutego celu',mark:'oznaczonego celu',curse:'przeklętego celu',slow:'spowolnionego celu',abreak:'celu z przełamanym pancerzem'}[r?.condition];
    if(r)parts.push('Raz na walkę '+trigger+(condition?' '+condition:'')+' · '+(r.shield?'tarcza '+r.shield+'% maks. HP':r.meter?'+'+r.meter+'% paska tury':'dodatkowe obrażenia '+r.atk+'% ATK'));
  }
  return parts.join('. ')+'.';
}
