// The hash selects the screen; filter state stays deterministic in memory.
import { allDeals, findDeal } from './deal.js';
import { defaultState, normalizeState, applyFilters, sortDeals } from './filters.js';
import { listingHtml, detailHtml, auditHtml, notFoundHtml } from './views.js';
import { getShot } from './shots.js';

const pool = allDeals();
const app = document.getElementById('app');
const params = new URLSearchParams(location.search);
const preset = getShot(params.get('shot'), params.get('seed'));

let state = normalizeState(preset ? preset.state : null);
let firstRender = true;

document.body.setAttribute('data-shot', preset ? preset.name : '');
document.body.style.setProperty('--seed', String(preset ? preset.seed : 1));
if (preset) document.body.style.setProperty('--ember', preset.accent);

function parseHash() {
  const raw = location.hash.replace(/^#\/?/, '');
  if (raw.startsWith('deal/')) return { name: 'detail', slug: raw.slice(5) };
  if (raw === 'audit') return { name: 'audit' };
  return { name: 'list' };
}

// Every render ends at the top so a captured frame starts at the hero.
function render(focus) {
  const route = firstRender && preset ? preset.route : parseHash();
  if (route.name === 'detail') {
    const deal = findDeal(route.slug);
    app.innerHTML = deal ? detailHtml(deal, pool) : notFoundHtml(route.slug);
  } else if (route.name === 'audit') {
    app.innerHTML = auditHtml(pool);
  } else {
    const shown = sortDeals(applyFilters(pool, state), state.sort);
    app.innerHTML = listingHtml(shown, state, pool);
    wire(focus);
  }
  firstRender = false;
  window.scrollTo(0, 0);
}

function wire(focus) {
  const q = document.getElementById('q');
  if (q) {
    q.addEventListener('input', (event) => {
      const pos = event.target.selectionStart;
      state.q = event.target.value;
      render({ id: 'q', pos });
    });
  }

  ['category', 'store', 'discount', 'flag', 'sort'].forEach((id) => {
    const select = document.getElementById(id);
    if (!select) return;
    select.addEventListener('change', (event) => {
      state[id] = event.target.value;
      render();
    });
  });

  const clear = document.getElementById('clear');
  if (clear) {
    clear.addEventListener('click', () => {
      state = defaultState();
      render();
    });
  }

  if (focus && focus.id) {
    const el = document.getElementById(focus.id);
    if (el) {
      el.focus();
      if (typeof focus.pos === 'number' && typeof el.setSelectionRange === 'function') {
        el.setSelectionRange(focus.pos, focus.pos);
      }
    }
  }
}

window.addEventListener('hashchange', () => render());
render();
