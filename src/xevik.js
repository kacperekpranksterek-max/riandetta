function getEffectiveHeroStats(h, customUpgrades = null,gear=customUpgrades?{}:saveData?.equipment) {
  const srcUpg = customUpgrades || (saveData && saveData.xevikUpgrades) || {};
  const upg = cleanPoints(srcUpg[h.name]);
  const tpl = getHeroXevikTemplate(h);
  const hpPct = tpl ? tpl.hpPct : 2.5;
  const atkPct = tpl ? tpl.atkPct : 2.5;
  const defPct = tpl ? tpl.defPct : 3.0;
  const initFlat = tpl ? tpl.initFlat : 4;
  const crtPp = tpl ? tpl.crtPp : 2.0;
  const evdPp = tpl ? tpl.evdPp : 2.0;
  const prcPp = tpl ? tpl.prcPp : 2.0;
  const stats={
    hp: Math.round(h.hp * (1 + (upg.hp || 0) * (hpPct / 100))),
    atk: Math.round(h.atk * (1 + (upg.atk || 0) * (atkPct / 100))),
    def: Math.round(h.def * (1 + (upg.def || 0) * (defPct / 100))),
    init: Math.round(h.init + (upg.init || 0) * initFlat),
    crt: Math.min(0.85, (h.crt ?? 0.12) + (upg.crt || 0) * (crtPp / 100)),
    evd: Math.min(ENG.evdCap, (h.evd || 0) + (upg.evd || 0) * (evdPp / 100)),
    prc: Math.min(0.85, (h.prc ?? 0.10) + (upg.prc || 0) * (prcPp / 100))
  };
  if(gear?.mail===h.name){stats.hp=Math.round(stats.hp*1.05);stats.def=Math.round(stats.def*1.05);}
  if(gear?.ring===h.name)stats.ls=(h.ls||0)+BLOOD_RING_PP/100;
  if(gear?.tunic===h.name)stats.evd=Math.min(ENG.evdCap,stats.evd+.05);
  if(gear?.sword===h.name){stats.atk=Math.round(stats.atk*1.05);stats.crt=Math.min(.85,stats.crt+.03);stats.prc=Math.min(.85,stats.prc+.03);}
  return stats;
}
function applyXevikUpgrade(heroName, statKey) {
  if (!saveData?.owned.includes(heroName) || !pointKeys.includes(statKey)) return;
  ensureCalendarData();
  if (!saveData.xevikUpgrades) saveData.xevikUpgrades = {};
  const upg = Object.assign({ hp: 0, atk: 0, def: 0, init: 0, crt: 0, evd: 0, prc: 0 }, saveData.xevikUpgrades[heroName] || {});
  const spent = upg.hp + upg.atk + upg.def + upg.init + upg.crt + upg.evd + upg.prc;
  if ((saveData.items.xevik || 0) <= 0 || spent >= caps.maxTotal || (upg[statKey] || 0) >= caps.perStat) return;
  saveData.items.xevik -= 1;
  upg[statKey] += 1;
  saveData.xevikUpgrades[heroName] = upg;

  const pendingWrite=writeSave("upgrade",{heroName,statKey});
  refreshHeroSheet();
  pendingWrite?.then(()=>refreshHeroSheet());
}

function refundXevikUpgrades(heroName) {
  if (!saveData || !saveData.xevikUpgrades || !saveData.xevikUpgrades[heroName]) return;
  ensureCalendarData();
  const upg = saveData.xevikUpgrades[heroName];
  const total = (upg.hp||0) + (upg.atk||0) + (upg.def||0) + (upg.init||0) + (upg.crt||0) + (upg.evd||0) + (upg.prc||0);
  if (total <= 0) return;
  const resetCost = 20;
  if ((saveData.gold || 0) < resetCost) {
    alert(`Reset Xevików kosztuje ${resetCost} złota!`);
    return;
  }
  saveData.gold -= resetCost;
  saveData.items.xevik = (saveData.items.xevik || 0) + total;
  delete saveData.xevikUpgrades[heroName];
  SFX.click();
  const pendingWrite=writeSave("refund",{heroName});
  refreshHeroSheet();
  pendingWrite?.then(()=>refreshHeroSheet());
}
