const HEROES = [
  {
    "id": 0,
    "name": "Joshua",
    "trait": "Asasyn",
    "subs": [
      "Darkaban"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Szybkie Cięcie",
      "desc": "100% ATK w 1 cel; 40% szans na Krwawienie (2 tury).",
      "mult": 1,
      "bleed": 40
    },
    "special": {
      "name": "Skradzione Uderzenie",
      "desc": "135% ATK w 1 cel i Krwawienie na 2 rundy. +20% obrażeń w krwawiący cel. Trafienie krytyczne daje Joshui 9% paska tury.",
      "bleed": 100,
      "bonus": "bleed",
      "extra": 20,
      "critMeter": 9
    },
    "ult": null
  },
  {
    "id": 1,
    "name": "Mortis",
    "trait": "Asasyn",
    "subs": [
      "Noblius"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Iskra Ostrza",
      "desc": "95% ATK w 1 cel; 45% szans na Podpalenie (2 tury).",
      "mult": 0.95,
      "burn": 45
    },
    "special": {
      "name": "Iskra na Progu",
      "desc": "130% ATK w 1 cel. Spala ofiarę. Jeśli cel ma już Spalenie, opóźnia go o 12% paska tury.",
      "burn": 100,
      "drainMeter": 12,
      "tempoCondition": "burn"
    },
    "ult": null
  },
  {
    "id": 2,
    "name": "Naziya",
    "trait": "Asasyn",
    "subs": [
      "Darkaban"
    ],
    "startTaunt": false,
    "startStealth": true,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Ukłucie Cienia",
      "desc": "100% ATK w 1 cel; 50% szans na Krwawienie (2 tury) i +10% Inicjatywy dla Naziyi (1 tura).",
      "mult": 1,
      "bleed": 50,
      "haste": 10,
      "time": 1
    },
    "special": {
      "name": "Taniec Igieł",
      "desc": "2 szybkie ciosy po 75% ATK w 1 cel; każde trafienie krytyczne nakłada Krwawienie (2 tury).",
      "hits": 2,
      "critBleed": 1
    },
    "ult": {
      "name": "Krwawe Rozprucie",
      "desc": "185% ATK w 1 cel; detonuje wszystkie Krwawienia na celu, zadając natychmiast 100% ich pozostałych obrażeń.",
      "startCd": 1,
      "detonate": "bleed"
    }
  },
  {
    "id": 3,
    "name": "Asciril",
    "trait": "Asasyn",
    "subs": [
      "Forestilles"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Cięcie z Zasady",
      "desc": "105% ATK w 1 cel; +20% szans na kryt, jeśli cel ma poniżej 70% HP.",
      "mult": 1.05,
      "woundedCrit": true
    },
    "special": {
      "name": "Szkarłatny Skok",
      "desc": "145% ATK w 1 cel, nakłada Krwawienie (2 tury). Jeśli cel ma Oznaczenie, zyskuje +25% przebicia.",
      "bleed": 100,
      "markPierce": 25
    },
    "ult": {
      "name": "Wyrok Lasu",
      "desc": "210% ATK w 1 cel. Jeśli cel ma poniżej 50% HP, atak ma +35% obrażeń krytycznych i ignoruje 25% DEF.",
      "startCd": 1,
      "executeCrit": true
    }
  },
  {
    "id": 4,
    "name": "Andyro",
    "trait": "Asasyn",
    "subs": [
      "Wyspy Dives"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Cios pod Żebra",
      "desc": "105% ATK w 1 cel (35% szans na Flankę — ominięcie Taunta); 40% szans na Krwawienie.",
      "mult": 1.05,
      "bleed": 40
    },
    "special": {
      "name": "Odbicie od Burty",
      "desc": "150% ATK w 1 cel. Omija prowokację i daje 10% paska tury, gdy cel ataku zaczyna z mniej niż 50% HP.",
      "flank": true,
      "hitMeter": 10,
      "tempoCondition": "low"
    },
    "ult": {
      "name": "Korsarska Egzekucja",
      "desc": "225% ATK w 1 cel (omija Taunt). +30% obrażeń, jeśli cel jest poniżej 50% HP lub ma Krwawienie.",
      "startCd": 1,
      "flank": true,
      "bonus": "bleedOrLow",
      "extra": 30
    }
  },
  {
    "id": 5,
    "name": "Lazaro",
    "trait": "Asasyn",
    "subs": [
      "Darkaban"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Rozcięcie Płyty",
      "desc": "95% ATK w 1 cel; 60% szans na Przełamanie (-25% DEF, 2 tury).",
      "mult": 0.95,
      "abreak": 60
    },
    "special": {
      "name": "Krwawe Szczeliny",
      "desc": "135% ATK w 1 cel, nakłada Przełamanie (2 tury) oraz Krwawienie (2 tury).",
      "abreak": 100,
      "bleed": 100
    },
    "ult": {
      "name": "Odsłonięcie Słabości",
      "desc": "195% ATK w 1 cel, nakłada Przełamanie (2 tury) i Oznaczenie (2 tury); sojusznicy z Darkabanu zadają +15% obrażeń temu celowi.",
      "startCd": 1,
      "abreak": 100,
      "mark": 100,
      "darkaban": true
    }
  },
  {
    "id": 6,
    "name": "Venomus",
    "trait": "Asasyn",
    "subs": [
      "Darkaban"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Jadowite Draśnięcie",
      "desc": "95% ATK w 1 cel; nakłada Truciznę (2 tury, zależną od ATK).",
      "mult": 0.95,
      "poison": 100
    },
    "special": {
      "name": "Chmura Jadu",
      "desc": "110% ATK w cel główny i 70% ATK w 2 losowych wrogów; nakłada Truciznę (2 tury) na trafionych.",
      "splash": 70,
      "poison": 100
    },
    "ult": {
      "name": "Śmiertelna Dawka",
      "desc": "190% ATK w 1 cel, nakłada 2 ładunki Trucizny (2 tury) i zmniejsza skuteczność leczenia celu o 40% na 2 tury.",
      "startCd": 1,
      "poison": 100,
      "stacks": 2,
      "antiheal": 40
    }
  },
  {
    "id": 7,
    "name": "Katharina",
    "trait": "Asasyn",
    "subs": [
      "Darkaban"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Podwójne Pchnięcie",
      "desc": "2 ciosy po 55% ATK (45% szans na Flankę); drugie trafienie ma +15% szans na kryt.",
      "mult": 1.1,
      "hits": 2,
      "secondCrit": 15
    },
    "special": {
      "name": "Krwawa Pirueta",
      "desc": "155% ATK z Flanką w 1 cel, nakłada Krwawienie (2 tury) i daje Katharinie Ukrycie (1 tura).",
      "flank": true,
      "bleed": 100,
      "stealth": 1
    },
    "ult": {
      "name": "Taniec Śmierci",
      "desc": "235% ATK w 1 cel (omija Taunt). Trafienie krytyczne zwraca 1 turę CD tego Ulta i nakłada 2 ładunki Krwawienia.",
      "startCd": 1,
      "flank": true,
      "critBleed": 2,
      "refund": true
    }
  },
  {
    "id": 8,
    "name": "Gapison",
    "trait": "Asasyn",
    "subs": [
      "Złoty Las",
      "Konklawe Siedmiu"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Cięcie Złotego Cienia",
      "desc": "110% ATK w 1 cel (55% szans na Flankę); 50% szans na Krwawienie (2 tury).",
      "mult": 1.1,
      "bleed": 50
    },
    "special": {
      "name": "Oznaczenie Ofiary",
      "desc": "155% ATK z gwarantowaną Flanką. Nakłada Oznaczenie na 2 tury. Trafiając już oznaczonego wroga, opóźnia go o 12% paska tury.",
      "flank": true,
      "mark": 100,
      "drainMeter": 12,
      "tempoCondition": "mark"
    },
    "ult": {
      "name": "Ostateczny Wyrok",
      "desc": "250% ATK w 1 cel (omija Taunt). +35% obrażeń przeciw celom z Oznaczeniem lub poniżej 50% HP; jeśli zabije cel, zyskuje Ukrycie (1 tura).",
      "startCd": 1,
      "flank": true,
      "bonus": "markOrLow",
      "extra": 35,
      "hideOnKill": true
    }
  },
  {
    "id": 9,
    "name": "Dkabba",
    "trait": "Czarnoksiężnik",
    "subs": [
      "Noblius"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Pocisk Mroku",
      "desc": "100% ATK w 1 cel; 45% szans na Klątwę (-15% ATK/-15% DEF, 2 tury).",
      "mult": 1,
      "curse": 45
    },
    "special": {
      "name": "Pętla Słabości",
      "desc": "130% ATK w 1 cel, nakłada Klątwę (2 tury) i zmniejsza obrażenia następnego ataku celu o 15%.",
      "curse": 100,
      "weaken": true
    },
    "ult": null
  },
  {
    "id": 10,
    "name": "Dush",
    "trait": "Czarnoksiężnik",
    "subs": [
      "Wyspy Dives"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Szept Rozkładu",
      "desc": "105% ATK w 1 cel; 50% szans na Klątwę (2 tury).",
      "mult": 1.05,
      "curse": 50
    },
    "special": {
      "name": "Rozprzestrzenienie Mroku",
      "desc": "120% ATK w 1 cel i 65% ATK w 1 sąsiedniego wroga; nakłada Klątwę (2 tury).",
      "splash": 65,
      "adjacent": true,
      "secondary": 1,
      "curse": 100
    },
    "ult": null
  },
  {
    "id": 11,
    "name": "Badshavir",
    "trait": "Czarnoksiężnik",
    "subs": [
      "Darkaban"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Cień Zguby",
      "desc": "100% ATK w 1 cel; 50% szans na Klątwę (2 tury).",
      "mult": 1,
      "curse": 50
    },
    "special": {
      "name": "Zatrucie Umysłu",
      "desc": "135% ATK w 1 cel, nakłada Klątwę (2 tury) i wydłuża wszystkie debuffy na celu o 1 turę. Blokuje Ulta celu na 1 turę (BLOK ULT).",
      "curse": 100,
      "extend": true,
      "ultBlock": 1
    },
    "ult": {
      "name": "Plaga Darkabanu",
      "desc": "155% ATK we wszystkich wrogów; 65% szans na Klątwę (2 tury) i 40% szans na Spowolnienie (2 tury).",
      "startCd": 1,
      "aoe": true,
      "curse": 65,
      "slow": 40
    }
  },
  {
    "id": 12,
    "name": "Rusticus",
    "trait": "Czarnoksiężnik",
    "subs": [
      "Ziemie Zakazane"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Dotyk Zgnilizny",
      "desc": "100% ATK w 1 cel; nakłada Klątwę (1 tura) lub przedłuża ją do 2 tur.",
      "mult": 1,
      "curse": 100,
      "extendCurse": true
    },
    "special": {
      "name": "Wyssanie Sił",
      "desc": "140% ATK w 1 cel z Klątwą (115% bez); obniża jego leczenie o 35% na 2 tury.",
      "uncursed": 115,
      "antiheal": 35
    },
    "ult": {
      "name": "Klatka Rozpaczy",
      "desc": "195% ATK w 1 cel, nakłada Klątwę (2 tury) i Spowolnienie (2 tury); jeśli cel miał już Klątwę, 50% szans na Ogłuszenie (1 tura).",
      "startCd": 1,
      "curse": 100,
      "slow": 100,
      "requireStun": "curse",
      "stun": 50
    }
  },
  {
    "id": 13,
    "name": "Wuzurro",
    "trait": "Czarnoksiężnik",
    "subs": [
      "Darkaban"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Czarny Płomień",
      "desc": "105% ATK w 1 cel; 55% szans na Klątwę (2 tury).",
      "mult": 1.05,
      "curse": 55
    },
    "special": {
      "name": "Bariera Cienia",
      "desc": "Zadaje 130% ATK w 1 cel i daje Wuzurro Tarczę równą 18% jego maks. HP (2 tury).",
      "shield": 18
    },
    "ult": {
      "name": "Rytuał Zniszczenia",
      "desc": "205% ATK w 1 cel (ignoruje Tarczę w 50%) i nakłada Klątwę (2 tury) na cel oraz 1 losowego wroga.",
      "startCd": 1,
      "ignoreShield": 50,
      "curse": 100,
      "extraCurse": 1
    }
  },
  {
    "id": 14,
    "name": "Ulric Garli",
    "trait": "Czarnoksiężnik",
    "subs": [
      "Yodaninez"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Krwawy Promień",
      "desc": "100% ATK w 1 cel; 50% szans na Klątwę (2 tury). Korzysta z 20% Kradzieży Życia.",
      "mult": 1,
      "curse": 50
    },
    "special": {
      "name": "Transfuzja Cienia",
      "desc": "135% ATK w 1 cel (20% Lifesteal) i leczy najmocniej rannego sojusznika o 11% jego maks. HP.",
      "heal": 11,
      "scope": "low"
    },
    "ult": {
      "name": "Żniwo Dusz",
      "desc": "160% ATK w 3 losowych wrogów (20% Lifesteal), nakłada Klątwę (2 tury) i leczy całą drużynę o 8% maks. HP.",
      "startCd": 1,
      "targets": 3,
      "random": true,
      "curse": 100,
      "scope": "all",
      "heal": 8
    }
  },
  {
    "id": 15,
    "name": "Reredrum",
    "trait": "Czarnoksiężnik",
    "subs": [
      "Darkaban",
      "Czarny Krąg"
    ],
    "startTaunt": true,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Uderzenie Mroku",
      "desc": "100% ATK w 1 cel; 55% szans na Klątwę (2 tury).",
      "mult": 1,
      "curse": 55
    },
    "special": {
      "name": "Prowokacja Otchłani",
      "desc": "Zyskuje Prowokację (2 tury) oraz Tarczę 15% maks. HP; nakłada Klątwę (2 tury) na wroga z najwyższym ATK.",
      "taunt": 2,
      "shield": 15,
      "curseTop": 1
    },
    "ult": {
      "name": "Fala Grozy",
      "desc": "145% ATK we wszystkich wrogów, nakłada Klątwę (2 tury) i przywraca Reredrumowi 15% maks. HP.",
      "startCd": 1,
      "aoe": true,
      "curse": 100,
      "heal": 15
    }
  },
  {
    "id": 16,
    "name": "Pervemal",
    "trait": "Czarnoksiężnik",
    "subs": [
      "Darkaban",
      "Czarny Krąg"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Kula Ciemności",
      "desc": "105% ATK w 1 cel; nakłada Klątwę (2 tury).",
      "mult": 1.05,
      "curse": 100
    },
    "special": {
      "name": "Rozdarcie Pustki",
      "desc": "120% ATK we wszystkich wrogów (AoE); +15% obrażeń celom z Klątwą.",
      "aoe": true,
      "bonus": "curse",
      "extra": 15
    },
    "ult": {
      "name": "Kataklizm Czarnego Kręgu",
      "desc": "175% ATK we wszystkich wrogów, nakłada Klątwę (2 tury) i usuwa 1 losowy buff z każdego trafionego wroga.",
      "startCd": 2,
      "aoe": true,
      "curse": 100,
      "dispel": 100
    }
  },
  {
    "id": 17,
    "name": "Terra",
    "trait": "Mag",
    "subs": [
      "Godberg"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Kamienny Odłamek",
      "desc": "100% ATK w 1 cel; 35% szans na Przełamanie (1 tura).",
      "mult": 1,
      "abreak": 35,
      "duration": 1
    },
    "special": {
      "name": "Płaszcz Ziemi",
      "desc": "Nakłada Tarczę równą 10% maks. HP na siebie i 2 najbardziej rannych sojuszników (2 tury).",
      "shield": 10,
      "scope": "selfTwo",
      "shieldTime": 2
    },
    "ult": null
  },
  {
    "id": 18,
    "name": "Aio",
    "trait": "Mag",
    "subs": [
      "Złoty Las"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Podmuch Ostrza",
      "desc": "105% ATK w 1 cel; +10% Inicjatywy dla Aio na 1 turę.",
      "mult": 1.05,
      "haste": 10,
      "time": 1
    },
    "special": {
      "name": "Wstępujący Wir",
      "desc": "135% ATK w 1 cel. Po trafieniu daje najbardziej rannemu innemu sojusznikowi 14% paska tury.",
      "allyMeter": 14
    },
    "ult": null
  },
  {
    "id": 19,
    "name": "Holcus",
    "trait": "Mag",
    "subs": [
      "Dorius"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Wodny Impuls",
      "desc": "100% ATK w 1 cel; 45% szans na Oznaczenie (2 tury).",
      "mult": 1,
      "mark": 45
    },
    "special": {
      "name": "Oczyszczający Strumień",
      "desc": "Usuwa 2 debuffy z 2 sojuszników i leczy ich o 8% maks. HP.",
      "cleanse": 2,
      "heal": 8,
      "scope": "two"
    },
    "ult": {
      "name": "Przejrzystość Doriusa",
      "desc": "175% ATK w 1 cel, nakłada Oznaczenie (2 tury) i oczyszcza całą drużynę z 1 debuffa.",
      "startCd": 1,
      "mark": 100,
      "cleanse": 1,
      "scope": "all"
    }
  },
  {
    "id": 20,
    "name": "Vulcana",
    "trait": "Mag",
    "subs": [
      "Beledor"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Ognisty Pocisk",
      "desc": "105% ATK w 1 cel; 55% szans na Podpalenie (2 tury).",
      "mult": 1.05,
      "burn": 55
    },
    "special": {
      "name": "Płomienna Fala",
      "desc": "125% ATK w cel główny i 75% ATK w 2 losowych wrogów; 65% szans na Podpalenie (2 tury).",
      "splash": 75,
      "burn": 65
    },
    "ult": {
      "name": "Erupcja Beledoru",
      "desc": "205% ATK w 1 cel; jeśli cel jest Podpalony, zadaje dodatkowe 60% ATK obrażeń obszarowych wszystkim pozostałym wrogom.",
      "startCd": 1,
      "splash": 60,
      "ifBurn": true,
      "secondary": 4
    }
  },
  {
    "id": 21,
    "name": "Oceanos II",
    "trait": "Mag",
    "subs": [
      "Dorius"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Fala Przypływu",
      "desc": "100% ATK w 1 cel; 50% szans na Klątwę (2 tury).",
      "mult": 1,
      "curse": 50
    },
    "special": {
      "name": "Łaska Oceanu",
      "desc": "Leczy wszystkich sojuszników o 10% maks. HP (14% dla najmocniej rannego) i usuwa 1 Podpalenie/Krwawienie.",
      "heal": 10,
      "weakHeal": 14,
      "cleanDot": true,
      "scope": "all"
    },
    "ult": {
      "name": "Maelstrom",
      "desc": "145% ATK we wszystkich wrogów, nakłada Klątwę (2 tury) oraz Spowolnienie (1 tura) na 2 najszybszych wrogów.",
      "startCd": 1,
      "aoe": true,
      "curse": 100,
      "slow": 100,
      "fastest": 2,
      "slowTime": 1
    }
  },
  {
    "id": 22,
    "name": "Inferno",
    "trait": "Mag",
    "subs": [
      "Beledor"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Kula Ognia",
      "desc": "105% ATK w 1 cel; 60% szans na Podpalenie (2 tury).",
      "mult": 1.05,
      "burn": 60
    },
    "special": {
      "name": "Deszcz Meteorów",
      "desc": "125% ATK we wszystkich wrogów (AoE); 60% szans na Podpalenie (2 tury).",
      "aoe": true,
      "burn": 60
    },
    "ult": {
      "name": "Supernowa",
      "desc": "180% ATK we wszystkich wrogów; detonuje Podpalenia na trafionych celach (+25% bonusowych obrażeń za każdy ładunek).",
      "startCd": 2,
      "aoe": true,
      "detonate": "burn"
    }
  },
  {
    "id": 23,
    "name": "Oxygen",
    "trait": "Mag",
    "subs": [
      "Złoty Las"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Błyskawica Próżni",
      "desc": "110% ATK w 1 cel; +20% przebicia pancerza.",
      "mult": 1.1,
      "pierce": 20
    },
    "special": {
      "name": "Przebicie Wichru",
      "desc": "165% ATK w 1 cel z +25% szans na kryt; jeśli trafi krytycznie, zyskuje Przyspieszenie (1 tura).",
      "hitCrit": 25,
      "critHaste": true
    },
    "ult": {
      "name": "Dwa Tornada Złotego Lasu",
      "desc": "205% ATK w każdego wroga (AoE). Każdy trafiony traci 12% paska tury.",
      "startCd": 2,
      "drainMeter": 12,
      "aoe": true
    }
  },
  {
    "id": 24,
    "name": "Adamant",
    "trait": "Mag",
    "subs": [
      "Godberg"
    ],
    "startTaunt": true,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Uderzenie Granitu",
      "desc": "100% ATK w 1 cel; daje Adamantowi Tarczę 6% maks. HP.",
      "mult": 1,
      "shield": 6
    },
    "special": {
      "name": "Bastion Skały",
      "desc": "Zyskuje Prowokację (2 tury) i Tarczę 18% maks. HP; +20% DEF na 2 tury.",
      "taunt": 2,
      "shield": 18,
      "armor": 20
    },
    "ult": {
      "name": "Trzęsienie Ziemi",
      "desc": "145% ATK we wszystkich wrogów i 50% szans na Przełamanie (2 tury). Nakłada Tarczę 10% maks. HP na wszystkich sojuszników.",
      "startCd": 1,
      "aoe": true,
      "abreak": 50,
      "scope": "all",
      "shield": 10
    }
  },
  {
    "id": 25,
    "name": "Hector",
    "trait": "Pentamag",
    "subs": [
      "Złoty Las"
    ],
    "startTaunt": true,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Uderzenie Pięciu Pieczęci",
      "desc": "105% ATK (Ogień + Powietrze) w 1 cel; 45% szans na wezwanie losowego sojusznika do Asysty (50% obrażeń).",
      "mult": 1.05,
      "assist": 50,
      "assistChance": 45
    },
    "special": {
      "name": "Tarcza Ziemi i Wody",
      "desc": "Zyskuje Prowokację (2 tury), Tarczę 16% maks. HP i przechwytuje 14% obrażeń obszarowych sojuszników przez 2 tury (Ziemia), usuwa z siebie 1 debuff (Woda) i wchodzi w stan Kontry (2 tury, 100% szans).",
      "taunt": 2,
      "shield": 16,
      "selfIntercept": 14,
      "cleanse": 1,
      "counter": 100
    },
    "ult": {
      "name": "Konwergencja Pięciu Pieczęci",
      "desc": "215% ATK w 1 cel, ignoruje 30% DEF i nakłada Klątwę na 2 tury. Nakłada Tarczę 8% maks. HP oraz wzmocnienie +10% ATK na 2 tury całej drużynie. Wzywa 1 sojusznika do Asysty (50% obrażeń).",
      "startCd": 2,
      "pierce": 30,
      "curse": 100,
      "power": 10,
      "shield": 8,
      "shieldTime": 2,
      "scope": "all",
      "assist": 50
    }
  },
  {
    "id": 26,
    "name": "Scorpio",
    "trait": "Pentamag",
    "subs": [
      "Ziemie Zakazane"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Mroczny Płomień",
      "desc": "105% ATK (Ogień + Czarna Magia) w 1 cel; 60% szans na Klątwę (2 tury). Przeciw przeklętemu celowi +25% obrażeń.",
      "mult": 1.05,
      "bonus": "curse", "extra": 25,
      "curse": 60
    },
    "special": {
      "name": "Burza Żywiołów i Cienia",
      "desc": "120% ATK we wszystkich wrogów (AoE — Ogień/Powietrze), nakłada Klątwę (2 tury) i 30% szans na Spowolnienie (Woda/Lód, 1 tura).",
      "aoe": true,
      "curse": 100,
      "slow": 30,
      "slowTime": 1
    },
    "ult": {
      "name": "Czerwony Smok Collina",
      "desc": "185% ATK w każdego wroga (AoE). Każda wroga jednostka pod Klątwą otrzymuje 22% więcej obrażeń od smoka. Trafieni otrzymują Spalenie i Klątwę na 2 tury.",
      "startCd": 2,
      "aoe": true,
      "burn": 100,
      "curse": 100,
      "bonus": "curse",
      "extra": 22
    }
  },
  {
    "id": 27,
    "name": "Catalyst",
    "trait": "Strażnik",
    "subs": [
      "Darkaban"
    ],
    "startTaunt": true,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Cios Tarczą",
      "desc": "100% ATK w 1 cel; 35% szans na zdjęcie 1 buffa z celu.",
      "mult": 1,
      "dispel": 35
    },
    "special": {
      "name": "Impuls Oczyszczenia",
      "desc": "Zyskuje Prowokację (1 tura) i usuwa wszystkie debuffy z siebie oraz 1 najmocniej osłabionego sojusznika.",
      "taunt": 1,
      "cleanse": 99,
      "scope": "selfWeak"
    },
    "ult": null
  },
  {
    "id": 28,
    "name": "Hastan",
    "trait": "Strażnik",
    "subs": [
      "Beledor"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Pchnięcie Halabardą",
      "desc": "100% ATK w 1 cel; +10% DEF dla Hastana (1 tura).",
      "mult": 1,
      "armor": 10,
      "time": 1
    },
    "special": {
      "name": "Korytarz Halabard",
      "desc": "Zapewnia Tarczę 16% maks. HP najbardziej rannemu sprzymierzeńcowi. Jeśli sprzymierzeniec nie jest Hastanem, przyjmuje 25% obrażeń wymierzonych w niego przez 2 własne tury.",
      "shield": 16,
      "guard": 25,
      "scope": "low"
    },
    "ult": {
      "name": "Niezłomna Warta",
      "desc": "150% ATK w 1 cel, nakłada Spowolnienie (2 tury) i odnawia Hastanowi 18% maks. HP.",
      "startCd": 1,
      "slow": 100,
      "heal": 18
    }
  },
  {
    "id": 29,
    "name": "Lee Baskar",
    "trait": "Strażnik",
    "subs": [
      "Noblius"
    ],
    "startTaunt": true,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Grzmot Buławy",
      "desc": "100% ATK w 1 cel; 35% szans na Spowolnienie (1 tura).",
      "mult": 1,
      "slow": 35,
      "slowTime": 1
    },
    "special": {
      "name": "Zastawa Nobliusa",
      "desc": "Zyskuje Prowokację (2 tury) i zwiększa DEF wszystkich sojuszników z Nobliusa o 15% (2 tury).",
      "taunt": 2,
      "armor": 15,
      "scope": "Noblius"
    },
    "ult": {
      "name": "Odepchnięcie Frontu",
      "desc": "155% ATK w 2 wrogów, 50% szans na Przełamanie (2 tury) i daje Lee Baskarowi Tarczę 18% maks. HP.",
      "startCd": 1,
      "targets": 2,
      "abreak": 50,
      "shield": 18
    }
  },
  {
    "id": 30,
    "name": "Trhorgius",
    "trait": "Strażnik",
    "subs": [
      "Noblius"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Cięcie Gwardzisty",
      "desc": "105% ATK w 1 cel; jeśli Trhorgius ma Prowokację, zadaje +15% obrażeń.",
      "mult": 1.05,
      "bonus": "taunting",
      "extra": 15
    },
    "special": {
      "name": "Pawęż i Riposta",
      "desc": "Nakłada na siebie Tarczę 14% maks. HP i zyskuje 15 p.p. szansy na kontrę na 2 tury. Pierwsze trafienie w jego tarczę przyspiesza go o 18% paska tury.",
      "shield": 14,
      "addCounter": 15,
      "shieldTempo": 18
    },
    "ult": {
      "name": "Szarża Tarczą",
      "desc": "170% ATK w 1 cel, 55% szans na Ogłuszenie (1 tura) i przedłuża aktywną Prowokację o 1 turę.",
      "startCd": 1,
      "stun": 55,
      "extendTaunt": true
    }
  },
  {
    "id": 31,
    "name": "Lewis",
    "trait": "Strażnik",
    "subs": [
      "Noblius"
    ],
    "startTaunt": true,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Tąpnięcie Tarczą",
      "desc": "100% ATK w 1 cel + dodatkowe obrażenia równe 3% maks. HP Lewisa.",
      "mult": 1,
      "ownHp": 3
    },
    "special": {
      "name": "Przechwycenie Kolosa",
      "desc": "Nakłada na siebie Tarczę 20% maks. HP. Przez 2 tury przechwytuje 25% obrażeń w HP od ataków obszarowych wymierzonych w sojuszników.",
      "shield": 20,
      "intercept": 25
    },
    "ult": {
      "name": "Uderzenie Kolosa",
      "desc": "160% ATK w 1 cel + 5% maks. HP Lewisa jako obrażenia bonusowe; przywraca mu 15% maks. HP.",
      "startCd": 1,
      "ownHp": 5,
      "heal": 15
    }
  },
  {
    "id": 32,
    "name": "Getro III",
    "trait": "Strażnik",
    "subs": [
      "Beledor"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Rozłupanie Pancerza",
      "desc": "105% ATK w 1 cel; 60% szans na Przełamanie (-25% DEF, 2 tury).",
      "mult": 1.05,
      "abreak": 60
    },
    "special": {
      "name": "Królewska Prowokacja",
      "desc": "140% ATK w 1 cel z pewnym Przełamaniem (2 tury); Getro III zyskuje Prowokację (2 tury).",
      "abreak": 100,
      "taunt": 2
    },
    "ult": {
      "name": "Wyrok Beledoru",
      "desc": "210% ATK w 1 cel (ignoruje 25% DEF). Jeśli cel ma Przełamanie, zadaje +25% obrażeń i daje Getro III Tarczę 12% maks. HP.",
      "startCd": 1,
      "pierce": 25,
      "bonus": "abreak",
      "extra": 25,
      "conditionalShield": 12
    }
  },
  {
    "id": 33,
    "name": "Penwreth",
    "trait": "Strażnik",
    "subs": [
      "Beledor"
    ],
    "startTaunt": true,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Kontrujące Pchnięcie",
      "desc": "100% ATK w 1 cel; daje Penwrethowi +15% szans na Kontrę na 1 turę.",
      "mult": 1,
      "addCounter": 15,
      "time": 1
    },
    "special": {
      "name": "Postawa Jeża",
      "desc": "Zyskuje Prowokację (2 tury) i podbija szansę na Kontrę do 65% na 2 tury.",
      "taunt": 2,
      "counter": 65
    },
    "ult": {
      "name": "Odwet Strażnika",
      "desc": "185% ATK w 1 cel (100% trafienia — omija Unik) i daje wszystkim sojuszniczym Strażnikom Tarczę 10% maks. HP.",
      "startCd": 1,
      "sure": true,
      "scope": "Strażnik",
      "shield": 10
    }
  },
  {
    "id": 34,
    "name": "Sentinelus",
    "trait": "Strażnik",
    "subs": [
      "Beledor",
      "Konklawe Siedmiu"
    ],
    "startTaunt": true,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Uderzenie Aegis",
      "desc": "100% ATK w 1 cel; daje Tarczę 5% maks. HP najmocniej rannemu sojusznikowi.",
      "mult": 1,
      "shield": 5,
      "scope": "low"
    },
    "special": {
      "name": "Kopuła Konklawe",
      "desc": "Nakłada Tarczę 12% maks. HP całej drużynie na 2 tury. Przez 2 tury Sentinelus redukuje otrzymywane obrażenia o 12%.",
      "shield": 12,
      "shieldTime": 2,
      "scope": "all",
      "brace": 12
    },
    "ult": {
      "name": "Niezłomna Forteca",
      "desc": "Usuwa 1 debuff ze wszystkich sojuszników, daje wszystkim +20% DEF (2 tury) i Tarczę 16% maks. HP.",
      "startCd": 2,
      "cleanse": 1,
      "armor": 20,
      "shield": 16,
      "scope": "all"
    }
  },
  {
    "id": 35,
    "name": "Tiffany",
    "trait": "Mroczny najemnik",
    "subs": [
      "Forestilles"
    ],
    "startTaunt": false,
    "startStealth": true,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Strzała z Cienia",
      "desc": "100% ATK z łuku w 1 cel; 45% szans na Oznaczenie (2 tury).",
      "mult": 1,
      "mark": 45
    },
    "special": {
      "name": "Zatruty Grot",
      "desc": "135% ATK z łuku w 1 cel; jeśli Tiffany jest w Ukryciu, nakłada Oznaczenie (2 tury) i +20% przebicia.",
      "hiddenMark": true
    },
    "ult": null
  },
  {
    "id": 36,
    "name": "Gorathiel",
    "trait": "Mroczny najemnik",
    "subs": [
      "Forestilles"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Przebijająca Strzała",
      "desc": "105% ATK z łuku w 1 cel; 50% szans na Oznaczenie (2 tury).",
      "mult": 1.05,
      "mark": 50
    },
    "special": {
      "name": "Podwójna Cięciwa",
      "desc": "2 strzały po 75% ATK w 1 cel; jeśli cel ma Oznaczenie, druga strzała ma +25% szans na kryt.",
      "hits": 2,
      "markedCrit": 25
    },
    "ult": {
      "name": "Deszcz Cienistych Strzał",
      "desc": "145% ATK we wszystkich wrogów z łuku; 50% szans na Oznaczenie głównego celu (2 tury).",
      "startCd": 1,
      "aoe": true,
      "mainMark": 50
    }
  },
  {
    "id": 37,
    "name": "Nymrael",
    "trait": "Mroczny najemnik",
    "subs": [
      "Yodaninez"
    ],
    "startTaunt": false,
    "startStealth": true,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Cichy Strzał",
      "desc": "105% ATK z łuku w 1 cel; 50% szans na Oznaczenie (2 tury).",
      "mult": 1.05,
      "mark": 50
    },
    "special": {
      "name": "Zniknięcie w Mroku",
      "desc": "145% ATK z łuku w 1 cel i wchodzi w Ukrycie (2 tury). Blokuje Ulta celu na 1 turę (BLOK ULT).",
      "stealth": 2,
      "ultBlock": 1
    },
    "ult": {
      "name": "Strzała w Serce",
      "desc": "225% ATK z łuku w 1 cel (z Ukrycia omija Taunt i ma +30% szans na kryt).",
      "startCd": 1,
      "hiddenFlank": true
    }
  },
  {
    "id": 38,
    "name": "Xox",
    "trait": "Mroczny najemnik",
    "subs": [
      "Yodaninez"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Ciężki Grot",
      "desc": "105% ATK z łuku w 1 cel; 45% szans na Oznaczenie (2 tury).",
      "mult": 1.05,
      "mark": 45
    },
    "special": {
      "name": "Przebicie Pancerza",
      "desc": "155% ATK z łuku w 1 cel; nakłada Przełamanie (-25% DEF, 2 tury) i Oznaczenie (2 tury).",
      "abreak": 100,
      "mark": 100
    },
    "ult": {
      "name": "Salwa Oblężnicza",
      "desc": "215% ATK z łuku w 1 cel (ignoruje 40% DEF) i 75% ATK w losowego wroga z tyłu.",
      "startCd": 1,
      "pierce": 40,
      "splash": 75,
      "secondary": 1,
      "rear": true
    }
  },
  {
    "id": 39,
    "name": "Eriaelis",
    "trait": "Mroczny najemnik",
    "subs": [
      "Forestilles"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Strzała Łowcy Cieni",
      "desc": "105% ATK z łuku w 1 cel; nakłada Oznaczenie (2 tury).",
      "mult": 1.05,
      "mark": 100
    },
    "special": {
      "name": "Zmasowany Ostrzał",
      "desc": "140% ATK z łuku w 1 cel i wzywa 1 losowego Mrocznego Najemnika do Asysty (60% obrażeń).",
      "assist": 60,
      "helper": "Mroczny najemnik"
    },
    "ult": {
      "name": "Grad Strzał Forestilles",
      "desc": "165% ATK we wszystkich wrogów z łuku; na oznaczonych celach zadaje +25% obrażeń i usuwa Tarczę.",
      "startCd": 1,
      "aoe": true,
      "bonus": "mark",
      "extra": 25,
      "markedStrip": true
    }
  },
  {
    "id": 40,
    "name": "Layla",
    "trait": "Mroczny najemnik",
    "subs": [
      "Forestilles"
    ],
    "startTaunt": false,
    "startStealth": true,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Strzała z Flanki",
      "desc": "105% ATK z łuku (40% szans na Flankę); 50% szans na Oznaczenie (2 tury).",
      "mult": 1.05,
      "mark": 50
    },
    "special": {
      "name": "Cienisty Strzał",
      "desc": "155% ATK z łuku z gwarantowaną Flanką; wchodzi w Ukrycie (1 tura) i nakłada Oznaczenie (2 tury).",
      "flank": true,
      "stealth": 1,
      "mark": 100
    },
    "ult": {
      "name": "Egzekucja z Ciemności",
      "desc": "240% ATK z łuku w 1 cel (omija Taunt). +30% obrażeń, jeśli Layla strzela z Ukrycia lub w cel z Oznaczeniem.",
      "startCd": 1,
      "flank": true,
      "bonus": "hiddenOrMark",
      "extra": 30
    }
  },
  {
    "id": 41,
    "name": "Diana",
    "trait": "Mroczny najemnik",
    "subs": [
      "Forestilles"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Błyskawiczna Strzała",
      "desc": "105% ATK z łuku (45% szans na Flankę); 50% szans na Oznaczenie (2 tury).",
      "mult": 1.05,
      "mark": 50
    },
    "special": {
      "name": "Seria z Łuku",
      "desc": "3 strzały po 60% ATK w 1 cel (omija Taunt); każde trafienie ma 40% szans na zdjęcie 1 buffa.",
      "flank": true,
      "hits": 3,
      "dispel": 40
    },
    "ult": {
      "name": "Zabójcza Precyzja",
      "desc": "230% ATK z łuku w 1 cel (omija Taunt i Unik). Jeśli cel miał Oznaczenie, Diana zyskuje +25% Inicjatywy na 2 tury.",
      "startCd": 1,
      "flank": true,
      "sure": true,
      "markHaste": 25
    }
  },
  {
    "id": 42,
    "name": "Spectrum",
    "trait": "Mroczny najemnik",
    "subs": [
      "Złoty Las",
      "Konklawe Siedmiu"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Widmowy Grot",
      "desc": "110% ATK z łuku (50% szans na Flankę); nakłada Oznaczenie (2 tury).",
      "mult": 1.1,
      "mark": 100
    },
    "special": {
      "name": "Przebijająca Salwa",
      "desc": "160% ATK z łuku z gwarantowaną Flanką; ignoruje 40% DEF i nakłada Przełamanie (2 tury).",
      "flank": true,
      "pierce": 40,
      "abreak": 100
    },
    "ult": {
      "name": "Strzała Rozszczepienia",
      "desc": "240% ATK z łuku w 1 cel (omija Taunt, ignoruje Tarczę) i rozpryskuje 80% ATK na 2 pozostałych wrogów.",
      "startCd": 2,
      "flank": true,
      "ignoreShield": 100,
      "splash": 80
    }
  },
  {
    "id": 43,
    "name": "Dollut",
    "trait": "Łowca",
    "subs": [
      "Darkaban"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Bełt w Kolano",
      "desc": "100% ATK w 1 cel; 45% szans na Spowolnienie (-20% Init, 2 tury).",
      "mult": 1,
      "slow": 45
    },
    "special": {
      "name": "Żelazne Sidła",
      "desc": "130% ATK w 1 cel i pewne Spowolnienie (2 tury).",
      "slow": 100
    },
    "ult": null
  },
  {
    "id": 44,
    "name": "Barbra",
    "trait": "Łowca",
    "subs": [
      "Jukatch"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Pewny Strzał",
      "desc": "105% ATK w 1 cel; 50% szans na Spowolnienie (2 tury).",
      "mult": 1.05,
      "slow": 50
    },
    "special": {
      "name": "Wnyki Jukatch",
      "desc": "145% ATK w 1 cel, nakłada Spowolnienie (2 tury) i Krwawienie (2 tury).",
      "slow": 100,
      "bleed": 100
    },
    "ult": {
      "name": "Polowanie na Grubego Zwierza",
      "desc": "215% ATK w 1 cel; +25% obrażeń przeciw celom z wyższym maks. HP niż Barbra.",
      "startCd": 1,
      "bonus": "bigger",
      "extra": 25
    }
  },
  {
    "id": 45,
    "name": "Xavier",
    "trait": "Łowca",
    "subs": [
      "Wyspy Dives"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Strzał Harpunem",
      "desc": "105% ATK w 1 cel; 50% szans na Spowolnienie (2 tury).",
      "mult": 1.05,
      "slow": 50
    },
    "special": {
      "name": "Zarzucona Sieć",
      "desc": "135% ATK w 1 cel. Ujawnia trafionego wroga i cofa jego pasek tury o 18% i spowalnia go na turę.",
      "reveal": true,
      "slow": 100, "slowTime": 1, "drainMeter": 18
    },
    "ult": {
      "name": "Przebicie Harpunem",
      "desc": "220% ATK w 1 cel; jeśli cel jest Spowolniony, nakłada Przełamanie (2 tury) i 45% szans na Ogłuszenie (1 tura).",
      "startCd": 1,
      "stun": 45,
      "requireStun": "slow",
      "breakSlow": true
    }
  },
  {
    "id": 46,
    "name": "Ignotus",
    "trait": "Łowca",
    "subs": [
      "Jukatch"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Kościana Strzała",
      "desc": "105% ATK w 1 cel; 55% szans na Spowolnienie (2 tury).",
      "mult": 1.05,
      "slow": 55
    },
    "special": {
      "name": "Podwójna Pułapka",
      "desc": "130% ATK w 2 losowych wrogów; nakłada Spowolnienie (2 tury).",
      "targets": 2,
      "random": true,
      "slow": 100
    },
    "ult": {
      "name": "Trafienie w Czółko",
      "desc": "225% ATK w 1 cel z +25% szans na kryt; jeśli trafi krytycznie, obniża Inicjatywę celu o 30% na 2 tury.",
      "startCd": 1,
      "hitCrit": 25,
      "critSlow": 30
    }
  },
  {
    "id": 47,
    "name": "Stignex",
    "trait": "Łowca",
    "subs": [
      "Jukatch"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Szybki Bełt",
      "desc": "110% ATK w 1 cel; 50% szans na Spowolnienie (2 tury).",
      "mult": 1.1,
      "slow": 50
    },
    "special": {
      "name": "Seria Bełtów",
      "desc": "2 strzały po 85% ATK w 1 cel; drugie trafienie ignoruje 30% DEF.",
      "hits": 2,
      "secondPierce": 30
    },
    "ult": {
      "name": "Burza Bełtów",
      "desc": "245% ATK w 1 cel (100% szans na Spowolnienie, 2 tury). Jeśli cel już był Spowolniony, +25% obrażeń krytycznych.",
      "startCd": 1,
      "slow": 100,
      "critDamage": "slow"
    }
  },
  {
    "id": 48,
    "name": "Sceptile",
    "trait": "Łowca",
    "subs": [
      "Jukatch"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Błyskawiczny Strzał",
      "desc": "100% ATK w 1 cel; daje Sceptile'owi Przyspieszenie (+20% Init, 1 tura).",
      "mult": 1,
      "haste": 20,
      "time": 1
    },
    "special": {
      "name": "Zryw Łowcy",
      "desc": "140% ATK w 1 cel i nakłada Przyspieszenie (2 tury) na siebie oraz 1 sojusznika z Jukatch.",
      "haste": 20,
      "scope": "selfJukatch"
    },
    "ult": {
      "name": "Nawałnica Szybkości",
      "desc": "195% ATK w 1 cel i 85% ATK w 2 innych wrogów. Wypełnia pasek tury Sceptile’a o 22%.",
      "startCd": 2,
      "splash": 85,
      "nextInit": 22
    }
  },
  {
    "id": 49,
    "name": "Garneksil",
    "trait": "Łowca",
    "subs": [
      "Andorf"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Górski Bełt",
      "desc": "105% ATK w 1 cel; 55% szans na Spowolnienie (2 tury).",
      "mult": 1.05,
      "slow": 55
    },
    "special": {
      "name": "Ostrzał Zaporowy",
      "desc": "120% ATK w 3 wrogów; 55% szans na Spowolnienie (2 tury).",
      "targets": 3,
      "slow": 55
    },
    "ult": {
      "name": "Strzał Łowcy Bestii",
      "desc": "235% ATK w 1 cel (ignoruje 35% DEF). Przeciw wrogom z Tauntem zadaje +25% obrażeń.",
      "startCd": 1,
      "pierce": 35,
      "bonus": "taunt",
      "extra": 25
    }
  },
  {
    "id": 50,
    "name": "Syrius",
    "trait": "Łowca",
    "subs": [
      "Złoty Las",
      "Konklawe Siedmiu"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Włócznia Tropiciela",
      "desc": "105% ATK w 1 cel. Nakłada Oznaczenie na 2 tury. Jeśli cel już je ma, traci 8% paska tury.",
      "mult": 1.05,
      "mark": 100,
      "drainMeter": 8,
      "tempoCondition": "mark"
    },
    "special": {
      "name": "Sygnał do Ataku",
      "desc": "150% ATK z gwarantowaną Flanką; nakłada Oznaczenie (2 tury) i daje drużynie +10% Inicjatywy (2 tury).",
      "flank": true,
      "mark": 100,
      "haste": 10,
      "scope": "all"
    },
    "ult": {
      "name": "Polowanie Konklawe",
      "desc": "235% ATK w 1 cel (omija Taunt), nakłada Oznaczenie i Spowolnienie (2 tury), po czym wzywa 1 sojusznika z Konklawe do Asysty (65% obrażeń).",
      "startCd": 1,
      "flank": true,
      "mark": 100,
      "slow": 100,
      "assist": 65,
      "helper": "Konklawe Siedmiu"
    }
  },
  {
    "id": 51,
    "name": "Aae",
    "trait": "Ziemie Zakazane",
    "subs": [
      "Brak"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": true,
    "isReflect": false,
    "basic": {
      "name": "Kościane Cięcie",
      "desc": "100% ATK w 1 cel; 40% szans na Klątwę (1 tura).",
      "mult": 1,
      "curse": 40,
      "duration": 1
    },
    "special": {
      "name": "Złożenie Kości",
      "desc": "120% ATK w 1 cel; odnawia Aae 20% maks. HP i daje +15% DEF (2 tury).",
      "heal": 20,
      "armor": 15
    },
    "ult": null
  },
  {
    "id": 52,
    "name": "Gubal",
    "trait": "Ziemie Zakazane",
    "subs": [
      "Ziemie Zakazane"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Walnięcie Maczugą",
      "desc": "100% ATK w 1 cel; 30% szans na Ogłuszenie (1 tura).",
      "mult": 1,
      "stun": 30
    },
    "special": {
      "name": "Wstrząs Ogra",
      "desc": "145% ATK w 1 cel; 60% szans na Ogłuszenie (1 tura).",
      "stun": 60
    },
    "ult": {
      "name": "Miażdżący Łomot",
      "desc": "185% ATK w 1 cel (75% szans na Ogłuszenie) i 75% ATK w 2 pozostałych wrogów z 40% szans na Spowolnienie.",
      "startCd": 1,
      "stun": 75,
      "splash": 75,
      "splashSlow": 40
    }
  },
  {
    "id": 53,
    "name": "Ra Wurix",
    "trait": "Ziemie Zakazane",
    "subs": [
      "Ziemie Zakazane"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Rozszarpanie",
      "desc": "105% ATK w 1 cel; 60% szans na Krwawienie (2 tury).",
      "mult": 1.05,
      "bleed": 60
    },
    "special": {
      "name": "Szał Klanu Ra",
      "desc": "150% ATK w 1 cel, nakłada 2 ładunki Krwawienia (2 tury) i daje Ra Wurixowi +15% ATK (2 tury).",
      "bleed": 100,
      "stacks": 2,
      "power": 15
    },
    "ult": {
      "name": "Krwawa Rzeźnia",
      "desc": "215% ATK w 1 cel; +30% obrażeń, jeśli cel krwawi lub ma Klątwę.",
      "startCd": 1,
      "bonus": "curseOrBleed",
      "extra": 30
    }
  },
  {
    "id": 54,
    "name": "Vax Nembro",
    "trait": "Ziemie Zakazane",
    "subs": [
      "Ziemie Zakazane"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Klątwa Totemu",
      "desc": "100% ATK w 1 cel; 45% szans na Klątwę (2 tury).",
      "mult": 1,
      "curse": 45
    },
    "special": {
      "name": "Bębny Wojennej Hordy",
      "desc": "Daje wszystkim sojusznikom o traicie Ziemie Zakazane 8% paska tury i +10% ATK przez 2 tury.",
      "power": 10,
      "scope": "forbiddenTrait",
      "supportMeter": 8
    },
    "ult": {
      "name": "Duchowy Ryk",
      "desc": "165% ATK w 3 wrogów, nakłada Klątwę (2 tury) i leczy sojuszników o traicie Ziemie Zakazane o 8% maks. HP.",
      "startCd": 1,
      "targets": 3,
      "curse": 100,
      "heal": 8,
      "scope": "forbiddenTrait"
    }
  },
  {
    "id": 55,
    "name": "Ra Duq",
    "trait": "Ziemie Zakazane",
    "subs": [
      "Ziemie Zakazane"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Gruchotanie Kości",
      "desc": "105% ATK w 1 cel; 60% szans na Przełamanie (-25% DEF, 2 tury).",
      "mult": 1.05,
      "abreak": 60
    },
    "special": {
      "name": "Szarża Berserkera",
      "desc": "155% ATK w 1 cel z pewnym Przełamaniem (2 tury) i +15% Inicjatywy (1 tura).",
      "abreak": 100,
      "haste": 15,
      "time": 1
    },
    "ult": {
      "name": "Zmiażdżenie Pancerza",
      "desc": "220% ATK w 1 cel (ignoruje 35% DEF); jeśli cel miał Tarczę, całkowicie ją niszczy przed zadaniem obrażeń.",
      "startCd": 1,
      "pierce": 35,
      "strip": true
    }
  },
  {
    "id": 56,
    "name": "Ra Riwa",
    "trait": "Ziemie Zakazane",
    "subs": [
      "Ziemie Zakazane"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Cięcie Weterana",
      "desc": "105% ATK w 1 cel; daje +15% szans na Kontrę na 1 turę.",
      "mult": 1.05,
      "addCounter": 15,
      "time": 1
    },
    "special": {
      "name": "Wyzwanie Hordy",
      "desc": "145% ATK w 1 cel, zyskuje Tarczę 12% maks. HP i 60% szans na Kontrę (2 tury).",
      "shield": 12,
      "counter": 60
    },
    "ult": {
      "name": "Krwawy Odwet",
      "desc": "205% ATK w 1 cel; dodatkowo zadaje +15% obrażeń za każdy cios otrzymany przez Ra Riwę od jego poprzedniej tury (max +45%).",
      "startCd": 1,
      "revenge": true
    }
  },
  {
    "id": 57,
    "name": "Gigon",
    "trait": "Ziemie Zakazane",
    "subs": [
      "Ziemie Zakazane"
    ],
    "startTaunt": true,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Cios Kłodą",
      "desc": "100% ATK w 1 cel; 35% szans na Spowolnienie (1 tura).",
      "mult": 1,
      "slow": 35,
      "slowTime": 1
    },
    "special": {
      "name": "Ryk Ogra",
      "desc": "Zyskuje +20% DEF i Tarczę 16% maks. HP. Przestraszony wybrany przeciwnik traci 12% paska tury.",
      "armor": 20,
      "shield": 16,
      "drainMeter": 12
    },
    "ult": {
      "name": "Tąpnięcie Gigona",
      "desc": "155% ATK we wszystkich wrogów, 40% szans na Ogłuszenie głównego celu (1 tura) i przywraca Gigonowi 14% maks. HP.",
      "startCd": 1,
      "aoe": true,
      "mainStun": 40,
      "heal": 14
    }
  },
  {
    "id": 58,
    "name": "Vax Rurr",
    "trait": "Ziemie Zakazane",
    "subs": [
      "Ziemie Zakazane"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Bicz Szamana",
      "desc": "105% ATK w 1 cel; nakłada Klątwę (2 tury).",
      "mult": 1.05,
      "curse": 100
    },
    "special": {
      "name": "Zew Zakazanej Krwi",
      "desc": "Nakłada Klątwę na 2 wrogów na 2 tury. Daje sojusznikom o traicie Ziemie Zakazane na 2 tury +12% ATK i +8 p.p. krytyka oraz Tarczę 5% maks. HP. Gdy walczy jako jedyny z tym traitem, wspiera też do dwóch sojuszników z najwyższym ATK poza Pentamagami.",
      "curseTop": 2,
      "power": 12,
      "crit": 8,
      "scope": "forbiddenTrait",
      "shield": 5
    },
    "ult": {
      "name": "Gniew Przodków Hordy",
      "desc": "170% ATK we wszystkich wrogów, nakłada Klątwę (2 tury) i wzywa 1 losowego sojusznika o traicie Ziemie Zakazane do Asysty (75% obrażeń). Gdy brak dostępnego, wzywa losowego sojusznika spoza Pentamagów.",
      "startCd": 2,
      "aoe": true,
      "curse": 100,
      "assist": 75,
      "helper": "Ziemie Zakazane"
    }
  },
  {
    "id": 59,
    "name": "Ra Garro",
    "trait": "Ziemie Zakazane",
    "subs": [
      "Ziemie Zakazane"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Krwiożerczy Zamach",
      "desc": "105% ATK w 1 cel (18% Lifesteal); 40% szans na Krwawienie (2 tury).",
      "mult": 1.05,
      "bleed": 40
    },
    "special": {
      "name": "Łaknienie Krwi",
      "desc": "155% ATK w 1 cel (18% Lifesteal), leczy dodatkowe 6% maks. HP jeśli cel ma Klątwę lub Krwawienie.",
      "conditionalHeal": 6
    },
    "ult": {
      "name": "Furia Wodza Ra",
      "desc": "230% ATK w 1 cel (18% Lifesteal, ignoruje 25% DEF) i daje Ra Garro +20% ATK na 2 tury.",
      "startCd": 1,
      "pierce": 25,
      "power": 20
    }
  },
  {
    "id": 60,
    "name": "Bon",
    "trait": "Tancerz ostrzy",
    "subs": [
      "Sandobis"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": true,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Pchnięcie Piasku",
      "desc": "100% ATK w 1 cel; zyskuje 1 ładunek Rytmu (+5% Uniku, max 3).",
      "mult": 1
    },
    "special": {
      "name": "Pirueta Piasku",
      "desc": "135% ATK w 1 cel. Zyskuje +12 p.p. Uniku na 2 tury. Pierwszy unik w tym czasie wypełnia 14% jego paska tury.",
      "time": 2,
      "selfDodge": 12,
      "evadeMeter": 14
    },
    "ult": null
  },
  {
    "id": 61,
    "name": "Azanellox",
    "trait": "Tancerz ostrzy",
    "subs": [
      "Andorf"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": true,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Cięcie Wichru",
      "desc": "105% ATK w 1 cel; zyskuje 1 ładunek Rytmu (+5% Uniku/Init, max 3).",
      "mult": 1.05
    },
    "special": {
      "name": "Taniec Bliźniaczych Szabel",
      "desc": "2 ciosy po 80% ATK w 1 cel; zyskuje +15% Uniku na 1 turę.",
      "hits": 2,
      "dodge": 15,
      "time": 1
    },
    "ult": {
      "name": "Burza Ostrzy Andorfu",
      "desc": "220% ATK w 1 cel (zużywa ładunki Rytmu: +15% obrażeń za każdy ładunek).",
      "startCd": 1,
      "rhythmBonus": 15
    }
  },
  {
    "id": 62,
    "name": "Luthien",
    "trait": "Tancerz ostrzy",
    "subs": [
      "Jukatch"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": true,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Gracja Ostrza",
      "desc": "100% ATK w 1 cel; zyskuje 1 ładunek Rytmu i daje sobie +10% Uniku (1 tura).",
      "mult": 1,
      "dodge": 10,
      "time": 1
    },
    "special": {
      "name": "Krok Jukatch",
      "desc": "140% ATK w 1 cel i daje Przyspieszenie (+20% Init, 2 tury) najwolniejszemu sojusznikowi.",
      "haste": 20,
      "scope": "slowest"
    },
    "ult": {
      "name": "Symfonia Cięć",
      "desc": "160% ATK w 3 losowych wrogów; za każdy ładunek Rytmu +10% szans na kryt.",
      "startCd": 1,
      "targets": 3,
      "random": true,
      "rhythmCrit": 10
    }
  },
  {
    "id": 63,
    "name": "Celira",
    "trait": "Tancerz ostrzy",
    "subs": [
      "Sandobis"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": true,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Błysk Sejmitara",
      "desc": "100% ATK w 1 cel; +15% Inicjatywy na 1 turę i 1 ładunek Rytmu.",
      "mult": 1,
      "haste": 15,
      "time": 1
    },
    "special": {
      "name": "Miraż Pustyni",
      "desc": "135% ATK w 1 cel i zyskuje +25% Uniku na 1 turę (idealne na pierwszą salwę wroga).",
      "dodge": 25,
      "time": 1
    },
    "ult": {
      "name": "Fatum Piasku",
      "desc": "205% ATK w 1 cel; jeśli Celira była pierwsza w kolejce tej rundy, nakłada Przełamanie (2 tury) i +25% obrażeń.",
      "startCd": 1,
      "bonus": "first",
      "extra": 25,
      "breakFirst": true
    }
  },
  {
    "id": 64,
    "name": "Lavelay",
    "trait": "Tancerz ostrzy",
    "subs": [
      "Sandobis",
      "Czarny Krąg"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": true,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Czarny Piruet",
      "desc": "110% ATK w 1 cel; zyskuje 1 ładunek Rytmu.",
      "mult": 1.1
    },
    "special": {
      "name": "Mroczne Cięcie",
      "desc": "155% ATK w 1 cel; jeśli cel ma Klątwę, +20% obrażeń i +15% Uniku (1 tura).",
      "bonus": "curse",
      "extra": 20,
      "curseDodge": 15
    },
    "ult": {
      "name": "Taniec Krwawego Księżyca",
      "desc": "235% ATK w 1 cel (100% trafienia) i zyskuje +20% Uniku na 2 tury.",
      "startCd": 1,
      "sure": true,
      "dodge": 20
    }
  },
  {
    "id": 65,
    "name": "Everell",
    "trait": "Tancerz ostrzy",
    "subs": [
      "Sandobis"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": true,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Zaczepne Cięcie",
      "desc": "100% ATK w 1 cel; daje +10% Uniku (1 tura).",
      "mult": 1,
      "dodge": 10,
      "time": 1
    },
    "special": {
      "name": "Wyzwanie Fechmistrza",
      "desc": "Zyskuje Prowokację (2 tury), +15% Uniku (2 tury) i daje drużynie +10% ATK (2 tury).",
      "taunt": 2,
      "selfDodge": 15,
      "scope": "all",
      "power": 10
    },
    "ult": {
      "name": "Mistrzowska Parada",
      "desc": "165% ATK w 1 cel, nakłada Tarczę 12% maks. HP na siebie i wzywa 1 sojusznika Tancerza Ostrzy do Asysty.",
      "startCd": 1,
      "shield": 12,
      "assist": 65,
      "helper": "Tancerz ostrzy"
    }
  },
  {
    "id": 66,
    "name": "Matayas",
    "trait": "Tancerz ostrzy",
    "subs": [
      "Forestilles",
      "Konklawe Siedmiu"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": true,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Błyskawiczne Pchnięcie",
      "desc": "105% ATK (70% szans na Flankę); zyskuje 1 ładunek Rytmu.",
      "mult": 1.05
    },
    "special": {
      "name": "Taniec na Tyłach",
      "desc": "155% ATK z gwarantowaną Flanką; daje Matayasowi +20% Uniku (1 tura) i +15% Inicjatywy.",
      "flank": true,
      "dodge": 20,
      "haste": 15,
      "time": 1
    },
    "ult": {
      "name": "Wir Konklawe",
      "desc": "235% ATK w 1 cel (omija prowokację). Każdy zużyty ładunek Rytmu daje +12% obrażeń i wypełnia 10% paska tury.",
      "startCd": 1,
      "flank": true,
      "rhythmBonus": 12,
      "rhythmInit": 10
    }
  },
  {
    "id": 67,
    "name": "Avogardo",
    "trait": "Tancerz ostrzy",
    "subs": [
      "Złoty Las",
      "Konklawe Siedmiu"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": true,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Mistrzowska Riposta",
      "desc": "105% ATK w 1 cel; zyskuje 1 ładunek Rytmu (+5% Uniku, max 3).",
      "mult": 1.05
    },
    "special": {
      "name": "Nieuchwytny Cień",
      "desc": "150% ATK w 1 cel i zyskuje +25% Uniku na 1 turę (łącznie w oknie bardzo trudny do trafienia, podatny na ataki nieuniknione/AoE).",
      "dodge": 25,
      "time": 1
    },
    "ult": {
      "name": "Tysiąc Cięć Złotego Lasu",
      "desc": "225% ATK w 1 cel + 75% ATK w 2 losowych wrogów; usuwa z Avogardo Spowolnienie i daje Przyspieszenie (2 tury).",
      "startCd": 1,
      "splash": 75,
      "clearSlow": true,
      "haste": 20
    }
  },
  {
    "id": 68,
    "name": "Hravik",
    "trait": "Topornik",
    "subs": [
      "Godberg"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Rąbnięcie",
      "desc": "100% ATK w 1 cel; 45% szans na Krwawienie (2 tury).",
      "mult": 1,
      "bleed": 45
    },
    "special": {
      "name": "Krwawy Zamach",
      "desc": "135% ATK w 1 cel i pewne Krwawienie (2 rundy). Jeśli wróg ma tarczę, cios pomija połowę jej ochrony.",
      "bleed": 100,
      "ignoreShield": 50
    },
    "ult": null
  },
  {
    "id": 69,
    "name": "Ryffon",
    "trait": "Topornik",
    "subs": [
      "Sandobis"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Cięcie Toporem",
      "desc": "100% ATK w 1 cel; 50% szans na Krwawienie (2 tury).",
      "mult": 1,
      "bleed": 50
    },
    "special": {
      "name": "Rozcięcie Ścięgien",
      "desc": "140% ATK w 1 cel. Nakłada Krwawienie na 2 rundy i Spowolnienie na 1 turę. Trafienie zdejmuje tarczę.",
      "bleed": 100,
      "slow": 100,
      "slowTime": 1,
      "strip": true
    },
    "ult": {
      "name": "Szał Piaskowego Topora",
      "desc": "195% ATK w 1 cel; +25% obrażeń przeciw krwawiącym celom i daje Ryffonowi Tarczę 12% maks. HP.",
      "startCd": 1,
      "bonus": "bleed",
      "extra": 25,
      "shield": 12
    }
  },
  {
    "id": 70,
    "name": "Grimuald",
    "trait": "Topornik",
    "subs": [
      "Noblius"
    ],
    "startTaunt": true,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Ciężkie Rąbnięcie",
      "desc": "100% ATK w 1 cel; 45% szans na Krwawienie (2 tury).",
      "mult": 1,
      "bleed": 45
    },
    "special": {
      "name": "Okrzyk Topornika",
      "desc": "Zyskuje Prowokację, Tarczę 14% maks. HP i odporność na jedno ogłuszenie przez 2 tury. Nakłada Krwawienie na atakującego go wroga (raz na turę atakującego).",
      "taunt": 2,
      "shield": 14,
      "thorns": true,
      "wardStun": 1
    },
    "ult": {
      "name": "Rozszczepienie Frontu",
      "desc": "175% ATK w 2 wrogów z 60% szans na Krwawienie (2 rundy). 35% obrażeń omija tarczę.",
      "startCd": 1,
      "targets": 2,
      "bleed": 60,
      "ignoreShield": 35
    }
  },
  {
    "id": 71,
    "name": "Aragr",
    "trait": "Topornik",
    "subs": [
      "Godberg"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Głęboka Rana",
      "desc": "105% ATK w 1 cel; 55% szans na Krwawienie (2 tury).",
      "mult": 1.05,
      "bleed": 55
    },
    "special": {
      "name": "Młyniec Toporem",
      "desc": "125% ATK w 2 wrogów; 65% szans na Krwawienie (2 tury).",
      "targets": 2,
      "bleed": 65
    },
    "ult": {
      "name": "Egzekucja Północy",
      "desc": "215% ATK w 1 cel; za każdy ładunek Krwawienia na celu +15% obrażeń.",
      "startCd": 1,
      "bleedScale": 15
    }
  },
  {
    "id": 72,
    "name": "Görnir",
    "trait": "Topornik",
    "subs": [
      "Godberg"
    ],
    "startTaunt": true,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Zmiażdżenie Toporem",
      "desc": "100% ATK w 1 cel; 50% szans na Krwawienie (2 tury).",
      "mult": 1,
      "bleed": 50
    },
    "special": {
      "name": "Ostatni Mur Godbergu",
      "desc": "Zwiększa własne DEF o 20% na 2 tury i przywraca 10% maks. HP. Jeżeli ma mniej niż połowę HP, otrzymuje Tarczę 12% maks. HP.",
      "armor": 20,
      "heal": 10,
      "desperateShield": 12
    },
    "ult": {
      "name": "Zemsta Północy",
      "desc": "185% ATK w 1 cel, nakłada Krwawienie (2 tury) i daje sojusznikom z Godbergu Tarczę 10% maks. HP.",
      "startCd": 1,
      "bleed": 100,
      "shield": 10,
      "scope": "Godberg"
    }
  },
  {
    "id": 73,
    "name": "Arnvald",
    "trait": "Topornik",
    "subs": [
      "Godberg"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Rozłupanie Tarczy",
      "desc": "105% ATK w 1 cel; 55% szans na Przełamanie (-25% DEF, 2 tury) i 40% na Krwawienie.",
      "mult": 1.05,
      "abreak": 55,
      "bleed": 40
    },
    "special": {
      "name": "Krwawy Wyłom",
      "desc": "155% ATK w 1 cel, nakłada Przełamanie (2 tury) i Krwawienie (2 tury).",
      "abreak": 100,
      "bleed": 100
    },
    "ult": {
      "name": "Gilotyna Godbergu",
      "desc": "230% ATK w 1 cel (ignoruje 35% DEF). Jeśli cel ma Przełamanie, +25% obrażeń krytycznych.",
      "startCd": 1,
      "pierce": 35,
      "critDamage": "abreak"
    }
  },
  {
    "id": 74,
    "name": "Garmagorn",
    "trait": "Topornik",
    "subs": [
      "Złoty Las",
      "Konklawe Siedmiu"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Ogłuszający Obuch",
      "desc": "100% ATK w 1 cel; 26% szans na Ogłuszenie (1 tura) i 40% na Krwawienie.",
      "mult": 1,
      "stun": 26,
      "bleed": 40
    },
    "special": {
      "name": "Wstrząs Topora",
      "desc": "150% ATK w 1 cel; 65% szans na Ogłuszenie (1 tura) i pewne Krwawienie (2 tury).",
      "stun": 65,
      "bleed": 100
    },
    "ult": {
      "name": "Grzmot Konklawe",
      "desc": "195% ATK w 1 cel (75% szans na Ogłuszenie) i 85% ATK w 2 sąsiednich wrogów z 50% szans na Krwawienie.",
      "startCd": 1,
      "stun": 75,
      "splash": 85,
      "adjacent": true,
      "splashBleed": 50
    }
  },
  {
    "id": 75,
    "name": "Olaf",
    "trait": "Topornik",
    "subs": [
      "Godberg"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Krwawy Zamach Olafa",
      "desc": "105% ATK w 1 cel (15% Lifesteal); 55% szans na Krwawienie (2 tury).",
      "mult": 1.05,
      "bleed": 55
    },
    "special": {
      "name": "Furia Północy",
      "desc": "160% ATK w 1 cel (15% Lifesteal, +25% przebicia) i nakłada Krwawienie (2 tury).",
      "pierce": 25,
      "bleed": 100
    },
    "ult": {
      "name": "Szał Berserkera",
      "desc": "235% ATK w 1 cel (15% Lifesteal); jeśli cel krwawi, Olaf zyskuje +20% ATK i +15% Inicjatywy na 2 tury.",
      "startCd": 1,
      "bleedBuff": true
    }
  },
  {
    "id": 76,
    "name": "Nethsion",
    "trait": "Król",
    "subs": [
      "Yodaninez"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Cięcie Korony",
      "desc": "105% ATK mieczem w 1 cel.",
      "mult": 1.05
    },
    "special": {
      "name": "Rozkaz Yodaninez",
      "desc": "135% ATK w 1 cel. Najwolniejszy sojusznik otrzymuje Tarczę 10% maks. HP i 16% paska tury.",
      "scope": "slowest",
      "supportMeter": 16,
      "shield": 10
    },
    "ult": null
  },
  {
    "id": 77,
    "name": "Elchanon",
    "trait": "Król",
    "subs": [
      "Dorius"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Uderzenie Berłem",
      "desc": "100% ATK w 1 cel; 40% szans na zdjęcie 1 buffa.",
      "mult": 1,
      "dispel": 40
    },
    "special": {
      "name": "Dekret Doriusa",
      "desc": "Leczy najbardziej rannego sojusznika o 14% maks. HP, daje mu Tarczę 8% maks. HP i +15% DEF na 2 tury.",
      "heal": 14,
      "armor": 15,
      "scope": "low",
      "shield": 8
    },
    "ult": {
      "name": "Sąd Władcy",
      "desc": "185% ATK mieczem w 1 cel i wzywa 1 sojusznika z Doriusa do Asysty (75% obrażeń).",
      "startCd": 1,
      "assist": 75,
      "helper": "Dorius"
    }
  },
  {
    "id": 78,
    "name": "Dives V",
    "trait": "Król",
    "subs": [
      "Wyspy Dives"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Królewskie Pchnięcie",
      "desc": "110% ATK mieczem w 1 cel; +15% szans na kryt.",
      "mult": 1.1,
      "hitCrit": 15
    },
    "special": {
      "name": "Natarcie Floty",
      "desc": "155% ATK mieczem w 1 cel; jeśli trafi krytycznie, wzywa losowego sojusznika do Asysty (50% obrażeń).",
      "assist": 50,
      "assistCrit": true
    },
    "ult": {
      "name": "Gniew Wysp Dives",
      "desc": "225% ATK mieczem w 1 cel (ignoruje 25% DEF) i daje drużynie +12% szans na kryt (2 tury).",
      "startCd": 1,
      "pierce": 25,
      "crit": 12,
      "scope": "all"
    }
  },
  {
    "id": 79,
    "name": "Harlingan",
    "trait": "Król",
    "subs": [
      "Beledor"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Cios Władcy",
      "desc": "100% ATK mieczem w 1 cel; daje Tarczę 6% maks. HP sojusznikowi z najniższym HP.",
      "mult": 1,
      "shield": 6,
      "scope": "lowest"
    },
    "special": {
      "name": "Formacja Beledoru",
      "desc": "Daje wszystkim sojusznikom +18% DEF i +12% ATK (2 tury); sojusznicy z Beledoru dostają dodatkowo Tarczę 8% HP.",
      "armor": 18,
      "power": 12,
      "shield": 8,
      "shieldGroup": "Beledor",
      "scope": "all"
    },
    "ult": {
      "name": "Rozkaz Kontrataku",
      "desc": "170% ATK mieczem w 1 cel i daje 2 sojusznikom z najwyższym HP stan Kontry (50% szans, 2 tury).",
      "startCd": 1,
      "counter": 50,
      "scope": "healthy"
    }
  },
  {
    "id": 80,
    "name": "Atomus",
    "trait": "Król",
    "subs": [
      "Złoty Las"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Złote Cięcie",
      "desc": "105% ATK mieczem w 1 cel; daje losowemu sojusznikowi +10% Inicjatywy (1 tura).",
      "mult": 1.05,
      "haste": 10,
      "scope": "random",
      "time": 1
    },
    "special": {
      "name": "Aura Złotej Korony",
      "desc": "Daje całej drużynie +15% ATK i +10% szans na kryt (2 tury); wzywa 1 sojusznika ze Złotego Lasu do Asysty.",
      "power": 15,
      "crit": 10,
      "scope": "all",
      "assist": 65,
      "helper": "Złoty Las"
    },
    "ult": {
      "name": "Zjednoczenie Królestw",
      "desc": "195% ATK mieczem w 1 cel; wszyscy sojusznicy zyskują Tarczę 10% HP i +15% ATK (2 tury).",
      "startCd": 2,
      "shield": 10,
      "power": 15,
      "scope": "all"
    }
  },
  {
    "id": 81,
    "name": "Quebor",
    "trait": "Król",
    "subs": [
      "Godberg"
    ],
    "startTaunt": true,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Ciężkie Cięcie Króla",
      "desc": "100% ATK mieczem w 1 cel; 40% szans na Krwawienie (2 tury).",
      "mult": 1,
      "bleed": 40
    },
    "special": {
      "name": "Bastion Północy",
      "desc": "Zyskuje Prowokację (2 tury), Tarczę 16% maks. HP i wzmacnia sojuszników z Godbergu o +12% ATK (2 tury).",
      "taunt": 2,
      "selfShield": 16,
      "power": 12,
      "scope": "Godberg"
    },
    "ult": {
      "name": "Młot Korony Godbergu",
      "desc": "185% ATK mieczem w 1 cel, nakłada Przełamanie (2 tury) i leczy Quebora o 14% maks. HP.",
      "startCd": 1,
      "abreak": 100,
      "heal": 14
    }
  },
  {
    "id": 82,
    "name": "Gonzales",
    "trait": "Król",
    "subs": [
      "Noblius"
    ],
    "startTaunt": true,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Rycerskie Cięcie",
      "desc": "105% ATK mieczem w 1 cel; +10% DEF na 1 turę.",
      "mult": 1.05,
      "armor": 10,
      "time": 1
    },
    "special": {
      "name": "Sztandar Nobliusa",
      "desc": "Zyskuje Prowokację (2 tury), usuwa 1 debuff ze wszystkich sojuszników z Nobliusa i daje im +15% DEF (2 tury).",
      "taunt": 2,
      "cleanse": 1,
      "armor": 15,
      "scope": "Noblius"
    },
    "ult": {
      "name": "Szarża Królewskiej Gwardii",
      "desc": "190% ATK mieczem w 1 cel i wzywa 2 sojuszników (priorytet: Paladyni/Strażnicy) do Asysty (55% obrażeń).",
      "startCd": 2,
      "assist": 55,
      "helpers": 2,
      "preferGuard": true
    }
  },
  {
    "id": 83,
    "name": "Kaladir",
    "trait": "Król",
    "subs": [
      "Forestilles"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Królewska Strzała",
      "desc": "105% ATK z łuku (45% szans na Flankę); nakłada Oznaczenie (2 tury).",
      "mult": 1.05,
      "mark": 100
    },
    "special": {
      "name": "Salwa Władcy Lasu",
      "desc": "155% ATK z łuku z gwarantowaną Flanką; nakłada Oznaczenie (2 tury) i wzywa 1 sojusznika z Forestilles do Asysty (65% obrażeń).",
      "flank": true,
      "mark": 100,
      "assist": 65,
      "helper": "Forestilles"
    },
    "ult": {
      "name": "Strzała Korony Forestilles",
      "desc": "240% ATK z łuku w 1 cel (omija Taunt, +30% przebicia); jeśli cel ma Oznaczenie, +25% obrażeń i +15% Inicjatywy dla drużyny (1 tura).",
      "startCd": 1,
      "flank": true,
      "pierce": 30,
      "bonus": "mark",
      "extra": 25,
      "markTeamHaste": 15
    }
  },
  {
    "id": 84,
    "name": "Christopher",
    "trait": "Paladyn",
    "subs": [
      "Noblius"
    ],
    "startTaunt": true,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Święte Cięcie",
      "desc": "100% ATK mieczem w 1 cel; leczy Christophera o 4% maks. HP.",
      "mult": 1,
      "heal": 4
    },
    "special": {
      "name": "Przysięga Ostatniej Warty",
      "desc": "Przyjmuje 30% obrażeń w HP wymierzonych w najbardziej rannego innego sojusznika przez 2 własne tury. Nakłada na siebie Tarczę 12% maks. HP.",
      "shield": 12,
      "guard": 30
    },
    "ult": null,
    "openingGuard": 22
  },
  {
    "id": 85,
    "name": "Benitor IV",
    "trait": "Paladyn",
    "subs": [
      "Noblius"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Uderzenie Młotem",
      "desc": "100% ATK młotem w 1 cel; 35% szans na zdjęcie 1 buffa.",
      "mult": 1,
      "dispel": 35
    },
    "special": {
      "name": "Pieczęć Ciszy",
      "desc": "130% ATK młotem w 1 cel i blokuje jego Ulta na 1 turę (BLOK ULT).",
      "ultBlock": 1
    },
    "ult": {
      "name": "Wyrok Ciszy",
      "desc": "180% ATK młotem w 1 cel, blokuje jego Ulta na 2 tury i daje Tarczę 12% maks. HP sobie oraz 1 sojusznikowi.",
      "startCd": 1,
      "ultBlock": 2,
      "shield": 12,
      "scope": "selfOne"
    }
  },
  {
    "id": 86,
    "name": "Dorian",
    "trait": "Paladyn",
    "subs": [
      "Noblius"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Promienne Cięcie",
      "desc": "105% ATK mieczem w 1 cel; daje losowemu sojusznikowi +10% ATK (1 tura).",
      "mult": 1.05,
      "power": 10,
      "time": 1,
      "scope": "random"
    },
    "special": {
      "name": "Sztandar Światła",
      "desc": "120% ATK w 1 cel. Wzmacnia całą drużynę o +15% ATK i +15% DEF na 2 tury oraz wypełnia 10% paska tury każdego sojusznika.",
      "power": 15,
      "armor": 15,
      "scope": "all",
      "supportMeter": 10
    },
    "ult": {
      "name": "Szarża Światła",
      "desc": "185% ATK mieczem w 1 cel, usuwa 1 debuff z 2 sojuszników i daje całej drużynie +12% szans na kryt (2 tury).",
      "startCd": 1,
      "cleanse": 1,
      "scope": "two",
      "teamCrit": 12
    }
  },
  {
    "id": 87,
    "name": "Fineomir",
    "trait": "Paladyn",
    "subs": [
      "Noblius"
    ],
    "startTaunt": true,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Cios Tarczą Światła",
      "desc": "100% ATK w 1 cel; daje najmocniej rannemu sojusznikowi Tarczę 6% maks. HP.",
      "mult": 1,
      "shield": 6,
      "scope": "low"
    },
    "special": {
      "name": "Aegis Poświęcenia",
      "desc": "Przez 2 tury przejmuje 25% obrażeń obszarowych w HP wymierzonych w sojuszników. Oczyszcza 1 debuff z najbardziej rannego sojusznika i nakłada na niego Tarczę 8% maks. HP.",
      "cleanse": 1,
      "scope": "low",
      "selfIntercept": 25,
      "shield": 8
    },
    "ult": {
      "name": "Święte Odnowienie",
      "desc": "Leczy całą drużynę o 10% maks. HP i usuwa 1 DoT (Krwawienie/Podpalenie/Truciznę) z każdego sojusznika.",
      "startCd": 1,
      "heal": 10,
      "cleanDot": true,
      "scope": "all"
    },
    "openingIntercept": 22
  },
  {
    "id": 88,
    "name": "Throrg",
    "trait": "Paladyn",
    "subs": [
      "Złoty Las"
    ],
    "startTaunt": true,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": true,
    "basic": {
      "name": "Ciężki Młot Światła",
      "desc": "100% ATK młotem + 4% maks. HP Throrga (rekompensuje niski bazowy ATK).",
      "mult": 1,
      "ownHp": 4
    },
    "special": {
      "name": "Lustro Światła",
      "desc": "Zyskuje Prowokację (2 tury), +25% DEF i odbija 25% otrzymanych obrażeń z powrotem w atakującego (2 tury).",
      "taunt": 2,
      "armor": 25,
      "reflect": 25
    },
    "ult": {
      "name": "Sanktuarium Złotego Lasu",
      "desc": "Daje całej drużynie Tarczę 14% maks. HP, +15% DEF (2 tury) i usuwa 1 debuff z wszystkich sojuszników.",
      "startCd": 1,
      "shield": 14,
      "armor": 15,
      "cleanse": 1,
      "scope": "all"
    }
  },
  {
    "id": 89,
    "name": "Gladiolus",
    "trait": "Paladyn",
    "subs": [
      "Noblius"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Rycerskie Pchnięcie",
      "desc": "105% ATK mieczem w 1 cel; daje Gladiolusowi Tarczę 6% maks. HP.",
      "mult": 1.05,
      "shield": 6
    },
    "special": {
      "name": "Kajdany Światła",
      "desc": "145% ATK w 1 cel, blokuje jego Ultimate na 1 turę i daje Gladiolusowi Tarczę 12% maks. HP. Trafienie napełnia jego pasek tury o 14%.",
      "ultBlock": 1,
      "shield": 12,
      "hitMeter": 14
    },
    "ult": {
      "name": "Blask Nobliusa",
      "desc": "180% ATK mieczem w 1 cel (50% szans na Przełamanie, 2 tury) i nakłada Tarczę 12% maks. HP na wszystkich sojuszników.",
      "startCd": 1,
      "abreak": 50,
      "shield": 12,
      "scope": "all"
    }
  },
  {
    "id": 90,
    "name": "Goszel",
    "trait": "Paladyn",
    "subs": [
      "Noblius"
    ],
    "startTaunt": true,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Uderzenie Pancernej Pięści",
      "desc": "105% ATK młotem w 1 cel; 40% szans na Spowolnienie (1 tura).",
      "mult": 1.05,
      "slow": 40,
      "slowTime": 1
    },
    "special": {
      "name": "Niezłomne Schronienie",
      "desc": "Leczy własne HP o 12% maksimum i zwiększa własne DEF o 20% na 2 tury. Przez 2 tury blokuje następne ogłuszenie i otrzymuje +18% paska tury po pierwszym trafieniu, które odbierze mu HP.",
      "armor": 20,
      "heal": 12,
      "wardStun": 1,
      "rallyHit": 18
    },
    "ult": {
      "name": "Sąd Boży",
      "desc": "195% ATK młotem w 1 cel (ignoruje 25% DEF), 50% szans na Ogłuszenie (1 tura) i daje sojusznikom +15% DEF (2 tury).",
      "startCd": 2,
      "pierce": 25,
      "stun": 50,
      "armor": 15,
      "scope": "all"
    }
  },
  {
    "id": 91,
    "name": "Celestin",
    "trait": "Paladyn",
    "subs": [
      "Dorius"
    ],
    "startTaunt": false,
    "startStealth": false,
    "isRhythm": false,
    "isRevive": false,
    "isReflect": false,
    "basic": {
      "name": "Dotyk Światła",
      "desc": "100% ATK mieczem w 1 cel; leczy najmocniej rannego sojusznika o 6% maks. HP.",
      "mult": 1,
      "heal": 6,
      "scope": "low"
    },
    "special": {
      "name": "Modlitwa Oczyszczenia",
      "desc": "Usuwa 2 debuffy z całej drużyny i leczy wszystkich sojuszników o 12% maks. HP.",
      "heal": 12,
      "cleanse": 2,
      "scope": "all"
    },
    "ult": {
      "name": "Cud Doriusa",
      "desc": "Leczy wszystkich sojuszników o 18% maks. HP, oczyszcza wszystkie debuffy i nakłada Tarczę 12% maks. HP (2 tury). Daje im po 8% paska tury.",
      "startCd": 2,
      "heal": 18,
      "cleanse": 99,
      "shield": 12,
      "shieldTime": 2,
      "scope": "all",
      "supportMeter": 8
    }
  }
];
const HERO_BY_NAME = Object.fromEntries(HEROES.map(h => [h.name, h]));
const BOSS_PCT_DMG_CAP = 5000;
const TROLL_RADI = {
  id: 999, name: "Troll Radi", trait: "Boss", subs: ["Brak"], cost: 9,
  hp: 50000, atk: 350, def: 170, init: 80,
  ls: 0.0, prc: 0.07, crt: 0.08, evd: 0.0, flank: 0.0, cnt: 0.0,
  startTaunt: false, startStealth: false, isRhythm: false, isRevive: false, isReflect: false,
  basic: { name: "Ciężka Maczuga", desc: "100% ATK w 1 cel + dodatkowe obrażenia równe 6% maksymalnego HP celu.", mult: 1.0, aoe: false, maxHpPct: 0.06 },
  special: { name: "Tąpnięcie Jaskini", desc: "105% ATK we wszystkich wrogów (AoE).", cd: 3, mult: 1.05, aoe: true },
  ult: { name: "Ryk Trolla Radiego", desc: "140% ATK we wszystkich wrogów i Spowolnienie (1 tura).", cd: 5, startCd: 2, mult: 1.4, aoe: true, slow: 100, slowTime: 1 }
};

const HORDA_TORO=Object.freeze({
  ...TROLL_RADI,id:998,name:'Horda Toro',hp:10000,init:300,atk:222,ls:.05,def:65,prc:0,crt:0,
  basic:Object.freeze({name:'Rogi pierwszej linii',mult:1,bleed:100,
    desc:'100% ATK w jeden cel. Trafienie nakłada Krwawienie na 2 rundy.'}),
  special:Object.freeze({name:'Tętent tysiąca kopyt',aoe:true,cd:3,mult:.9,trueDamage:true,
    desc:'90% ATK jako prawdziwe obrażenia każdemu żywemu wrogowi. Pomija obronę, tarcze, osłonę i unik.'}),
  ult:null
});

const BLOOD_RING_PP=8;
const GOLEM=Object.freeze({
 ...TROLL_RADI,id:997,name:'Golem',hp:15000,atk:460,init:263,def:110,prc:0,crt:0,
 basic:Object.freeze({name:'Kamienny młot',mult:1,stun:100,trueShare:.5,
  desc:'100% ATK w jeden cel. Połowa siły ciosu ignoruje DEF. Trafienie ogłusza na 1 turę.'}),
 special:null,ult:null
});
