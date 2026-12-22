// Crooked Bookie: rules only (no drawing), so fights can be simulated for balance.

// ===== NUMBERS TO TUNE =====
const CB = {
  startMoney: 100,
  fightsPerDue: 3,
  dues: [90, 140, 210, 300],   // the Boss's cut after fights 3, 6, 9 and 12
  poolBase: 130, poolGrow: 28,  // total crowd bets: base + grow per fight
  houseEdge: 0.92,              // payouts are this fraction of fair odds
  favouriteLove: 0.12,          // how much the crowd overbets the favourite
  handSize: 4, maxTricks: 3,
  riotAt: 100,
  calmClean: 12, calmRigged: 3, // suspicion lost after a clean / rigged fight
  upsetHeat: 55,                // extra suspicion when a rigged underdog wins
};

// ===== TRICKS ===== win: changes target's win chance. bets: share of all bets moved onto target.
const TRICKS = {
  sword:  { name: "Loosen a Strap", icon: "🔧", heat: 9,  target: true, win: -0.13, text: "Target's win chance −13%" },
  potion: { name: "Sleepy Potion",  icon: "🧪", heat: 17, target: true, win: -0.24, text: "Target's win chance −24%" },
  tonic:  { name: "Strength Tonic", icon: "💪", heat: 12, target: true, win: 0.17,  text: "Target's win chance +17%" },
  rumor:  { name: "Start a Rumor",  icon: "🤫", heat: 6,  target: true, bets: 0.18, text: "18% of all bets move onto the target" },
  drinks: { name: "Free Drinks",    icon: "🍺", heat: 5,  pool: 1.35, text: "Crowd bets 35% more" },
  guard:  { name: "Pay the Guard",  icon: "💰", heat: -18, cost: 30, text: "Costs $30, suspicion −18" },
  dive:   { name: "Paid to Lose",   icon: "🎭", heat: 28, target: true, win: -0.42, text: "Target's win chance −42%" },
  champ:  { name: "Fake Champion",  icon: "👑", heat: 11, target: true, bets: 0.35, text: "35% of all bets move onto the target" },
  double: { name: "Double or Nothing", icon: "🎲", heat: 10, stakes: 2, text: "This fight's win or loss is doubled" },
  fall:   { name: "Fall Guy",       icon: "🫵", heat: -35, once: true, text: "Suspicion −35. Used once, then gone" },
};
const STARTER = ["sword", "sword", "potion", "tonic", "rumor", "rumor", "drinks", "guard"];
const REWARDS = ["dive", "champ", "double", "fall", "potion", "tonic", "drinks", "guard"];
const NAMES = ["Gorb", "Lady Fang", "Mudge", "Three-Eyed Pete", "Skritch", "Big Wendel", "Ooze Bruce", "Nibbles", "Grandma Claw", "Thud", "Vexa", "Sir Drool", "Pickle", "Murk", "Hornsby", "Slappy"];

const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
function shuffle(a, rng) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

function newRun(rng = Math.random) {
  const g = { v: 1, money: CB.startMoney, heat: 0, fight: 0, deck: STARTER.slice(), draw: shuffle(STARTER, rng), discard: [], hand: [], used: [], phase: "bet", last: null, offer: null, end: null };
  setupFight(g, rng);
  return g;
}

function setupFight(g, rng = Math.random) {
  const names = shuffle(NAMES, rng), fav = rng() < 0.5 ? 0 : 1, p = 0.55 + rng() * 0.27;
  const base = fav === 0 ? p : 1 - p;
  g.m = [0, 1].map(i => ({ name: names[i], look: Math.floor(rng() * 1e6) }));
  g.base = base;
  const favShare = clamp(p + CB.favouriteLove, 0, 0.92);
  g.share = fav === 0 ? favShare : 1 - favShare;
  g.pool = CB.poolBase + CB.poolGrow * g.fight;
  g.used = []; g.phase = "bet"; g.last = null;
  g.discard.push(...g.hand); g.hand = [];
  while (g.hand.length < CB.handSize) {
    if (!g.draw.length) { if (!g.discard.length) break; g.draw = shuffle(g.discard, rng); g.discard = []; }
    g.hand.push(g.draw.pop());
  }
}

