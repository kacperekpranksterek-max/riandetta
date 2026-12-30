// This catalog adapts the existing hero art to the actual skill shape.
const ART_PALETTE={
  steel:'#bddcf0', blade:'#bfe4ff', spear:'#fcdf95', shield:'#c0e0fc',
  axe:'#f9a275', bolt:'#e6ca8c', arrow:'#9ce2b2', dart:'#8df0c4',
  earth:'#e8b279', fire:'#ff9a52', water:'#70cafa', wind:'#cbf4ff', storm:'#c2d2ff',
  hex:'#c692ff', poison:'#a6e958', blood:'#f47797', holy:'#ffdda2', crown:'#ffc877',
  hector:'#ffd897', dragon:'#ff694e'
};
const ART_WEAPONS={
  Gapison:'dart',Syrius:'spear',Hastan:'spear',Aio:'wind',Oxygen:'wind',Adamant:'earth',Terra:'earth',
  Holcus:'water','Oceanos II':'water',Inferno:'fire',Vulcana:'fire',Pervemal:'hex',Reredrum:'hex',
  Dollut:'bolt',Stignex:'bolt',Garneksil:'bolt',Xavier:'spear',Sentinelus:'shield',Catalyst:'shield',
  Lewis:'shield',Fineomir:'shield',Christopher:'steel',Diana:'arrow',Spectrum:'arrow',
  'Vax Nembro':'hex','Vax Rurr':'hex','Troll Radi':'axe','Horda Toro':'axe',Golem:'earth',Gigon:'axe','Ra Garro':'axe'
};
const ART_SIGNATURES={
  Goszel:{basic:'iron-verdict',special:'sanctuary',ult:'iron-verdict'},
  Katharina:{basic:'double-thrust',special:'thorn-vault',ult:'thorn-vault'},
  Reredrum:{special:'abyss-gate',ult:'dread-wave'},
  Lavelay:{basic:'dark-turn',special:'dark-turn',ult:'blood-moon'},
  Hector:{basic:'hector-cross',special:'hector-aegis',ult:'hector-convergence'},
  Scorpio:{basic:'scorpio-ember',special:'scorpio-eclipse',ult:'scorpio-dragon'},
  Adamant:{ult:'seismic-fault'},Oxygen:{ult:'twin-vortices'},
  Diana:{special:'three-arrows',ult:'needle-shot'},Sentinelus:{basic:'twin-shields',special:'shield-vault'},
  Garmagorn:{ult:'wood-split'},Spectrum:{ult:'split-arrow'},Christopher:{special:'oath'},
  Fineomir:{special:'oath'},Celestin:{ult:'sanctuary'},Ignotus:{special:'snare'},
  Stignex:{special:'salvo',ult:'salvo'},Xavier:{special:'net'}
};
const ART_SOUNDS={
  steel:'steel',blade:'steel',spear:'steel',shield:'ward',axe:'stone',bolt:'bolt',
  arrow:'bolt',dart:'bolt',fire:'fire',earth:'granite',water:'water',wind:'wind',
  storm:'wind',hex:'ward',poison:'water',blood:'steel',holy:'ward',crown:'ward',hector:'ward',dragon:'dragon'
};

function artWeapon(hero,skill,kind){
  if(hero.name==='Hector')return 'hector';
  if(hero.name==='Scorpio')return kind==='ult'?'dragon':kind==='special'?'hex':'fire';
  if(!skill.mult&&(skill.shield||skill.guard||skill.selfIntercept||skill.wardStun))return 'shield';
  if(!skill.mult&&(skill.heal||skill.cleanse))return 'holy';
  if(ART_WEAPONS[hero.name])return ART_WEAPONS[hero.name];
  if(hero.trait==='Topornik')return 'axe';
  if(hero.trait==='Łowca'||hero.trait==='Mroczny najemnik')return /bełt|kusz/i.test(skill.name)?'bolt':'arrow';
  if(hero.trait==='Czarnoksiężnik')return skill.poison?'poison':'hex';
  if(hero.trait==='Tancerz ostrzy')return 'blade';
  if(hero.trait==='Asasyn')return skill.poison?'poison':skill.bleed?'blood':'blade';
  if(hero.trait==='Król')return kind==='basic'?'steel':'crown';
  return hero.trait==='Ziemie Zakazane'?'axe':'steel';
}
function battleArt(hero,kind){
  const skill=hero[kind];
  if(!skill)return null;
  const weapon=artWeapon(hero,skill,kind);
  const ranged=['arrow','bolt','dart','fire','water','wind','storm','hex','poison','dragon'].includes(weapon);
  const group=!!(skill.aoe||skill.splash||skill.targets||skill.scope==='all');
  const rank={basic:0,special:1,ult:2}[kind];
  const signature=ART_SIGNATURES[hero.name]?.[kind]||null;
  const scene=skillScenes.get(hero.name)[rank];
  const mastery=masteries.get(hero.name)?.[rank];
  const support=!skill.mult&&!skill.decay&&!skill.curseTop&&!skill.drainMeter;
  const windup=mastery?.duration||[168,290,488][rank]+Math.min(4,scene.n)*12;
  const sound=signature==='iron-verdict'?'granite':signature==='dread-wave'?'wind':ART_SOUNDS[weapon];
  const gesture=skill.curse||skill.curseTop?'seal':skill.drainMeter||skill.allyMeter?'clock':
    skill.assist?'signal':skill.bleed||skill.hits?'rake':skill.aoe?'wave':skill.taunt?'wall':skill.flank?'feint':hero.isRhythm?'spiral':'strike';
  const hits=skill.hits||1;
  const rosterId=HERO_BY_NAME[hero.name]?.id??TROLL_RADI.id;
  return {scene,mastery,support,gesture,identity:rosterId,trait:hero.trait,weapon,ranged,group,rank,signature,hits,windup,color:ART_PALETTE[weapon],sound,
    tint:((rosterId*17+rank*13)%11)-5,angle:((rosterId+rank)%4)*.26,
    status:skill.curse?'curse':skill.guard||skill.selfIntercept?'guard':skill.heal?'heal':skill.stun||skill.mainStun?'stun':null};
}
