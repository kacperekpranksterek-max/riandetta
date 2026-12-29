// ============================================================================
// RIANDETTA — ARKUSZ BALANSU (balance.js)
// Limit Xevików: max 21 pkt na postać, max 7 pkt w jednej statystyce.
// HP/ATK/DEF w % bazy, INIT płasko, CRT/EVD/PRC w punktach procentowych (pp).
// ============================================================================

window.RIANDETTA_ENGINE = {
  aoeMult: 0.45,          // Mnożnik obrażeń obszarowych (AoE)
  teamHealSpecial: 0.07,  // Leczenie drużynowe ze Speciala (% maks. HP)
  teamHealUlt: 0.11,      // Leczenie drużynowe z Ulta (% maks. HP)
  singleHeal: 0.12,       // Leczenie pojedynczego celu (% maks. HP)
  teamShield: 0.09,       // Tarcza drużynowa (% maks. HP)
  selfShield: 0.13,       // Tarcza własna (% maks. HP)
  dotMult: 0.22,          // Obrażenia DoT (% ATK)
  evdCap: 0.42,           // Maksymalny Unik (0.42 = 42%)
  dampStartRound: 5,      // Od której rundy zaczyna się zmęczenie leczeniem
  dampPerRound: 0.10      // Ile % spada leczenie co rundę (0.10 = -10%)
};

window.RIANDETTA_XEVIK_CAP = { maxTotal: 21, perStat: 7 };

window.RIANDETTA_XEVIK_TEMPLATES = {
  kat_burst: { label: "Kat / Burst", hpPct: 0.6, atkPct: 1.6, defPct: 0.4, initFlat: 2.0, crtPp: 1.2, evdPp: 0.5, prcPp: 1.0, cap: 7, maxTotal: 21 },
  flankier: { label: "Flankier", hpPct: 0.6, atkPct: 1.3, defPct: 0.4, initFlat: 4.0, crtPp: 1.0, evdPp: 1.0, prcPp: 1.0, cap: 7, maxTotal: 21 },
  skrytobojca_dot: { label: "Skrytobójca DoT", hpPct: 0.7, atkPct: 1.5, defPct: 0.5, initFlat: 3.0, crtPp: 0.8, evdPp: 0.8, prcPp: 1.2, cap: 7, maxTotal: 21 },
  rytm_tempo: { label: "Rytm / Tempo", hpPct: 0.6, atkPct: 1.2, defPct: 0.5, initFlat: 5.0, crtPp: 0.8, evdPp: 1.2, prcPp: 0.6, cap: 7, maxTotal: 21 },
  zywiolowiec: { label: "Żywiołowiec", hpPct: 0.8, atkPct: 1.4, defPct: 0.6, initFlat: 2.0, crtPp: 0.8, evdPp: 0.5, prcPp: 1.5, cap: 7, maxTotal: 21 },
  kolos_frontu: { label: "Kolos Frontu", hpPct: 1.1, atkPct: 0.7, defPct: 1.1, initFlat: 1.0, crtPp: 0.4, evdPp: 0.4, prcPp: 0.6, cap: 7, maxTotal: 21 },
  swieta_aegis: { label: "Święta Aegis", hpPct: 1.25, atkPct: 0.6, defPct: 1.45, initFlat: 1.0, crtPp: 0.3, evdPp: 0.6, prcPp: 0.5, cap: 7, maxTotal: 21 },
  juggernaut: { label: "Juggernaut", hpPct: 0.9, atkPct: 1.1, defPct: 0.9, initFlat: 2.0, crtPp: 0.6, evdPp: 0.5, prcPp: 0.8, cap: 7, maxTotal: 21 },
  jez_kontra: { label: "Jeż / Kontra", hpPct: 0.9, atkPct: 0.9, defPct: 1.0, initFlat: 1.0, crtPp: 0.8, evdPp: 0.5, prcPp: 0.8, cap: 7, maxTotal: 21 },
  zwiadowca_ctrl: { label: "Zwiadowca Kontroli", hpPct: 0.7, atkPct: 1.1, defPct: 0.6, initFlat: 4.0, crtPp: 0.7, evdPp: 0.8, prcPp: 1.2, cap: 7, maxTotal: 21 },
  CUSTOM_LATER: { label: "Nieszablonowy (do ustal.)", hpPct: 0, atkPct: 0, defPct: 0, initFlat: 0, crtPp: 0, evdPp: 0, prcPp: 0, cap: 7, maxTotal: 21 }
};

