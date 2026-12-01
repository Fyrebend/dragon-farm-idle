// Wyrmgarden core: rules only, shared by the page and test sims.
// A hatchling dragon's lair is a small 4×4 garden. Every pulse, neighbouring tiles react by hidden laws.
// Discover the laws, grow what the dragon craves, and each stage of growth brings new tiles and new laws.
const WG = {
  size: 4,
  pulse: 12,                 // seconds between pulses while playing
  offlinePulses: 60,         // most pulses simulated while away (the garden settles; flights still finish)
  windEvery: 150,            // seconds: the wind blows in a basic tile so you're never stuck
  tiles: {
    ember:   { name: "Ember",       icon: "🔥", color: "#ff7a3d", basic: true,  desc: "Warm. Things change near it." },
    moss:    { name: "Moss",        icon: "🌿", color: "#5fbf62", basic: true,  desc: "Soft and alive. It wants to grow." },
    stone:   { name: "Stone",       icon: "🪨", color: "#9a9aa6", basic: true,  desc: "Patient. Heat it enough and it gives." },
    dew:     { name: "Dew",         icon: "💧", color: "#6ec6ff", basic: true,  desc: "Cool water from the high cliffs.", stage: 2 },
    gold:    { name: "Gold",        icon: "🪙", color: "#ffd24a", basic: true,  desc: "Every dragon's weakness.", stage: 3 },
    ash:     { name: "Ash",         icon: "🌫", color: "#8a8478", food: true,  desc: "What fire leaves behind." },
    magma:   { name: "Magma",       icon: "🌋", color: "#ff4a2a", food: true,  desc: "Stone that remembers being molten." },
    steam:   { name: "Steam",       icon: "♨", color: "#cfe6f2", food: true,  desc: "Restless. It won't stay steam for long." },
    soil:    { name: "Soil",        icon: "🟫", color: "#8a5a34", food: true,  desc: "Ash, made fertile." },
    bloom:   { name: "Bloom",       icon: "🌸", color: "#ff8ac8", food: true,  desc: "A flower only dragons can grow." },
    obsidian:{ name: "Obsidian",    icon: "⬛", color: "#3a2a4a", food: true,  desc: "Glass born of fire and water." },
    gilded:  { name: "Molten gold", icon: "✨", color: "#ffb52a", food: true,  desc: "Gold, loosened by magma." },
    crystal: { name: "Crystal",     icon: "💎", color: "#9ae6ff", food: true,  desc: "It hums when the dragon is near." },
    heart:   { name: "Dragonheart", icon: "❤️‍🔥", color: "#ff3a6a", food: true,  desc: "The rarest thing a lair can grow." },
  },
  // Laws: when a tile of type `on` has the right neighbours at a pulse, it becomes `to` (all tiles update at once).
  laws: [
    { id: "burn",    on: "moss",   need: { ember: 1 }, to: "ash",      hint: "Something green meets something hot", text: "Moss next to Ember burns to Ash" },
    { id: "melt",    on: "stone",  need: { ember: 2 }, to: "magma",    hint: "A patient thing, warmed from two sides", text: "Stone touching 2 Embers melts to Magma" },
    { id: "boil",    on: "dew",    need: { ember: 1 }, to: "steam",    hint: "Water meets fire", text: "Dew next to Ember boils to Steam", stage: 2 },
    { id: "condense",on: "steam",  need: {}, without: "ember", to: "dew", hint: "What rises must fall, once the heat is gone", text: "Steam with no Ember beside it condenses back to Dew", stage: 2 },
    { id: "grow",    on: "moss",   need: { dew: 1 }, spread: "moss", hint: "Green, watered", text: "Moss next to Dew spreads into an empty space beside it", stage: 2 },
    { id: "fertile", on: "ash",    need: { dew: 1 }, to: "soil",     hint: "The remains of fire, watered", text: "Ash next to Dew becomes Soil", stage: 2 },
    { id: "bloom",   on: "soil",   need: { moss: 1 }, to: "bloom",   hint: "Rich earth and living green", text: "Soil next to Moss bursts into Bloom", stage: 2 },
    { id: "quench",  on: "magma",  need: { dew: 1 }, to: "obsidian", hint: "Molten rock, suddenly cooled", text: "Magma next to Dew quenches to Obsidian", stage: 2 },
    { id: "gild",    on: "gold",   need: { magma: 1 }, to: "gilded", hint: "Treasure, too close to the heat", text: "Gold next to Magma turns to Molten gold", stage: 3 },
    { id: "crystal", on: "gilded", need: { bloom: 1 }, to: "crystal", hint: "Molten treasure, cooled by a flower", text: "Molten gold next to a Bloom sets into Crystal", stage: 3 },
    { id: "heart",   on: "crystal",need: { obsidian: 2, bloom: 1 }, to: "heart", hint: "A crystal cradled in dark glass and petals", text: "Crystal touching 2 Obsidian and a Bloom becomes a Dragonheart", stage: 3, secret: true },
  ],
  stages: [
    { name: "Egg",       icon: "🥚", wants: {},                         unlocks: "" },
    { name: "Hatchling", icon: "🐣", wants: { ash: 3, magma: 1 },        unlocks: "Dew from the high cliffs, the cliff flight, and new laws to discover" },
    { name: "Whelp",     icon: "🦎", wants: { steam: 2, bloom: 2, obsidian: 1 }, unlocks: "Gold, longer flights, and new laws to discover" },
    { name: "Drake",     icon: "🐲", wants: { crystal: 1, gilded: 2 },  unlocks: "The dragon's deepest craving…" },
    { name: "Wyrm",      icon: "🐉", wants: { heart: 1 },                unlocks: "" },
    { name: "Elder Wyrm",icon: "🌟", wants: null,                        unlocks: "" },
  ],
  // Flights bring back tiles. Longer flights carry more and find rarer things; they unlock with growth.
  flights: [
    { id: "near", name: "Circle the nest", time: 90,   stage: 1, haul: 3 },
    { id: "cliff",name: "Fly to the cliffs", time: 600,  stage: 2, haul: 7 },
    { id: "far",  name: "Cross the mountains", time: 2700, stage: 3, haul: 14, rare: true },
    { id: "deep", name: "A long journey", time: 3 * 3600, stage: 3, haul: 30, rare: true },
  ],
};

