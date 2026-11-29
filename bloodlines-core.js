// Bloodlines prototype core: rules only, shared by the page and test sims.
// Pair dragons, hatch eggs, chase better babies. Genes decide looks and power; some genes are hidden (recessive).
// The era's law decides which dragon is "best". Requests ask for exact looks. Trials push your champion further.
const BL = {
  genes: {
    // alleles in dominance order: an earlier allele hides a later one. The last one in each list is a mutation (very rare).
    color:   { label: "Colour",  alleles: ["R", "G", "B", "A"], names: { R: "Crimson", G: "Jade", B: "Azure", A: "Aurum" }, mutant: "A" },
    element: { label: "Element", alleles: ["F", "S", "I", "V"], names: { F: "Fire", S: "Storm", I: "Frost", V: "Void" }, mutant: "V" },
    size:    { label: "Size",    alleles: ["L", "s"], names: { L: "Large", s: "Small" } },
    wings:   { label: "Wings",   alleles: ["W", "n"], names: { W: "Broad wings", n: "Narrow wings" } },
    horns:   { label: "Horns",   alleles: ["H", "p"], names: { H: "Horned", p: "Hornless" } },
  },
  colors: { R: "#d9483b", G: "#3fae6a", B: "#3f8fe0", A: "#e8c24a" },
  elementColors: { F: "#ff8a3d", S: "#b89cff", I: "#a8e4ff", V: "#5b3a8c" },
  mutationChance: 0.02,     // per gene per egg: one allele becomes a random allele (the mutant allele is half of those)
  vigorDrift: [-0.04, 0.14], // a baby's vigor = parents' average × (1 + random in this range)
  surgeChance: 0.04, surgeMult: 1.3,   // rare "strong blood" babies
  hatchTime: 30,            // seconds per egg
  breedCost: 10, breedCostGrowth: 1.06,   // gold, ×1.06 per generation of the parents
  sellRate: 1,              // gold = base power × 1
  trialBase: 25, trialGrowth: 1.5,        // trial n needs power 25 × 1.5^n
  trialsPerEra: 3,
  requestSlots: 3, requestEvery: 60, requestLasts: 600,
  start: { gold: 60, roost: 8, nests: 1 },
  shop: {
    nest:  { name: "Extra Nest",      base: 2, growth: 2.5, max: 3, desc: "Incubate one more egg at a time" },
    roost: { name: "Bigger Roost",    base: 1, growth: 1.8, max: 8, desc: "+2 roost spaces" },
    quick: { name: "Warm Hearth",     base: 2, growth: 2,   max: 3, desc: "Eggs hatch 20% faster" },
    lore:  { name: "Lore Keeper",     base: 3, growth: 3,   max: 1, desc: "Studying a dragon is free" },
  },
  studyCost: 15,
};
// Era laws: each changes which traits are strong. A new era starts after 3 trials.
BL.laws = [
  { id: "frost",  name: "The Long Winter",  desc: "Frost dragons ×1.6 power, Fire ×0.7",          mult: p => p.element === "I" ? 1.6 : p.element === "F" ? 0.7 : 1 },
  { id: "storm",  name: "Age of Storms",    desc: "Storm dragons ×1.6, broad wings ×1.3",         mult: p => (p.element === "S" ? 1.6 : 1) * (p.wings === "W" ? 1.3 : 1) },
  { id: "embers", name: "The Ember Years",  desc: "Fire dragons ×1.6, Crimson ×1.25",             mult: p => (p.element === "F" ? 1.6 : 1) * (p.color === "R" ? 1.25 : 1) },
  { id: "lean",   name: "The Lean Times",   desc: "Small dragons ×1.8 (they need less food)",     mult: p => p.size === "s" ? 1.8 : 1 },
  { id: "iron",   name: "The Iron Age",     desc: "Horned dragons ×1.5, Hornless ×0.8",          mult: p => p.horns === "H" ? 1.5 : 0.8 },
  { id: "verdant",name: "The Verdant Bloom",desc: "Jade dragons ×1.7, Azure ×1.3",                mult: p => p.color === "G" ? 1.7 : p.color === "B" ? 1.3 : 1 },
];
BL.names = ["Ash", "Brine", "Cinder", "Dusk", "Ember", "Flint", "Gale", "Haze", "Ivy", "Jet", "Kestrel", "Lumen", "Moss", "Nyx", "Onyx", "Pyre",
  "Quill", "Rime", "Sable", "Thorn", "Umber", "Vesper", "Wisp", "Yara", "Zephyr", "Briar", "Coral", "Drift", "Echo", "Frost", "Glint", "Hollow"];

