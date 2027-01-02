const fx=window.RiandettaVFX, sound=fx.audio;
const mix={master:70,music:36,combat:72,ui:55,quality:(navigator.hardwareConcurrency||4)<=4?'low':'medium',
  voices:true,cinematic:true,reduce:matchMedia('(prefers-reduced-motion: reduce)').matches,musicEnabled:false,sfxEnabled:true};
try{
  const saved=JSON.parse(localStorage.getItem('riandetta.settings')||'{}');
  for(const key of Object.keys(mix)){
    if(key==='reduce'||typeof saved[key]!==typeof mix[key])continue;
    if(key==='quality'&&!['low','medium','high'].includes(saved[key]))continue;
    mix[key]=typeof mix[key]==='number'?Math.max(0,Math.min(100,saved[key])):saved[key];
  }
}catch(e){console.warn('Ustawienia',e);}
let audioCtx,musicBus,musicTimer,musicStep=0,musicEnabled=mix.musicEnabled;
let featuredMusic,featuredUnavailable=false,mainTheme,themeUnavailable=false;
let mageVoice,hallMusic;
function playHallMusic(){
  if(!hallMusic){hallMusic=new Audio('sfx/boemo.ogg');hallMusic.loop=true;}
  hallMusic.volume=.75*mix.music*mix.master/10000;
  if(hallMusic.paused)hallMusic.play().catch(()=>{});
  return true;
}
const mageLines={
  [HEROES[16].name]:{ult:['ult-16','Jakże mi was żal.']},
  [HEROES[59].name]:{ult:['ult-59','Za mną!']},
  [HEROES[58].name]:{ult:['ult-58','Przebudź się!']},
  [HEROES[24].name]:{ult:['ult-24','Ziemia pamięta.']},
  [HEROES[67].name]:{ult:['ult-67','Nie muszę Cię widzieć!',27]},
  [HEROES[8].name]:{ult:['ult-8','Twój czas dobiegł końca.']},
  [HEROES[83].name]:{ult:['ult-83','Dobrze widzi się tylko sercem.']},
  [HEROES[75].name]:{ult:['ult-75','Już po was!']},
  [HEROES[23].name]:{ult:['ult-23','Spokojnie. Mam czas.',29]},
  [HEROES[34].name]:{ult:['ult-34','Jestem z wami.']},
  [HEROES[42].name]:{ult:['ult-42','Noc jest młoda.']},
  [HEROES[50].name]:{ult:['ult-50','Za Wami!']},
  [HEROES[91].name]:{ult:['ult-91','Światło was ocali.']},
  Hector:{entry:['wejscie','Spokojnie. Jestem z wami.'],special:['tarcza','Za moją tarczą!'],ult:['pieczec','Oto Pięć Pieczęci!']},
  Scorpio:{entry:['wejscie','Strach już tu jest!',27],special:['cien','Niech pochłonie was cień!',27],ult:['smok','Smoku, przybądź natychmiast!',27]}
};
function stopMageVoice(){
  if(!mageVoice)return;
  mageVoice.clip.pause();mageVoice.caption.remove();mageVoice=null;
}
function playMageVoice(hero,type,speed=1,host=document.body){
  const line=mageLines[hero.name]?.[type];
  if(!line||document.hidden||!mix.voices||!mix.sfxEnabled||!mix.combat||!mix.master||!audioCtx)return;
  const priority={entry:1,special:2,ult:3}[type];
  if(mageVoice&&(priority<mageVoice.priority||priority===mageVoice.priority&&type!=='ult'))return;
  stopMageVoice();
  const clip=new Audio('sfx/'+(line[0].startsWith('ult-')?line[0]:hero.name.toLowerCase()+'-'+line[0])+'.wav'+(line[2]?'?v='+line[2]:''));
  const caption=document.createElement('span');
  caption.className='mage-line '+hero.name;
  caption.textContent=hero.name+'  ·  '+line[1];
  host.append(caption);
  mageVoice={clip,priority,caption};
  clip.volume=mix.master*mix.combat/10000;
  clip.preservesPitch=true;clip.playbackRate=(line[0]==='ult-67'||line[0]==='ult-23'||hero.name==='Scorpio')?1:1+(speed-1)*.07;
  const finish=()=>{if(mageVoice?.clip===clip)stopMageVoice();};
  clip.onended=clip.onerror=finish;
  clip.play().catch(finish);
}
function playMainTheme(){
  if(themeUnavailable)return false;
  if(!mainTheme){
    mainTheme=new Audio('sfx/swit-riandetty.ogg');
    mainTheme.loop=true;mainTheme.preload='none';
  }
  mainTheme.volume=.88*mix.music*mix.master/10000;
  if(mainTheme.paused)mainTheme.play().catch(error=>{
    if(error.name==='AbortError'||musicMode!=='menu')return;
    themeUnavailable=true;applyMix();
  });
  return true;
}
const musicSources=new Set(),uiSources=new Set();
const impactVoices=[];
const battleSamples={
  ascend:'battle-ascend.wav',judgement:'battle-judgement.wav',abyss:'battle-abyss.wav',
  cleave:'battle-cleave.wav',dance:'battle-dance.wav',prism:'battle-prism.wav',treasure:'battle-treasure.wav',
  conclave:'battle-conclave.wav',
  revive:'battle-revive.wav',
  grave:'battle-grave.wav',
  talon:'battle-talon.wav',
  venom:'battle-venom.wav',
  toll:'battle-toll.wav',
  crystal:'battle-crystal.wav',
  quiver:'battle-quiver.wav',
  hammer:'battle-hammer.wav',
  thunder:'battle-thunder.wav',
  maelstrom:'battle-maelstrom.wav',
  eclipse:'battle-eclipse.wav',
  granite:'battle-granite.wav',wood:'battle-wood.wav',ascension:'battle-ascension.wav',
  steel:'stal-o-tarcze.wav',stone:'battle-heavy.wav',bolt:'battle-bow.wav',
  water:'battle-water.wav',fire:'battle-fire.wav',ward:'battle-ward.wav',
  wind:'battle-wind.wav',dragon:'battle-dragon.wav'
};
function stopImpacts(){
  for(const {clip} of impactVoices){clip.pause();}
}
function playBattleSample(key,{volume=.34,rate=1,priority=1,channel="combat"}={}){
  if(document.hidden||!mix.master||!mix.sfxEnabled||!mix[channel]||!audioCtx||!battleSamples[key])return;
  const idle=voice=>voice.clip.paused||voice.clip.ended;
  let voice=impactVoices.find(v=>v.key===key&&idle(v))||impactVoices.length>=8&&impactVoices.find(idle);
  if(!voice&&impactVoices.length<8){
    const clip=new Audio();
    clip.preload='none';
    voice={clip,key:null,volume:0,priority:0};
    impactVoices.push(voice);
  }
  if(!voice&&priority>=3)voice=impactVoices.find(v=>v.priority<priority);
  if(!voice)return;
  const {clip}=voice;
  if(!idle(voice))clip.pause();
  if(voice.key!==key){voice.key=key;clip.src='sfx/'+battleSamples[key];}
  else if(clip.readyState>=1)clip.currentTime=0;
  voice.volume=volume;voice.channel=channel;
  voice.priority=priority;
  clip.preservesPitch=false;
  clip.playbackRate=(Number.isFinite(rate)?rate:1)*(.94+Math.random()*.12);
  clip.volume=mix.master*mix[channel]/10000*volume;
  clip.play().catch(error=>{if(error.name!=='AbortError')console.warn('Próbka uderzenia',error.message);});
}
function stopSources(group){
  for(const src of group){src.stop();src.disconnect();}
  group.clear();
}
function musicVoice(){
  const osc=audioCtx.createOscillator();
  musicSources.add(osc);osc.onended=()=>{musicSources.delete(osc);osc.disconnect();};
  return osc;
}
function ensureAudio(){
  if(!navigator.userActivation?.hasBeenActive&&navigator.userActivation)return;
  const ctx=sound.ensure(true);
  if(!ctx||audioCtx)return;
  audioCtx=ctx;
  musicBus=ctx.createGain();
  const warmth=ctx.createBiquadFilter();
  warmth.type='lowpass';warmth.frequency.value=2900;
  musicBus.connect(warmth);warmth.connect(sound.output);
  applyMix();
}
function setMusicMode(mode){
  if(mode===musicMode)return;
  stopSources(musicSources);
  clearInterval(musicTimer);musicTimer=null;
  if(featuredMusic){featuredMusic.pause();featuredMusic.currentTime=0;}
  mainTheme?.pause();hallMusic?.pause();
  musicMode=mode;musicStep=0;
  applyMix();
}
function playFeaturedMusic(){
  if(featuredUnavailable)return false;
  if(!featuredMusic){
    featuredMusic=new Audio('sfx/cierniowy-mur.ogg');
    featuredMusic.loop=true;
    featuredMusic.preload='none';
  }
  featuredMusic.volume=.936*mix.music*mix.master/10000;
  if(featuredMusic.paused)featuredMusic.play().catch(error=>{
    if(error.name==='AbortError'||musicMode!=='featured')return;
    featuredUnavailable=true;
    console.warn('Muzyka bitewna',error.message);
    applyMix();
  });
  return true;
}
function applyMix(){
  musicEnabled=mix.musicEnabled;
  sound.muted=!mix.master||!mix.combat||!mix.sfxEnabled;
  document.documentElement.classList.toggle('reduced',mix.reduce);
  for(const [id,enabled,label] of [['btnMusic',musicEnabled,'Muzyka'],['btnSfx',mix.sfxEnabled,'Efekty']]){
    const button=document.getElementById(id);
    button.classList.toggle('active',enabled);
    button.textContent=label+(enabled?' · wł.':' · wył.');
  }
  if(!audioCtx)return;
  sound.output.gain.value=mix.master/100;
  sound.combat.gain.value=sound.muted?0:mix.combat/100;
  sound.ui.gain.value=mix.sfxEnabled?mix.ui/100:0;
  musicBus.gain.value=musicEnabled?mix.music/100*(['battle','featured'].includes(musicMode)?1.2:1):0;
  if(!sound.ui.gain.value||!mix.master)stopSources(uiSources);
  if(sound.muted)sound.cancel();
  if(sound.muted||!mix.voices||document.hidden)stopMageVoice();
  else if(mageVoice)mageVoice.clip.volume=mix.master*mix.combat/10000;
  for(const {clip,volume,channel} of impactVoices){
    if(!mix.sfxEnabled||!mix.master||!mix[channel])clip.pause();
    else clip.volume=mix.master*mix[channel]/10000*volume;
  }
  if(!mix.music||!mix.master||!musicEnabled||document.hidden){
    clearInterval(musicTimer);musicTimer=null;stopSources(musicSources);
    featuredMusic?.pause();mainTheme?.pause();hallMusic?.pause();
  }else if((musicMode==='guild'&&playHallMusic())||(musicMode==='menu'&&playMainTheme())||(musicMode==='featured'&&playFeaturedMusic())){
    clearInterval(musicTimer);musicTimer=null;stopSources(musicSources);
  }else if(!musicTimer){
    tickMusic();musicTimer=setInterval(tickMusic,1080);
  }
}
function persistMix(){
  ensureAudio();applyMix();
  try{localStorage.setItem('riandetta.settings',JSON.stringify(mix));}catch(e){reportStorage(e);}
}
function toggleMusic(){mix.musicEnabled=!mix.musicEnabled;persistMix();}
function toggleSfx(){mix.sfxEnabled=!mix.sfxEnabled;persistMix();}
function openSettings(){
  ensureAudio();
  for(const key of ['master','music','combat','ui','quality','cinematic','voices']){
    const el=document.getElementById(key);
    if(el.type==='checkbox')el.checked=mix[key];else el.value=mix[key];
    el.oninput=()=>{
      mix[key]=el.type==='checkbox'?el.checked:key==='quality'?el.value:Number(el.value);
      if(key==='music')mix.musicEnabled=mix.music>0;
      if(key==='combat'||key==='ui')mix.sfxEnabled=true;
      persistMix();
    };
  }
  document.getElementById('settings').showModal();
}
const SFX={
  click(reward=false){
    if(!mix.ui||!mix.master||!mix.sfxEnabled||document.hidden)return;
    ensureAudio();
    if(!audioCtx||uiSources.size>=5)return;
    const ctx=audioCtx,now=ctx.currentTime;
    const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
    src.buffer=sound.noiseBuffer;filter.type='bandpass';filter.frequency.value=reward?1450:670;
    filter.Q.value=reward?7:2;
    const duration=reward ? .32:.09;
    gain.gain.setValueAtTime(.38,now);gain.gain.exponentialRampToValueAtTime(.0001,now+duration);
    src.connect(filter);filter.connect(gain);gain.connect(sound.ui);
    src.start(now,.4,duration);uiSources.add(src);src.onended=()=>{uiSources.delete(src);src.disconnect();};
  },
  result(win){
    if(win===null)return;
    if(win)sound.chime({baseFreq:392,gain:.21,dur:1.2});
    else sound.voidDrone({freq:65,gain:.28,dur:1.35});
  }
};
applyMix();
document.addEventListener('pointerdown',ensureAudio,{once:true});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){cancelEffects();stopSources(uiSources);audioCtx?.suspend().catch(e=>console.warn(e));}
  else if(audioCtx)ensureAudio();
  applyMix();
});
window.addEventListener('pagehide',()=>{clearInterval(musicTimer);musicTimer=null;stopSources(musicSources);featuredMusic?.pause();mainTheme?.pause();hallMusic?.pause();cancelEffects();});