// The table as it stands with the tricks played so far
function table(g) {
  let p = g.base, share = g.share, pool = g.pool, stakes = 1;
  for (const u of g.used) {
    const t = TRICKS[u.id];
    if (t.win) p += u.on === 0 ? t.win : -t.win;
    if (t.bets) share += u.on === 0 ? t.bets : -t.bets;
    if (t.pool) pool *= t.pool;
    if (t.stakes) stakes *= t.stakes;
  }
  p = clamp(p, 0.04, 0.96); share = clamp(share, 0.05, 0.95); pool = Math.round(pool);
  const pays = [CB.houseEdge / g.base, CB.houseEdge / (1 - g.base)];
  const bets = [Math.round(pool * share)]; bets[1] = pool - bets[0];
  const net = [0, 1].map(i => Math.round((pool - bets[i] * pays[i]) * stakes));
  return { p: [p, 1 - p], bets, pays, net, pool };
}

function canPlay(g, i) {
  const t = TRICKS[g.hand[i]];
  return g.phase === "bet" && !!t && g.used.length < CB.maxTricks && (!t.cost || g.money >= t.cost);
}
function playTrick(g, i, on = null) {
  if (!canPlay(g, i)) return false;
  const id = g.hand[i], t = TRICKS[id];
  if (t.target && on !== 0 && on !== 1) return false;
  g.hand.splice(i, 1);
  g.money -= t.cost || 0;
  g.heat = Math.max(0, g.heat + t.heat);
  g.used.push({ id, on: t.target ? on : null });
  if (t.once) g.deck.splice(g.deck.indexOf(id), 1); else g.discard.push(id);
  return true;
}

function runFight(g, rng = Math.random) {
  if (g.phase !== "bet") return null;
  const t = table(g), win = rng() < t.p[0] ? 0 : 1;
  const rigged = g.used.some(u => TRICKS[u.id].heat > 0);
  const baseWin = win === 0 ? g.base : 1 - g.base;
  const upset = rigged && baseWin < 0.5 ? Math.round((0.5 - baseWin) * CB.upsetHeat) : 0;
  g.money += t.net[win];
  g.heat += upset;
  const riot = g.heat >= CB.riotAt;
  const calm = riot ? 0 : Math.min(g.heat, rigged ? CB.calmRigged : CB.calmClean);
  g.heat -= calm;
  g.fight++;
  g.last = { win, net: t.net[win], upset, calm, rigged, due: 0 };
  g.phase = "result";
  if (riot) { g.phase = "over"; g.end = "riot"; return g.last; }
  if (g.fight % CB.fightsPerDue === 0) {
    const n = g.fight / CB.fightsPerDue - 1, due = CB.dues[n];
    g.last.due = due;
    if (g.money < due) { g.phase = "over"; g.end = "broke"; return g.last; }
    g.money -= due;
    if (n === CB.dues.length - 1) { g.phase = "over"; g.end = "won"; return g.last; }
    g.offer = shuffle(REWARDS, rng).slice(0, 3);
  }
  return g.last;
}

function nextFight(g, pick = null, rng = Math.random) {
  if (g.phase !== "result") return false;
  if (g.offer) {
    if (!g.offer.includes(pick)) return false;
    g.deck.push(pick); g.draw.push(pick); g.offer = null;   // new trick is on top, so you get it right away
  }
  setupFight(g, rng);
  return true;
}
function nextDue(g) { const n = Math.floor(g.fight / CB.fightsPerDue); return { amount: CB.dues[Math.min(n, CB.dues.length - 1)], inFights: CB.fightsPerDue - g.fight % CB.fightsPerDue }; }

if (typeof module !== "undefined") module.exports = { CB, TRICKS, STARTER, newRun, table, canPlay, playTrick, runFight, nextFight, nextDue };
