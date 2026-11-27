// PRESETS: four named frames, every one with a fixed route and a full filter state.
import { defaultState } from './filters.js';

const ACCENTS = ['#ff6b35', '#ffd166', '#2ec4b6', '#ff5d8f', '#8b7cff'];

const PRESETS = {
  deals: {
    route: { name: 'list' },
    patch: {},
    phone: false
  },
  detail: {
    route: { name: 'detail', slug: 'apple-airpods-pro-3' },
    patch: {},
    phone: false
  },
  filters: {
    route: { name: 'list' },
    patch: { q: '', category: 'Home', store: 'Walmart', discount: '40', sort: 'discount-desc' },
    phone: false
  },
  phone: {
    route: { name: 'list' },
    patch: {},
    phone: true
  }
};

// DETERMINISM: the seed chooses an accent and grid offset only; no clock or random calls.
export function getShot(name, seed) {
  const key = Object.prototype.hasOwnProperty.call(PRESETS, name) ? name : null;
  if (!key) return null;
  const preset = PRESETS[key];
  const raw = String(seed == null ? '1' : seed);
  const number = /^\d+$/.test(raw) ? Number(raw) : 1;
  return {
    name: key,
    seed: number,
    accent: ACCENTS[number % ACCENTS.length],
    phone: preset.phone,
    route: { ...preset.route },
    state: { ...defaultState(), ...preset.patch }
  };
}
