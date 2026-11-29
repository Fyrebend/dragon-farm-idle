// Starfarer prototype core: rules only, shared by the page and test sims.
// Design ships on a module grid, send them into the sector, answer mid-run signals, spend the loot.
const SF = {
  modules: {
    engine:  { name: "Engine",    icon: "🔥", color: "#ff8a3d", cost: { metal: 20 },               desc: "Speed. +50% next to a Fuel tank" },
    fuel:    { name: "Fuel tank", icon: "⛽", color: "#f2c75c", cost: { metal: 15 },               desc: "Range: reach farther zones. +50% next to an Engine" },
    cargo:   { name: "Cargo bay", icon: "📦", color: "#a07850", cost: { metal: 15 },               desc: "Carries loot home. +20% for each Cargo bay next to it" },
    scanner: { name: "Scanner",   icon: "📡", color: "#7cc4ff", cost: { metal: 10, exotic: 5 },    desc: "Finds new zones and rare loot, better signal odds. +50% next to a Lab" },
    shield:  { name: "Shield",    icon: "🛡", color: "#62d394", cost: { metal: 20, exotic: 5 },    desc: "Protects loot in dangerous zones, better storm odds" },
    lab:     { name: "Lab",       icon: "🧪", color: "#c792ff", cost: { metal: 10, exotic: 10 },   desc: "Brings back research data (lots from anomalies). +50% next to a Scanner" },
    reactor: { name: "Reactor",   icon: "⚛", color: "#ff5d8f", cost: { metal: 40, exotic: 20 },   desc: "Every module next to it works 30% better", research: "reactor" },
  },
  zoneTypes: {
    asteroid: { name: "Asteroid field", icon: "⛏", color: "#c9a26b", metal: 1.0, exotic: 0.05, data: 0.05, danger: 0 },
    nebula:   { name: "Nebula",         icon: "✨", color: "#b08cff", metal: 0.2, exotic: 0.6,  data: 0.2,  danger: 1 },
    anomaly:  { name: "Anomaly",        icon: "🧬", color: "#62e0d0", metal: 0.1, exotic: 0.2,  data: 1.0,  danger: 1 },
    rad:      { name: "Radiation belt", icon: "☢", color: "#ff7a5c", metal: 0.4, exotic: 1.0,  data: 0.2,  danger: 2 },
  },
  baseTime: 30, distTime: 40,     // run seconds = (30 + 40 × distance) ÷ speed
  richBase: 12, richGrowth: 1.5,  // loot before cargo limits = 12 × 1.5^distance × type share
  hulls: [ { size: 4, cost: null }, { size: 5, cost: { metal: 250, exotic: 60, data: 30 } }, { size: 6, cost: { metal: 1500, exotic: 500, data: 250 } } ],
  secondShip: { metal: 400, exotic: 120 },
  research: {
    reactor: { name: "Reactor design",   cost: 40, desc: "Unlocks the Reactor module" },
    warp:    { name: "Warp tuning",      cost: 120, desc: "All ships 25% faster" },
    holds:   { name: "Compressed holds", cost: 100, desc: "Cargo bays carry 50% more" },
    charts:  { name: "Deep charts",      cost: 60, desc: "Reveals two distant zones" },
    signals: { name: "Signal analysis",  cost: 80, desc: "+15% success on every signal gamble" },
  },
  signalChance: 0.65, signalWindow: 15, signalMinRun: 45,   // signals only on trips of 45 s or more, and the ship keeps flying while you decide
};
SF.zoneNames = ["Kestrel", "Ophir", "Vanta", "Mire", "Halcyon", "Tethys", "Corvid", "Zenith", "Umbra", "Lyra", "Pyxis", "Draco", "Nadir", "Cinder", "Aster", "Orrery"];
SF.shipNames = ["Wayfarer", "Lantern"];

// ----- Random numbers that can be seeded (so the sector is the same every load) -----
function seeded(seed) { let x = seed % 2147483647; if (x <= 0) x += 2147483646; return () => (x = x * 16807 % 2147483647) / 2147483647; }

