const ACCOUNTS_KEY = "riondecja_accounts_v2";
const SESSION_KEY = "riondecja_current_user_v2";
let authMode = "login";
let currentUser = null;
let currentDisplayName = "";
let saveData = null;

function setAuthMode(mode) {
  SFX.click();
  authMode = mode;
  if(hostedUrl)onlineHint();
  document.getElementById("tabLogin").classList.toggle("active", mode === "login");
  document.getElementById("tabReg").classList.toggle("active", mode === "register");
  document.getElementById("btnAuthSubmit").textContent = mode === "login" ? "ZALOGUJ SIĘ" : "ZAŁÓŻ KONTO";
  document.getElementById("authErr").textContent = "";
}
function loginUser(key, dispName = null, loadedSave = null) {
  guildViewId++;guildState=null;toroTeam=[];guildQuery='';
  const accs = onlineSession ? {} : getAccounts();
  const entry = accs[key];
  if (!loadedSave && !entry) return;
  currentUser = key;
  document.getElementById('navTest').hidden=!canDevelop();
  arenaTeamPick=[];activeSavedSlot=0;collectionTabReset();
  currentDisplayName = dispName || (entry && entry.displayName) || key;
  revision=entry?.revision||0;
  saveData=normalizeSave(loadedSave || entry.save);
  trainingLabel();
  document.getElementById("authPass").value="";
  document.getElementById("authErr").textContent="";
  if(!onlineSession&&entry)localSeasons((players,self,changed)=>{
    if(guildIncome(players,self,Date.now()))changed.add(self);
    if(noteSignIn(self.save,self.save.season.day))changed.add(self);
  });
  if(!onlineSession) sessionStorage.setItem(SESSION_KEY,key);
  document.getElementById("mainHeader").style.display = "flex";
  document.getElementById("userBadge").textContent = `👤 ${currentDisplayName}`;
  updateTopBar();
  if (!saveData.unlockedTrees || saveData.unlockedTrees.length === 0) {
    openStarterPicker(false);
  } else {
    showScreen("campaignScreen");
  }
}
function logout() {
  document.getElementById('training').close();
  guildViewId++;guildState=null;toroTeam=[];guildQuery='';
  document.getElementById('forecast').close();document.getElementById('skillDemo').close();closeArchive();flushAvatar();dragController?.abort();
  clearTimeout(achBannerTimer);document.getElementById("achBanner").classList.remove("show");hideStatusInfo();
  setMusicMode("menu");
  SFX.click();
  if (typeof leavePvpRoom === "function") leavePvpRoom();
  stopBattle();
  currentUser = null;
  currentDisplayName = "";
  saveData = null;
  sessionStorage.removeItem(SESSION_KEY);
  disconnectOnline();
  document.getElementById('navTest').hidden=true;
  if(location.protocol!=='file:')document.getElementById('setupScreen')?.remove();
  revision=0; autoBattle=false;document.getElementById("btnAuto").classList.remove("active");document.getElementById("btnAuto").textContent="Auto · wył.";
  activeArenaOpponent=null;arenaOpponents=[];arenaVersion++;bossVersion++;practiceUpgrades=null;
  conclaveTeam=[];conclaveStage=null;circleTeam=[];circleStage=null;arenaRows=[];bossRows=[];
  fireTeamPick=[]; bossTeamPick=[]; arenaTeamPick=[]; pvpTeamPick=[]; allyPick=[]; enemyPick=[]; activeSavedSlot=0;
  for(const id of ['allyPreset','enemyPreset'])if(document.getElementById(id))document.getElementById(id).value='';
  document.querySelectorAll(".overlay.show").forEach(e=>e.classList.remove("show"));
  document.getElementById("mainNav").style.display="flex";
  document.getElementById("mainHeader").style.display = "none";
  document.getElementById("authUser").value = "";
  document.getElementById("authPass").value = "";
  document.getElementById("authErr").textContent = "";
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  document.getElementById("authScreen").classList.add("active");
  if(hostedUrl)setAuthMode("login");
}
