// One catalog line per hero. Each action specifies a motif, number of strokes and optional accent.
// The count is visual only. Actual targets, HP changes and reactions come from Battle.
const skillScenes=new Map();
const motifAudio={
 cut:'talon steel',stab:'wind steel',rush:'wind talon',flurry:'talon talon',spin:'wind talon',moon:'toll talon',
 chop:'wind hammer',cleave:'talon granite',maul:'wind stone',quake:'granite thunder',fissure:'stone granite',
 ward:'wind ward',dome:'ward crystal',rampart:'stone hammer',spines:'steel hammer',ram:'wood steel',
 spear:'bolt steel',bolt:'quiver wood',rain:'quiver bolt',split:'bolt crystal',net:'bolt wood',hunt:'wind quiver',
 venom:'wind venom',mist:'venom toll',haze:'wind toll',drain:'toll venom',blood:'talon venom',
 bind:'toll steel',eclipse:'toll eclipse',hex:'wind toll',totem:'wood toll',roar:'stone eclipse',drum:'wood stone',
 fire:'wind fire',meteors:'fire thunder',nova:'fire eclipse',dragon:'dragon eclipse',
 tide:'water maelstrom',vortex:'maelstrom thunder',gale:'wind wind',cyclone:'wind maelstrom',storm:'wind thunder',
 stone:'wind granite',star:'ward thunder',seals:'crystal ward',crown:'steel ward',banner:'wind hammer',
 rays:'ward crystal',renew:'wind revive',mirror:'ward crystal',verdict:'ward thunder'
};
// Palette and choreography follow the named attacks, independent of roster position.
const sceneRows=`
Joshua|93edf8 cut1 rush1
Mortis|ff793f cut1 fire2
Naziya|f692b2 stab1 flurry5 blood3
Asciril|97eb96 cut1 rush2:ff455c cleave3
Andyro|55ddd9 stab1 rush2 spin3
Lazaro|ffc9b2 cleave1 blood3 fissure4
Venomus|a6f42b venom1 mist7 venom5
Katharina|ff476c stab2 spin3 flurry7
Gapison|ffce51 cut1 hunt2 bolt3
Dkabba|9c7afa hex1 bind2 eclipse5:ca87ff
Dush|8885f4 haze1 mist4
Badshavir|d67bfc hex1 venom3 mist8
Rusticus|b0c960 venom1 drain3 bind6
Wuzurro|9956f9 fire1 ward3 eclipse5
Ulric Garli|fb6683 blood1 drain2:8afec8 rays6
Reredrum|d193ff hex1 bind4 roar4
Pervemal|b950fc eclipse1 fissure3 eclipse8
Terra|ce9155 stone1 rampart3
Aio|8fead4 gale1 cyclone1 vortex4:70ead5
Holcus|80e0ff tide1 renew2 rays4
Vulcana|ff5d21 fire1 fire4 fissure6
Oceanos II|42baff tide2 renew3 vortex5
Inferno|ff822e fire1 meteors6 nova9
Oxygen|95eafa storm1 gale3 cyclone2
Adamant|e9ab5d stone2 rampart5 quake7
Hector|ffe382 seals5 dome5:67dcf3 star5
Scorpio|ff4032 fire2:bc4cde storm5:da68ff dragon1
Catalyst|98d9fa ram1 renew1
Hastan|ffce82 spear1 spear4 rampart5
Lee Baskar|ffbc74 maul1 ward3 quake3
Trhorgius|8ecaef cut1 spines3 ram3
Lewis|f6c87b ram1 dome2 maul3
Getro III|ffe498 cleave1 crown3 verdict2
Penwreth|a8dcec stab1 spines8 flurry3
Sentinelus|53e8ef ram2 dome7 rampart7
Tiffany|bc94fb bolt1 venom2:9ce056
Gorathiel|ac90f5 bolt1 bolt2 rain6
Nymrael|a07aed bolt1 haze3 hunt1
Xox|9be4e4 bolt1 spear2 rain4
Eriaelis|ffb661 bolt1 rain3 rain8
Layla|b294ea bolt1 haze2 hunt2
Diana|74e6ff bolt1 bolt3 hunt1
Spectrum|5bedd0 bolt1 rain4 split5
Dollut|f4d284 bolt1 net3 bolt6
Barbra|d6e689 bolt1 net4 hunt2
Xavier|85adeb spear1 net6 spear3
Ignotus|ffebaf bolt1 net2 hunt1
Stignex|7ecce2 bolt1 bolt3 rain9
Sceptile|81f276 bolt1 rush3 rain7
Garneksil|d2e6ae bolt1 rain5 hunt3
Syrius|ffd672 spear1 banner2 spear5
Aae|d9bef0 cut1 renew2
Gubal|daa461 maul1 quake3 maul4
Ra Wurix|df564f flurry2 drum3 blood5
Vax Nembro|b99af4 totem1 drum3 roar4
Ra Duq|fd7c44 maul1 rush2 cleave4
Ra Riwa|f78b55 cut1 roar2 blood3
Gigon|d6a264 maul1 roar3 quake6
Vax Rurr|e05aab bind2 totem3:fe5d55 totem6
Ra Garro|ee4542 chop1 drain2 flurry6
Bon|fbc577 stab1 spin2
Azanellox|76e4d8 gale1 spin2 flurry5
Luthien|df99fe cut1 rush2 flurry4
Celira|ffd36d cut1 haze3 spin4
Lavelay|d5488c spin1 cut2 moon5
Everell|95e7ed cut1 spines3 mirror4
Matayas|97f589 stab1 rush3 spin5
Avogardo|fbd876 cut2 haze4 flurry10
Hravik|f5ab70 chop1 blood1
Ryffon|db995a chop1 cut2 spin4
Grimuald|b6dcef chop1 roar3 fissure4
Aragr|fb836b blood1 spin2 cleave3
Görnir|b4e1f3 maul1 rampart4 chop3
Arnvald|ffa455 cleave1 blood2 chop2
Garmagorn|6de8fc maul1 quake2 storm4
Olaf|ff6158 chop2 roar3 flurry5
Nethsion|cd87f9 cut1 banner1
Elchanon|7ccbe6 maul1 crown2 verdict3
Dives V|5adabc stab1 banner3 tide4
Harlingan|f3ac68 ram1 rampart4 spines6
Atomus|ffe687 cut1 crown3 seals5
Quebor|f2bc56 cleave1 rampart5 maul5
Gonzales|f7d297 cut1 banner4 rush5
Kaladir|89ecb7 bolt1 rain5 split3
Christopher|ffefbd cut1 ward2 dome6
Benitor IV|c6e4ff maul1 bind3 verdict1
Dorian|ffdf79 cut1 banner3 rush4
Fineomir|7bdadf ram1 ward3 renew4
Throrg|f7e5a5 maul1 mirror3 dome6
Gladiolus|fbb756 stab1 bind4 rays6
Goszel|ffcf8e ram1 dome4 verdict4
Celestin|92ddfc rays1 renew3 renew7
Golem|fd9a36 maul6
Horda Toro|ffb35a cleave2:f17042 fissure6
Troll Radi|de9c62 maul1 quake5 roar5
`;
for(const row of sceneRows.trim().split('\n')){
 const [name,list]=row.split('|'),[tint,...skills]=list.split(' ');
 const hero=name===GOLEM.name?GOLEM:name===HORDA_TORO.name?HORDA_TORO:HERO_BY_NAME[name]||TROLL_RADI;
 if(hero.name!==name||skills.length!==(hero===GOLEM?1:(hero.ult||THIRD_CARDS.some(c=>c.hero===name&&c.effect.slot==='ult'))?3:2)||skillScenes.has(name))throw Error('Profil umiejętności '+name);
 skillScenes.set(name,skills.map((token,rank)=>{
  const [,form,n,accent]=token.match(/^([a-z]+)(\d+)(?::([a-f0-9]{6}))?$/);
  const [wind,impact]=motifAudio[form].split(' ');
  return {key:name+'-'+rank,form,n:+n,ink:'#'+(accent||tint),wind,impact,
   pitch:.84+((hero.id*7+rank*3)%14)*.023,spin:hero.id%2===0?1:-1};
 }));
}