// ----- The sector -----
function makeSector(seed) {
  const r = seeded(seed), types = Object.keys(SF.zoneTypes), zones = [];
  for (let d = 1; d <= 7; d++) {
    const n = d <= 2 ? 2 : 3, start = r() * Math.PI * 2;   // spread each ring's zones evenly so they never overlap
    for (let k = 0; k < n; k++) {
      const t = d === 1 && k === 0 ? "asteroid" : d === 1 ? "nebula" : types[Math.floor(r() * types.length)];
      const ang = start + k * (Math.PI * 2 / n) + (r() - 0.5) * 0.6;
      zones.push({ id: zones.length, d, type: t, name: SF.zoneNames[zones.length % SF.zoneNames.length] + " " + ["I", "II", "III", "IV"][Math.floor(r() * 4)],
        x: Math.cos(ang) * d, y: Math.sin(ang) * d, rich: 0.8 + r() * 0.5, known: d === 1 });
    }
  }
  zones.find(z => z.d === 2).known = true;
  return zones;
}

function newSF() {
  const s = { metal: 30, exotic: 0, data: 0, time: 0, seed: 1 + Math.floor(Math.random() * 1e6), ships: [], inv: {}, research: {}, failStreak: 0, log: [] };
  s.zones = makeSector(s.seed);
  s.ships.push(newShip(0));
  // starter layout: engine + fuel side by side, a scanner, two cargo bays together
  const g = s.ships[0].grid;
  g[0] = "engine"; g[1] = "fuel"; g[4] = "cargo"; g[5] = "cargo"; g[2] = "scanner";
  return s;
}
function newShip(i) { const size = SF.hulls[0].size; return { name: SF.shipNames[i] || "Ship " + (i + 1), hull: 0, grid: Array(size * size).fill(null), run: null, repeat: false, last: null }; }
function gridSize(ship) { return SF.hulls[ship.hull].size; }

// ----- Ship stats from the grid (adjacency matters) -----
function neighbors(ship, i) {
  const n = gridSize(ship), x = i % n, y = Math.floor(i / n), out = [];
  if (x > 0) out.push(i - 1); if (x < n - 1) out.push(i + 1); if (y > 0) out.push(i - n); if (y < n - 1) out.push(i + n);
  return out;
}
function shipStats(s, ship) {
  const st = { speed: 1, range: 1, cargo: 0, scan: 0, shield: 0, lab: 0 };
  ship.grid.forEach((m, i) => {
    if (!m) return;
    const nb = neighbors(ship, i).map(j => ship.grid[j]);
    const has = t => nb.includes(t), count = t => nb.filter(x => x === t).length;
    const boost = 1 + 0.3 * count("reactor");
    if (m === "engine") st.speed += 0.5 * (has("fuel") ? 1.5 : 1) * boost;
    if (m === "fuel") st.range += 1 * (has("engine") ? 1.5 : 1) * boost;
    if (m === "cargo") st.cargo += 10 * (1 + 0.2 * count("cargo")) * boost * (s.research.holds ? 1.5 : 1);
    if (m === "scanner") st.scan += 1 * (has("lab") ? 1.5 : 1) * boost;
    if (m === "shield") st.shield += 1 * boost;
    if (m === "lab") st.lab += 1 * (has("scanner") ? 1.5 : 1) * boost;
  });
  if (s.research.warp) st.speed *= 1.25;
  return st;
}
function canReach(s, ship, z) { return z.known && z.d <= Math.floor(shipStats(s, ship).range + 1e-9); }
function runTime(s, ship, z) { return (SF.baseTime + SF.distTime * z.d) / shipStats(s, ship).speed; }

// ----- Expected loot (also used to preview a zone) -----
function zoneLoot(s, ship, z) {
  const st = shipStats(s, ship), T = SF.zoneTypes[z.type], rich = SF.richBase * Math.pow(SF.richGrowth, z.d) * z.rich;
  const dangerCut = Math.max(0.25, 1 - 0.25 * Math.max(0, T.danger - st.shield));
  // metal and exotic share the cargo space; data comes from labs (much more from anomalies)
  let metal = rich * T.metal, exotic = rich * T.exotic * 0.5;
  const total = metal + exotic, cap = st.cargo;
  if (total > cap && total > 0) { metal *= cap / total; exotic *= cap / total; }
  const data = st.lab * rich * T.data * 0.35;
  return { metal: metal * dangerCut, exotic: exotic * dangerCut, data: data * dangerCut, dangerCut, cargoFull: total > cap };
}

