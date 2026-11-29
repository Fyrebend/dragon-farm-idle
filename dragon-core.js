// Dragon Keeper prototype core: rules only, shared by the page and test sims.
// Your dragons fight endless monsters stage by stage. Every 5th stage is a timed boss. Tap to help.
// Return to the Nest (prestige) for Dragon Relics, which roll and level ancient artifacts.
const DK = {
  killsPerStage: 10,
  hpBase: 10, hpGrowth: 1.6,        // monster HP = 10 × 1.6^(stage-1)
  bossMult: 8, bossTime: 30,        // boss HP ×8, 30 seconds to beat it
  goldPerHp: 0.1, goldFlat: 2,      // gold per kill = 2 + 10% of the monster's HP (bosses pay ×8 too)
  tapBase: 2, tapShare: 0.03,       // a tap hits for 2 + 3% of your dragons' total damage per second
  rally: { mult: 2, time: 10, cooldown: 60 },   // Rally Roar: all damage ×2 for 10 s, every 60 s
  levelGrowth: 1.075,               // each dragon level costs 7.5% more
  surgeEvery: 10, surgeMult: 1.7,   // every 10 levels a dragon's damage ×1.7 (on top of evolutions)
  evolve: [ { at: 0, name: "Hatchling", mult: 1 }, { at: 25, name: "Wyrmling", mult: 4 },
            { at: 75, name: "Drake", mult: 10 }, { at: 150, name: "Elder", mult: 10 } ],
  dragons: [
    { id: "ember", name: "Ember", el: "fire",  color: "#ff7a45", dps: 1,   unlock: 0,    cost: 5 },
    { id: "brook", name: "Brook", el: "water", color: "#4fb3ff", dps: 12,  unlock: 150,  cost: 60 },
    { id: "gale",  name: "Gale",  el: "wind",  color: "#bfe9ff", dps: 150, unlock: 8000, cost: 800 },
  ],
  nest: { stage: 40, base: 1, perStage: 0.25, pow: 1.6 },   // relics = (stages past 25 × 0.25)^1.6 + 1, from stage 40
  artifacts: [
    { id: "crown",  name: "Ember Crown",       desc: "Ember damage +60%",        per: 0.6 },
    { id: "pearl",  name: "Tidal Pearl",       desc: "Brook damage +60%",        per: 0.6 },
    { id: "feather",name: "Gale Feather",      desc: "Gale damage +60%",         per: 0.6 },
    { id: "egg",    name: "Ancient Egg",       desc: "All dragon damage +25%",   per: 0.25 },
    { id: "gaunt",  name: "Keeper's Gauntlet", desc: "Tap damage +75%",          per: 0.75 },
    { id: "coin",   name: "Hoard Coin",        desc: "Gold +35%",                per: 0.35 },
    { id: "glass",  name: "Hourglass of Ages", desc: "Boss timer +3s",           per: 3 },
    { id: "drum",   name: "War Drum",          desc: "Rally Roar lasts +2s",     per: 2 },
    { id: "bone",   name: "Elder Bone",        desc: "Dragon levels 4% cheaper", per: 0.04 },
    { id: "shard",  name: "Relic Shard",       desc: "Relics from the Nest +15%",per: 0.15 },
  ],
};
DK.monsters = [["Goblin", "👺"], ["Wolf", "🐺"], ["Harpy", "🦅"], ["Troll", "🧌"], ["Wraith", "👻"], ["Golem", "🗿"], ["Basilisk", "🦎"], ["Imp", "😈"]];
DK.bosses = [["Ogre Chief", "👹"], ["Wyvern", "🦇"], ["Lich King", "💀"], ["Frost Giant", "🥶"], ["Kraken", "🐙"], ["Demon Lord", "👿"]];
DK.zones = ["Ashen Foothills", "Emberwood", "Stormcliff Coast", "Frostfang Peaks", "The Sunken Vale", "Obsidian Wastes", "Skyreach Spires", "The Elder Rift"];

