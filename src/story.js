const COMBAT_VERSION=24;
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
  third('Reredrum','Czarna magia zasklepia rany Reredruma w kilka uderzeń serca. Każda nowa warstwa skóry jest twardsza od poprzedniej i coraz trudniej ją zgiąć.','Pervemal lub Scorpio w drużynie.',{allies:['Pervemal','Scorpio']},{stats:{hp:200,init:-23}}),
  third('Ulric Garli','Na zapach grzybowej potrawki Ulrica nawet strażnicy proszą o dokładkę. Tylko on wie, które kapelusze odbierają jadom ich moc.','W drużynie nie ma nikogo z Ziem Zakazanych.',{excludeGroup:'Ziemie Zakazane'},{immune:['poison','stun']}),
  third('Celestin','Przed każdą bitwą Celestin ostrzy dwa miecze. Drugi bez słowa podaje Fineomirowi.','Fineomir w drużynie.',{allies:['Fineomir']},{stats:{atk:10},allyStats:{name:'Fineomir',stats:{atk:10}}}),
  third('Goszel','Gdy płonęła brama Doriusa, Goszel trwał w wyłomie tak długo, aż ostatnie dziecko dotarło na dziedziniec.','Zawsze.',{},{opening:{target:'other',percent:10},stats:{def:12}}),
  third('Gonzales','Dumny Gonzales woli oddać koronę, niż pochylić sztandar Nobliusa przed cudzym tronem.','Zawsze.',{},{groupStats:{group:'Noblius',stats:{atk:5}},text:'Każdy bohater Nobliusa, w tym Gonzales, zyskuje +5 ATK.'}),
  third('Wuzurro','Każdy splot fioletowych cieni na dłoni Wuzurra zaciska się na czyimś przekleństwie.','Zawsze.',{},{passive:'violet',text:'Trafienia w przeklęte cele zadają o 12% więcej obrażeń i przywracają 8% zadanych obrażeń w HP.'}),
  third('Gapison','Po ćwiczeniach Hector zawsze wraca po rękawicę zostawioną na parapecie. Gapison nigdy mu nie mówi, że przyniósł ją tam przed świtem.','Hector w drużynie.',{allies:['Hector']},{passive:'secret',text:'Trafienia ataku podstawowego, specjalnego i Ultimate osłabiają leczenie celu o 40% na 2 tury (−LEC).'}),
  third('Avogardo','W najbiedniejszej dzielnicy poranne zakupy często opłaca się złotem z sakiewki Avogarda. Bogaty mistrz zostawia ją na targu przed otwarciem kramów.','Pyłek z Silvareth.',{pollen:true},thirdSkill('ult','Tysiąc Cięć Złotego Lasu','260% ATK w cel i po 80% ATK w dwóch innych losowych wrogów. +10% obrażeń za ładunek Rytmu. Usuwa Spowolnienie i daje Przyspieszenie na 2 tury. CD 5, start 1/5.',{mult:2.6,splash:80,secondary:2,clearSlow:true,haste:20,cd:5,scaleSplash:true})),
  third('Barbra','Barbra mierzy długość kroku zwierzyny po odciskach w śniegu. Sidła czekają dokładnie tam, gdzie spadnie kolejna łapa.','Zawsze.',{},{passive:'snare',text:'Przeciw spowolnionym wrogom zyskuje +8 p.p. szansy na krytyk.'}),
  third('Fineomir','Fineomir oddał Celestinowi miecz, ziemię i własne imię. Gdyby ten zażądał życia, nie musiałby prosić dwa razy.','Celestin w drużynie.',{allies:['Celestin']},{stats:{hp:50,def:10}}),
  third('Diana','Wśród leśnych ruin Diana rozpoznaje przyjaciół po odgłosie cięciwy. Na ich sygnał znika między kolumnami.','Spectrum w drużynie.',{allies:['Spectrum']},{stealth:1,text:'Rozpoczyna walkę w Ukryciu na 1 turę.'}),
  third('Ra Garro','W dzieciństwie za każdą źle postawioną stopę Ra Garro dostawał kijem po łydkach. Dziś cała horda maszeruje w rytm jego kroku.','Trzech innych bohaterów z Ziem Zakazanych.',{group:'Ziemie Zakazane',count:3},thirdSkill('ult','Furia Wodza Ra','250% ATK w cel, 15% kradzieży życia, ignoruje 30% DEF. Wódz i losowy inny sojusznik z Ziem Zakazanych zyskują +20% ATK na 2 tury. CD 6, start 4/6.',{mult:2.5,ls:.15,pierce:30,power:20,scope:'chieftain',cd:6,startCd:4})),
  third('Spectrum','Gdy sprzymierzeniec daje znak z lasu, cień Spectruma odrywa się od ziemi i przyjmuje pierwszy cios.','Eriaelis, Tiffany, Kaladir lub Matayas w drużynie.',{allies:['Eriaelis','Tiffany','Kaladir','Matayas']},{opening:{target:'self',percent:15},passive:'shadowWard',text:'Dopóki ma Tarczę, otrzymuje o 20% mniej obrażeń.'}),
  third('Rusticus','Rusticus zaplótł własne tętno w smoczy krąg Scorpio. Gdy jeden z nich rani wroga, drugiemu wracają siły.','Scorpio w drużynie.',{allies:['Scorpio']},{passive:'bond',text:'Rusticus leczy się o 10% obrażeń zadanych przez Scorpio, a Scorpio o 15% obrażeń zadanych przez Rusticusa.'}),
  third('Holcus','Holcus nauczył się odczytywać klątwy od końca. Na ostatniej stronie księgi Oceanosa zapisał dwa imiona, których nie wolno przekląć.','Oceanos II lub Elchanon w drużynie.',{allies:['Oceanos II','Elchanon']},thirdSkill('ult','Pieczęć głębin','220% ATK w cel i Oznaczenie na 2 tury. Usuwa wszystkie osłabienia Oceanosa II i Elchanona.',{mult:2.2,mark:100,purifyNames:['Oceanos II','Elchanon']})),
  third('Xox','Xox przechowuje pod kapturem grot z oblężenia Yodaninez. Wystarczy mu jedna rysa, by rozpoznać słaby punkt pancerza.','Zawsze.',{},{passive:'siege',text:'Trafienia w oznaczony cel ignorują dodatkowe 25% DEF.'}),
  third('Ignotus','Ignotus wbija topór w ziemię obok ukrytego sidła. Uciekający przed ostrzem sami wpadają w pułapkę.','Zawsze.',{},{passive:'trap',text:'Trafiony spowolniony wróg traci 8% paska tury. Raz na cel w danym ruchu.'}),
  third('Stignex','Stignex zatrzymał dla siebie ostatnią fiolkę z wyprawy. Od tamtej pory po bitwie ma mniej blizn niż przed nią.','Zawsze.',{},{stats:{ls:.2}}),
  third('Ryffon','Ryffon podbił pancerz skórą z własnego siodła. Po tygodniu marszu zapomniał, jak ciężko było go unieść.','Zawsze.',{},{stats:{def:30,hp:30}}),
  third('Lewis','Pod murami Beledoru Lewis uczył się od Sentinelusa przyjmować cios na tarczę i w tym samym kroku wyprowadzać pchnięcie.','Sentinelus lub Harlingan w drużynie.',{allies:['Sentinelus','Harlingan']},thirdSkill('ult','Odpór murów','170% ATK w jeden cel i 5% maks. HP Lewisa jako dodatkowe obrażenia nieuchronne. Leczy się o 15% maks. HP.',{mult:1.7,trueHp:5,heal:15})),
  third('Garneksil','W górach Andorfu Garneksil ćwiczy na tarczach zawieszonych wśród koron drzew. Zdejmuje je jednym bełtem, zanim dotkną ziemi.','Zawsze.',{},{passive:'quarry',text:'Ataki w cele z Prowokacją lub Tarczą zadają o 18% więcej obrażeń i ignorują dodatkowe 15% DEF.'}),
  third('Grimuald','Grimuald potrafi iść tropem rannego wroga przez trzy dni. Wystarczy mu jedna kropla na kamieniu.','Zawsze.',{},{passive:'bloodTrail',text:'+10% obrażeń przeciw krwawiącym celom.'}),
  third('Elchanon','Najsprawiedliwszy z władców Doriusa kazał najpierw osądzić własnego syna, gdy ten złamał prawo ustanowione przez ojca.','Zawsze.',{},{text:'Atak podstawowy 120% ATK i zdjęcie 1 wzmocnienia. Special leczy najbardziej rannego sojusznika o 15% maks. HP, daje Tarczę 8% i +15% DEF na 2 tury. Ultimate 200% ATK i Asysta sojusznika z Doriusa za 75% ATK.',moves:{
    basic:{mult:1.2,dispel:100,desc:'120% ATK w cel i zdjęcie jednego wzmocnienia. ✦ III'},
    special:{mult:0,heal:15,shield:8,armor:15,time:2,scope:'low',desc:'Leczy najbardziej rannego sojusznika o 15% maks. HP, daje mu Tarczę 8% maks. HP i +15% DEF na 2 tury. ✦ III'},
    ult:{mult:2,assist:75,helper:'Dorius',desc:'200% ATK mieczem w cel. Wzywa do Asysty jednego sojusznika z Doriusa (75% ATK). ✦ III'}}}),
  third('Lazaro','Na dachach Darkabanu Lazaro liczy przerwy między uderzeniami dzwonu. Z każdym skokiem zostawia za sobą kolejny dach.','Zawsze.',{},thirdSkill('basic','Krok nad przepaścią','100% ATK w cel, 60% szans na Przełamanie na 2 tury. Po użyciu +10 INIT do końca walki, maks. +50.',{mult:1,abreak:60,stackInit:true})),
  third('Inferno','W kaplicy ognia Inferno zamknął płomień w pięciu świecach. Gdy zgasił pierwszą, wszystkie okna wyleciały na dziedziniec.','Vulcana lub Adamant w drużynie.',{allies:['Vulcana','Adamant']},thirdSkill('ult','Wybuch kaplicy','220% ATK we wszystkich wrogów. Detonuje Podpalenia za +30% obrażeń za każdy ładunek. Mnożnik ×0,45. Kolejne AoE przed końcem tury celu −14%. CD 7, start 3/7.',{mult:2.2,aoe:true,detonate:'burn',detonationBonus:30,cd:7,startCd:3})),
  third('Hector','Raz czarna magia przejęła władzę nad Hectorem. Od tamtej nocy, ilekroć wpada w gniew, jego oczy stają się zupełnie czarne.','Zawsze.',{},{stats:{cnt:.12,hp:50,prc:.02}}),
  third('Scorpio','Po bitwie Scorpio zostawia przy ogniu miejsce dla tych, których nie zdołał ocalić. Gdy smok zasypia, zostają mu tylko samotność i żal.','Zawsze.',{},thirdSkill('ult','Czerwony Smok Collina','200% ATK we wszystkich wrogów, +22% obrażeń przeciw przeklętym. Nakłada Podpalenie i Klątwę na 2 tury. Mnożnik ×0,47. Kolejne AoE przed końcem tury celu −14%.',{mult:2,aoe:true,areaFactor:.47,burn:100,curse:100,bonus:'curse',extra:22})),
  third('Gorathiel','Gorathiel zna w leśnym murze przejście szerokie na jedno ramię. Przez lata samotnie bronił go przed łowcami.','Zawsze.',{},{stats:{hp:100,def:10}}),
  third('Nymrael','Gdy Nymrael znika w cieniu, widać już tylko drgającą cięciwę i pióra strzały, która minęła straż.','Zawsze.',{},{passive:'silentArrow',bonus:14,tempo:15,text:'Strzelając z Ukrycia, zadaje o 14% więcej obrażeń. Pierwsze takie trafienie w walce daje 15% paska tury.'}),
  third('Xavier','Xavier nosi przy pasie fragmenty czterech tarcz. Na odwrocie każdego zapisał, gdzie celować między nity.','Zawsze.',{},{passive:'fourFoes',text:'+20 p.p. krytyka przeciw Paladynom, Ziemiom Zakazanym, Topornikom i Strażnikom.'}),
  third('Sceptile','Sceptile stuka drzewcem włóczni o kamienie brodu. Na ten znak straż Jukatch zwiera szyki.','Zawsze.',{},{groupStats:{group:'Jukatch',stats:{def:20}},text:'Sojusznicy z Jukatch zyskują +20 DEF na początku walki.'}),
  third('Ra Riwa','Swój pierwszy topór Ra Riwa rozłupał, zasłaniając przybranego brata Ra Wurixa. Drugiego nie wypuszcza z dłoni.','Ra Wurix w drużynie.',{allies:['Ra Wurix']},thirdSkill('special','Więzy braci','155% ATK w cel. Tarcza 12% maks. HP i 80% Kontry na 2 tury. Leczy Ra Wurixa o 10% brakującego HP.',{mult:1.55,shield:12,counter:80,brother:true})),
  third('Luthien','Wśród piaskowców Jukatch Luthien ćwiczy cięcia w rytm własnego oddechu. Jego pierwszy krok wypada jeszcze przed werblem.','Zawsze.',{},{rhythm:2,text:'Zaczyna walkę z 2 ładunkami Rytmu. Ultimate oddaje mu 7% paska tury za zużyty ładunek.'}),
  third('Celira','Na targach Sandobisu Celira przeskakuje stoiska z dwoma ostrzami w dłoniach i wraca, zanim spadnie przecięta wstęga.','Zawsze.',{},{passive:'ribbon',text:'Po pierwszym uniku w każdej własnej turze odzyskuje 15% paska tury i zyskuje 1 ładunek Rytmu.'}),
  third('Lavelay','Lavelay zna kroki każdego z Czarnego Kręgu. Potrafi przemknąć między ich ostrzami z zamkniętymi oczami.','Pervemal, Scorpio, Reredrum lub Gigon w drużynie.',{allies:['Pervemal','Scorpio','Reredrum','Gigon']},{stats:{evd:.15}}),
  third('Görnir','Görnir nigdy nie zdejmuje z pleców okrągłej tarczy. Na odpoczynek pozwala sobie tylko w cieniu własnego topora.','Zawsze.',{},{opening:{target:'self',percent:8},stats:{def:10}}),
  third('Gladiolus','Gladiolus kazał wykuć na tarczy lwa z sali tronowej. W najgorszym zamęcie wystarczy go wypatrzyć, żeby odnaleźć szyk.','Zawsze.',{},thirdSkill('ult','Straż królewskiej sali','225% ATK mieczem w cel, pewne Przełamanie na 1 turę. Daje całej drużynie Tarczę 4% maks. HP.',{mult:2.25,abreak:100,duration:1,scope:'all',shield:4})),
  third('Penwreth','Penwreth rozpoznaje swoich strażników po stuknięciu tarczy. Trzy uderzenia oznaczają, że każdy ma ruszyć za nim.','Trzech innych Strażników w drużynie.',{group:'Strażnik',count:3},thirdSkill('ult','Trzykrotny sygnał','200% ATK w cel, atak nieunikniony z Flanką. Strażnicy dostają Tarczę 10% maks. HP, oczyszczenie z 1 osłabienia i 5% paska tury.',{mult:2,sure:true,flank:true,scope:'Strażnik',shield:10,cleanse:1,supportMeter:5})),
  third('Nethsion','Z wysokiego mostu w Yodaninez Nethsion dostrzega marudera na końcu każdej kolumny. Nigdy nie każe mu maszerować samemu.','Zawsze.',{},thirdSkill('special','Rozkaz Yodaninez','155% ATK w cel. Najwolniejszy sojusznik otrzymuje Tarczę 15% maks. HP, 25% paska tury i oczyszczenie z 1 osłabienia.',{mult:1.55,scope:'slowest',shield:15,supportMeter:25,cleanse:1})),
  third('Layla','Kruk na ramieniu Layli czeka z odlotem do ostatniej chwili. Gdy rozkłada skrzydła, zasłania przed wrogiem ruch jej ręki.','Co najmniej trzech Mrocznych Najemników, w tym Layla.',{group:'Mroczny najemnik',count:2},thirdSkill('ult','Egzekucja z Ciemności','230% ATK z łuku, omija Prowokację, +30% obrażeń z Ukrycia lub w oznaczony cel. Ukrycie na 1 turę i 14% paska tury dla najwolniejszego sojusznika.',{mult:2.3,flank:true,bonus:'hiddenOrMark',extra:30,stealth:1,scope:'slowest',supportMeter:14})),
  third('Dollut','Sokół Dolluta zatacza krąg nad przełęczą, po czym spada jak kamień. Zanim wróg podniesie wzrok, sidła zamykają się na jego nodze.','Zawsze.',{},thirdSkill('ult','Pikowanie sokoła','210% ATK w cel, nakłada Oznaczenie na 2 tury, odbiera 25% paska tury i wzywa jednego Łowcę do Asysty za 65% ATK. CD 5, start 3/5.',{mult:2.1,mark:100,drainMeter:25,assist:65,helper:'Łowca',cd:5,startCd:3})),
  third('Ra Wurix','Ra Wurix zachował odłamek topora, którym Ra Riwa obronił go w pierwszej bitwie. Nosi go na rzemieniu tuż przy sercu.','Ra Riwa w drużynie.',{allies:['Ra Riwa']},{stats:{init:50,atk:20}}),
  third('Aragr','Aragr wbija okutą tarczę w ziemię i zza jej krawędzi wyprowadza topór. Drugi cios zawsze pada w otwartą ranę.','Zawsze.',{},{passive:'axeWall',text:'Przy pierwszym trafieniu krwawiącego wroga w każdym ruchu zyskuje Tarczę 6% maks. HP i 10% paska tury.'}),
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
    'W drużynie jest Olaf lub Quebor.',{allies:['Olaf','Quebor']},{stats:{hp:75,def:55,atk:10},immune:['dot']}),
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
    thirdSkill('ult','Brak Tlenu','Rozpad odbiera celowi 10% maks. HP na początku jego tur do końca walki. Na bossach działa raz na walkę przez 5 tur, do 100 HP na impuls i do 500 HP łącznie. Próba na Radim z Aio kończy się przy 29 500 obrażeń drużyny, nawet bez karty. Każdy impuls daje Aio +2 p.p. uniku do końca walki. CD 5, start 3/5.',{cd:5,startCd:3,mult:0,decay:true})),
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
  third('Matayas','Matayas uwielbia ćwiczyć walkę na miecze z przyjacielem Hectorem. Przegrany stawia śniadanie, więc ćwiczą zawsze o świcie.','Zawsze.',{},thirdSkill('ult','Pojedynek o świcie','300% ATK w jeden cel z pominięciem Prowokacji. Każdy ładunek Rytmu daje +15% obrażeń i 15% paska tury. CD 5, start 2/5.',{mult:3,flank:true,rhythmBonus:15,rhythmInit:15,cd:5,startCd:2})),
  third('Throrg','Na przełęczy Throrg wbija miecz w śnieg. Za jego szerokimi plecami podróżni ze Złotego Lasu przeczekują nawałnicę.','Inny bohater Złotego Lasu lub Paladyn.',{groupAny:['Złoty Las','Paladyn']},thirdSkill('special','Próba stali','Przez 2 tury zyskuje Prowokację, +30% DEF i odbija 50% otrzymanych obrażeń.',{mult:0,taunt:2,armor:30,reflect:50,time:2,fullReflect:true},{stats:{hp:80}})),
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
  if(c.excludeGroup&&team.some(a=>member(a,c.excludeGroup)))return false;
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
    if(e.groupStats)for(const a of team)if(member(a,e.groupStats.group))addStoryStats(a,e.groupStats.stats);
    if(e.moves)for(const [key,move] of Object.entries(e.moves))unit[key]={...HERO_BY_NAME[unit.name][key],...move};
    if(e.rhythm){unit.rhythm=e.rhythm;unit.ult={...unit.ult,rhythmInit:7,desc:unit.ult.desc+' +7% paska tury za ładunek Rytmu.'};}
    if(e.stealth)status(unit,'stealth',1,e.stealth);
    if(e.passive==='secret')for(const k of ['basic','special','ult'])unit[k]={...unit[k],antiheal:40,desc:unit[k].desc+' −LEC 40% na 2 tury.'};
    if(e.axeSpeed)unit.init+=8*team.filter(a=>a!==unit&&a.trait==='Topornik').length;
    if(e.extraRevive)unit.extraRevive=true;
    if(e.fallenHeal)unit.fallenHeal=e.fallenHeal;
    if(e.gift)unit.gift=e.gift;
    if(e.passive)unit.passive=e.passive;
    if(e.passive==='silentArrow'){unit.arrowBonus=e.bonus;unit.arrowTempo=e.tempo;}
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
    ['crt','cnt','evd','prc','ls'].includes(k)?'+'+Math.round(v*100)+' p.p. '+synonyms[k]:(v<0?'':'+')+v+' '+synonyms[k]).join(', ');
  if(e.stats)parts.push(stats(e.stats)+(e.allyStats?' dla właściciela i '+e.allyStats.name:''));
  if(e.immune)parts.push('Odporność na '+e.immune.map(x=>({poison:'truciznę',dot:'DoT',buffBlock:'blokadę wzmocnień',stun:'ogłuszenie',ultBlock:'blokadę Ultimate',curse:'Klątwę'}[x])).join(', '));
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