// Kolumny: name;cost;hp;atk;def;init;crt;evd;prc;ls;flank;cnt;spCd;ultCd;spMult;ultMult;xevikTemplate
window.RIANDETTA_XEVIK_CUSTOM = {
  Hector: { hpPct: 1.05, atkPct: 1.05, defPct: 1.0, initFlat: 2.0, crtPp: 1.0, evdPp: 0.7, prcPp: 1.2, cap: 7, maxTotal: 21 },
  Scorpio: { hpPct: 1.05, atkPct: 1.4500000000000002, defPct: 1.0, initFlat: 3.0, crtPp: 1.0, evdPp: 0.5, prcPp: 1.5, cap: 7, maxTotal: 21 },
  Gapison: { hpPct: 0.6, atkPct: 1.6, defPct: 0.5, initFlat: 4.0, crtPp: 1.4, evdPp: 0.9, prcPp: 1.1, cap: 7, maxTotal: 21 },
  Pervemal: { hpPct: 0.7, atkPct: 1.5, defPct: 0.6, initFlat: 3.0, crtPp: 0.8, evdPp: 0.5, prcPp: 1.6, cap: 7, maxTotal: 21 },
  Oxygen: { hpPct: 0.7, atkPct: 1.6, defPct: 0.5, initFlat: 5.0, crtPp: 1.2, evdPp: 0.8, prcPp: 1.5, cap: 7, maxTotal: 21 },
  Adamant: { hpPct: 1.1, atkPct: 0.9, defPct: 1.2, initFlat: 1.0, crtPp: 0.5, evdPp: 0.4, prcPp: 0.9, cap: 7, maxTotal: 21 },
  Sentinelus: { hpPct: 1.0, atkPct: 0.6, defPct: 1.3, initFlat: 1.0, crtPp: 0.4, evdPp: 0.5, prcPp: 0.6, cap: 7, maxTotal: 21 },
  Spectrum: { hpPct: 1.0499999999999998, atkPct: 1.5, defPct: 0.95, initFlat: 4.0, crtPp: 1.2, evdPp: 0.9, prcPp: 1.5, cap: 7, maxTotal: 21 },
  Syrius: { hpPct: 0.7, atkPct: 1.4, defPct: 0.6, initFlat: 5.0, crtPp: 1.1, evdPp: 0.9, prcPp: 1.3, cap: 7, maxTotal: 21 },
  "Vax Rurr": { hpPct: 1.25, atkPct: 1.3, defPct: 1.15, initFlat: 3.0, crtPp: 0.9, evdPp: 0.5, prcPp: 1.2, cap: 7, maxTotal: 21 },
  "Ra Garro": { hpPct: 1.35, atkPct: 1.3, defPct: 1.25, initFlat: 2.0, crtPp: 0.8, evdPp: 0.4, prcPp: 1.2, cap: 7, maxTotal: 21 },
  Avogardo: { hpPct: 0.6, atkPct: 1.5, defPct: 0.5, initFlat: 6.0, crtPp: 1.1, evdPp: 1.4, prcPp: 1.0, cap: 7, maxTotal: 21 },
  Olaf: { hpPct: 1.0, atkPct: 1.5, defPct: 0.8, initFlat: 2.0, crtPp: 1.0, evdPp: 0.4, prcPp: 1.4, cap: 7, maxTotal: 21 },
  Kaladir: { hpPct: 0.7, atkPct: 1.4, defPct: 0.6, initFlat: 5.0, crtPp: 1.2, evdPp: 0.8, prcPp: 1.5, cap: 7, maxTotal: 21 },
  Celestin: { hpPct: 1.2, atkPct: 0.8, defPct: 1.1, initFlat: 1.0, crtPp: 0.4, evdPp: 0.6, prcPp: 0.5, cap: 7, maxTotal: 21 },
};

