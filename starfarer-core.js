// Starfarer prototype core: rules only, shared by the page and test sims.
// Design ships on a module grid, send them into the sector, answer mid-run signals, spend the loot.
const SF = {
  modules: {
    engine:  { name: "Engine",    icon: "🔥", color: "#ff8a3d", cost: { metal: 30 },               desc: "Speed. +50% next to a Fuel tank (one is enough)" },
    fuel:    { name: "Fuel tank", icon: "⛽", color: "#f2c75c", cost: { metal: 23 },               desc: "Range: reach farther zones. +20% for each Fuel tank next to it (stacks)" },
    drill:   { name: "Drill",     icon: "⛏", color: "#d0b080", cost: { metal: 38 },               desc: "Harvests faster. +25% next to a Cargo bay (one is enough)" },
    cargo:   { name: "Cargo bay", icon: "📦", color: "#a07850", cost: { metal: 23 },               desc: "Hold size: the ship harvests until it is full. +20% for each Cargo bay next to it (stacks)" },
    scanner: { name: "Scanner",   icon: "📡", color: "#7cc4ff", cost: { metal: 15, exotic: 8 },    desc: "Better odds of rare materials, finds new zones, better signal odds. +50% next to a Lab (one is enough)" },
    shield:  { name: "Shield",    icon: "🛡", color: "#62d394", cost: { metal: 30, exotic: 8 },    desc: "Keeps harvesting at full speed in dangerous zones, better storm odds. +40% next to a Reactor (one is enough; on top of the Reactor's own boost)" },
    lab:     { name: "Lab",       icon: "🧪", color: "#c792ff", cost: { metal: 15, exotic: 15 },   desc: "Collects research data while harvesting (much more at anomalies). +50% next to a Scanner (one is enough)" },
    anchor:  { name: "Gravity anchor", icon: "⚓", color: "#9a8cff", cost: { metal: 80, exotic: 40 }, desc: "Black hole dives: +2.5 protection each. +30% next to a Shield (one is enough)", bh: true },
    pod:     { name: "Escape pod", icon: "🛟", color: "#ffb36b", cost: { metal: 60, exotic: 20 }, desc: "If a dive destroys the ship, the modules next to the pod survive (one is enough per spot)", bh: true },
    reactor: { name: "Reactor",   icon: "⚛", color: "#ff5d8f", cost: { metal: 60, exotic: 30 },   desc: "Every module next to it works 30% better (stacks: a module between two Reactors gets +60%)", research: "reactor" },
  },
  zoneTypes: {
    asteroid: { name: "Asteroid field", icon: "⛏", color: "#c9a26b", special: "exotic", odds: 0.03, rate: 1.4, danger: 0, oddsStep: 0.04 },   // far asteroids stay mostly metal
    nebula:   { name: "Nebula",         icon: "✨", color: "#b08cff", special: "exotic", odds: 0.25, rate: 1.0, danger: 1 },
    anomaly:  { name: "Anomaly",        icon: "🧬", color: "#62e0d0", special: "exotic", odds: 0.10, rate: 0.9, danger: 1, labBoost: 3, rareBoost: 1.4 },   // the lab zone: labs collect data much faster here
    rad:      { name: "Radiation belt", icon: "☢", color: "#ff7a5c", special: "exotic", odds: 0.45, rate: 1.0, danger: 2, rareBoost: 1.3, isotopes: 0.004 },   // rare isotopes (black hole prep) and better rare-find odds
  },
  flyTime: 14,                    // each way: 14 s × distance ÷ speed
  rateFalloff: 0.95,              // harvest rate × this per distance step (above 1 = far zones are richer to harvest)
  distDanger: [0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6],   // extra danger by distance (index = distance): the outer rings need shields
  rings: 14, blackHoleD: 15, teaserD: 10,   // zones out to ring 14; the black hole sits beyond at 15 and is detected when a ship reaches ring 10
  oddsStep: 0.09,                 // ...but each step adds 9% to the odds of the zone's special material
  specialGrade: 0.25,             // exotic and data units (and lab data) are worth +30% per step too
  metalGrade: 0.65,               // ...and richer ore: each metal unit is worth +80% per step (1, 1.8, 2.6, 3.4...), so better ships mine farther out
  baseHarvest: 0.25,              // units per second with no drill (the ship's own tractor beam)
  drillHarvest: 0.4,              // units per second per point of drill (harvesting is deliberately unhurried; drills matter)
  hulls: [ { size: 4, cost: null }, { size: 5, cost: { metal: 400, exotic: 120, data: 50 } }, { size: 6, cost: { metal: 2400, exotic: 800, data: 320 } } ],
  secondShip: { metal: 720, exotic: 200 },
  research: {
    reactor: { name: "Reactor design",   cost: 80, desc: "Unlocks the Reactor module" },
    warp:    { name: "Warp tuning",      cost: 250, desc: "All ships 25% faster" },
    holds:   { name: "Compressed holds", cost: 200, desc: "Cargo bays carry 50% more" },
    charts:  { name: "Deep charts",      cost: 120, desc: "Reveals two distant zones" },
    labeff:  { name: "Lab efficiency",   cost: 180, desc: "Labs collect 30% more data" },
    refining:{ name: "Advanced refining", cost: 300, desc: "+1 refinery reach (refines ore from one more ring out)" },
    fragments:{ name: "Fragment analysis", cost: 400, desc: "Rare finds 15% more often" },
    longrange:{ name: "Long-range nav",   cost: 260, desc: "+1 range on every ship" },
    signals: { name: "Signal analysis",  cost: 160, desc: "+15% success on every signal gamble" },
  },
  signalChance: 0.65, signalWindow: 15, signalMinRun: 45,   // signals only on trips of 45 s or more, and the ship keeps flying while you decide
  // ----- Rare finds: at most one per trip. Rolls a blueprint fragment, a star chart or a relic -----
  // every unit harvested gets its own tiny roll: bigger holds = more rolls, scanners raise the odds of each roll
  discoverUnit: 0.014,            // chance per unit harvested to spot a hidden zone (× 1 + 0.5 per Scan): big holds explore more, tiny holds can't farm it
  rare: { unit: 0.00065, perScan: 0.6, perDist: 0.25, weights: { bp: 62, chart: 30, relic: 8 } },
  tierMult: [1, 1.5, 2.2],           // Mk I / II / III strength
  tierFrags: { 2: 3, 3: 5 },         // fragments needed to unlock Mk II / Mk III
  tierMinDist: { 2: 2, 3: 4 },       // "home" distance for each tier's fragments: full odds there, a bit better farther out, much worse closer in
  tierKeep: { 2: 0.5, 3: 0.2 },      // share of blueprint rolls that become a fragment at the home distance (Mk III is rarer)
  chartRuns: 5,
  relics: {
    drillbit:  { name: "Ancient Drill Bit", icon: "🔩", desc: "+10% harvest speed at asteroid fields" },
    lens:      { name: "Nebula Lens",       icon: "🔮", desc: "+5% exotic odds in nebulae" },
    navigator: { name: "Old Navigator",     icon: "🧭", desc: "Flights 10% shorter" },
    coil:      { name: "Ion Coil",          icon: "🌀", desc: "+5% harvest speed everywhere" },
    compass:   { name: "Void Compass",      icon: "🛰", desc: "+15% chance to discover new zones" },
    idol:      { name: "Lucky Idol",        icon: "🗿", desc: "+5% success on signal gambles" },
    crate:     { name: "Bottomless Crate",  icon: "🎁", desc: "+10% cargo space" },
    prism:     { name: "Data Prism",        icon: "💠", desc: "Labs collect 25% more data" },
    plating:   { name: "Old Plating",       icon: "🪖", desc: "+0.5 shield on every ship" },
    core:      { name: "Star Core",         icon: "🌟", desc: "Reactors boost neighbours 35% instead of 30%" },
    tornmap:   { name: "Torn Map",          icon: "📜", desc: "Rare finds 10% more often" },
    ember:     { name: "Rad Ember",         icon: "🔥", desc: "+10% harvest speed in radiation belts" },
  },
};
SF.zoneNames = ["Kestrel", "Ophir", "Vanta", "Mire", "Halcyon", "Tethys", "Corvid", "Zenith", "Umbra", "Lyra", "Pyxis", "Draco", "Nadir", "Cinder", "Aster",
  "Vesper", "Talon", "Morrow", "Selene", "Quill", "Rook", "Ember", "Solace", "Thorne", "Wraith", "Icarus", "Juno", "Kepler", "Lumen", "Obsidian", "Perigee", "Ravel", "Sable", "Tycho", "Vega", "Wyrm", "Xenon", "Ymir", "Zephyr", "Orrery"];
