// Each decision has a stable index so a saved lesson can be resumed on another device.
const TRAINING=[
 ['Pierwsze kroki','Joshua','Wybierz startowego bohatera, aby otworzyć kampanię jego klasy. Możesz rozwijać trzy drzewka jednocześnie. Wybór startowej postaci jest darmowy.','Masz tylko Joshuę. Jak rozpocząć pierwszą walkę?',['Kup pełny skład','Wybierz Joshuę w kampanii i kliknij „Rozpocznij walkę”','Utwórz gildię'],1,'Pierwszy etap to pojedynek. Kolejne zwycięstwa otwierają miejsce dla następnych bohaterów.'],
 ['Miejsce w drużynie','Kaladir','W Arenie zmieścisz do pięciu postaci za łącznie 25 punktów. Liczba w rogu karty oznacza jej koszt. Klasa, królestwo i powiązania między umiejętnościami pomagają budować zgranie.','Cztery karty kosztują 7, 6, 5 i 4. Którą piątą kartę zmieścisz?',['Koszt 4','Koszt 5','Koszt 3'],2,'Masz już 22 punkty. Na ostatnie miejsce zostają 3. Zapisz sprawdzony skład, żeby szybko wrócić do niego na Arenie.'],
 ['Kto rusza pierwszy?','Olaf','Niebieski pasek pokazuje gotowość do ruchu. Im wyższa inicjatywa, czyli INIT, tym szybciej się napełnia. Spowolnienie opóźnia ruch. Ogłuszenie może go odebrać.','Masz jeden ruch. Kogo ogłuszyć, żeby przerwać najbliższy atak?',['Wroga z paskiem 96%','Wroga z paskiem 25%','Wroga z najwyższym DEF'],0,'Zerkaj na paski przed wyborem celu. Odebranie ruchu tuż przed groźnym atakiem może uratować sojusznika.'],
 ['Pojedynek na moście','Harlingan','W swojej turze wybierz umiejętność i cel. Prowokacja zmusza do uderzenia w obrońcę. Flanka ją omija, ale nie odsłania ukrytych wrogów.','Widoczny strzelec ma tylko 30 HP. Obrońca używa Prowokacji. Jak dobić strzelca?',['Zwykły atak w strzelca','Flanka w strzelca','Leczenie drużyny'],1,'Strzelec odpada przed swoim ruchem. Oznaczenie również pozwala ominąć Prowokację i zwiększa obrażenia od pojedynczych ataków.'],
 ['Druga tura','Hector','Atak podstawowy jest zawsze dostępny w turze. Special i ult mają czas odnowienia. Czytaj ich opisy, bo niektóre działają na wielu przeciwników, inne skupiają całą siłę na jednym.','Dwaj wrogowie mają po 60 HP. Który ruch usunie obydwu, jeśli każdy cios trafi?',['100 obrażeń w jeden cel','Tarcza na siebie','70 obrażeń w każdego wroga'],2,'Obaj tracą ostatnie HP. W prawdziwej walce uwzględnij też tarcze, uniki i mnożniki ataków obszarowych.'],
 ['Obrona i tarcza','Lee Baskar','ATK zwiększa siłę ciosów, DEF łagodzi zwykłe obrażenia. Obrażenia nieuchronne omijają DEF. Tarcza pochłania cios, zanim stracisz punkty życia.','Masz 200 HP i 50 tarczy. Po obronie dociera cios za 80. Ile HP zostaje?',['170 HP','120 HP','200 HP'],0,'Tarcza pochłania 50, a pozostałe 30 odejmujesz od HP. Na rannego sojusznika warto nałożyć tarczę przed ruchem rywala.'],
 ['Ratunek w ostatniej chwili','Venomus','Trucizna, krwawienie i podpalenie zadają obrażenia przez kolejne tury. To efekty DoT. Przytrzymaj lub wskaż ikonę efektu, żeby poznać szczegóły. Skrót −LEC oznacza osłabione leczenie.','Bohater ma 40 HP, a najbliższy impuls trucizny zabierze 55. Co zrobisz przed jego turą?',['Wzmocnię jego ATK','Oczyszczę go z trucizny','Osłabię DEF wroga'],1,'Usunięcie trucizny zapobiega kolejnemu impulsowi. Zwracaj uwagę na liczbę ładunków i pozostałe tury.'],
 ['Rozwój postaci','Avogardo','W Kolekcji otwórz kartę bohatera. Możesz rozdać 21 Xevików, po maksymalnie 7 w jednej statystyce. Karty historii I, II i III zdobywasz w dowolnej kolejności. Ich efekty mogą wymagać konkretnego sojusznika lub pyłku.','Olaf ma III kartę historii i nie ma pyłku. Jak uruchomisz jej +20 INIT?',['Kupisz tom I','Rozdasz 7 Xevików w ATK','Nałożysz pyłek z Silvareth'],2,'Zużyj 10 ziół na pyłek w widoku bohatera. Przed bitwą sprawdź w podglądzie, które bonusy działają w twoim składzie.'],
 ['Kuźnia Boemo','Grimuald','Bohater może nosić jeden przedmiot. Zmiana wyposażenia jest bezpłatna. Pierścień Krwi kosztuje 2 sztuki Astralnej Stali i 1 Klejnot z Godbergu. Daje +'+BLOOD_RING_PP+' p.p. kradzieży życia.','Ranny wojownik bez innych bonusów trafia za 200. Ile HP odzyska dzięki pierścieniowi bez osłabienia leczenia?',[(2*BLOOD_RING_PP)+' HP','10 HP','50 HP'],0,BLOOD_RING_PP+'% z 200 obrażeń to '+(2*BLOOD_RING_PP)+' HP. Kradzież życia przydaje się szczególnie bohaterom, którzy często zadają duże obrażenia.'],
 ['Dzień na Arenie','Diana','Zapisz obronę, potem wybieraj przeciwników. Masz 10 ataków dziennie i najwyżej 3 na jednego rywala. Drugie i trzecie starcie z nim ma mniejszą wagę w ELO.','Pokonujesz tego samego rywala trzeci raz. Co możesz zrobić dalej?',['Zaatakować go ponownie','Wybrać innego dostępnego rywala','Usunąć obronę, żeby wyzerować limit'],1,'Otwórz historię Areny, żeby sprawdzić ostatnie 20 wyników ataków i obron. Przegrana nie obniży twojego ELO poniżej 800.'],
 ['Polowanie na Radiego','Tiffany','Troll Radi mierzy łączne obrażenia. Każdy bohater ma 10 ruchów, a ty masz dwie próby dziennie. Długie przygotowania do jednego ataku mogą kosztować cię wiele obrażeń.','Został ostatni ruch ostatniego bohatera. Radi nie ma tarczy. Co podniesie wynik?',['Bezpośredni cios','Wzmocnienie na następną turę','Prowokacja'],0,'Warto osłabiać obronę bossa wcześnie i zadawać obrażenia do ostatniego ruchu. Aio ma na Radim specjalny limit.'],
 ['Przy wspólnym stole','Celestin','Dołącz do gildii przez zaproszenie lub podanie. Własną założysz za 20 złota. Arena, atak na Radiego, zakup punktu i pokonanie Hordy Toro to cztery zadania. Komplet daje piąty punkt.','Chcesz zwiększyć obrażenia całej gildii przeciw bossom. Którą technologię wybierasz?',['Okrągły Stół','Nowe godło','Najwyższa Rada'],2,'Rada kosztuje 200 punktów i daje +2% obrażeń przeciw bossom. Okrągły Stół daje +1% obrażeń na Arenie. Technologie rozwija lider lub zastępca.'],
 ['Kamienny strażnik','Ra Garro','Gildia od poziomu 3 może walczyć z Golemem. Ma 15 000 HP, '+GOLEM.atk+' ATK i '+GOLEM.def+' DEF. Ogłusza potężnymi ciosami. Jest szczególnie podatny na ataki Łowców, Paladynów i Ziem Zakazanych.','Która z tych klas zada Golemowi o 20% więcej obrażeń?',['Mag','Paladyn','Asasyn'],1,'Zwycięstwo daje 2 złota oraz 2 punkty rozwoju gildii. Kolejną próbę po sukcesie odblokujesz po 24 godzinach.'],
 ['Łupy z wyprawy','Reredrum','Raz dziennie Skrzynia Aktywnych kosztuje 1 złoto. Kolejne kosztują 10. Skrzynie otworzysz w Ekwipunku. Nagrody za kampanię, osiągnięcia i dochód gildii czekają osobno.','Gdzie odbierzesz 5 złota za ukończenie szkolenia?',['Kolekcja → Skarbiec','Kuźnia','Ranking Areny'],0,'W Skarbcu możesz odebrać jedną nagrodę albo wszystkie naraz. W poniedziałek o północy trafiają tam również nagrody za Arenę i Radiego.']
];
function passLesson(s,step,answer){
 if(!Number.isInteger(step)||step!==s.lesson||!TRAINING[step]||TRAINING[step][5]!==answer)throw Error('Sprawdź postęp samouczka i wybierz właściwą odpowiedź.');
 if(++s.lesson===TRAINING.length)bankReward(s,'training',5);
}
function trainingLabel(){
 document.getElementById('navTraining').textContent=saveData.lesson===TRAINING.length?'Samouczek ✓':'Samouczek · +5 złota';
 document.querySelector('.training-start').hidden=saveData.lesson===TRAINING.length;
}
function openTraining(step=saveData.lesson===TRAINING.length?0:saveData.lesson){
 const dialog=document.getElementById('training'),replay=saveData.lesson===TRAINING.length;
 if(!dialog.open)dialog.showModal();
 const done=step===TRAINING.length;
 const [title,hero,info,question,options,answer,why]=TRAINING[step]||['Szkolenie ukończone','Hector',saveData.treasury.training?'W Skarbcu czeka na ciebie 5 złota. Gratulacje!':'Znasz już podstawy gry. Nagroda za samouczek jest jednorazowa.'];
 dialog.innerHTML='<header><small>AKADEMIA RIANDETTY · '+(done?'FINAŁ':(step+1)+' / '+TRAINING.length)+'</small><button class="btn-sm" id="trainingExit">Zamknij</button></header>'+
 '<progress max="'+TRAINING.length+'" value="'+(done?step:step+1)+'"></progress><section><div class="mentor">'+thumbImgTag(hero)+'<strong>'+hero+'</strong></div><div><h2>'+title+'</h2><p>'+info+'</p></div></section>'+
 (done?'':'<h3>'+question+'</h3>'+options.map((text,i)=>'<button class="lessonChoice" data-i="'+i+'">'+text+'</button>').join(''))+
 '<p id="lessonHint" role="status">'+(done?'':replay?'Powtórka · bez dodatkowej nagrody':'Postęp zapisuje się po każdej poprawnej odpowiedzi.')+'</p><button class="btn-gold" id="lessonNext" '+(done?'':'hidden')+'>'+(done?'Otwórz Skarbiec':step===TRAINING.length-1?'Zakończ szkolenie':'Dalej')+'</button>';
 dialog.querySelector('#trainingExit').onclick=()=>dialog.close();
 const next=dialog.querySelector('#lessonNext'),hint=dialog.querySelector('#lessonHint');
 next.onclick=()=>{if(!done)return openTraining(step+1);dialog.close();showScreen('collectionScreen');collectionTab('treasury');};
 const choices=[...dialog.querySelectorAll('.lessonChoice')];
 for(const btn of choices)btn.onclick=async()=>{
  if(+btn.dataset.i!==answer){btn.disabled=true;hint.textContent='Spróbuj ponownie. '+info;return;}
  for(const b of choices)b.disabled=true;
  const owner=currentUser;
  if(!replay){
   const ok=onlineSession?await syncPreferences('lesson',{step,answer,order:crypto.randomUUID()}):commitLocalPurchase(s=>passLesson(s,step,answer));
   if(owner!==currentUser||!btn.isConnected)return;
   if(!ok){openTraining();return;}
   trainingLabel();updateTopBar();
  }
  SFX.click(true);btn.classList.add('correct');hint.textContent=why;next.hidden=false;next.focus();
 };
 dialog.scrollTop=0;
}