function seededWG(seed) { let x = seed % 2147483647; if (x <= 0) x += 2147483646; return () => (x = x * 16807 % 2147483647) / 2147483647; }

function newWG() {
  const g = Array(WG.size * WG.size).fill(null);
  return { grid: g, pouch: { ember: 3, moss: 4, stone: 3 }, stage: 1, fed: {}, laws: {}, seen: {}, flight: null, time: 0, pulseT: 0, windT: 0, pulses: 0, log: [], hearts: 0 };
}
function nbrs(i) { const n = WG.size, x = i % n, y = Math.floor(i / n), o = []; if (x > 0) o.push(i - 1); if (x < n - 1) o.push(i + 1); if (y > 0) o.push(i - n); if (y < n - 1) o.push(i + n); return o; }
function lawActive(w, L) { return !L.stage || w.stage >= L.stage; }
function basicsAvailable(w) { return Object.keys(WG.tiles).filter(k => WG.tiles[k].basic && (!WG.tiles[k].stage || w.stage >= WG.tiles[k].stage)); }

// One pulse: every tile looks at its neighbours (as they were) and applies the first law that fits. Returns what happened.
function pulse(w, rng) {
  rng = rng || Math.random;
  const g = w.grid, next = g.slice(), events = [], spreadTo = new Set();
  g.forEach((t, i) => {
    if (!t) return;
    const nb = nbrs(i).map(j => g[j]), count = k => nb.filter(x => x === k).length;
    for (const L of WG.laws) {
      if (L.on !== t || !lawActive(w, L)) continue;
      if (!Object.keys(L.need).every(k => count(k) >= L.need[k])) continue;
      if (L.without && count(L.without) > 0) continue;
      if (L.spread) {
        const empty = nbrs(i).filter(j => !g[j] && !spreadTo.has(j)); if (!empty.length) continue;
        const j = empty[Math.floor(rng() * empty.length)]; spreadTo.add(j); next[j] = L.spread; events.push({ law: L.id, at: j, from: i });
      } else { next[i] = L.to; events.push({ law: L.id, at: i }); }
      break;
    }
  });
  w.grid = next; w.pulses++;
  const fresh = [];
  for (const e of events) { if (!w.laws[e.law]) { w.laws[e.law] = true; fresh.push(e.law); } }
  w.grid.forEach(t => { if (t) w.seen[t] = true; });
  return { events, fresh };
}

