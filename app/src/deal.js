// MATH: discounts and verdicts are computed from raw prices; nothing here is hard-coded.
import { DEALS, CHECK_TIME } from './data.js';

const round1 = (n) => Math.round(n * 10) / 10;

export function money(value) {
  return '$' + value.toFixed(2).replace(/\.00$/, '');
}

export function discountPercent(deal) {
  if (!deal.usual || deal.usual <= deal.price) return 0;
  return round1(((deal.usual - deal.price) / deal.usual) * 100);
}

export function saving(deal) {
  return round1(deal.usual - deal.price);
}

// GRADES: STRONG needs 45%+ and a low price, GOOD spans 25–44%, and MILD sits below it.
export function verdict(deal) {
  const pct = discountPercent(deal);
  if (pct >= 45 && deal.notablyLow) return 'STRONG';
  if (pct >= 25) return 'GOOD';
  return 'MILD';
}

export const VERDICT_HELP = {
  STRONG: '45%+ and a notably low absolute price',
  GOOD: '25–44% off — worth a look',
  MILD: 'Under 25% — often routine, read the note'
};

const VERDICT_COLOR = {
  STRONG: 'var(--strong)',
  GOOD: 'var(--good)',
  MILD: 'var(--mild)'
};

export function enrich(deal) {
  const grade = verdict(deal);
  return {
    ...deal,
    pct: discountPercent(deal),
    saved: saving(deal),
    grade,
    color: VERDICT_COLOR[grade],
    checked: CHECK_TIME
  };
}

export function allDeals() {
  return DEALS.map(enrich);
}

export function findDeal(slug) {
  const raw = DEALS.find((d) => d.id === slug);
  return raw ? enrich(raw) : null;
}

export function relatedDeals(deal, pool) {
  return pool
    .filter((d) => d.category === deal.category && d.id !== deal.id)
    .sort((a, b) => b.pct - a.pct);
}

// LEDGER: summary numbers are summed from the enriched pool, never stored in data.js.
export function totalSavings(pool) {
  return round1(pool.reduce((sum, deal) => sum + saving(deal), 0));
}

export function savingsByCategory(pool) {
  const totals = {};
  pool.forEach((deal) => {
    if (!totals[deal.category]) totals[deal.category] = { category: deal.category, saved: 0, count: 0 };
    totals[deal.category].saved += saving(deal);
    totals[deal.category].count += 1;
  });
  return Object.keys(totals)
    .map((key) => ({ ...totals[key], saved: round1(totals[key].saved) }))
    .sort((a, b) => b.saved - a.saved || a.category.localeCompare(b.category));
}

export function featuredDeal(pool) {
  if (!pool.length) return null;
  return pool.slice().sort((a, b) =>
    Number(b.grade === 'STRONG') - Number(a.grade === 'STRONG') ||
    b.saved - a.saved || b.pct - a.pct || a.id.localeCompare(b.id))[0];
}

export function ratingFor(grade) {
  if (grade === 'STRONG') return 3;
  if (grade === 'GOOD') return 2;
  return 1;
}

// TRACE: a stable sine/cosine ripple between the two recorded prices — no clock, no random.
export function priceTrace(deal) {
  const seed = String(deal.id).split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const steps = 11;
  const span = Math.max(0, deal.usual - deal.price);
  const values = [];
  for (let i = 0; i < steps; i += 1) {
    const t = i / (steps - 1);
    const wave = (Math.sin((i + seed) * 1.7) * 0.06 + Math.cos((i + seed) * 0.9) * 0.035) * (1 - t * 0.35);
    const level = Math.min(1, Math.max(0, t + wave));
    values.push(round1(deal.usual - span * level));
  }
  values[0] = round1(deal.usual);
  values[steps - 1] = round1(deal.price);
  return values;
}

export function prosAndCons(deal) {
  const pros = [money(deal.saved) + ' below the recorded usual price (' + deal.pct.toFixed(1) + '% off).'];
  if (deal.notablyLow) pros.push('A notably low absolute price at the time of the check.');
  if (deal.grade === 'STRONG') pros.push('Clears the STRONG bar: 45% or more with a low absolute price.');
  else if (deal.grade === 'GOOD') pros.push('A GOOD verdict — a meaningful cut, not routine.');
  const cons = [];
  if (deal.usualEstimated) cons.push('Usual price is a category estimate, so the percentage is approximate.');
  if (!deal.notablyLow) cons.push('Not a rare absolute low — compare before committing.');
  if (deal.conditions.length) cons.push(deal.conditions[0]);
  if (deal.code && /coupon/i.test(deal.code)) cons.push(deal.code);
  if (!cons.length) cons.push('Verify stock, variant and seller terms at checkout.');
  return { pros, cons };
}

const SEARCH_URLS = {
  Amazon: (q) => 'https://www.amazon.com/s?k=' + encodeURIComponent(q),
  'Best Buy': (q) => 'https://www.bestbuy.com/site/searchpage.jsp?st=' + encodeURIComponent(q),
  Walmart: (q) => 'https://www.walmart.com/search?q=' + encodeURIComponent(q),
  PlayStation: (q) => 'https://www.playstation.com/en-us/search/?q=' + encodeURIComponent(q)
};

// CROSS-STORE: generated search links let a shopper verify elsewhere we never checked.
export function crossStoreLinks(deal) {
  return Object.keys(SEARCH_URLS)
    .filter((store) => store !== deal.store)
    .map((store) => ({
      store,
      url: SEARCH_URLS[store](deal.product),
      label: 'Search ' + store
    }));
}

export function storedBy(pool) {
  const counts = {};
  pool.forEach((d) => { counts[d.store] = (counts[d.store] || 0) + 1; });
  return counts;
}
