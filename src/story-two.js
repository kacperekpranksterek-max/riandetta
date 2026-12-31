// II cards are separate unlocks. Replacement skills inherit only name, cooldown and start cooldown.
const secondStories={};
function second(id,lore,unlock,condition,effect){
  secondStories[HEROES[id].name]=[lore,unlock,condition,effect];
}
function rewrite(slot,desc,skill,extra={}){return {text:desc,slot,skill:{...skill,desc},...extra};}
second(25,'Zanim zgłębił magię, Hector był asasynem i tancerzem ostrzy. Wciąż pamięta, jak walczyć wręcz.','Inny Asasyn lub Tancerz ostrzy w drużynie.',{traits:['Asasyn','Tancerz ostrzy']},rewrite('special','Prowokacja, przechwyt 15% obrażeń obszarowych i Kontra 100% na 2 tury. Tarcza 20% maks. HP i oczyszczenie ze wszystkich osłabień. W Kontrze 20% obrażeń jest nieuchronne.',{mult:0,purify:true,taunt:2,shield:20,selfIntercept:15,counter:100},{gift:'riposte'}));
second(26,'Po wygnaniu Scorpio zamieszkał z Rusticusem wśród orków i zgłębiał ich pradawne runy.','Rusticus lub inny sojusznik z Ziem Zakazanych.',{any:true,group:'Ziemie Zakazane',allies:['Rusticus']},{stats:{hp:100}});
second(16,'Pogodny młodzieniec, najlepszy przyjaciel Oxygena… Takim pamiętają go ci, którzy znali go, zanim znienawidził magów.','Mag lub Król po stronie wroga.',{enemy:['Mag','Król']},{stats:{hp:50}});
second(59,'Najlepszy strateg orków niemal doskonale włada ludzką mową. Niejeden dowódca zdradził przy nim plany, biorąc go za bezmyślnego osiłka.','Vax Rurr, Vax Nembro lub Gigon w drużynie.',{allies:['Vax Rurr','Vax Nembro','Gigon']},{stats:{ls:.05}});
second(58,'Dosiadając wielkiego orkowego ogara, patroluje Ziemie Zakazane w poszukiwaniu ziół wzmacniających jego moc.','Przeciw celowi już dotkniętemu Klątwą.',{},{gift:'hound',text:'+40% obrażeń trafienia i Trucizna na 1 rundę.'});
second(24,'Kiedy Adamant kłóci się z Queborem, a zdarza się to często, drży cała stolica Godbergu.','Terra lub Quebor w drużynie.',{allies:['Terra','Quebor']},{stats:{def:20}});
second(67,'Pod lekkością kroków Avogarda kryje się ciało tak silne, że zniesie niejeden cios.','Azanellox, Matayas lub Hector w drużynie.',{allies:['Azanellox','Matayas','Hector']},{stats:{hp:100}});
second(91,'Na progu świątyni Doriusu Celestin poprzysiągł, że jego miecz zerwie każdą więź z fałszywym bóstwem.','Elchanon lub Fineomir w drużynie.',{allies:['Elchanon','Fineomir']},rewrite('special','Miecz trafia losowego wroga za 150% ATK. Blokada uniemożliwia otrzymywanie wzmocnień i tarcz na 2 tury. Odnowienie 3 tury.',{name:'Cięcie przysięgi',mult:1.5,randomSingle:true,buffBlock:2,cd:3}));
second(8,'Co świt na dziedzińcu swego dworku Gapison ćwiczy cięcia, aż każda spadająca z lipy kropla rozdzieli się na dwoje.','Zawsze.',{},rewrite('special','Flanka 160% ATK i Oznaczenie na 2 tury. Wcześniej oznaczony cel traci 15% paska tury.',{mult:1.6,flank:true,mark:100,drainMeter:15,tempoCondition:'mark'},{stats:{hp:20}}));
second(83,'Kaladir uczy Dianę, że najwięcej istnień ocala się, zanim przeciwnik dobędzie broni.','Diana lub Atomus w drużynie.',{allies:['Diana','Atomus']},{gift:'wisdom',text:'Na początku pierwszej tury blokuje Ultimate na 1 turę wrogowi z największą liczbą aktualnych HP.'});
second(75,'Gdy Olaf rąbie drewno po przegranym pojedynku, kuźnie Godbergu mają opał na całą zimę.','Krytyk 7/7.',{points:{crt:7}},rewrite('ult','250% ATK, kradzież życia 10%. Krwawiący cel daje +20% ATK i +15% INIT na 2 tury. Przy krytyku 20% obrażeń jest nieuchronne. Odnowienie 5 tur.',{mult:2.5,ls:.10,bleedBuff:true,critTrue:true,cd:5}));
second(23,'Nad Złotym Lasem Oxygen potrafi uciszyć wichurę jednym oddechem, lecz tylko drugi mag słyszy zaklęcie.','Posiadana I karta i inny Mag w drużynie.',{first:true,group:'Mag'},{stats:{atk:25}});
second(34,'Na murach Beledoru Sentinelus składał ślub za każdego poległego strażnika. Ich imiona wyrył na tarczy.','Zawsze.',{},rewrite('ult','Usuwa po 1 osłabieniu ze wszystkich sojuszników. Daje im +20% DEF na 2 tury i tarczę 16% maks. HP. Sentinelus zyskuje +30 ATK do końca bitwy, najwyżej 3 razy.',{mult:0,scope:'all',cleanse:1,armor:20,shield:16,fortress:true}));
second(42,'Spectrum szlifuje groty pod światło, tak by po trafieniu rozszczepiały się niczym promień w pryzmacie.','INIT i przebicie po minimum 6/7.',{minimum:{init:6,prc:6}},rewrite('ult','Strzała za 200% ATK omija Prowokację i tarczę. Odłamki trafiają 3 innych wrogów za 80% ATK. Odnowienie 4 tury.',{mult:2,flank:true,ignoreShield:100,splash:80,secondary:3,cd:4}));
second(50,'Pojedynczy gwizd Syriusa wystarcza, by łowcy Złotego Lasu domknęli okrążenie.','Zawsze.',{},rewrite('special','Flanka 160% ATK, Oznaczenie i +10% INIT drużyny na 2 tury. Za trafienie wcześniej oznaczonego celu +50% paska i +10% ATK na 1 turę.',{mult:1.6,flank:true,mark:100,haste:10,scope:'all',hitMeter:50,tempoCondition:'mark',markPower:10}));
second(74,'Przed obradami Konklawe Garmagorn sam ostrzy broń, wsłuchując się w rytm kamienia.','Zawsze.',{},{stats:{atk:30}});
second(66,'Matayas każdą porażkę w tańcu nazywa odkryciem nowego kroku. Diana przestała już liczyć te odkrycia.','Trzech innych Tancerzy ostrzy lub jednocześnie Kaladir i Diana.',{group:'Tancerz ostrzy',count:3,pair:['Kaladir','Diana']},rewrite('special','170% ATK. Matayas zyskuje +20% uniku i +15% INIT na 1 turę oraz 50 punktów tarczy.',{mult:1.7,dodge:20,haste:15,time:1,flatBarrier:50}));