function place(w, i, t) { if (w.grid[i] || !(w.pouch[t] > 0)) return false; w.pouch[t]--; w.grid[i] = t; w.seen[t] = true; return true; }
function pickUp(w, i) { const t = w.grid[i]; if (!t) return false; w.pouch[t] = (w.pouch[t] || 0) + 1; w.grid[i] = null; return true; }
function wants(w) { const S = WG.stages[w.stage]; return S && S.wants ? S.wants : null; }
function stillWants(w, t) { const W = wants(w); return W && W[t] ? Math.max(0, W[t] - (w.fed[t] || 0)) : 0; }
function feed(w, t, fromGridIndex) {   // feed the dragon a tile from the lair or the pouch
  if (w.flight || !stillWants(w, t)) return false;
  if (fromGridIndex != null) { if (w.grid[fromGridIndex] !== t) return false; w.grid[fromGridIndex] = null; }
  else { if (!(w.pouch[t] > 0)) return false; w.pouch[t]--; }
  w.fed[t] = (w.fed[t] || 0) + 1;
  return true;
}
function readyToGrow(w) { const W = wants(w); return !!W && Object.keys(W).every(k => (w.fed[k] || 0) >= W[k]); }
function grow(w) { if (!readyToGrow(w)) return false; w.stage++; w.fed = {}; if (WG.stages[w.stage].name === "Wyrm") w.hearts = 0; return true; }

function startFlight(w, id) {
  const F = WG.flights.find(f => f.id === id); if (!F || w.flight || w.stage < F.stage) return false;
  w.flight = { id, t: 0, time: F.time }; return true;
}
function flightHaul(w, F, rng) {
  const pool = basicsAvailable(w), out = {};
  for (let k = 0; k < F.haul; k++) { const t = pool[Math.floor(rng() * pool.length)]; out[t] = (out[t] || 0) + 1; }
  if (F.rare) { const rares = ["obsidian", "bloom", "magma"].filter(t => w.seen[t]); if (rares.length && rng() < 0.6) { const t = rares[Math.floor(rng() * rares.length)]; out[t] = (out[t] || 0) + 1; } }
  return out;
}

// Advance time: pulses, wind, flights. Returns notable things for the page to show.
function stepWG(w, dt, rng, maxPulses) {
  rng = rng || Math.random; w.time += dt;
  const out = { pulses: [], wind: [], landed: null };
  w.pulseT += dt; let n = 0;
  while (w.pulseT >= WG.pulse && (maxPulses == null || n < maxPulses)) { w.pulseT -= WG.pulse; out.pulses.push(pulse(w, rng)); n++; }
  if (maxPulses != null && n >= maxPulses) w.pulseT = Math.min(w.pulseT, WG.pulse);
  w.windT += dt;
  while (w.windT >= WG.windEvery) { w.windT -= WG.windEvery; const pool = basicsAvailable(w), t = pool[Math.floor(rng() * pool.length)]; w.pouch[t] = (w.pouch[t] || 0) + 1; out.wind.push(t); }
  if (w.flight) {
    w.flight.t += dt;
    if (w.flight.t >= w.flight.time) {
      const F = WG.flights.find(f => f.id === w.flight.id), haul = flightHaul(w, F, rng);
      for (const k in haul) w.pouch[k] = (w.pouch[k] || 0) + haul[k];
      out.landed = { flight: F, haul }; w.flight = null;
    }
  }
  return out;
}

if (typeof module !== "undefined") module.exports = { WG, newWG, nbrs, pulse, place, pickUp, feed, wants, stillWants, readyToGrow, grow, startFlight, stepWG, seededWG, basicsAvailable, lawActive };