SF.shipNames = ["Wayfarer", "Lantern"];

// ----- Random numbers that can be seeded (so the sector is the same every load) -----
function seeded(seed) { let x = seed % 2147483647; if (x <= 0) x += 2147483646; return () => (x = x * 16807 % 2147483647) / 2147483647; }

// ----- The sector -----
// Ring layout: ring 1 = asteroid + nebula, ring 2 = asteroid + nebula + anomaly. From ring 3 on, the type missing from the ring
// before is guaranteed and the rest are random (no repeats), so no zone type is ever missing for more than one ring in a row.
function ringTypes(r, d, zones) {
  if (d === 1) return ["asteroid", "nebula"];
  if (d === 2) return ["asteroid", "nebula", "anomaly"];
  const all = Object.keys(SF.zoneTypes), prev = zones.filter(q => q.d === d - 1 && !q.chart).map(q => q.type), out = all.filter(x => !prev.includes(x));
  const w = { asteroid: 3, nebula: 3, anomaly: 2, rad: Math.min(5, d - 1) };   // dangerous types get more common farther out
  while (out.length < 3) { const left = all.filter(x => !out.includes(x)), tw = left.reduce((m, x) => m + w[x], 0); let roll = r() * tw, pick = left[0];
    for (const x of left) { if ((roll -= w[x]) < 0) { pick = x; break; } } out.push(pick); }
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }   // shuffle positions
  return out.slice(0, 3);
}
function makeRing(r, d, zones) {
  const tys = ringTypes(r, d, zones), n = tys.length, start = r() * Math.PI * 2;   // spread each ring's zones evenly so they never overlap
  for (let k = 0; k < n; k++) {
    const ang = start + k * (Math.PI * 2 / n) + (r() - 0.5) * 0.6;
    zones.push({ id: zones.length, d, type: tys[k], name: SF.zoneNames[zones.length % SF.zoneNames.length] + " " + ["I", "II", "III", "IV"][Math.floor(r() * 4)],
      x: Math.cos(ang) * d, y: Math.sin(ang) * d, rich: 0.92 + r() * 0.16, known: d === 1 });   // small, hidden variety between zones
  }
}
function makeSector(seed) {
  const r = seeded(seed), zones = [];
  for (let d = 1; d <= SF.rings; d++) makeRing(r, d, zones);
  zones.find(z => z.d === 2).known = true;
  return zones;
}
function extendSector(s) {   // older saves had 7 rings: add the outer rings (hidden until discovered)
  const have = Math.max(...s.zones.filter(z => !z.chart).map(z => z.d)); if (have >= SF.rings) return false;
  const r = seeded(s.seed * 7 + 3); for (let d = have + 1; d <= SF.rings; d++) makeRing(r, d, s.zones);
  return true;
}
function fixRingRule(s) {   // bring an older sector in line with the ring layout rule, changing only zones you haven't discovered
  const all = Object.keys(SF.zoneTypes), busy = new Set(s.ships.filter(sh => sh.run).map(sh => sh.run.zone)), r = seeded(s.seed * 13 + 1);
  const ring = d => s.zones.filter(z => z.d === d && !z.chart);
  if (!ring(2).some(z => z.type === "anomaly")) {   // ring 2 should offer a lab zone
    const free = ring(2).find(z => !z.known && !busy.has(z.id) && ring(2).filter(q => q.type === z.type).length > 1);   // only reuse a duplicate
    if (free) free.type = "anomaly";
    else { const a = r() * Math.PI * 2; s.zones.push({ id: s.zones.length, d: 2, type: "anomaly", name: SF.zoneNames[s.zones.length % SF.zoneNames.length] + " II", x: Math.cos(a) * 2, y: Math.sin(a) * 2, rich: 0.92 + r() * 0.16, known: false }); }
  }
  for (let d = 3; d <= SF.rings; d++) {
    const prevTypes = ring(d - 1).map(z => z.type), zs = ring(d);
    for (const need of all.filter(x => !prevTypes.includes(x))) {
      if (zs.some(z => z.type === need)) continue;
      const counts = {}; zs.forEach(z => counts[z.type] = (counts[z.type] || 0) + 1);
      const swap = zs.find(z => !z.known && !busy.has(z.id) && (counts[z.type] > 1 || prevTypes.includes(z.type))) || zs.find(z => !z.known && !busy.has(z.id));
      if (swap) swap.type = need;
    }
  }
  fixRingDuplicates(s);
}
function fixRingDuplicates(s) {   // older sectors could repeat a zone type within a ring: re-type the repeats (not a zone a ship is working)
  const types = Object.keys(SF.zoneTypes), busy = new Set(s.ships.filter(sh => sh.run).map(sh => sh.run.zone)); let changed = 0;
  for (let d = 1; d <= SF.rings; d++) {
    const ring = s.zones.filter(z => z.d === d && !z.chart), seen = new Set();
    ring.sort((a, b) => (busy.has(b.id) ? 1 : 0) - (busy.has(a.id) ? 1 : 0) || (b.visited ? 1 : 0) - (a.visited ? 1 : 0));   // keep busy and visited zones as they are
    for (const z of ring) {
      if (!seen.has(z.type)) { seen.add(z.type); continue; }
      const free = types.filter(x => !seen.has(x) && !ring.some(q => q !== z && q.type === x)); if (!free.length || busy.has(z.id)) continue;
      z.type = free[(z.id * 7) % free.length]; seen.add(z.type); changed++;
    }
  }
  return changed;
}
function newBlackHole(seed) { const a = seeded(seed * 11 + 5)() * Math.PI * 2; return { d: SF.blackHoleD, x: Math.cos(a) * SF.blackHoleD, y: Math.sin(a) * SF.blackHoleD, known: false, name: "Black hole" }; }
function newSF() {
  const s = { metal: 30, exotic: 0, data: 0, time: 0, seed: 1 + Math.floor(Math.random() * 1e6), ships: [], inv: {}, research: {}, failStreak: 0, log: [], bp: {}, relics: {}, chart: null, loadouts: [], base: null, iso: 0, matter: 0, perks: {}, sector: 1 };
  s.base = newBase(); s.blackHole = newBlackHole(s.seed);
  s.zones = makeSector(s.seed);
  s.ships.push(newShip(0));
  // starter layout: engine + fuel side by side, a scanner, two cargo bays together
  const g = s.ships[0].grid;
  g[0] = "engine"; g[1] = "fuel"; g[4] = "cargo"; g[5] = "cargo"; g[6] = "drill"; g[2] = "scanner";
  return s;
}
function newShip(i) { const size = SF.hulls[0].size; return { name: SF.shipNames[i] || "Ship " + (i + 1), hull: 0, grid: Array(size * size).fill(null), run: null, repeat: false, last: null }; }
function gridSize(ship) { return SF.hulls[ship.hull].size; }