// Each field note has its own effect, independent of the first volume.
for(const row of `
0 init Joshua wybija rytm kroków na bruku Darkabanu, aż wartownicy mylą go z własnym echem.
1 evd Mortis zna wyjście z każdego płonącego domu w Nobliusie.
2 crt Naziya potrafi ukryć ostrze w fałdzie rękawiczki.
3 atk Asciril wraca po każdą strzałę, która zdradziłaby jego ślad w Forestilles.
4 evd Andyro uczył się utrzymywać równowagę na mokrych masztach Dives.
5 hp Lazaro zszywa rany nicią skradzioną tkaczom cienia.
6 prc Venomus przechowuje kroplę jadu na wypadek spotkania z rycerzem w pełnej zbroi.
7 init Katharina zna sekretny skrót z zamku do starego portu Darkabanu.
9 def Na wewnętrznej stronie naramiennika Dkabba zapisał imiona ocalałych.
10 init Dush wybiera porę wyprawy po kierunku lotu mew.
11 atk Badshavir spisuje zaklęcia wyłącznie w noce bez księżyca.
12 ward Rusticus wciąż strzeże progu dawnej kryjówki Scorpio.
13 hp Wuzurro zapieczętował własny cień w bursztynie.
14 guard Ulric Garli odwrócił klątwę mistrza Pervemala, by ocalić tych, których miał nią dotknąć.
15 crt Reredrum przy stole Kręgu zawsze siada naprzeciw jedynego lustra.
17 def Terra czuje pod stopami każdą rysę w fundamentach Godbergu.
18 ward Aio potrafi utkać osłonę z pojedynczego liścia Złotego Lasu.
19 guard Holcus niesie wodę z Doriusu tym, którzy nie mogą już maszerować.
20 atk Vulcana grzeje dłonie przy żarze uwięzionym w pierścieniu.
21 hp Oceanos II co roku schodzi pod wodę, by odczytać imiona zatopionej straży.
22 prc Inferno nauczył się wypalać w stali otwory wielkości źrenicy.
27 init Catalyst rozpoznaje zbliżającą się burzę po zapachu własnych eliksirów.
28 def Hastan przetrwał oblężenie Beledoru pod tarczą wykutą z bramy.
29 hp Lee Baskar z ostatniej wyprawy przyniósł w hełmie garść ziemi z Nobliusu.
30 ward Trhorgius wypolerował blachy swego pancerza, by oślepiały napastników.
31 guard Lewis nie zdejmuje z pasa kluczy do schronów pod miastem.
32 def Getro III zarządził, by w czasie alarmu nawet sala tronowa stała się bastionem.
33 hp Penwreth wrócił na mury Beledoru, zanim zdążyły zagoić się blizny.
35 evd Tiffany przechodzi przez jesienny las, nie łamiąc ani jednej gałązki.
36 prc Gorathiel ostrzy groty na kamieniu z koryta leśnej rzeki.
37 init Nymrael znika w cieniu, zanim świst cięciwy dotrze do wroga.
38 atk Xox potrafi napiąć łuk, nie wypuszczając z ręki krótkiego ostrza.
39 crt Eriaelis trafia w ślad po pierwszej strzale nawet po zmroku.
40 ward Layla ukrywa rannych wśród korzeni najstarszego drzewa Forestilles.
41 init Diana od dziecka odróżnia sygnał Kaladira od śpiewu leśnych ptaków.
43 prc Dollut zaznacza na mapach Darkabanu miejsca, gdzie straż zmienia szyk.
44 atk Barbra ćwiczy wśród trzcin Jukatch, tnąc tylko wybrane źdźbła.
45 crt Xavier na kołyszącym się pokładzie Dives wygrywa zakłady o najcelniejszy strzał.
46 init Ignotus pierwszy dostrzega obce ogniska na granicy Jukatch.
47 prc Stignex trzyma w kołczanie grot zdolny rozciąć łuskę węża.
48 evd Sceptile uczy zwiadowców Jukatch, jak zniknąć w wysokiej trawie.
49 atk Garneksil zamienia każdy zdobyty kawałek stali w nowy grot.
51 hp Aae podróżuje bez sztandaru i nosi przy sobie zapas wody na dwa dni.
52 ward Gubal wplata w skórzany pancerz kości ogarów.
53 def Ra Wurix wyszczerbił tarczę w pierwszym szeregu orków i odtąd nosi ją z dumą.
54 init Vax Nembro odczytuje z dymu, z której strony nadejdą wrogowie.
55 crt Ra Duq, okrutny syn Ra Garro, dla zabawy przedłuża pojedynki z pokonanymi.
56 atk Kapitan Ra Riwa rzucił Ra Garro wyzwanie o prawo poprowadzenia pierwszej szarży.
57 hp Gigon przeniósł rannego ogara przez całą przełęcz Ziem Zakazanych.
60 evd Bon ćwiczy kroki na rozgrzanych płytach Sandobisu.
61 init Azanellox zapamiętuje ruchy przeciwnika w odbiciu własnej klingi.
62 prc Luthien składa przysięgę na ostrzach zahartowanych w wodach Jukatch.
63 crt Celira układa kroki tańca według wzorów mozaik Sandobisu.
64 evd Lavelay znika z obrad Kręgu, zanim dopali się ostatnia świeca.
65 atk Everell ćwiczy z obciążnikami, które zdejmuje dopiero przed walką.
68 hp Hravik przejął po ojcu młot do naprawy kolczug królewskiej straży.
69 hp Ryffon nocuje na pustkowiach Sandobisu pod własnym płaszczem.
70 guard Grimuald dzieli ostatni bukłak z najmłodszym rekrutem.
71 atk Aragr wykuwa w Godbergu topory o dwóch różnych krawędziach.
72 prc Görnir rozpoznaje słaby nit w pancerzu po dźwięku uderzenia.
73 ward Arnvald przechowuje pod zbroją runę wyrzeźbioną w drzwiach rodzinnego domu.
76 init Nethsion zna godzinę zmiany każdej warty w Yodaninez.
77 guard Elchanon zapala latarnię na brzegu Doriusu, dopóki ostatni okręt nie powróci.
78 hp Dives V podczas sztormu oddaje własną kajutę rozbitkom.
79 def Harlingan czuwa przy bramie Beledoru nawet w dni świąteczne.
80 init Atomus odmierza czas między błyskiem a grzmotem, zanim wyda rozkaz.
81 guard Król Quebor otwiera skarbiec Godbergu, ilekroć lud potrzebuje schronienia.
82 atk Gonzales ćwiczy pchnięcia na zwisających z wieży linach.
84 def Christopher zachował wgniecioną tarczę z pierwszej obrony Nobliusu.
85 hp Benitor IV przyjmuje raporty zwiadowców przy wspólnym żołnierskim stole.
86 ward Dorian przed bitwą zakreśla na tarczy znak przysięgi.
87 guard Fineomir przysięgał, że wróci z wyprawy z każdym z powierzonych mu ludzi.
88 atk Throrg zostawia w Złotym Lesie głębokie ślady po treningu z głazami.
89 crt Gladiolus nauczył się na arenie wyczekiwać jednej chwili nieuwagi.
90 def Goszel szkoli strażników Nobliusu w walce na wąskich schodach.
`.trim().split('\n')){
  const [id,key,...lore]=row.split(' ');
  const value=({0:12,4:.12,5:55,10:30,29:90,46:15,51:80,68:100,71:32,88:16})[id]??{atk:12,hp:60,init:8,def:18,evd:.035,crt:.05,prc:.065}[key];
  const extraStats=+id===5?{init:-8}:+id===71?{hp:35}:+id===68?{init:22}:{};
  second(+id,lore.join(' '),'Zawsze.',{},value?{stats:{[key]:value,...extraStats}}:{opening:{target:key==='ward'?'self':'weakest',flat:+id===70?135:[30,52,86].includes(+id)?85:65}});
}
// Upgrade the full move, preserving its original cooldown, targeting and description.
function improve(id,slot,patch,benefit){
  const hero=HEROES[id],move=hero[slot],entry=secondStories[hero.name];
  const action=slot==='special'?'Special':'Ultimate';
  entry[1]='Przy użyciu '+(slot==='special'?'umiejętności specjalnej':'Ultimate')+' „'+move.name+'”.';
  entry[3]={slot,skill:{...move,...patch,desc:move.desc+' ✦ II · '+benefit},text:action+' „'+move.name+'” · '+benefit};
}
improve(7,'special',{hitMeter:18},'Po trafieniu odzyskuje 18% paska tury.');
improve(15,'special',{cleanse:1},'Przed osłonięciem usuwa z siebie jedno osłabienie.');
improve(22,'special',{extendBurn:true},'Przedłuża wcześniejsze Podpalenia o 1 rundę przed próbą nałożenia kolejnego.');
improve(32,'special',{intercept:12},'Przez 2 tury przechwytuje 12% obrażeń obszarowych sojuszników.');
improve(33,'special',{wardStun:1},'Pierwsza próba ogłuszenia w ciągu 2 tur zostaje zablokowana.');
improve(40,'special',{evadeMeter:24},'Pierwszy unik w ciągu 2 tur uzupełnia pasek tury Layli o 24%.');
improve(41,'special',{markedCrit:18},'Drugi i trzeci strzał mają +18 p.p. szansy na krytyk przeciw oznaczonemu celowi.');
improve(48,'special',{poison:100},'Trafienie zatruwa ofiarę na 2 rundy.');
improve(49,'ult',{markedStrip:true},'Przed obrażeniami rozbija tarczę oznaczonej ofiary.');
improve(56,'ult',{conditionalHeal:9},'Za trafienie krwawiącego lub przeklętego wroga odzyskuje 9% maks. HP.');
improve(57,'special',{shieldTempo:18},'Pierwsze pochłonięcie obrażeń tarczą w ciągu 2 tur dodaje 18% paska tury.');
improve(65,'ult',{rhythmInit:6},'Za każdy zużyty ładunek Rytmu odzyskuje 6% paska tury.');
improve(73,'ult',{bleedScale:6},'Zadaje o 6% więcej obrażeń za każdy ładunek Krwawienia ofiary.');
improve(81,'special',{cleanDot:true},'Każdy sojusznik z Godbergu pozbywa się jednej warstwy obrażeń okresowych.');
improve(82,'special',{selfShield:9},'Król otrzymuje tarczę równą 9% własnego maks. HP.');
improve(89,'special',{antiheal:25},'Przez 2 tury osłabia leczenie trafionego celu o 25%.');
improve(90,'ult',{scope:'all',cleanse:1},'Każdy sojusznik pozbywa się jednego osłabienia przed wzmocnieniem obrony.');
const SECOND_CARDS=Object.entries(secondStories).map(([hero,[lore,unlock,condition,effect]])=>({
  id:'hero-'+HERO_BY_NAME[hero].id+'-2',hero,number:2,lore,unlock,condition,effect
}));
if(SECOND_CARDS.length!==HEROES.length)throw Error('Niepełny tom II');
