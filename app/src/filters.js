// STATE: one plain object drives the controls; the search text stays out of the URL hash.
// Invariants: sorting never mutates the pool and counts come from live filtering.
export const SORTS = [
  { value: 'discount-desc', label: 'Biggest discount first' },
  { value: 'price-asc', label: 'Lowest price first' },
  { value: 'price-desc', label: 'Highest price first' },
  { value: 'save-desc', label: 'Most dollars saved' },
  { value: 'name-asc', label: 'Product name A–Z' }
];

export const DISCOUNTS = [
  { value: 'any', label: 'Any discount' },
  { value: '25', label: '25% off or more' },
  { value: '40', label: '40% off or more' },
  { value: '50', label: '50% off or more' }
];

// MATCH: only deals passing every active filter together remain in the visible set.
export function defaultState() {
  return { q: '', category: 'All', store: 'All', discount: 'any', sort: 'discount-desc' };
}

export function normalizeState(input) {
  const base = defaultState();
  if (!input || typeof input !== 'object') return base;
  return {
    q: typeof input.q === 'string' ? input.q : base.q,
    category: typeof input.category === 'string' ? input.category : base.category,
    store: typeof input.store === 'string' ? input.store : base.store,
    discount: DISCOUNTS.some((d) => d.value === input.discount) ? input.discount : base.discount,
    sort: SORTS.some((s) => s.value === input.sort) ? input.sort : base.sort
  };
}

function matchesQuery(deal, q) {
  if (!q) return true;
  const needle = q.trim().toLowerCase();
  if (!needle) return true;
  const haystack = [deal.product, deal.store, deal.category, deal.source, deal.note].join(' ').toLowerCase();
  return haystack.includes(needle);
}

export function applyFilters(deals, state) {
  const s = normalizeState(state);
  const floor = s.discount === 'any' ? 0 : Number(s.discount);
  return deals.filter((deal) => (
    matchesQuery(deal, s.q) &&
    (s.category === 'All' || deal.category === s.category) &&
    (s.store === 'All' || deal.store === s.store) &&
    deal.pct >= floor
  ));
}

export function sortDeals(deals, sort) {
  const list = deals.slice();
  switch (sort) {
    case 'price-asc': return list.sort((a, b) => a.price - b.price || b.pct - a.pct);
    case 'price-desc': return list.sort((a, b) => b.price - a.price || b.pct - a.pct);
    case 'save-desc': return list.sort((a, b) => b.saved - a.saved || a.price - b.price);
    case 'name-asc': return list.sort((a, b) => a.product.localeCompare(b.product));
    default: return list.sort((a, b) => b.pct - a.pct || a.price - b.price);
  }
}

// The active count feeds the pill summary and the visible "N active" label.
export function activeFilterCount(state) {
  const s = normalizeState(state);
  let n = 0;
  if (s.q.trim()) n++;
  if (s.category !== 'All') n++;
  if (s.store !== 'All') n++;
  if (s.discount !== 'any') n++;
  return n;
}

// SUMMARY: pill data and result copy are derived from the same normalized state.
export function filterPills(state) {
  const s = normalizeState(state);
  const pills = [];
  if (s.q.trim()) pills.push({ kind: 'q', value: '', label: 'Search: ' + s.q.trim().slice(0, 26) });
  if (s.category !== 'All') pills.push({ kind: 'category', value: 'All', label: 'Category: ' + s.category });
  if (s.store !== 'All') pills.push({ kind: 'store', value: 'All', label: 'Store: ' + s.store });
  if (s.discount !== 'any') {
    const found = DISCOUNTS.find((d) => d.value === s.discount);
    pills.push({ kind: 'discount', value: 'any', label: 'Discount: ' + (found ? found.label : s.discount) });
  }
  return pills;
}

export function resultCopy(count, total) {
  return 'Showing ' + count + ' of ' + total + ' deals';
}