// ----- Module tiers: grid/storage entries are "drill" (Mk I), "drill:2" (Mk II), "drill:3" (Mk III) -----
function baseOf(m) { return m ? m.split(":")[0] : m; }
function tierOf(m) { return m && m.includes(":") ? +m.split(":")[1] : 1; }
function modKey(base, tier) { return tier > 1 ? base + ":" + tier : base; }
function modDef(m) { return SF.modules[baseOf(m)]; }
function bpTier(s, base) { return (s.bp[base] && s.bp[base].tier) || 1; }   // best tier you can build
function tierCost(base, tier) {
  const c = SF.modules[base].cost;
  if (tier === 1) return Object.assign({}, c);
  // upgrades lean on exotic (metal is the easy resource): more exotic for pricier modules
  if (tier === 2) return { metal: c.metal * 3, exotic: (c.exotic || 0) * 3 + 25 + Math.round(c.metal * 0.6) };
  return { metal: c.metal * 8, exotic: (c.exotic || 0) * 8 + 60 + Math.round(c.metal * 2), data: 40, iso: 3 };   // Mk III needs a few isotopes (radiation belts)
}
// Buying more of the same module gets pricier: the first two (per ship) cost the base price, then each copy is 60% more than the last
SF.costRamp = 1.6; SF.freeCopies = 2;
function ownedCount(s, base) { let n = storedCount(s, base); for (const sh of s.ships) for (const m of sh.grid) if (baseOf(m) === base) n++; return n; }
function buyCost(s, base, extra) {
  base = baseOf(base); const per = (ownedCount(s, base) + (extra || 0)) / Math.max(1, s.ships.length);
  const mult = per < SF.freeCopies ? 1 : Math.pow(SF.costRamp, Math.floor(per) - SF.freeCopies + 1), c = tierCost(base, bpTier(s, base)), out = {};
  for (const k in c) out[k] = k === "iso" ? c[k] : Math.round(c[k] * mult * workshopDiscount(s));   // isotopes stay flat
  return out;
}
function upgradeCost(base, tier) {   // pay the difference to lift a placed module one tier
  const a = tierCost(base, tier), b = tierCost(base, tier + 1), out = {};
  for (const k in b) { const d = b[k] - (a[k] || 0); if (d > 0) out[k] = d; }
  return out;
}
function storedCount(s, base) { return [1, 2, 3].reduce((n, t) => n + (s.inv[modKey(base, t)] || 0), 0); }
function bestStored(s, base) { for (let t = 3; t >= 1; t--) if ((s.inv[modKey(base, t)] || 0) > 0) return modKey(base, t); return null; }
function relic(s, id) { return !!(s.relics && s.relics[id]); }

// ----- Ship stats from the grid (adjacency matters) -----
function neighbors(ship, i) {
  const n = gridSize(ship), x = i % n, y = Math.floor(i / n), out = [];
  if (x > 0) out.push(i - 1); if (x < n - 1) out.push(i + 1); if (y > 0) out.push(i - n); if (y < n - 1) out.push(i + n);
  return out;
}
function shipStats(s, ship) {
  const st = { speed: 1, range: 1, cargo: 0, scan: 0, shield: 0, lab: 0, drill: 0, anchor: 0 };
  ship.grid.forEach((cell, i) => {
    if (!cell) return;
    const m = baseOf(cell), tm = SF.tierMult[tierOf(cell) - 1];
    const nb = neighbors(ship, i).map(j => baseOf(ship.grid[j]));
    const has = t => nb.includes(t), count = t => nb.filter(x => x === t).length;
    const boost = (1 + (relic(s, "core") ? 0.35 : 0.3) * count("reactor")) * tm;
    if (m === "engine") st.speed += 0.5 * (has("fuel") ? 1.5 : 1) * boost;
    if (m === "fuel") st.range += 1 * (1 + 0.2 * count("fuel")) * boost;   // like cargo bays: tanks boost each other (engines do not boost tanks)
    if (m === "cargo") st.cargo += 10 * (1 + 0.2 * count("cargo")) * boost * (s.research.holds ? 1.5 : 1);
    if (m === "scanner") st.scan += 1 * (has("lab") ? 1.5 : 1) * boost;
    if (m === "shield") st.shield += 1 * (has("reactor") ? 1.4 : 1) * boost;
    if (m === "lab") st.lab += 1 * (has("scanner") ? 1.5 : 1) * boost;
    if (m === "drill") st.drill += 1 * (has("cargo") ? 1.25 : 1) * boost;
    if (m === "anchor") st.anchor += 1 * (has("shield") ? 1.3 : 1) * boost;
  });
  if (s.research.warp) st.speed *= 1.25;
  if (s.research.longrange) st.range += 1;
  if (relic(s, "crate")) st.cargo *= 1.1;
  if (relic(s, "plating")) st.shield += 0.5;
  return st;
}
function canReach(s, ship, z) { return z.known && z.d <= Math.floor(shipStats(s, ship).range + 1e-9); }
// ----- Harvesting: fly out, harvest until the hold is full, fly back -----
function flyTime(s, ship, z) { return SF.flyTime * z.d / shipStats(s, ship).speed * (relic(s, "navigator") ? 0.9 : 1); }
function harvestRate(s, ship, z) {   // units per second
  const st = shipStats(s, ship), T = SF.zoneTypes[z.type];
  const danger = Math.max(0.25, 1 - 0.3 * Math.max(0, zoneDanger(z) - st.shield));
  const rel = (relic(s, "coil") ? 1.05 : 1) * (relic(s, "drillbit") && z.type === "asteroid" ? 1.1 : 1) * (relic(s, "ember") && z.type === "rad" ? 1.1 : 1);
  return (SF.baseHarvest + SF.drillHarvest * st.drill) * T.rate * Math.pow(SF.rateFalloff, z.d - 1) * z.rich * danger * rel;
}
function zoneDanger(z) { return SF.zoneTypes[z.type].danger + (SF.distDanger[z.d] || 0); }
// far-zone refining: a modest bonus per distance step, strengthened by each Mothership refinery level
// refinery reach: ore is refined by distance, but only out to the refinery's reach (level 0 = distance 2, +1 ring per level)
function refineReach(s) { return 2 + (s && s.base ? s.base.refinery : 0) + (s && s.research && s.research.refining ? 1 : 0); }
function gradeDist(z, s) { return Math.min(z.d, refineReach(s)); }
function oreGrade(z, s) { return (1 + SF.metalGrade * (gradeDist(z, s) - 1)) * (s ? sectorBonus(s) : 1); }
function specialGrade(z, s) { return (1 + SF.specialGrade * (gradeDist(z, s) - 1)) * (s ? sectorBonus(s) : 1); }
SF.oddsCap = { asteroid: 0.25, nebula: 0.6, anomaly: 0.3, rad: 0.75 };   // most special material a zone type gives before scanners (asteroids stay mostly metal)
function specialOdds(s, ship, z) {   // chance each unit is the zone's special material instead of metal
  const st = shipStats(s, ship), T = SF.zoneTypes[z.type];
  // the zone's own share grows with distance up to a ceiling per type; scanners add a little, tapering off (max +10%)
  const base = Math.min(SF.oddsCap[z.type] || 0.85, T.odds + (T.oddsStep != null ? T.oddsStep : SF.oddsStep) * (z.d - 1));
  const scanBonus = 0.1 * (1 - Math.exp(-st.scan / 3));
  return Math.min(0.9, base + scanBonus + (z.bonusOdds || 0) + (relic(s, "lens") && z.type === "nebula" ? 0.05 : 0));
}
SF.labRate = 0.09;   // data per second per point of Lab while harvesting (more at anomalies); data is a slow byproduct, not cargo
function labData(s, st, z) { return st.lab * SF.labRate * (SF.zoneTypes[z.type].labBoost || 1) * (relic(s, "prism") ? 1.25 : 1) * (s.research.labeff ? 1.3 : 1); }
function rareChance(s, st, z) {   // chance per unit harvested
  const R = SF.rare;
  return R.unit * (1 + R.perScan * st.scan) * (1 + R.perDist * (z.d - 1)) * (z.chart ? 1.6 : 1) * (relic(s, "tornmap") ? 1.1 : 1) * (SF.zoneTypes[z.type].rareBoost || 1) * (s.research.fragments ? 1.15 : 1);
}
function dangerSlow(s, ship, z) { const st = shipStats(s, ship); return Math.max(0, zoneDanger(z) - st.shield); }
function runTime(s, ship, z) { return 2 * flyTime(s, ship, z) + shipStats(s, ship).cargo / harvestRate(s, ship, z); }
// expected haul for one trip (also used to preview a zone)
function zoneLoot(s, ship, z) {
  const st = shipStats(s, ship), T = SF.zoneTypes[z.type], p = specialOdds(s, ship, z), cap = st.cargo;
  const out = { metal: cap * (1 - p) * oreGrade(z, s), exotic: 0, data: 0 };
  out[T.special] += cap * p * specialGrade(z, s);
  out.data += labData(s, st, z) * (cap / harvestRate(s, ship, z));
  out.rate = harvestRate(s, ship, z); out.odds = p; out.slow = dangerSlow(s, ship, z);
  out.fly = flyTime(s, ship, z); out.harvest = cap / out.rate;
  return out;
}

