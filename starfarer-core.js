// Starfarer prototype core: rules only, shared by the page and test sims.
// Design ships on a module grid, send them into the sector, answer mid-run signals, spend the loot.
const SF = {
  modules: {
    engine:  { name: "Engine",    icon: "🔥", color: "#ff8a3d", cost: { metal: 20 },               desc: "Speed. +50% next to a Fuel tank" },
    fuel:    { name: "Fuel tank", icon: "⛽", color: "#f2c75c", cost: { metal: 15 },               desc: "Range: reach farther zones. +20% for each Fuel tank next to it" },
    drill:   { name: "Drill",     icon: "⛏", color: "#d0b080", cost: { metal: 25 },               desc: "Harvests faster. +25% next to a Cargo bay" },
    cargo:   { name: "Cargo bay", icon: "📦", color: "#a07850", cost: { metal: 15 },               desc: "Hold size: the ship harvests until it is full. +20% for each Cargo bay next to it" },
    scanner: { name: "Scanner",   icon: "📡", color: "#7cc4ff", cost: { metal: 10, exotic: 5 },    desc: "Better odds of rare materials, finds new zones, better signal odds. +50% next to a Lab" },
    shield:  { name: "Shield",    icon: "🛡", color: "#62d394", cost: { metal: 20, exotic: 5 },    desc: "Keeps harvesting at full speed in dangerous zones, better storm odds. +40% next to a Reactor (on top of the Reactor's own boost)" },
    lab:     { name: "Lab",       icon: "🧪", color: "#c792ff", cost: { metal: 10, exotic: 10 },   desc: "Collects research data while harvesting (much more at anomalies). +50% next to a Scanner" },
    reactor: { name: "Reactor",   icon: "⚛", color: "#ff5d8f", cost: { metal: 40, exotic: 20 },   desc: "Every module next to it works 30% better", research: "reactor" },
  },
  zoneTypes: {
    asteroid: { name: "Asteroid field", icon: "⛏", color: "#c9a26b", special: "exotic", odds: 0.03, rate: 1.4, danger: 0 },
    nebula:   { name: "Nebula",         icon: "✨", color: "#b08cff", special: "exotic", odds: 0.25, rate: 1.0, danger: 1 },
    anomaly:  { name: "Anomaly",        icon: "🧬", color: "#62e0d0", special: "data",   odds: 0.30, rate: 0.8, danger: 1 },
    rad:      { name: "Radiation belt", icon: "☢", color: "#ff7a5c", special: "exotic", odds: 0.45, rate: 1.0, danger: 2 },
  },
  flyTime: 14,                    // each way: 14 s × distance ÷ speed
  rateFalloff: 0.92,              // harvest rate × 0.92 per distance step (far zones are slower to harvest...)
  oddsStep: 0.09,                 // ...but each step adds 9% to the odds of the zone's special material
  baseHarvest: 0.6,               // units per second with no drill (the ship's own tractor beam)
  hulls: [ { size: 4, cost: null }, { size: 5, cost: { metal: 500, exotic: 150, data: 60 } }, { size: 6, cost: { metal: 3000, exotic: 1000, data: 400 } } ],
  secondShip: { metal: 900, exotic: 250 },
  research: {
    reactor: { name: "Reactor design",   cost: 80, desc: "Unlocks the Reactor module" },
    warp:    { name: "Warp tuning",      cost: 250, desc: "All ships 25% faster" },
    holds:   { name: "Compressed holds", cost: 200, desc: "Cargo bays carry 50% more" },
    charts:  { name: "Deep charts",      cost: 120, desc: "Reveals two distant zones" },
    signals: { name: "Signal analysis",  cost: 160, desc: "+15% success on every signal gamble" },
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
  g[0] = "engine"; g[1] = "fuel"; g[4] = "cargo"; g[5] = "cargo"; g[6] = "drill"; g[2] = "scanner";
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
  const st = { speed: 1, range: 1, cargo: 0, scan: 0, shield: 0, lab: 0, drill: 0 };
  ship.grid.forEach((m, i) => {
    if (!m) return;
    const nb = neighbors(ship, i).map(j => ship.grid[j]);
    const has = t => nb.includes(t), count = t => nb.filter(x => x === t).length;
    const boost = 1 + 0.3 * count("reactor");
    if (m === "engine") st.speed += 0.5 * (has("fuel") ? 1.5 : 1) * boost;
    if (m === "fuel") st.range += 1 * (1 + 0.2 * count("fuel")) * boost;   // like cargo bays: tanks boost each other (engines do not boost tanks)
    if (m === "cargo") st.cargo += 10 * (1 + 0.2 * count("cargo")) * boost * (s.research.holds ? 1.5 : 1);
    if (m === "scanner") st.scan += 1 * (has("lab") ? 1.5 : 1) * boost;
    if (m === "shield") st.shield += 1 * (has("reactor") ? 1.4 : 1) * boost;
    if (m === "lab") st.lab += 1 * (has("scanner") ? 1.5 : 1) * boost;
    if (m === "drill") st.drill += 1 * (has("cargo") ? 1.25 : 1) * boost;
  });
  if (s.research.warp) st.speed *= 1.25;
  return st;
}
function canReach(s, ship, z) { return z.known && z.d <= Math.floor(shipStats(s, ship).range + 1e-9); }
// ----- Harvesting: fly out, harvest until the hold is full, fly back -----
function flyTime(s, ship, z) { return SF.flyTime * z.d / shipStats(s, ship).speed; }
function harvestRate(s, ship, z) {   // units per second
  const st = shipStats(s, ship), T = SF.zoneTypes[z.type];
  const danger = Math.max(0.25, 1 - 0.3 * Math.max(0, T.danger - st.shield));
  return (SF.baseHarvest + 0.8 * st.drill) * T.rate * Math.pow(SF.rateFalloff, z.d - 1) * z.rich * danger;
}
function specialOdds(s, ship, z) {   // chance each unit is the zone's special material instead of metal
  const st = shipStats(s, ship), T = SF.zoneTypes[z.type];
  return Math.min(0.9, T.odds + SF.oddsStep * (z.d - 1) + 0.03 * st.scan);
}
function dangerSlow(s, ship, z) { const st = shipStats(s, ship), T = SF.zoneTypes[z.type]; return Math.max(0, T.danger - st.shield); }
function runTime(s, ship, z) { return 2 * flyTime(s, ship, z) + shipStats(s, ship).cargo / harvestRate(s, ship, z); }
// expected haul for one trip (also used to preview a zone)
function zoneLoot(s, ship, z) {
  const st = shipStats(s, ship), T = SF.zoneTypes[z.type], p = specialOdds(s, ship, z), cap = st.cargo;
  const out = { metal: cap * (1 - p), exotic: 0, data: 0 };
  out[T.special] += cap * p;
  out.data += cap * st.lab * 0.04 * (z.type === "anomaly" ? 3 : 1);
  out.rate = harvestRate(s, ship, z); out.odds = p; out.slow = dangerSlow(s, ship, z);
  out.fly = flyTime(s, ship, z); out.harvest = cap / out.rate;
  return out;
}

// ----- Launching and running -----
function launch(s, ship, z, rng) {
  if (ship.run || !canReach(s, ship, z)) return false;
  rng = rng || Math.random;
  const fly = flyTime(s, ship, z), harvest = shipStats(s, ship).cargo / harvestRate(s, ship, z);
  ship.run = { zone: z.id, phase: "out", t: 0, fly, load: { metal: 0, exotic: 0, data: 0 }, rare: 0, filled: 0,
    signalAt: harvest >= 20 && rng() < SF.signalChance ? harvest * (0.15 + rng() * 0.4) : null, signal: null, signalDone: false, mult: { rate: 1 } };
  ship.sigResult = null;
  return true;
}
function loadTotal(run) { return run.load.metal + run.load.exotic + (run.filled || 0); }   // hold space used (lab data is extra and takes no space)
function recall(s, ship) {   // head home now with whatever is aboard
  const run = ship.run; if (!run || run.phase === "back") return false;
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
  const r = ship.run; if (!r) return 0; const z = s.zones[r.zone], cap = shipStats(s, ship).cargo;
  if (r.phase === "out") return r.fly - r.t + cap / (harvestRate(s, ship, z) * r.mult.rate) + r.fly;
  if (r.phase === "harvest") return Math.max(0, cap - loadTotal(r)) / (harvestRate(s, ship, z) * r.mult.rate) + r.fly;
  return Math.max(0, (r.backT || r.fly) - r.t);
}

// ----- Signals: risk vs reward with open odds; ignoring is always safe; the ship keeps working -----
function successBonus(s) { return (s.research.signals ? 0.15 : 0) + (s.failStreak >= 2 ? 0.2 : 0); }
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
    if (ok) { const b = Math.round(cap * 0.25); run.load[sp] += b; text = `Struck it rich: +${b} ${sp === "data" ? "🧬" : "✨"} in the hold`; }
    else { const lost = Math.round(loadTotal(run) * 0.25); const f = 1 - 0.25; run.load.metal *= f; run.load.exotic *= f; text = `Cave-in: lost ${lost} from the hold`; }
  }
  if (sg.kind === "storm") { if (ok) { run.mult.rate *= 1.5; text = "Charged particles: harvesting 50% faster"; } else { run.mult.rate *= 0.6; text = "Storm damage: harvesting 40% slower"; } }
  if (sg.kind === "strange") { if (ok) { const b = Math.round(6 + cap * 0.15); run.load.data += b; text = `Decoded it: +${b} 🧬 data`; } else { run.pause = 8; text = "Wild goose chase: harvesting paused 8s"; } }
  ship.sigResult = { kind: ok ? "win" : "lose", title: sg.title, text, at: s.time };
  return { result: ok ? "win" : "lose", text };
}
function finishRun(s, ship, rng) {
  const run = ship.run, z = s.zones[run.zone], st = shipStats(s, ship);
  const got = { metal: Math.round(run.load.metal), exotic: Math.round(run.load.exotic), data: Math.round(run.load.data) };
  if (run.rare) { got.exotic += run.rare; got.rare = true; }
  for (const k of ["metal", "exotic", "data"]) s[k] += got[k];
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
    if (run.signal) { run.signal.left -= dt; if (run.signal.left <= 0) answerSignal(s, ship, false, rng); }
    run.t += dt;
    if (run.phase === "out") { if (run.t >= run.fly) { run.phase = "harvest"; run.t = 0; } continue; }
    if (run.phase === "harvest") {
      const z = s.zones[run.zone], st = shipStats(s, ship), cap = st.cargo, T = SF.zoneTypes[z.type];
      if (run.pause > 0) { run.pause -= dt; continue; }
      // harvesting happens in ticks: every unit pulled aboard is rolled (e.g. 95% metal, 5% exotic)
      run.acc = (run.acc || 0) + harvestRate(s, ship, z) * run.mult.rate * dt;
      const p = specialOdds(s, ship, z), dataChance = st.lab * 0.04 * (z.type === "anomaly" ? 3 : 1);
      while (run.acc >= 1 && loadTotal(run) < cap) {
        run.acc -= 1;
        const special = rng() < p;
        if (special) { if (T.special === "data") { run.load.data++; run.filled++; } else run.load.exotic++; run.lastDrop = { kind: T.special, at: s.time }; }
        else { run.load.metal++; if (!run.lastDrop || s.time - run.lastDrop.at > 0.8) run.lastDrop = { kind: "metal", at: s.time }; }
        if (rng() < dataChance) { run.load.data++; run.lastDrop = { kind: "data", at: s.time }; }   // labs pick up data alongside
        if (rng() < 0.004 * st.scan * z.d) { const lump = Math.round(3 + 2 * z.d); run.rare += lump; run.lastDrop = { kind: "rare", at: s.time, n: lump }; }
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
function moduleUnlocked(s, id) { const m = SF.modules[id]; return !m.research || s.research[m.research]; }
function buyModule(s, id) { if (!moduleUnlocked(s, id) || !pay(s, SF.modules[id].cost)) return false; s.inv[id] = (s.inv[id] || 0) + 1; return true; }
function placeModule(s, ship, i, id) {
  if (ship.run || !(s.inv[id] > 0)) return false;
  if (ship.grid[i]) s.inv[ship.grid[i]] = (s.inv[ship.grid[i]] || 0) + 1;
  ship.grid[i] = id; s.inv[id]--; return true;
}
function moveModule(s, ship, from, to) {   // move to an empty slot, or swap two modules
  if (ship.run || from === to || !ship.grid[from]) return false;
  const a = ship.grid[from]; ship.grid[from] = ship.grid[to]; ship.grid[to] = a; return true;
}
function buyAndPlace(s, ship, i, id) { if (ship.run || !buyModule(s, id)) return false; return placeModule(s, ship, i, id); }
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

if (typeof module !== "undefined") module.exports = { SF, seeded, makeSector, newSF, newShip, gridSize, neighbors, shipStats, canReach, runTime, zoneLoot, launch, flyTime, harvestRate, specialOdds, recall, runProgress, timeLeft, loadTotal,
  makeSignal, answerSignal, finishRun, stepSF, afford, pay, moduleUnlocked, buyModule, placeModule, removeModule, moveModule, buyAndPlace, upgradeHull, buySecondShip, doResearch };