let nextId = 1;
function pick(arr, rng) { return arr[Math.floor(rng() * arr.length)]; }
function rankOf(gene, a) { return BL.genes[gene].alleles.indexOf(a); }
// what shows: the more dominant allele of the pair
function shown(d, gene) { const [a, b] = d.g[gene]; return rankOf(gene, a) <= rankOf(gene, b) ? a : b; }
function phen(d) { const p = {}; for (const k in BL.genes) p[k] = shown(d, k); return p; }
function lookKey(d) { const p = phen(d); return Object.keys(BL.genes).map(k => p[k]).join(""); }
function lookName(d) { const p = phen(d), G = BL.genes; return `${G.size.names[p.size]} ${G.color.names[p.color]} ${G.element.names[p.element]} dragon`; }

function newDragon(s, g, vigor, gen, parents, rng) {
  const d = { id: nextId++, name: pick(BL.names, rng || Math.random), g, vigor, gen, parents: parents || null, known: {} };
  // you always know an allele that shows; the second one is known only if both are the same allele... no: hidden until revealed
  for (const k in g) d.known[k] = [true, false];
  orderKnown(d);
  return d;
}
// keep the shown allele first so "known" lines up with what you see
function orderKnown(d) { for (const k in d.g) { const s0 = shown(d, k); if (d.g[k][0] !== s0) d.g[k] = [d.g[k][1], d.g[k][0]]; } }
function hiddenKnown(d, gene) { return d.known[gene][1]; }

function newBL(rng) {
  rng = rng || Math.random;
  const s = { gold: BL.start.gold, renown: 0, roost: [], nests: [], era: 0, trial: 0, trialsDone: 0, totalTrials: 0,
    requests: [], requestT: BL.requestEvery * 2, codex: {}, shop: { nest: 0, roost: 0, quick: 0, lore: 0 }, time: 0, hatched: 0, nextId: 1 };
  // four starting dragons with mixed (partly hidden) genes
  const starts = [
    { color: ["R", "B"], element: ["F", "I"], size: ["L", "s"], wings: ["n", "n"], horns: ["H", "p"] },
    { color: ["G", "B"], element: ["S", "F"], size: ["s", "s"], wings: ["W", "n"], horns: ["p", "p"] },
    { color: ["B", "B"], element: ["I", "S"], size: ["L", "L"], wings: ["W", "W"], horns: ["H", "H"] },
    { color: ["R", "G"], element: ["F", "S"], size: ["L", "s"], wings: ["W", "n"], horns: ["H", "p"] },
  ];
  for (const g of starts) s.roost.push(newDragon(s, g, 10, 1, null, rng));
  s.roost.forEach(d => noteCodex(s, d));
  s.nextId = nextId;
  return s;
}
function roostSize(s) { return BL.start.roost + 2 * s.shop.roost; }
function nestCount(s) { return BL.start.nests + s.shop.nest; }
function hatchTime(s) { return BL.hatchTime * Math.pow(0.8, s.shop.quick); }
function law(s) { return BL.laws[s.era % BL.laws.length]; }

// ----- Power -----
function basePower(d) {
  const p = phen(d);
  return d.vigor * (p.size === "L" ? 1.3 : 1) * (p.wings === "W" ? 1.2 : 1) * (p.horns === "H" ? 1.2 : 1)
    * (p.color === "A" ? 1.5 : 1) * (p.element === "V" ? 1.5 : 1);
}
function power(s, d) { return basePower(d) * law(s).mult(phen(d)); }
function bestDragon(s) { let b = null; for (const d of s.roost) if (!b || power(s, d) > power(s, b)) b = d; return b; }
function sellPrice(s, d) { return Math.max(1, Math.round(basePower(d) * BL.sellRate)); }

// ----- Breeding -----
function breedCost(s, a, b) { return Math.round(BL.breedCost * Math.pow(BL.breedCostGrowth, Math.max(a.gen, b.gen) - 1)); }
function canBreed(s, a, b) { return a && b && a !== b && s.nests.length < nestCount(s) && s.gold >= breedCost(s, a, b); }
function makeBaby(s, a, b, rng) {
  rng = rng || Math.random;
  const g = {};
  for (const k in BL.genes) {
    g[k] = [pick(a.g[k], rng), pick(b.g[k], rng)];
    if (rng() < BL.mutationChance) {   // mutation: one allele changes (half the time to the gene's rare mutant allele)
      const G = BL.genes[k], i = rng() < 0.5 ? 0 : 1;
      g[k][i] = G.mutant && rng() < 0.5 ? G.mutant : pick(G.alleles.filter(x => x !== G.mutant), rng);
    }
  }
  const [lo, hi] = BL.vigorDrift;
  let vigor = (a.vigor + b.vigor) / 2 * (1 + lo + rng() * (hi - lo));
  const surge = rng() < BL.surgeChance; if (surge) vigor *= BL.surgeMult;
  nextId = Math.max(nextId, s.nextId || 1);
  const d = newDragon(s, g, vigor, Math.max(a.gen, b.gen) + 1, [a.name, b.name], rng);
  s.nextId = nextId;
  d.surge = surge;
  return d;
}
function breed(s, a, b, rng) {
  if (!canBreed(s, a, b)) return null;
  s.gold -= breedCost(s, a, b);
  const baby = makeBaby(s, a, b, rng);
  // a baby that shows a recessive allele reveals that each parent carries it (if neither parent shows it)
  for (const k in BL.genes) {
    const x = shown(baby, k);
    for (const p of [a, b]) if (shown(p, k) !== x && p.g[k][1] === x) p.known[k][1] = true;
  }
  s.nests.push({ t: 0, baby });
  return baby;
}
function study(s, d) {
  const cost = s.shop.lore ? 0 : BL.studyCost;
  if (s.gold < cost) return false;
  s.gold -= cost; for (const k in d.known) d.known[k] = [true, true]; return true;
}
function noteCodex(s, d) { const k = lookKey(d); const isNew = !s.codex[k]; s.codex[k] = (s.codex[k] || 0) + 1; return isNew; }
function codexTotal() { let n = 1; for (const k in BL.genes) n *= BL.genes[k].alleles.length; return n; }