// ----- Launching and running -----
function launch(s, ship, z, rng) {
  if (ship.run || !canReach(s, ship, z)) return false;
  rng = rng || Math.random;
  const fly = flyTime(s, ship, z), harvest = shipStats(s, ship).cargo / harvestRate(s, ship, z);
  ship.run = { zone: z.id, phase: "out", t: 0, fly, load: { metal: 0, exotic: 0, data: 0 }, finds: [], filled: 0, used: 0,
    signalAt: harvest >= 20 && rng() < SF.signalChance ? harvest * (0.15 + rng() * 0.4) : null, signal: null, signalDone: false, mult: { rate: 1 } };
  ship.sigResult = null;
  return true;
}
function loadTotal(run) { return run.used != null ? run.used : run.load.metal + run.load.exotic + (run.filled || 0); }   // hold space used in units (lab data is extra and takes no space)
function recall(s, ship) {   // head home now with whatever is aboard
  const run = ship.run; if (!run || run.phase === "back") return false;
  if (run.dive) { run.backT = run.phase === "out" ? run.t : run.fly; run.phase = "back"; run.t = 0; return true; }   // abort: safe, no matter
  if (run.signal) run.signal = null, run.signalDone = true;
  run.backT = run.phase === "out" ? run.t : run.fly; run.phase = "back"; run.t = 0; return true;
}
// overall progress 0..1 for the bar (harvest counts by how full the hold is)
function runProgress(s, ship) {
  const r = ship.run; if (!r) return 0;
  if (r.phase === "out") return 0.2 * r.t / r.fly;
  if (r.phase === "harvest") return 0.2 + 0.6 * Math.min(1, loadTotal(r) / shipStats(s, ship).cargo);
  return 0.8 + 0.2 * Math.min(1, r.t / (r.backT || r.fly));
}
function timeLeft(s, ship) {
  const r = ship.run; if (!r) return 0;
  if (r.dive) return r.phase === "out" ? r.fly - r.t + r.dur + r.fly : r.phase === "dive" ? r.dur - r.t + r.fly : Math.max(0, (r.backT || r.fly) - r.t);
  const z = s.zones[r.zone], cap = shipStats(s, ship).cargo;
  if (r.phase === "out") return r.fly - r.t + cap / (harvestRate(s, ship, z) * r.mult.rate) + r.fly;
  if (r.phase === "harvest") return Math.max(0, cap - loadTotal(r)) / (harvestRate(s, ship, z) * r.mult.rate) + r.fly;
  return Math.max(0, (r.backT || r.fly) - r.t);
}

// ----- Black hole dives: pick a depth, pay isotopes, risk shown up front; success brings back singularity matter 🌌 -----
SF.dive = { maxDepth: 5, iso: d => 2 * d, time: d => 15 + 10 * d, danger: d => 5 + 5 * d, matter: d => Math.round(3 * Math.pow(d, 1.6)) };
function diveProtection(s, ship) { const st = shipStats(s, ship); return st.shield + 2.5 * st.anchor; }
function diveOdds(s, ship, depth) {   // chance the dive fails, and how much of a failure is total loss (the rest are hull breaches)
  const D = SF.dive.danger(depth), P = diveProtection(s, ship), gap = Math.max(0, D - P);
  const fail = Math.min(0.9, 0.04 + 0.07 * gap), destroyShare = Math.min(0.6, 1.2 * gap / D);
  return { fail, destroy: fail * destroyShare, breach: fail * (1 - destroyShare), danger: D, protection: P };
}
function canDive(s, ship, depth) {
  const bh = s.blackHole; if (!bh || !bh.known || ship.run) return false;
  return shipStats(s, ship).range + 1e-9 >= bh.d && (s.iso || 0) >= SF.dive.iso(depth);
}
function launchDive(s, ship, depth) {
  if (!canDive(s, ship, depth)) return false;
  s.iso -= SF.dive.iso(depth);
  const fly = SF.flyTime * s.blackHole.d / shipStats(s, ship).speed * (relic(s, "navigator") ? 0.9 : 1);
  ship.run = { dive: true, depth, phase: "out", t: 0, fly, dur: SF.dive.time(depth), load: { metal: 0, exotic: 0, data: 0 }, finds: [], used: 0, mult: { rate: 1 } };
  if (ship.repeat) setRepeat(s, ship, false);   // dives are never repeated automatically
  return true;
}
function runZone(s, run) { return run.dive ? s.blackHole : s.zones[run.zone]; }
function loseModules(ship, keep, count, rng) {   // remove modules (gone for good) except protected slots; returns the names lost
  const idx = ship.grid.map((m, i) => i).filter(i => ship.grid[i] && !keep.has(i)), lost = [];
  for (let k = 0; k < count && idx.length; k++) { const i = idx.splice(Math.floor(rng() * idx.length), 1)[0]; lost.push(ship.grid[i]); ship.grid[i] = null; }
  return lost;
}
function finishDive(s, ship, rng) {
  const run = ship.run, out = { depth: run.depth };
  if (!run.dove) out.kind = "aborted";
  else {
    const o = run.outcome; out.kind = o;
    if (o === "success") { out.matter = SF.dive.matter(run.depth); s.matter = (s.matter || 0) + out.matter; s.dives = (s.dives || 0) + 1; }
    if (o === "breach") out.lost = loseModules(ship, podSafe(ship), 1 + Math.floor(rng() * 3), rng);
    if (o === "destroy") { const keep = podSafe(ship); out.saved = [...keep].filter(i => ship.grid[i]).map(i => ship.grid[i]); out.lost = loseModules(ship, keep, 999, rng); }
  }
  ship.last = { zone: "Black hole", dive: out, got: { metal: 0, exotic: 0, data: 0 }, found: [], finds: [] };
  ship.run = null; s.justReturned = (s.justReturned || []).concat([ship.name]);
}
function podSafe(ship) {   // modules next to an escape pod (and the pod itself) survive
  const keep = new Set();
  ship.grid.forEach((m, i) => { if (baseOf(m) === "pod") { keep.add(i); neighbors(ship, i).forEach(j => keep.add(j)); } });
  return keep;
}
function stepDive(s, ship, dt, rng) {
  const run = ship.run; run.t += dt;
  if (run.phase === "out") { if (run.t >= run.fly) { run.phase = "dive"; run.t = 0; } return; }
  if (run.phase === "dive") {
    if (run.t >= run.dur) {   // the dive resolves at the bottom
      const o = diveOdds(s, ship, run.depth), r = rng();
      run.outcome = r < o.destroy ? "destroy" : r < o.fail ? "breach" : "success"; run.dove = true;
      run.phase = "back"; run.t = 0; run.backT = run.fly;
    }
    return;
  }
  if (run.t >= (run.backT || run.fly)) finishDive(s, ship, rng);
}

