// MARKS: tiny helpers escape all dynamic strings before they enter innerHTML.
import { CHECK_TIME, CATEGORIES, STORES } from './data.js';
import { VERDICT_HELP, crossStoreLinks, relatedDeals, money } from './deal.js';
import { SORTS, DISCOUNTS, activeFilterCount } from './filters.js';

export function esc(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function options(items, selected, allLabel) {
  const first = allLabel
    ? `<option value="All"${selected === 'All' ? ' selected' : ''}>${esc(allLabel)}</option>`
    : '';
  return first + items.map((item) => {
    const value = typeof item === 'string' ? item : item.value;
    const label = typeof item === 'string' ? item : item.label;
    return `<option value="${esc(value)}"${selected === value ? ' selected' : ''}>${esc(label)}</option>`;
  }).join('');
}

function masthead() {
  return `
    <header class="masthead">
      <div class="brand">
        <div class="brand-mark">P$</div>
        <div class="brand-name">The Price Ledger <span>/ 2026</span></div>
      </div>
      <div class="stamp">Checked ${esc(CHECK_TIME)}</div>
    </header>`;
}

function hero(pool) {
  const stores = new Set(pool.map((d) => d.store)).size;
  const strong = pool.filter((d) => d.grade === 'STRONG').length;
  return `
    <section class="hero">
      <div class="eyebrow">Black Friday / Cyber Monday &nbsp;·&nbsp; field notes</div>
      <h1>Deals, <em>checked.</em><br>Not just collected.</h1>
      <p>Every price below was recorded at the same moment from a named source. We show what it normally costs, what it costs now, and whether the discount is actually worth your money.</p>
      <div class="statline">
        <div class="stat"><b>${pool.length}</b><span>deals on the sheet</span></div>
        <div class="stat"><b>${stores}</b><span>stores compared</span></div>
        <div class="stat"><b>${strong}</b><span>strong verdicts</span></div>
        <div class="stat"><b>27 Nov</b><span>single check date</span></div>
      </div>
    </section>`;
}

function controls(state, count) {
  const active = activeFilterCount(state);
  return `
    <section class="controls" aria-label="Filters">
      <div class="panel-label">Filter the ledger${active ? ' &nbsp;·&nbsp; ' + active + ' active' : ''}</div>
      <div class="search-row">
        <span class="search-icon" aria-hidden="true">⌕</span>
        <input id="q" type="search" autocomplete="off" placeholder="Search product, store, source…" value="${esc(state.q)}" aria-label="Search deals">
      </div>
      <div class="filter-grid">
        <div class="field${state.category !== 'All' ? ' active' : ''}">
          <label for="category">Category</label>
          <select id="category">${options(CATEGORIES, state.category, 'All categories')}</select>
        </div>
        <div class="field${state.store !== 'All' ? ' active' : ''}">
          <label for="store">Store</label>
          <select id="store">${options(STORES, state.store, 'All stores')}</select>
        </div>
        <div class="field${state.discount !== 'any' ? ' active' : ''}">
          <label for="discount">Discount</label>
          <select id="discount">${options(DISCOUNTS, state.discount)}</select>
        </div>
        <div class="field">
          <label for="sort">Sort by</label>
          <select id="sort">${options(SORTS, state.sort)}</select>
        </div>
      </div>
    </section>
    <div class="toolbar">
      <h2>Showing ${count} ${count === 1 ? 'deal' : 'deals'}</h2>
      <div><span class="count">best first by default</span>${active ? ' <button class="clear" id="clear" type="button">Clear filters</button>' : ''}</div>
    </div>`;
}

export function dealCard(deal) {
  return `
    <article class="card" style="--verdict-color:${deal.color}">
      <div class="card-top">
        <span class="store-tag">${esc(deal.store)}</span>
        <div class="discount"><b>${deal.pct.toFixed(1)}%</b><span>OFF</span></div>
      </div>
      <h3>${esc(deal.product)}</h3>
      <div class="price-row">
        <span class="now">${money(deal.price)}</span>
        <span class="was">${money(deal.usual)}</span>
        <span class="save">save ${money(deal.saved)}</span>
      </div>
      <div class="verdict-row">
        <span class="verdict">${deal.grade}</span>
        ${deal.usualEstimated ? '<span class="estimate">usual price estimated</span>' : ''}
      </div>
      <p class="card-note">${esc(deal.note)}</p>
      <div class="card-meta">
        <div><b>Source:</b> ${esc(deal.source)}</div>
        <div><b>Checked:</b> ${esc(deal.checked)}</div>
      </div>
      <a class="card-link" href="#/deal/${esc(deal.id)}">Full check &amp; conditions <span>→</span></a>
      <a class="card-link" style="margin-top:8px;background:rgba(255,255,255,.03);border-color:var(--line);color:var(--muted)" href="${esc(deal.url)}" target="_blank" rel="noopener noreferrer">View at ${esc(deal.store)} <span>↗</span></a>
    </article>`;
}

function legend() {
  return `
    <div class="legend">
      ${Object.keys(VERDICT_HELP).map((key) => `<div><b style="color:var(--${key.toLowerCase()})">${key}</b>${esc(VERDICT_HELP[key])}</div>`).join('')}
      <div><b style="color:var(--faint)">SOURCE</b>Every card names where the price was reported.</div>
    </div>`;
}

function footer() {
  return `
    <footer class="footer">
      The Price Ledger · single check at ${esc(CHECK_TIME)} · prices in USD · store links are search pages, not tracked affiliate links.<br>
      We do not earn commissions. Verify price, stock and conditions at the store before buying.
    </footer>`;
}

export function listingHtml(deals, state, pool) {
  const cards = deals.length
    ? deals.map(dealCard).join('')
    : '<div class="empty"><b>No deals match those filters.</b>Try clearing a filter or searching a different product.</div>';
  return `
    <div class="shell">
      ${masthead()}
      ${hero(pool)}
      ${controls(state, deals.length)}
      <div class="grid">${cards}</div>
      ${legend()}
      ${footer()}
    </div>`;
}

// VIEWS: the detail screen places verdict, checked facts and caveats next to each other.
export function detailHtml(deal, pool) {
  const related = relatedDeals(deal, pool);
  const cross = crossStoreLinks(deal);
  const fact = (label, value) => `<div class="fact"><span>${esc(label)}</span><b>${esc(value)}</b></div>`;
  return `
    <div class="shell">
      ${masthead()}
      <a class="back" href="#/">← Back to the ledger</a>
      <div class="detail-hero" style="--verdict-color:${deal.color}">
        <section class="detail-main">
          <span class="store-tag">${esc(deal.store)} · ${esc(deal.category)}</span>
          <h1>${esc(deal.product)}</h1>
          <div class="price-row">
            <span class="now">${money(deal.price)}</span>
            <span class="was">${money(deal.usual)}</span>
            <span class="save">save ${money(deal.saved)} · ${deal.pct.toFixed(1)}% off</span>
          </div>
          <div class="verdict-row" style="margin-top:22px">
            <span class="verdict">${deal.grade}</span>
            ${deal.usualEstimated ? '<span class="estimate">usual price estimated</span>' : ''}
          </div>
          <div class="honest">
            <div class="panel-label">Is it really a deal?</div>
            <p>${esc(deal.note)}</p>
          </div>
        </section>
        <aside class="detail-side">
          <div class="side-title">The checked facts</div>
          ${fact('Sale price', money(deal.price))}
          ${fact('Usual price', money(deal.usual) + (deal.usualEstimated ? ' (estimated)' : ''))}
          ${fact('You save', money(deal.saved))}
          ${fact('Discount', deal.pct.toFixed(1) + '%')}
          ${fact('Store', deal.store)}
          ${fact('Source', deal.source)}
          ${fact('Checked', deal.checked)}
          ${fact('Code / condition', deal.code)}
          <div class="detail-actions">
            <a class="primary" href="${esc(deal.url)}" target="_blank" rel="noopener noreferrer">See it at ${esc(deal.store)} ↗</a>
            <a class="secondary" href="#/">Compare all deals</a>
          </div>
        </aside>
      </div>

      <section class="section">
        <h2>Conditions &amp; fine print</h2>
        <p>Read these before you buy — a good price can still be the wrong purchase.</p>
        <ul class="conditions">
          ${deal.conditions.map((c) => `<li><i>!</i><span>${esc(c)}</span></li>`).join('')}
        </ul>
      </section>

      <section class="section">
        <h2>Same product, other stores</h2>
        <p>These searches are generated for convenience. We did not check prices at these stores — treat them as a starting point, not a claim.</p>
        <div class="cross-grid">
          ${cross.map((c) => `<a class="cross" href="${esc(c.url)}" target="_blank" rel="noopener noreferrer"><b>${esc(c.store)} ↗</b><small>${esc(c.label)} for “${esc(deal.product)}”. Price unverified.</small></a>`).join('')}
        </div>
      </section>

      <section class="section">
        <h2>Also in ${esc(deal.category)}</h2>
        <p>Other checked deals in the same category, strongest discount first.</p>
        <div class="mini-grid">
          ${related.length ? related.map((d) => `<a class="mini" href="#/deal/${esc(d.id)}"><b>${esc(d.product)}</b><small>${d.pct.toFixed(1)}% off · ${money(d.price)} at ${esc(d.store)}</small></a>`).join('') : '<div class="empty">No other deals in this category were checked.</div>'}
        </div>
      </section>
      ${footer()}
    </div>`;
}

export function notFoundHtml(slug) {
  return `
    <div class="shell">
      ${masthead()}
      <div class="empty" style="margin-top:60px">
        <b>No checked deal for “${esc(slug)}”.</b>
        <p>The ledger only contains prices we actually recorded.</p>
        <a class="secondary" style="display:inline-block;margin-top:16px" href="#/">Back to the ledger</a>
      </div>
      ${footer()}
    </div>`;
}