// ----- Launching and running -----
function launch(s, ship, z, rng) {
  if (ship.run || !canReach(s, ship, z)) return false;
  rng = rng || Math.random;
  const T = runTime(s, ship, z);
  ship.run = { zone: z.id, t: 0, T, mods: { loot: 1, time: 1, bonus: { metal: 0, exotic: 0, data: 0 } },
    signalAt: T >= SF.signalMinRun && rng() < SF.signalChance ? Math.min(T * (0.2 + rng() * 0.35), T - SF.signalWindow - 5) : null, signal: null, signalDone: false };
  return true;
}
// ----- Signals: risk vs reward with open odds; ignoring is always safe -----
function successBonus(s) { return (s.research.signals ? 0.15 : 0) + (s.failStreak >= 2 ? 0.2 : 0); }
function makeSignal(s, ship, rng) {
  const st = shipStats(s, ship), z = s.zones[ship.run.zone], kinds = ["derelict", "storm", "strange"];
  const k = kinds[Math.floor(rng() * kinds.length)];
  if (k === "derelict") return { kind: k, title: "Derelict wreck detected", act: "Divert to salvage (+30% time)",
    p: Math.min(0.92, 0.55 + 0.06 * st.scan + successBonus(s)), win: "Rare salvage: bonus exotic matter", lose: "Hull scrape: −20% loot", left: SF.signalWindow };
  if (k === "storm") return { kind: k, title: "Ion storm ahead", act: "Push straight through (−30% time)",
    p: Math.min(0.92, 0.45 + 0.12 * st.shield + successBonus(s)), win: "Through safely and faster", lose: "Storm damage: −30% loot", left: SF.signalWindow };
  return { kind: k, title: "Strange signal", act: "Investigate the source",
    p: Math.min(0.92, 0.5 + 0.1 * st.lab + 0.04 * st.scan + successBonus(s)), win: "Research data", lose: "Wild goose chase: +20% time", left: SF.signalWindow };
}
function answerSignal(s, ship, go, rng) {
  const run = ship.run; if (!run || !run.signal) return null;
  rng = rng || Math.random;
  const sg = run.signal, z = s.zones[run.zone], rich = SF.richBase * Math.pow(SF.richGrowth, z.d) * z.rich;
  run.signal = null; run.signalDone = true;
  if (!go) { ship.sigResult = { kind: "ignored", title: sg.title, text: "Ignored: carried on safely", at: s.time }; return { result: "ignored" }; }
  const ok = rng() < sg.p, left = Math.max(0, run.T - run.t);
  s.failStreak = ok ? 0 : s.failStreak + 1;
  let text;
  if (sg.kind === "derelict") {
    const extra = left * 0.3; run.T += extra;
    if (ok) { const b = Math.round(rich * 0.4); run.mods.bonus.exotic += b; text = `Salvaged +${b} ✨ exotic (trip +${Math.round(extra)}s)`; }
    else { run.mods.loot *= 0.8; text = `Hull scraped: −20% loot (trip +${Math.round(extra)}s)`; }
  }
  if (sg.kind === "storm") {
    if (ok) { const cut = left * 0.3; run.T -= cut; text = `Through the storm: ${Math.round(cut)}s faster`; }
    else { run.mods.loot *= 0.7; text = "Storm damage: −30% loot"; }
  }
  if (sg.kind === "strange") {
    if (ok) { const b = Math.round(rich * 0.3 + 3); run.mods.bonus.data += b; text = `Decoded it: +${b} 🧬 data`; }
    else { const extra = left * 0.2; run.T += extra; text = `Wild goose chase: trip +${Math.round(extra)}s`; }
  }
  ship.sigResult = { kind: ok ? "win" : "lose", title: sg.title, text, at: s.time };
  return { result: ok ? "win" : "lose", text };
}
function finishRun(s, ship, rng) {
  const run = ship.run, z = s.zones[run.zone], L = zoneLoot(s, ship, z), st = shipStats(s, ship);
  const got = { metal: L.metal * run.mods.loot + run.mods.bonus.metal, exotic: L.exotic * run.mods.loot + run.mods.bonus.exotic, data: L.data * run.mods.loot + run.mods.bonus.data };
  // rare find
  if (rng() < 0.04 * st.scan) { got.exotic += SF.richBase * Math.pow(SF.richGrowth, z.d) * 0.3; got.rare = true; }
  for (const k of ["metal", "exotic", "data"]) { got[k] = Math.round(got[k]); s[k] += got[k]; }
  // scanning reveals nearby unknown zones
  const found = [];
  const hidden = s.zones.filter(q => !q.known && q.d <= z.d + 1);
  if (hidden.length && rng() < 0.35 + 0.2 * st.scan) { const q = hidden[Math.floor(rng() * hidden.length)]; q.known = true; found.push(q.name); }
  z.visited = true;
  ship.last = { zone: z.name, got, found };
  ship.run = null;
  s.justReturned = (s.justReturned || []).concat([ship.name]);
  if (ship.repeat) launch(s, ship, z, rng);
}
function stepSF(s, dt, rng) {
  rng = rng || Math.random;
  s.time += dt;
  for (const ship of s.ships) {
    const run = ship.run; if (!run) continue;
    run.t += dt;   // the ship keeps flying while a signal is open
    if (run.signal) { run.signal.left -= dt; if (run.signal.left <= 0 || run.t >= run.T - 1) answerSignal(s, ship, false, rng); }
    if (!run.signalDone && !run.signal && run.signalAt != null && run.t >= run.signalAt) { run.signal = makeSignal(s, ship, rng); s.newSignal = ship.name; continue; }
    if (run.t >= run.T) finishRun(s, ship, rng);
  }
}