// ----- Wormhole: spend singularity matter on permanent upgrades, then reset into a new, richer sector -----
SF.wormholeCost = 15;   // matter needed to open a wormhole (on top of anything spent on upgrades)
SF.perks = {
  veteran:  { name: "Veteran crew",     icon: "🎖", max: 2, cost: l => 15 + 25 * l, desc: l => `Starting modules begin at Mk ${["II", "III"][l]}` },
  refinery: { name: "Pre-built refinery", icon: "🔥", max: 3, cost: l => 10 + 10 * l, desc: l => `Start each sector with refinery level ${l + 1}` },
  drydock:  { name: "Pre-built drydock", icon: "🏗", max: 1, cost: () => 20, desc: () => "Start each sector with 5×5 hulls" },
  ore:      { name: "Deep veins",       icon: "⛏", max: 5, cost: l => 8 + 8 * l, desc: l => `Refined ore +${8 * (l + 1)}% everywhere` },
  isotopes: { name: "Isotope sense",    icon: "☢", max: 3, cost: l => 6 + 6 * l, desc: l => `+${25 * (l + 1)}% isotopes in radiation belts` },
  stash:    { name: "Supply stash",     icon: "📦", max: 3, cost: l => 5 + 5 * l, desc: l => `Start each sector with ${[300, 1200, 4000][l]} ⛏ and ${[60, 250, 800][l]} ✨` },
};
function perk(s, k) { return (s.perks && s.perks[k]) || 0; }
function perkCost(s, k) { const P = SF.perks[k], l = perk(s, k); return l >= P.max ? null : P.cost(l); }
function buyPerk(s, k) { const c = perkCost(s, k); if (c == null || (s.matter || 0) < c) return false; s.matter -= c; s.perks = s.perks || {}; s.perks[k] = perk(s, k) + 1; return true; }
function canOpenWormhole(s) { return (s.matter || 0) >= SF.wormholeCost && !s.ships.some(sh => sh.run); }
function openWormhole(s) {   // keeps: research, relics, loadouts, perks, unspent matter. Resets: everything else.
  if (!canOpenWormhole(s)) return false;
  s.matter -= SF.wormholeCost;
  const fresh = newSF(), keep = { research: s.research, relics: s.relics, loadouts: s.loadouts, perks: s.perks, matter: s.matter, sector: (s.sector || 1) + 1, dives: s.dives, time: s.time };
  for (const k of Object.keys(s)) delete s[k];
  Object.assign(s, fresh, keep);
  applyPerks(s);
  return true;
}
function applyPerks(s) {   // a new sector's starting state, shaped by wormhole upgrades
  const v = perk(s, "veteran"); if (v) s.ships[0].grid = s.ships[0].grid.map(m => m ? modKey(baseOf(m), 1 + v) : m);
  if (perk(s, "refinery")) s.base.refinery = perk(s, "refinery");
  if (perk(s, "drydock")) { s.base.drydock = 2; s.ships.forEach(sh => resizeShip(sh, 1)); }
  const st = perk(s, "stash"); if (st) { s.metal += [300, 1200, 4000][st - 1]; s.exotic += [60, 250, 800][st - 1]; }
  while (powerUsed(s) > powerBudget(s)) s.base.power++;
}
function sectorBonus(s) { return (1 + 0.1 * ((s && s.sector) || 1) - 0.1) * (1 + 0.08 * perk(s, "ore")); }   // each sector is 10% richer; Deep veins adds more

