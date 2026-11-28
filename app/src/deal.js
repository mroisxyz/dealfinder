// Flags and summaries are computed from recorded prices and reference types.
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

export const FLAG_HELP = {
  'NEW LOW': 'The source records a notably low absolute price.',
  'REAL DEAL': 'At least 25% off with no reference-price warning.',
  'WORTH A LOOK': 'A smaller cut; read the note before buying.',
  'INFLATED REF': 'Aggregator reference is over 2.2x the sale price.',
  'FAKE DISCOUNT': 'Estimated reference with more than 60% off.',
  'NOT A DEAL': 'Under 10% off — effectively the regular price.'
};

export const FLAG_COLOR = {
  'NEW LOW': 'var(--teal)',
  'REAL DEAL': 'var(--gold)',
  'WORTH A LOOK': 'var(--muted)',
  'INFLATED REF': 'var(--rose)',
  'FAKE DISCOUNT': 'var(--rose)',
  'NOT A DEAL': 'var(--faint)'
};

// Verdicts are derived from the record's own prices and reference source, never stored.
export function flagDeal(deal) {
  const pct = discountPercent(deal);
  const flags = [];
  if (deal.notablyLow) flags.push('NEW LOW');
  if (deal.usualSource === 'aggregator' && deal.usual > deal.price * 2.2) flags.push('INFLATED REF');
  if (deal.usualSource === 'estimated' && pct > 60) flags.push('FAKE DISCOUNT');
  if (pct < 10) flags.push('NOT A DEAL');
  if (!flags.length && pct >= 25) flags.push('REAL DEAL');
  if (!flags.length) flags.push('WORTH A LOOK');
  return flags.slice(0, 2);
}

// Enriched records carry evidence, reference type and flags to every view.
export function enrich(deal) {
  const flags = flagDeal(deal);
  return {
    ...deal,
    pct: discountPercent(deal),
    saved: saving(deal),
    flags,
    flag: flags[0],
    color: FLAG_COLOR[flags[0]],
    checked: CHECK_TIME,
    usualEstimated: deal.usualSource === 'estimated'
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
    .sort((a, b) => b.pct - a.pct || b.saved - a.saved || a.id.localeCompare(b.id));
}

export function totalSavings(pool) {
  return round1(pool.reduce((sum, deal) => sum + saving(deal), 0));
}

export function savingsTotal(pool) {
  return totalSavings(pool);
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

export function newLowCount(pool) {
  return pool.filter((d) => flagDeal(d).includes('NEW LOW')).length;
}

export function inflatedCount(pool) {
  return pool.filter((d) => flagDeal(d).includes('INFLATED REF')).length;
}

export function fakeCount(pool) {
  return pool.filter((d) => flagDeal(d).includes('FAKE DISCOUNT')).length;
}

export function storeCount(pool) {
  return new Set(pool.map((d) => d.store)).size;
}

export function checkedCount(pool) {
  return pool.length + pool.filter((d) => Boolean(d.sourceUrl)).length;
}

export function flagCounts(pool) {
  const counts = {};
  pool.forEach((deal) => flagDeal(deal).forEach((flag) => { counts[flag] = (counts[flag] || 0) + 1; }));
  return counts;
}

export function dealsByFlag(pool, flag) {
  return pool.filter((deal) => flagDeal(deal).includes(flag));
}

export function featuredDeal(pool) {
  if (!pool.length) return null;
  return pool.slice().sort((a, b) =>
    Number(b.flags.includes('NEW LOW')) - Number(a.flags.includes('NEW LOW')) ||
    b.saved - a.saved || b.pct - a.pct || a.id.localeCompare(b.id))[0];
}

// A stable ripple between the two recorded prices — no clock, no random input.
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
  if (deal.flags.includes('NEW LOW')) pros.push('The source records a notably low absolute price.');
  if (deal.flags.includes('REAL DEAL')) pros.push('Clears the 25% bar with no reference-price warning.');
  const cons = [];
  if (deal.flags.includes('INFLATED REF')) cons.push('The aggregator reference price may overstate the saving.');
  if (deal.flags.includes('FAKE DISCOUNT')) cons.push('The reference price is estimated, so the percentage is approximate.');
  if (deal.flags.includes('NOT A DEAL')) cons.push('Under 10% off — treat this as the regular price.');
  if (deal.usualSource === 'aggregator' && !deal.flags.includes('INFLATED REF')) cons.push('Reference price comes from an aggregator, not the store page.');
  if (deal.conditions.length) cons.push(deal.conditions[0]);
  if (deal.code && /coupon/i.test(deal.code)) cons.push(deal.code);
  if (!cons.length) cons.push('Verify stock, variant and seller terms at checkout.');
  return { pros, cons };
}

export function storedBy(pool) {
  const counts = {};
  pool.forEach((d) => { counts[d.store] = (counts[d.store] || 0) + 1; });
  return counts;
}