// ----- Roost -----
function release(s, d, gold) { const i = s.roost.indexOf(d); if (i < 0) return 0; s.roost.splice(i, 1); const g = gold === false ? 0 : sellPrice(s, d); s.gold += g; return g; }

// ----- Requests: buyers want an exact look -----
function newRequest(s, rng) {
  rng = rng || Math.random;
  const genes = Object.keys(BL.genes), n = 2 + (rng() < 0.4 ? 1 : 0), want = {};
  const pool = genes.slice(); while (Object.keys(want).length < n) { const k = pool.splice(Math.floor(rng() * pool.length), 1)[0];
    const G = BL.genes[k]; want[k] = pick(G.alleles.filter(x => x !== G.mutant), rng); }
  const gold = Math.round(30 * Math.pow(1.35, s.totalTrials) * n);
  return { want, gold, renown: n >= 3 ? 1 : 0, left: BL.requestLasts };
}
function fits(d, req) { const p = phen(d); return Object.keys(req.want).every(k => p[k] === req.want[k]); }
function fillRequest(s, i, d) {
  const r = s.requests[i]; if (!r || !fits(d, r)) return false;
  release(s, d, false); s.gold += r.gold; s.renown += r.renown; s.requests.splice(i, 1); return true;
}

// ----- Trials: the era's challenge -----
function trialNeed(s) { return BL.trialBase * Math.pow(BL.trialGrowth, s.totalTrials); }
function tryTrial(s, d) {
  if (!d || power(s, d) < trialNeed(s)) return false;
  s.totalTrials++; s.trialsDone++;
  s.gold += Math.round(trialNeed(s) * 0.8); s.renown += 1;
  if (s.trialsDone >= BL.trialsPerEra) { s.trialsDone = 0; s.era++; s.newEra = true; }
  return true;
}

// ----- Renown shop -----
function shopCost(s, id) { const u = BL.shop[id]; return Math.ceil(u.base * Math.pow(u.growth, s.shop[id])); }
function canShop(s, id) { return s.shop[id] < BL.shop[id].max && s.renown >= shopCost(s, id); }
function shopBuy(s, id) { if (!canShop(s, id)) return false; s.renown -= shopCost(s, id); s.shop[id]++; return true; }

// ----- Tick -----
function stepBL(s, dt, rng) {
  rng = rng || Math.random;
  s.time += dt;
  for (const n of s.nests) n.t += dt;
  // hatch finished eggs (needs a free roost space; otherwise the egg waits)
  for (let i = 0; i < s.nests.length; i++) {
    const n = s.nests[i];
    if (n.t >= hatchTime(s) && s.roost.length < roostSize(s)) {
      s.nests.splice(i--, 1); s.roost.push(n.baby); s.hatched++;
      n.baby.isNewLook = noteCodex(s, n.baby);
      (s.justHatched = s.justHatched || []).push(n.baby.id);
    }
  }
  for (const r of s.requests) r.left -= dt;
  s.requests = s.requests.filter(r => r.left > 0);
  if (s.requests.length < BL.requestSlots) { s.requestT += dt; if (s.requestT >= BL.requestEvery) { s.requestT = 0; s.requests.push(newRequest(s, rng)); s.newRequest = true; } }
}

if (typeof module !== "undefined") module.exports = { BL, shown, phen, lookKey, lookName, newBL, roostSize, nestCount, hatchTime, law, basePower, power,
  bestDragon, sellPrice, breedCost, canBreed, makeBaby, breed, study, noteCodex, codexTotal, release, newRequest, fits, fillRequest, trialNeed, tryTrial,
  shopCost, canShop, shopBuy, stepBL, hiddenKnown };