// ----- Signals: risk vs reward with open odds; ignoring is always safe; the ship keeps working -----
function successBonus(s) { return (s.research.signals ? 0.15 : 0) + (s.failStreak >= 2 ? 0.2 : 0) + (relic(s, "idol") ? 0.05 : 0); }
function makeSignal(s, ship, rng) {
  const st = shipStats(s, ship), k = ["vein", "storm", "strange"][Math.floor(rng() * 3)];
  if (k === "vein") return { kind: k, title: "Rich vein detected", act: "Dig deeper for rare material",
    p: Math.min(0.92, 0.5 + 0.08 * st.drill + 0.05 * st.scan + successBonus(s)), win: "Rare material: +25% of the hold as special material", lose: "Cave-in: lose 25% of the hold so far", left: SF.signalWindow };
  if (k === "storm") return { kind: k, title: "Ion storm rolling in", act: "Keep harvesting through it (faster haul)",
    p: Math.min(0.92, 0.45 + 0.12 * st.shield + successBonus(s)), win: "Charged particles: harvest +50% for the rest of the stay", lose: "Storm damage: harvest −40% for the rest of the stay", left: SF.signalWindow };
  return { kind: k, title: "Strange signal", act: "Investigate the source",
    p: Math.min(0.92, 0.5 + 0.1 * st.lab + 0.04 * st.scan + successBonus(s)), win: "Research data", lose: "Wild goose chase: harvest pauses briefly", left: SF.signalWindow };
}
function answerSignal(s, ship, go, rng) {
  const run = ship.run; if (!run || !run.signal) return null;
  rng = rng || Math.random;
  const sg = run.signal, z = s.zones[run.zone], cap = shipStats(s, ship).cargo, sp = SF.zoneTypes[z.type].special;
  run.signal = null; run.signalDone = true;
  if (!go) { ship.sigResult = { kind: "ignored", title: sg.title, text: "Ignored: carried on safely", at: s.time }; return { result: "ignored" }; }
  const ok = rng() < sg.p; s.failStreak = ok ? 0 : s.failStreak + 1;
  let text;
  if (sg.kind === "vein") {
    if (ok) { const b = Math.round(cap * 0.25); run.load[sp] += b; if (sp !== "data" && run.used != null) run.used = Math.min(cap, run.used + b); text = `Struck it rich: +${b} ${sp === "data" ? "🧬" : "✨"} in the hold`; }
    else { const lost = Math.round(loadTotal(run) * 0.25); const f = 1 - 0.25; run.load.metal *= f; run.load.exotic *= f; if (run.used != null) run.used *= f; text = `Cave-in: lost ${lost} from the hold`; }
  }
  if (sg.kind === "storm") { if (ok) { run.mult.rate *= 1.5; text = "Charged particles: harvesting 50% faster"; } else { run.mult.rate *= 0.6; text = "Storm damage: harvesting 40% slower"; } }
  if (sg.kind === "strange") { if (ok) { const b = Math.round(6 + cap * 0.15); run.load.data += b; text = `Decoded it: +${b} 🧬 data`; } else { run.pause = 8; text = "Wild goose chase: harvesting paused 8s"; } }
  ship.sigResult = { kind: ok ? "win" : "lose", title: sg.title, text, at: s.time };
  return { result: ok ? "win" : "lose", text };
}
function fragDist(d, tier) {   // fragment odds by distance for a tier: full at home, gently better beyond, much worse closer in
  const h = SF.tierMinDist[tier];
  if (d >= h) return Math.min(2.2, 1 + 0.4 * (d - h));
  const gap = h - d; return gap === 1 ? (tier === 2 ? 0.15 : 0.4) : gap === 2 ? 0.1 : 0;
}
function builtTier(s, b) {   // best tier of this module you have built (placed on any ship or in storage)
  let best = (s.built && s.built[b]) || 1;
  for (const sh of s.ships) for (const m of sh.grid) if (baseOf(m) === b) best = Math.max(best, tierOf(m));
  for (let t = 3; t > best; t--) if ((s.inv[modKey(b, t)] || 0) > 0) best = t;
  return best;
}
function noteBuilt(s, k) { if (!k) return; s.built = s.built || {}; const b = baseOf(k), t = tierOf(k); if (t > (s.built[b] || 1)) s.built[b] = t; }
// What a rare find turns into. Blueprint rolls with nothing left to give at this zone find nothing (so finds stay rare).
function rollFind(s, ship, z, rng, aboard) {
  aboard = aboard || [];
  const W = SF.rare.weights, wr = W.relic + 1.5 * (z.d - 1) + shipStats(s, ship).scan, tot = W.bp + W.chart + wr;
  let r = rng() * tot;
  if ((r -= W.bp) < 0) {
    // the next tier each module needs; Mk III only once you have actually built a Mk II of it
    const opts = Object.keys(SF.modules).filter(b => moduleUnlocked(s, b) && bpTier(s, b) < 3 && (bpTier(s, b) < 2 || builtTier(s, b) >= 2));
    if (!opts.length) return null;
    const b = opts[Math.floor(rng() * opts.length)], tier = bpTier(s, b) + 1;
    if (rng() >= Math.min(1, SF.tierKeep[tier] * fragDist(z.d, tier))) return null;   // nothing this time (keeps finds rare)
    return { kind: "bp", base: b, tier };
  }
  if ((r -= W.chart) < 0) return s.chart || aboard.some(f => f.kind === "chart") ? null : { kind: "chart" };
  const left = Object.keys(SF.relics).filter(k => !relic(s, k) && !aboard.some(f => f.id === k));
  return left.length ? { kind: "relic", id: left[Math.floor(rng() * left.length)] } : null;
}
function applyFind(s, f, rng) {   // returns a short description for the return popup
  if (f.kind === "bp") {
    const bp = s.bp[f.base] = s.bp[f.base] || { tier: 1, frag: 0 };
    if (bp.tier >= f.tier) return null;   // unlocked by another ship this trip
    bp.frag++; const need = SF.tierFrags[f.tier], M = SF.modules[f.base], tn = f.tier === 2 ? "II" : "III";
    if (bp.frag >= need) { bp.tier = f.tier; bp.frag = 0; return { kind: "bp", icon: "🧩", text: `${M.name} ${tn} blueprint complete! You can now build ${M.name} ${tn}.`, big: true }; }
    return { kind: "bp", icon: "🧩", text: `${M.name} ${tn} blueprint fragment (${bp.frag}/${need})` };
  }
  if (f.kind === "chart") {
    if (s.chart) return null;
    const range = Math.max(...s.ships.map(sh => Math.floor(shipStats(s, sh).range + 1e-9)));
    const d = Math.max(2, Math.min(7, range + (rng() < 0.5 ? 1 : 0))), types = Object.keys(SF.zoneTypes), ty = types[Math.floor(rng() * types.length)];
    const ang = rng() * Math.PI * 2, nm = (ty === "asteroid" ? "Comet " : ty === "anomaly" ? "Rift " : "Derelict ") + SF.zoneNames[Math.floor(rng() * SF.zoneNames.length)];
    const z = { id: s.zones.length, d, type: ty, name: nm, x: Math.cos(ang) * d, y: Math.sin(ang) * d, rich: 1.8, bonusOdds: 0.15, known: true, chart: true };
    s.zones.push(z); s.chart = { zone: z.id, runs: SF.chartRuns };
    return { kind: "chart", icon: "🗺", text: `Star chart: ${nm} (distance ${d}) is on your map for ${SF.chartRuns} trips. Much richer than normal zones.`, big: true };
  }
  if (f.kind === "relic") {
    if (relic(s, f.id)) return null;
    s.relics[f.id] = true; const R = SF.relics[f.id];
    return { kind: "relic", icon: R.icon, text: `New relic: ${R.name}. ${R.desc}.`, big: true };
  }
  return null;
}
function finishRun(s, ship, rng) {
  const run = ship.run, z = s.zones[run.zone], st = shipStats(s, ship);
  // the hold carries raw crates; richer far-zone ore is refined on return (ore grade for metal, special grade for exotic and data)
  const raw = { metal: Math.round(run.load.metal), exotic: Math.round(run.load.exotic), data: Math.round(run.load.data) };
  const grade = { metal: oreGrade(z, s), special: specialGrade(z, s) };
  const got = { metal: Math.round(raw.metal * grade.metal), exotic: Math.round(raw.exotic * grade.special), data: Math.round(raw.data) };   // data is not refined
  if (run.iso) { got.iso = run.iso; s.iso = (s.iso || 0) + run.iso; }   // isotopes: rare, counted as found
  for (const k of ["metal", "exotic", "data"]) s[k] += got[k];
  const finds = (run.finds || (run.find ? [run.find] : [])).map(f => applyFind(s, f, rng)).filter(Boolean);
  // a ship recalled before it reached the zone did not explore anything; old saves' runs (no flag) count if they harvested
  const arrived = run.arrived || loadTotal(run) > 0;
  if (arrived && z.chart && s.chart && s.chart.zone === z.id && --s.chart.runs <= 0) { z.known = false; z.expired = true; s.chart = null; }
  const found = [];
  const hidden = s.zones.filter(q => !q.known && !q.chart && !q.expired && q.d <= z.d + 1);   // used-up hot zones never come back
  // zones spotted while harvesting: most likely on the ring you're working, then closer rings, then the next ring out
  for (let k = 0; k < (run.spotted || 0) && hidden.length; k++) {
    const w = hidden.map(q => q.d === z.d ? 4 : q.d < z.d ? 2 : 1), tw = w.reduce((a, b) => a + b, 0); let roll = rng() * tw, i = 0;
    while ((roll -= w[i]) >= 0 && i < hidden.length - 1) i++;
    const q = hidden.splice(i, 1)[0]; q.known = true; found.push(q.name);
  }
  if (arrived) z.visited = true;
  ship.last = { zone: z.name, got, raw, grade, found, finds };
  ship.run = null;
  s.justReturned = (s.justReturned || []).concat([ship.name]);
  // repeat sessions: add this trip to the running total; the session ends when repeat is turned off or the ship can't relaunch
  if (ship.repeatLog) {
    const R = ship.repeatLog; R.trips++; R.zone = z.name; if (got.iso) R.got.iso = (R.got.iso || 0) + got.iso; for (const k in got) if (k in R.got && k !== "iso") R.got[k] += got[k];
    R.finds.push(...finds); R.found.push(...found);
  }
  if (s.base && ship.hull < s.base.drydock - 1) resizeShip(ship, s.base.drydock - 1);   // pick up a drydock upgrade while docked
  if (ship.repeat && z.known) launch(s, ship, z, rng);
  if (ship.repeatLog && !ship.run) { ship.repeatDone = Object.assign(ship.repeatLog, { ended: s.time }); ship.repeatLog = null; }
}
function stepSF(s, dt, rng) {
  rng = rng || Math.random;
  s.time += dt;
  stepBase(s, dt);
  for (const ship of s.ships) {
    const run = ship.run; if (!run) continue;
    if (run.dive) { stepDive(s, ship, dt, rng); continue; }
    if (run.signal) { run.signal.left -= dt; if (run.signal.left <= 0) answerSignal(s, ship, false, rng); }
    run.t += dt;
    if (run.phase === "out") {
      if (run.t >= run.fly) { run.phase = "harvest"; run.t = 0; run.arrived = true;
        if (s.blackHole && !s.blackHole.known && s.zones[run.zone].d >= SF.teaserD) { s.blackHole.known = true; s.newBlackHole = true; } }   // the teaser
      continue;
    }
    if (run.phase === "harvest") {
      const z = s.zones[run.zone], st = shipStats(s, ship), cap = st.cargo, T = SF.zoneTypes[z.type];
      if (run.pause > 0) { run.pause -= dt; continue; }
      // harvesting happens in ticks: every unit pulled aboard is rolled (e.g. 95% metal, 5% exotic)
      run.acc = (run.acc || 0) + harvestRate(s, ship, z) * run.mult.rate * dt;
      const p = specialOdds(s, ship, z), rareP = rareChance(s, st, z);
      run.load.data += labData(s, st, z) * dt;   // labs collect data over time while the ship harvests
      while (run.acc >= 1 && loadTotal(run) < cap) {
        run.acc -= 1; if (run.used != null) run.used++;
        const special = rng() < p;
        if (special) { if (T.special === "data") { run.load.data++; run.filled++; } else run.load.exotic++; run.lastDrop = { kind: T.special, at: s.time }; }
        else { run.load.metal++; if (!run.lastDrop || s.time - run.lastDrop.at > 0.8) run.lastDrop = { kind: "metal", at: s.time }; }
        if (!run.spotted && rng() < SF.discoverUnit * (1 + 0.5 * st.scan) * (relic(s, "compass") ? 1.15 : 1)) run.spotted = (run.spotted || 0) + 1;
        if (T.isotopes && rng() < T.isotopes * (1 + 0.15 * (z.d - 1)) * (1 + 0.25 * perk(s, "isotopes"))) run.iso = (run.iso || 0) + 1;   // radiation belts: an occasional isotope
        if (rng() < rareP) { run.finds = run.finds || []; const f = rollFind(s, ship, z, rng, run.finds); if (f) { run.finds.push(f); run.lastDrop = { kind: "rare", at: s.time, find: f.kind }; } }
      }
      if (!run.signalDone && !run.signal && run.signalAt != null && run.t >= run.signalAt) { run.signal = makeSignal(s, ship, rng); s.newSignal = ship.name; }
      if (loadTotal(run) >= cap - 1e-6) { if (run.signal) answerSignal(s, ship, false, rng); run.phase = "back"; run.t = 0; run.backT = run.fly; }
      continue;
    }
    if (run.t >= (run.backT || run.fly)) finishRun(s, ship, rng);
  }
}