function newDK(keep) {
  const s = { gold: 0, stage: 1, kills: 0, hp: 0, best: 1, farming: false, bossT: 0,
    levels: { ember: 1, brook: 0, gale: 0 }, rallyT: 0, rallyCd: 0, time: 0, taps: 0,
    relics: 0, arts: {}, nested: 0, bestEver: 1 };
  if (keep) { s.relics = keep.relics; s.arts = Object.assign({}, keep.arts); s.nested = keep.nested; s.bestEver = keep.bestEver; }
  s.hp = maxHp(s);
  return s;
}

// ----- Artifacts -----
function art(s, id) { return s.arts[id] || 0; }
function artDef(id) { return DK.artifacts.find(a => a.id === id); }
function artBonus(s, id) { return art(s, id) * artDef(id).per; }

// ----- Monsters and stages -----
function isBoss(s) { return s.stage % 5 === 0 && !s.farming; }
function stageHp(stage) { return DK.hpBase * Math.pow(DK.hpGrowth, stage - 1); }
function maxHp(s) { const st = s.farming ? s.stage - 1 : s.stage; return stageHp(Math.max(1, st)) * (isBoss(s) ? DK.bossMult : 1); }
function bossTime(s) { return DK.bossTime + artBonus(s, "glass"); }
function monsterOf(s) {
  if (isBoss(s)) return DK.bosses[Math.floor(s.stage / 5) % DK.bosses.length];
  return DK.monsters[(s.stage * 3 + s.kills) % DK.monsters.length];
}
function zoneName(stage) { return DK.zones[Math.floor((stage - 1) / 25) % DK.zones.length]; }
function monsterGold(s) { return (DK.goldFlat + maxHp(s) * DK.goldPerHp) * (1 + artBonus(s, "coin")); }

// ----- Dragons -----
function dragonDef(id) { return DK.dragons.find(d => d.id === id); }
function evoStage(lv) { let e = 0; DK.evolve.forEach((x, i) => { if (lv >= x.at) e = i; }); return e; }
function evoMult(lv) { let m = 1; DK.evolve.forEach(x => { if (lv >= x.at) m *= x.mult; }); return m * Math.pow(DK.surgeMult, Math.floor(lv / DK.surgeEvery)); }
function dragonDps(s, id) {
  const lv = s.levels[id]; if (!lv) return 0;
  const d = dragonDef(id), own = { ember: "crown", brook: "pearl", gale: "feather" }[id];
  return d.dps * lv * evoMult(lv) * (1 + artBonus(s, own)) * (1 + artBonus(s, "egg"));
}
function rallyMult(s) { return s.rallyT > 0 ? DK.rally.mult : 1; }
function totalDps(s) { return DK.dragons.reduce((a, d) => a + dragonDps(s, d.id), 0) * rallyMult(s); }
function tapDamage(s) { return (DK.tapBase + DK.tapShare * totalDps(s) / rallyMult(s)) * (1 + artBonus(s, "gaunt")) * rallyMult(s); }
function levelCost(s, id, n) {
  const d = dragonDef(id), lv = s.levels[id], disc = Math.pow(1 - DK.artifacts.find(a => a.id === "bone").per, art(s, "bone"));
  if (!lv) return d.unlock;
  let c = 0; for (let i = 0; i < (n || 1); i++) c += d.cost * Math.pow(DK.levelGrowth, lv + i - 1) * disc;
  return c;
}
function maxAffordable(s, id) {
  if (!s.levels[id]) return s.gold >= levelCost(s, id) ? 1 : 0;
  let n = 0, c = 0; while (n < 1000) { const next = levelCost(s, id, n + 1); if (next > s.gold) break; c = next; n++; } return n;
}
function levelUp(s, id, n) {
  n = n || 1;
  if (!s.levels[id]) { const c = levelCost(s, id); if (s.gold < c) return false; s.gold -= c; s.levels[id] = 1; return true; }
  const c = levelCost(s, id, n); if (s.gold < c) return false;
  const before = evoStage(s.levels[id]);
  s.gold -= c; s.levels[id] += n;
  if (evoStage(s.levels[id]) > before) s.evolved = { id, name: DK.evolve[evoStage(s.levels[id])].name };
  return true;
}

