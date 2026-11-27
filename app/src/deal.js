// MATH: raw prices produce the discount and verdict; no figure is hard-coded here.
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

// GRADES: STRONG needs 45%+ plus a low price, GOOD covers 25-44%, MILD is below that.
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

const SEARCH_URLS = {
  Amazon: (q) => 'https://www.amazon.com/s?k=' + encodeURIComponent(q),
  'Best Buy': (q) => 'https://www.bestbuy.com/site/searchpage.jsp?st=' + encodeURIComponent(q),
  Walmart: (q) => 'https://www.walmart.com/search?q=' + encodeURIComponent(q),
  PlayStation: (q) => 'https://www.playstation.com/en-us/search/?q=' + encodeURIComponent(q)
};

// CROSS-STORE: generated search links let a shopper verify elsewhere ourselves never checked.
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