// ----- Spending -----
function afford(s, cost) { return Object.keys(cost).every(k => s[k] >= cost[k]); }
function pay(s, cost) { if (!afford(s, cost)) return false; for (const k in cost) s[k] -= cost[k]; return true; }
function moduleUnlocked(s, id) { const m = SF.modules[id]; return (!m.research || s.research[m.research]) && (!m.bh || (s.blackHole && s.blackHole.known)); }
function buyModule(s, base) {   // always buys the best tier you have the blueprint for; returns the storage key
  base = baseOf(base); const t = bpTier(s, base), k = modKey(base, t);
  if (!moduleUnlocked(s, base) || !pay(s, buyCost(s, base))) return false; s.inv[k] = (s.inv[k] || 0) + 1; noteBuilt(s, k); return k;
}
function placeModule(s, ship, i, id) {   // id can be a base name ("drill": uses the best one in storage) or an exact key
  const k = s.inv[id] > 0 ? id : bestStored(s, baseOf(id));
  if (ship.run || !k || !(s.inv[k] > 0)) return false;
  if (ship.grid[i]) s.inv[ship.grid[i]] = (s.inv[ship.grid[i]] || 0) + 1;
  ship.grid[i] = k; s.inv[k]--; return true;
}
function upgradeModule(s, ship, i) {
  const m = ship.grid[i]; if (ship.run || !m) return false;
  const b = baseOf(m), t = tierOf(m); if (t >= bpTier(s, b) || !pay(s, upgradeCostFor(s, b, t))) return false;
  ship.grid[i] = modKey(b, t + 1); noteBuilt(s, ship.grid[i]); return true;
}
function moveModule(s, ship, from, to) {   // move to an empty slot, or swap two modules
  if (ship.run || from === to || !ship.grid[from]) return false;
  const a = ship.grid[from]; ship.grid[from] = ship.grid[to]; ship.grid[to] = a; return true;
}
function buyAndPlace(s, ship, i, id) { if (ship.run) return false; const k = buyModule(s, id); return k ? placeModule(s, ship, i, k) : false; }
function removeModule(s, ship, i) { if (ship.run || !ship.grid[i]) return false; s.inv[ship.grid[i]] = (s.inv[ship.grid[i]] || 0) + 1; ship.grid[i] = null; return true; }
function upgradeHull(s, ship) {
  const next = SF.hulls[ship.hull + 1]; if (!next || ship.run || !pay(s, next.cost)) return false;
  const old = gridSize(ship), n = next.size, g = Array(n * n).fill(null);
  ship.grid.forEach((m, i) => { const x = i % old, y = Math.floor(i / old); g[y * n + x] = m; });
  ship.grid = g; ship.hull++; return true;
}
// ----- Mothership: facilities levelled with resources, limited by the power core's budget -----
SF.facilities = {
  power:     { name: "Power core",  icon: "⚡", max: 10, start: 1, cost: { metal: 150, exotic: 30 }, mult: 2.0, desc: "+3 power per level" },
  refinery:  { name: "Refinery",    icon: "🔥", max: 12, start: 0, cost: { metal: 200, exotic: 40, data: 10 }, mult: 1.75, power: 1, desc: "Each level refines ore from one more ring out" },
  drydock:   { name: "Drydock",     icon: "🏗", max: 3,  start: 1, levels: [null, null, { metal: 400, exotic: 120, data: 25 }, { metal: 2400, exotic: 800, data: 200 }], power: 2, desc: "Hull size for every ship" },
  hangar:    { name: "Hangar",      icon: "🛬", max: 2,  start: 1, levels: [null, null, { metal: 720, exotic: 200, data: 40 }], power: 2, desc: "Each level adds a ship" },
  labarray:  { name: "Lab array",   icon: "🧪", max: 8,  start: 0, cost: { metal: 100, data: 15 }, mult: 1.9, power: 1, desc: "Passive data, even while ships are docked" },
  workshop:  { name: "Workshop",    icon: "🔧", max: 5,  start: 0, cost: { metal: 150, exotic: 40 }, mult: 1.9, power: 1, desc: "Cheaper modules and Mk upgrades" },
};
function newBase() { const b = {}; for (const k in SF.facilities) b[k] = SF.facilities[k].start; return b; }
function powerBudget(s) { return 3 * s.base.power; }
function powerUsed(s) { let u = 0; for (const k in SF.facilities) { const F = SF.facilities[k]; if (F.power) u += F.power * Math.max(0, s.base[k] - F.start); } return u; }
function facilityCost(s, k) {
  const F = SF.facilities[k], L = s.base[k]; if (L >= F.max) return null;
  if (F.levels) return Object.assign({}, F.levels[L + 1]);
  const m = Math.pow(F.mult, L - F.start), out = {}; for (const r in F.cost) out[r] = Math.round(F.cost[r] * m);
  if (k === "refinery" && L >= 5) out.iso = 2 * (L - 4);   // reaching past distance 7 needs isotopes from radiation belts
  return out;
}
function facilityPowerOk(s, k) { const F = SF.facilities[k]; return !F.power || powerUsed(s) + F.power <= powerBudget(s); }
function resizeShip(ship, hull) {
  const old = gridSize(ship), n = SF.hulls[hull].size; if (n === old) return;
  const g = Array(n * n).fill(null); ship.grid.forEach((m, i) => { const x = i % old, y = Math.floor(i / old); g[y * n + x] = m; });
  ship.grid = g; ship.hull = hull;
}
function upgradeFacility(s, k) {
  const c = facilityCost(s, k); if (!c || !facilityPowerOk(s, k)) return false;
  if (!pay(s, c)) return false;
  s.base[k]++;
  if (k === "drydock") s.ships.forEach(sh => { if (!sh.run) resizeShip(sh, s.base.drydock - 1); });   // ships that are out grow when they dock
  if (k === "hangar" && s.ships.length < s.base.hangar) { const sh = newShip(s.ships.length); resizeShip(sh, s.base.drydock - 1); s.ships.push(sh); }
  return true;
}
function workshopDiscount(s) { return 1 - 0.06 * (s.base ? s.base.workshop : 0); }
// Upgrades follow the same per-copy ramp as buying: the first two copies (per ship) at a tier are cheap, each one after costs 60% more
function copiesAtTier(s, base, tier) { let n = 0; const ok = m => baseOf(m) === base && tierOf(m) >= tier;
  for (const sh of s.ships) for (const m of sh.grid) if (m && ok(m)) n++; for (const k in s.inv) if (s.inv[k] > 0 && ok(k)) n += s.inv[k]; return n; }
