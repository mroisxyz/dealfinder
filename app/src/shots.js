import { DEALS } from './data.js';
import { flagDeal } from './deal.js';
import { defaultState } from './filters.js';

const ACCENTS = ['#ff6b35', '#ffd166', '#2ec4b6', '#ff5d8f', '#8b7cff'];

// Detail uses the longest quoted evidence among NEW LOW deals; id order breaks ties.
const strongestEvidence = DEALS
  .filter((deal) => flagDeal(deal).includes('NEW LOW'))
  .sort((a, b) => b.evidence.length - a.evidence.length || a.id.localeCompare(b.id))[0];

const PRESETS = {
  cover: { route: { name: 'list' }, patch: {} },
  detail: { route: { name: 'detail', slug: strongestEvidence.id }, patch: {} },
  audit: { route: { name: 'audit' }, patch: {} },
  phone: { route: { name: 'list' }, patch: {} }
};

// The seed selects an accent only; no clock or random input touches a preset.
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
    route: { ...preset.route },
    state: { ...defaultState(), ...preset.patch }
  };
}