window.RIANDETTA_BALANCE_CSV = `
name;cost;hp;atk;def;init;crt;evd;prc;ls;flank;cnt;spCd;ultCd;spMult;ultMult;xevikTemplate
Joshua;2;411;205;53;205;0.22;0.1;0.1;0.0;0.0;0.0;3;0;1.35;0;skrytobojca_dot
Mortis;2;387;189;58;205;0.22;0.1;0.1;0.0;0.0;0.0;3;0;1.3;0;skrytobojca_dot
Naziya;3;412;195;59;215;0.22;0.15;0.1;0.0;0.0;0.0;2;4;1.5;1.85;flankier
Asciril;3;424;229;66;215;0.22;0.1;0.1;0.0;0.0;0.0;3;4;1.45;2.1;kat_burst
Andyro;4;627;294;68;225;0.22;0.1;0.1;0.0;0.35;0.0;3;4;1.5;2.25;flankier
Lazaro;4;598;249;91;225;0.22;0.1;0.1;0.0;0.0;0.0;3;4;1.35;1.95;kat_burst
Venomus;5;646;274;93;216;0.22;0.1;0.1;0.0;0.0;0.0;3;5;1.1;1.9;skrytobojca_dot
Katharina;6;554;331;78;245;0.22;0.1;0.1;0.0;0.45;0.0;3;5;1.55;2.35;flankier
Gapison;7;628;324;86;259;0.25;0.12;0.1;0.0;0.55;0.0;3;5;1.55;2.5;CUSTOM_LATER
Dkabba;2;884;274;89;144;0.12;0.02;0.18;0.0;0.0;0.0;3;0;1.3;0;zywiolowiec
Dush;2;695;287;59;149;0.12;0.02;0.18;0.0;0.0;0.0;3;0;1.2;0;zywiolowiec
Badshavir;3;560;201;72;166;0.12;0.02;0.18;0.0;0.0;0.0;3;5;1.35;1.55;zywiolowiec
Rusticus;4;729;262;81;158;0.12;0.02;0.18;0.0;0.0;0.0;3;5;1.4;1.95;zywiolowiec
Wuzurro;4;803;273;105;146;0.12;0.02;0.18;0.0;0.0;0.0;3;4;1.3;2.05;zywiolowiec
Ulric Garli;5;730;215;116;152;0.12;0.02;0.18;0.2;0.0;0.0;3;5;1.35;1.6;skrytobojca_dot
Reredrum;6;1172;231;178;142;0.12;0.02;0.18;0.0;0.0;0.0;3;5;0.0;1.45;jez_kontra
Pervemal;7;976;344;115;174;0.12;0.02;0.18;0.0;0.0;0.0;4;5;1.2;1.75;CUSTOM_LATER
Terra;2;873;179;148;118;0.14;0.02;0.16;0.0;0.0;0.0;2;0;0.0;0;kolos_frontu
Aio;2;319;136;62;233;0.14;0.07;0.16;0.0;0.0;0.0;3;0;1.35;0;zywiolowiec
Holcus;3;681;251;78;144;0.14;0.02;0.16;0.0;0.0;0.0;3;4;0.0;1.75;zywiolowiec
Vulcana;4;685;284;75;162;0.14;0.02;0.16;0.0;0.0;0.0;3;4;1.25;2.05;zywiolowiec
Oceanos II;5;949;270;133;160;0.14;0.02;0.16;0.0;0.0;0.0;4;5;0.0;1.45;kolos_frontu
Inferno;6;842;320;89;188;0.14;0.02;0.16;0.0;0.0;0.0;3;6;1.25;1.8;zywiolowiec
Oxygen;7;706;326;96;238;0.2;0.1;0.2;0.0;0.0;0.0;3;5;1.65;2.05;CUSTOM_LATER
Adamant;7;1595;276;214;138;0.14;0.02;0.16;0.0;0.0;0.0;2;5;0.0;1.45;CUSTOM_LATER
Hector;9;1410;283;224;212;0.16;0.06;0.18;0.0;0.0;0.38;3;5;0.0;2.15;CUSTOM_LATER
Scorpio;9;1525;346;184;188;0.16;0.05;0.2;0.0;0.0;0.0;4;6;1.2;1.85;CUSTOM_LATER
Catalyst;2;885;104;132;92;0.1;0.02;0.1;0.0;0.0;0.0;3;0;0.0;0;kolos_frontu
Hastan;3;1100;135;166;109;0.1;0.02;0.1;0.0;0.0;0.0;3;4;0.0;1.5;kolos_frontu
Lee Baskar;4;1942;158;225;84;0.1;0.02;0.1;0.0;0.0;0.0;3;5;0.0;1.55;swieta_aegis
Trhorgius;4;1611;155;218;112;0.1;0.02;0.1;0.0;0.0;0.0;3;5;0.0;1.7;kolos_frontu
Lewis;5;1921;157;248;95;0.1;0.02;0.1;0.0;0.0;0.0;3;5;0.0;1.6;swieta_aegis
Getro III;6;1785;271;226;128;0.14;0.02;0.14;0.0;0.0;0.0;3;5;1.4;2.1;swieta_aegis
Penwreth;6;1875;244;249;112;0.1;0.02;0.1;0.0;0.0;0.35;2;4;0.0;1.85;jez_kontra
Sentinelus;7;1770;174;283;144;0.1;0.02;0.1;0.0;0.0;0.0;4;5;0.0;0.0;CUSTOM_LATER
Tiffany;2;446;140;78;138;0.16;0.07;0.25;0.0;0.0;0.0;3;0;1.35;0;flankier
Gorathiel;3;608;174;87;168;0.16;0.07;0.25;0.0;0.0;0.0;3;4;1.5;1.45;kat_burst
Nymrael;4;698;240;97;156;0.16;0.07;0.25;0.0;0.0;0.0;3;4;1.45;2.25;flankier
Xox;4;1061;260;122;136;0.16;0.07;0.25;0.0;0.0;0.0;3;5;1.55;2.15;kat_burst
Eriaelis;5;1045;259;125;164;0.16;0.07;0.25;0.0;0.0;0.0;3;5;1.4;1.65;kat_burst
Layla;6;967;278;122;194;0.16;0.07;0.25;0.0;0.4;0.0;3;5;1.55;2.4;flankier
Diana;6;764;248;116;181;0.16;0.07;0.25;0.0;0.45;0.0;3;4;1.8;2.3;flankier
Spectrum;7;1050;261;172;208;0.16;0.1;0.3;0.0;0.5;0.0;3;5;1.6;2.4;CUSTOM_LATER
Dollut;2;577;202;69;161;0.18;0.06;0.2;0.0;0.0;0.0;3;0;1.3;0;zwiadowca_ctrl
Barbra;3;885;242;99;123;0.18;0.06;0.2;0.0;0.0;0.0;3;4;1.45;2.15;zwiadowca_ctrl
Xavier;4;859;296;90;171;0.18;0.08;0.2;0.0;0.0;0.0;3;5;1.35;2.2;zwiadowca_ctrl
Ignotus;4;1150;240;114;134;0.18;0.06;0.2;0.0;0.0;0.0;3;4;1.3;2.25;zwiadowca_ctrl
Stignex;5;979;339;99;200;0.18;0.06;0.2;0.0;0.0;0.0;3;5;1.7;2.45;rytm_tempo
Sceptile;6;775;254;106;216;0.18;0.06;0.2;0.0;0.0;0.0;3;4;1.4;1.95;rytm_tempo
Garneksil;6;1101;276;130;163;0.18;0.06;0.2;0.0;0.0;0.0;3;5;1.2;2.35;zwiadowca_ctrl
Syrius;7;761;258;114;214;0.18;0.08;0.21;0.0;0.65;0.0;3;5;1.5;2.35;CUSTOM_LATER
Aae;2;429;99;103;116;0.12;0.02;0.14;0.0;0.0;0.0;3;0;1.2;0;juggernaut
Gubal;3;885;153;157;118;0.12;0.02;0.14;0.0;0.0;0.0;3;5;1.45;1.85;juggernaut
Ra Wurix;4;947;216;123;139;0.12;0.02;0.14;0.0;0.0;0.0;3;4;1.5;2.15;juggernaut
Vax Nembro;4;994;199;135;144;0.12;0.02;0.14;0.0;0.0;0.0;3;5;0.12;1.65;juggernaut
Ra Duq;5;1011;252;144;202;0.12;0.02;0.14;0.0;0.0;0.0;3;4;1.55;2.2;juggernaut
Ra Riwa;6;1510;261;190;137;0.12;0.02;0.14;0.0;0.0;0.3;3;5;1.45;2.05;jez_kontra
Gigon;6;1469;208;208;132;0.12;0.02;0.14;0.0;0.0;0.0;3;5;0.0;1.55;kolos_frontu
Vax Rurr;7;1110;258;157;184;0.12;0.02;0.14;0.0;0.0;0.0;3;5;0.15;1.7;CUSTOM_LATER
Ra Garro;7;1533;204;204;152;0.12;0.02;0.14;0.18;0.0;0.0;3;5;1.55;2.3;CUSTOM_LATER
Bon;2;446;161;74;141;0.18;0.13;0.14;0.0;0.0;0.0;2;0;1.35;0;flankier
Azanellox;3;620;248;74;184;0.18;0.13;0.14;0.0;0.0;0.0;2;4;1.6;2.2;rytm_tempo
Luthien;4;557;251;72;184;0.18;0.13;0.14;0.0;0.0;0.0;3;4;1.4;1.6;rytm_tempo
Celira;4;534;245;73;217;0.18;0.13;0.14;0.0;0.0;0.0;2;4;1.35;2.05;rytm_tempo
Lavelay;5;705;305;82;228;0.18;0.13;0.14;0.0;0.0;0.0;3;4;1.55;2.35;rytm_tempo
Everell;6;910;131;178;152;0.18;0.04;0.14;0.0;0.0;0.0;3;5;0.1;1.65;flankier
Matayas;6;676;294;90;248;0.18;0.13;0.14;0.0;0.7;0.0;2;4;1.55;2.35;rytm_tempo
Avogardo;7;707;309;102;258;0.18;0.19;0.14;0.0;0.0;0.0;3;4;1.5;2.25;CUSTOM_LATER
Hravik;2;1054;150;153;77;0.12;0.02;0.1;0.0;0.0;0.0;3;0;1.35;0;kolos_frontu
Ryffon;3;805;181;146;119;0.12;0.02;0.1;0.0;0.0;0.0;3;4;1.4;1.95;kolos_frontu
Grimuald;4;1250;192;193;119;0.12;0.02;0.1;0.0;0.0;0.0;3;5;0.0;1.75;jez_kontra
Aragr;4;1002;160;178;103;0.12;0.02;0.1;0.0;0.0;0.0;3;4;1.25;2.15;kolos_frontu
Görnir;5;1250;169;196;115;0.12;0.02;0.1;0.0;0.0;0.0;3;5;0.0;1.85;jez_kontra
Arnvald;6;1469;232;195;137;0.12;0.02;0.1;0.0;0.0;0.0;3;5;1.55;2.3;juggernaut
Garmagorn;6;1139;208;178;145;0.12;0.02;0.1;0.0;0.0;0.0;3;5;1.5;1.95;juggernaut
Olaf;7;1507;266;190;168;0.18;0.02;0.22;0.15;0.0;0.0;3;5;1.6;2.35;CUSTOM_LATER
Nethsion;2;1130;167;140;102;0.12;0.02;0.12;0.0;0.0;0.0;3;0;1.35;0;swieta_aegis
Elchanon;3;1142;166;145;112;0.12;0.02;0.12;0.0;0.0;0.0;3;4;0.0;1.85;swieta_aegis
Dives V;4;1200;239;140;142;0.12;0.02;0.12;0.0;0.0;0.0;3;4;1.55;2.25;juggernaut
Harlingan;4;1190;200;164;170;0.12;0.02;0.12;0.0;0.0;0.0;3;5;0.1;1.7;swieta_aegis
Atomus;5;920;131;191;138;0.12;0.02;0.12;0.0;0.0;0.0;3;5;0.15;1.95;swieta_aegis
Quebor;6;1460;202;210;129;0.12;0.02;0.12;0.0;0.0;0.0;3;5;0.12;1.85;swieta_aegis
Gonzales;6;1440;235;204;155;0.12;0.02;0.12;0.0;0.0;0.0;3;5;0.0;1.9;swieta_aegis
Kaladir;7;901;218;173;205;0.18;0.08;0.22;0.0;0.45;0.0;3;5;1.55;2.4;CUSTOM_LATER
Christopher;2;1050;78;224;77;0.08;0.02;0.08;0.0;0.0;0.0;3;0;0.0;0;swieta_aegis
Benitor IV;3;1650;149;226;85;0.08;0.02;0.08;0.0;0.0;0.0;3;5;1.3;1.8;swieta_aegis
Dorian;4;1487;158;240;106;0.08;0.02;0.08;0.0;0.0;0.0;4;5;1.2;1.85;swieta_aegis
Fineomir;4;1270;150;232;112;0.08;0.02;0.08;0.0;0.0;0.0;4;5;0.0;0.0;swieta_aegis
Throrg;5;899;75;243;92;0.08;0.02;0.08;0.0;0.0;0.0;3;5;0.0;0.0;jez_kontra
Gladiolus;6;1377;202;259;108;0.08;0.02;0.08;0.0;0.0;0.0;4;5;1.45;1.8;swieta_aegis
Goszel;6;1739;214;294;108;0.08;0.02;0.08;0.0;0.0;0.0;4;5;0.0;1.95;swieta_aegis
Celestin;7;2139;251;256;126;0.08;0.02;0.08;0.0;0.0;0.0;3;5;0.0;0.0;CUSTOM_LATER
`;