function upgradeCostFor(s, base, tier) {
  const per = copiesAtTier(s, base, tier + 1) / Math.max(1, s.ships.length), mult = per < SF.freeCopies ? 1 : Math.pow(SF.costRamp, Math.floor(per) - SF.freeCopies + 1);
  const c = upgradeCost(base, tier), out = {}; for (const k in c) out[k] = k === "iso" ? c[k] : Math.round(c[k] * mult * workshopDiscount(s)); return out;
}
function stepBase(s, dt) {
  if (!s.base) return;
  if (s.base.labarray) s.data += 0.02 * s.base.labarray * dt;
  for (const sh of s.ships) if (!sh.run && sh.hull < s.base.drydock - 1) resizeShip(sh, s.base.drydock - 1);   // a docked ship picks up a drydock upgrade
}

// ----- Loadouts: saved layouts by module type; applying one uses your best tier of each type -----
SF.loadoutSlots = 3;
function saveLoadout(s, ship, slot, name) {
  s.loadouts = s.loadouts || [];
  s.loadouts[slot] = { name: (name || "Loadout " + (slot + 1)).slice(0, 18), size: gridSize(ship), grid: ship.grid.map(baseOf) };
  return true;
}
function loadoutCell(L, i, n) { const x = i % L.size, y = Math.floor(i / L.size); return y * n + x; }   // same spot on a bigger grid
function loadoutPlan(s, ship, L) {   // what applying would use and what is missing (the ship's own modules count, they go back to storage first)
  const fits = L.size <= gridSize(ship), need = {}, have = {}, missing = {}, cost = {};
  L.grid.forEach(b => { if (b) need[b] = (need[b] || 0) + 1; });
  for (const b in need) {
    have[b] = storedCount(s, b) + ship.grid.filter(m => baseOf(m) === b).length;
    if (need[b] > have[b]) { missing[b] = need[b] - have[b]; for (let j = 0; j < missing[b]; j++) { const c = buyCost(s, b, j); for (const k in c) cost[k] = (cost[k] || 0) + c[k]; } }
  }
  return { fits, need, missing, cost, any: Object.keys(missing).length > 0 };
}
function applyLoadout(s, ship, L) {
  if (ship.run || L.size > gridSize(ship)) return false;
  ship.grid.forEach((m, i) => { if (m) { s.inv[m] = (s.inv[m] || 0) + 1; ship.grid[i] = null; } });
  const n = gridSize(ship);
  L.grid.forEach((b, i) => { if (!b) return; const k = bestStored(s, b); if (k) { ship.grid[loadoutCell(L, i, n)] = k; s.inv[k]--; } });
  return true;
}
function setRepeat(s, ship, on) {   // turning repeat on starts a session log; turning it off lets the current trip finish, then the session closes
  ship.repeat = on;
  if (on && !ship.repeatLog) ship.repeatLog = { since: s.time, trips: 0, got: { metal: 0, exotic: 0, data: 0 }, finds: [], found: [] };
  if (!on && ship.repeatLog && !ship.run) { if (ship.repeatLog.trips) ship.repeatDone = Object.assign(ship.repeatLog, { ended: s.time }); ship.repeatLog = null; }
}
function clearShip(s, ship) {   // every module back to storage (free)
  if (ship.run) return false;
  ship.grid.forEach((m, i) => { if (m) { s.inv[m] = (s.inv[m] || 0) + 1; ship.grid[i] = null; } });
  return true;
}
function buyMissingAndApply(s, ship, L) {
  if (ship.run) return false;
  const plan = loadoutPlan(s, ship, L); if (!plan.fits || !pay(s, plan.cost)) return false;
  for (const b in plan.missing) { const k = modKey(b, bpTier(s, b)); s.inv[k] = (s.inv[k] || 0) + plan.missing[b]; noteBuilt(s, k); }
  return applyLoadout(s, ship, L);
}
function buySecondShip(s) { if (s.ships.length > 1 || !pay(s, SF.secondShip)) return false; s.ships.push(newShip(1)); return true; }
function doResearch(s, id) {
  const r = SF.research[id]; if (s.research[id] || s.data < r.cost) return false;
  s.data -= r.cost; s.research[id] = true;
  if (id === "charts") s.zones.filter(z => !z.known).sort((a, b) => b.d - a.d).slice(0, 2).forEach(z => z.known = true);
  return true;
}

if (typeof module !== "undefined") module.exports = { SF, seeded, makeSector, newSF, newShip, gridSize, neighbors, shipStats, canReach, runTime, zoneLoot, launch, flyTime, harvestRate, specialOdds, recall, runProgress, timeLeft, loadTotal,
  makeSignal, answerSignal, finishRun, stepSF, afford, pay, moduleUnlocked, buyModule, placeModule, removeModule, moveModule, buyAndPlace, upgradeHull, buySecondShip, doResearch,
  fragDist, builtTier, saveLoadout, loadoutPlan, applyLoadout, buyMissingAndApply, zoneDanger, oreGrade, specialGrade, baseOf, tierOf, modKey, modDef, bpTier, tierCost, upgradeCost, storedCount, bestStored, relic, upgradeModule, rollFind, applyFind, rareChance, buyCost, ownedCount, clearShip, setRepeat, newBase, powerBudget, powerUsed, facilityCost, facilityPowerOk, upgradeFacility, workshopDiscount, upgradeCostFor, refineReach, resizeShip, extendSector, newBlackHole, makeRing, fixRingDuplicates, fixRingRule, diveOdds, diveProtection, canDive, launchDive, runZone, podSafe, perk, perkCost, buyPerk, canOpenWormhole, openWormhole, applyPerks, sectorBonus };