// ----- Fighting -----
function dealDamage(s, dmg) {
  s.hp -= dmg;
  while (s.hp <= 0) {
    const g = monsterGold(s); s.gold += g;
    if (isBoss(s)) { s.stage++; s.kills = 0; s.bossT = 0; s.bossWon = true; }
    else if (!s.farming) { s.kills++; if (s.kills >= DK.killsPerStage) { s.stage++; s.kills = 0; s.bossT = 0; } }
    s.best = Math.max(s.best, s.stage); s.bestEver = Math.max(s.bestEver, s.stage);
    const over = -s.hp; s.hp = maxHp(s); s.hp -= over * 0;   // overkill does not carry over
    if (s.hp > 0) break;
  }
}
function tap(s) { s.taps++; dealDamage(s, tapDamage(s)); }
function rally(s) { if (s.rallyCd > 0) return false; s.rallyT = DK.rally.time + artBonus(s, "drum"); s.rallyCd = DK.rally.cooldown; return true; }
function fightBoss(s) { if (!s.farming) return; s.farming = false; s.bossT = 0; s.hp = maxHp(s); }

function stepDK(s, dt) {
  s.time += dt;
  if (s.rallyT > 0) s.rallyT = Math.max(0, s.rallyT - dt);
  if (s.rallyCd > 0) s.rallyCd = Math.max(0, s.rallyCd - dt);
  dealDamage(s, totalDps(s) * dt);
  if (isBoss(s)) {
    s.bossT += dt;
    if (s.bossT >= bossTime(s)) {   // boss escaped: farm the stage before it until you try again
      s.farming = true; s.bossT = 0; s.hp = maxHp(s); s.bossLost = true;
      if (s.autoBoss) s.retryAt = s.time + 30;
    }
  }
  if (s.farming && s.autoBoss && s.retryAt && s.time >= s.retryAt) { s.retryAt = 0; fightBoss(s); }
}

// ----- Return to the Nest (prestige) -----
function canNest(s) { return s.best >= DK.nest.stage; }
function relicsFor(s) {
  if (!canNest(s)) return 0;
  return Math.floor(Math.pow((s.best - 25) * DK.nest.perStage, DK.nest.pow) * (1 + artBonus(s, "shard")) + DK.nest.base);
}
function returnToNest(s) {
  if (!canNest(s)) return null;
  const n = newDK({ relics: s.relics + relicsFor(s), arts: s.arts, nested: s.nested + 1, bestEver: s.bestEver });
  n.autoBoss = s.autoBoss;
  return n;
}
function ownedArts(s) { return DK.artifacts.filter(a => art(s, a.id) > 0); }
function rollCost(s) { const n = ownedArts(s).length; return n >= DK.artifacts.length ? Infinity : Math.ceil(Math.pow(1.6, n)); }
function rollArtifact(s, rng) {
  const c = rollCost(s); if (s.relics < c) return null;
  const pool = DK.artifacts.filter(a => !art(s, a.id));
  const a = pool[Math.floor((rng || Math.random)() * pool.length)];
  s.relics -= c; s.arts[a.id] = 1;
  return a;
}
function artUpCost(s, id) { return Math.ceil(Math.pow(1.5, art(s, id))); }
function artUp(s, id) { if (!art(s, id)) return false; const c = artUpCost(s, id); if (s.relics < c) return false; s.relics -= c; s.arts[id]++; return true; }

if (typeof module !== "undefined") module.exports = { DK, monsterOf, newDK, art, artDef, artBonus, isBoss, stageHp, maxHp, bossTime, zoneName, monsterGold,
  dragonDef, evoStage, evoMult, dragonDps, totalDps, tapDamage, levelCost, maxAffordable, levelUp, dealDamage, tap, rally, fightBoss, stepDK,
  canNest, relicsFor, returnToNest, ownedArts, rollCost, rollArtifact, artUpCost, artUp };