// ----- Spending -----
function afford(s, cost) { return Object.keys(cost).every(k => s[k] >= cost[k]); }
function pay(s, cost) { if (!afford(s, cost)) return false; for (const k in cost) s[k] -= cost[k]; return true; }
function moduleUnlocked(s, id) { const m = SF.modules[id]; return !m.research || s.research[m.research]; }
function buyModule(s, id) { if (!moduleUnlocked(s, id) || !pay(s, SF.modules[id].cost)) return false; s.inv[id] = (s.inv[id] || 0) + 1; return true; }
function placeModule(s, ship, i, id) {
  if (ship.run || !(s.inv[id] > 0)) return false;
  if (ship.grid[i]) s.inv[ship.grid[i]] = (s.inv[ship.grid[i]] || 0) + 1;
  ship.grid[i] = id; s.inv[id]--; return true;
}
function removeModule(s, ship, i) { if (ship.run || !ship.grid[i]) return false; s.inv[ship.grid[i]] = (s.inv[ship.grid[i]] || 0) + 1; ship.grid[i] = null; return true; }
function upgradeHull(s, ship) {
  const next = SF.hulls[ship.hull + 1]; if (!next || ship.run || !pay(s, next.cost)) return false;
  const old = gridSize(ship), n = next.size, g = Array(n * n).fill(null);
  ship.grid.forEach((m, i) => { const x = i % old, y = Math.floor(i / old); g[y * n + x] = m; });
  ship.grid = g; ship.hull++; return true;
}
function buySecondShip(s) { if (s.ships.length > 1 || !pay(s, SF.secondShip)) return false; s.ships.push(newShip(1)); return true; }
function doResearch(s, id) {
  const r = SF.research[id]; if (s.research[id] || s.data < r.cost) return false;
  s.data -= r.cost; s.research[id] = true;
  if (id === "charts") s.zones.filter(z => !z.known).sort((a, b) => b.d - a.d).slice(0, 2).forEach(z => z.known = true);
  return true;
}

if (typeof module !== "undefined") module.exports = { SF, seeded, makeSector, newSF, newShip, gridSize, neighbors, shipStats, canReach, runTime, zoneLoot, launch,
  makeSignal, answerSignal, finishRun, stepSF, afford, pay, moduleUnlocked, buyModule, placeModule, removeModule, upgradeHull, buySecondShip, doResearch };
