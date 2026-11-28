// MARKS: small helper functions escape every dynamic value before it reaches innerHTML.
// Layout: the cover preset is compacted in style.css; no screen-specific copy lives here.
import { CHECK_TIME, CATEGORIES, STORES } from './data.js';
import {
  VERDICT_HELP, relatedDeals, money, totalSavings,
  savingsByCategory, featuredDeal, ratingFor, priceTrace, prosAndCons
} from './deal.js';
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

function meter(grade) {
  const score = ratingFor(grade);
  return `<span class="meter" role="img" aria-label="${score} out of 3">${[1, 2, 3]
    .map((n) => `<i class="${n <= score ? 'on' : ''}"></i>`).join('')}</span>`;
}

// SIGNAL: the source's own verdict on the price, shown beside our arithmetic grade.
// The space after the hero break keeps the compact cover headline readable.
const SIGNAL_LABELS = {
  'new low': 'NEW LOW',
  strong: 'STRONG',
  routine: 'ROUTINE',
  inflated: 'INFLATED'
};

// Signal helpers keep the source label, reason and colour class in one place.
function signalKey(deal) {
  return SIGNAL_LABELS[deal.signal] ? deal.signal : 'routine';
}

function signalLabel(deal) {
  return SIGNAL_LABELS[signalKey(deal)];
}

function signalSlug(key) {
  return key.replace(/\s+/g, '-');
}

function signalReason(deal) {
  return esc(deal.signalReason);
}

function signalChip(deal) {
  const key = signalKey(deal);
  const slug = signalSlug(key);
  const reason = signalReason(deal);
  return `<span class="signal-chip signal--${slug}" title="${reason}"><b>${esc(signalLabel(deal))}</b><span class="signal-reason">${reason}</span></span>`;
}

function signalRow(deal, detail) {
  const extra = detail ? ' signal-row--detail' : '';
  return `<div class="signal-row${extra}">${signalChip(deal)}</div>`;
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

// SUMMARY: every figure in the hero is computed from the unchanged deal pool.
function barRows(pool) {
  const rows = savingsByCategory(pool);
  const max = rows.reduce((m, r) => Math.max(m, r.saved), 0) || 1;
  return rows.map((r) => `
    <div class="bar-row">
      <span class="bar-label" title="${esc(r.category)}">${esc(r.category)}</span>
      <span class="bar-track"><i class="bar-fill" style="width:${((r.saved / max) * 100).toFixed(1)}%"></i></span>
      <span class="bar-val">${money(r.saved)}</span>
    </div>`).join('');
}

function statBlock(value, label) {
  return `<div class="stat"><b>${value}</b><span>${esc(label)}</span></div>`;
}

function heroStats(pool) {
  const stores = new Set(pool.map((d) => d.store)).size;
  const strong = pool.filter((d) => d.grade === 'STRONG').length;
  return `<div class="statline">
    ${statBlock(pool.length, 'deals on the sheet')}
    ${statBlock(stores, 'stores compared')}
    ${statBlock(strong, 'strong verdicts')}
  </div>`;
}

function spotlightHtml(featured) {
  if (!featured) return '';
  return `
    <a class="spotlight" href="#/deal/${esc(featured.id)}">
      <span class="spotlight-tag">Featured find · biggest verified saving</span>
      <span class="spotlight-name">${esc(featured.product)}</span>
      <span class="spotlight-line">
        <strong>${money(featured.price)}</strong>
        <span class="was">${money(featured.usual)}</span>
        <span class="up">save ${money(featured.saved)} · ${featured.pct.toFixed(1)}%</span>
      </span>
      <span class="spotlight-more">Open the full check →</span>
    </a>`;
}

function ledgerHeading(pool) {
  const stores = new Set(pool.map((d) => d.store)).size;
  return `<div class="ledger-head">
    <div class="panel-label">The savings ledger</div>
    <div class="count">${pool.length} entries · ${stores} stores</div>
  </div>`;
}

function ledgerPanel(pool, bars, spotlight) {
  const strong = pool.filter((d) => d.grade === 'STRONG').length;
  return `
      <aside class="ledger" aria-label="Savings summary">
        ${ledgerHeading(pool)}
        <div class="ledger-total">${money(totalSavings(pool))}</div>
        <div class="ledger-sub">total listed savings · ${strong} strong verdicts out of ${pool.length} checked deals</div>
        <div class="panel-label" style="margin:16px 0 9px">Savings by category</div>
        <div class="bars">${bars}</div>
        ${spotlight}
      </aside>`;
}

function heroCopy(pool) {
  return `
      <div class="hero-copy">
        <div class="eyebrow">Black Friday / Cyber Monday &nbsp;·&nbsp; field notes</div>
        <h1>Deals, <em>checked.</em><br> Not just collected.</h1>
        <p>Every price below was recorded at one moment from a named source. We show what it normally costs, what it costs now, and whether the discount is actually worth your money.</p>
        ${heroStats(pool)}
        <div class="provenance"><i aria-hidden="true"></i><span>One snapshot at ${esc(CHECK_TIME)} · no live prices, no guessed dates.</span></div>
      </div>`;
}

function hero(pool) {
  const featured = featuredDeal(pool);
  return `
    <section class="hero">
      ${heroCopy(pool)}
      ${ledgerPanel(pool, barRows(pool), spotlightHtml(featured))}
    </section>`;
}

// CHIPS: each chip drives the matching select, so app.js keeps ownership of state.
function setControl(kind, value) {
  if (kind === 'q') {
    return "var i=document.getElementById('q');i.value='';i.dispatchEvent(new Event('input',{bubbles:true}))";
  }
  return `var s=document.getElementById('${kind}');s.value='${esc(value)}';s.dispatchEvent(new Event('change',{bubbles:true}))`;
}

function chip(kind, value, label, current, amber) {
  const on = current === value;
  return `<button type="button" class="chip${on ? ' is-on' : ''}${amber ? ' chip--amber' : ''}" aria-pressed="${on}" onclick="${setControl(kind, value)}">${esc(label)}</button>`;
}

function chipGroup(label, kind, values, current, allLabel, amber) {
  return `<div class="chip-group"><span class="chip-label">${esc(label)}</span>${chip(kind, 'All', allLabel, current, amber)}${values
    .map((v) => chip(kind, v, v, current, amber)).join('')}</div>`;
}

function pill(kind, value, label) {
  return `<button type="button" class="pill" title="Remove ${esc(label)} filter" onclick="${setControl(kind, value)}">${esc(label)} ×</button>`;
}

function queryPill(state) {
  if (!state.q.trim()) return '';
  return pill('q', '', 'Search: ' + state.q.trim().slice(0, 26));
}

function categoryPill(state) {
  if (state.category === 'All') return '';
  return pill('category', 'All', 'Category: ' + state.category);
}

function storePill(state) {
  if (state.store === 'All') return '';
  return pill('store', 'All', 'Store: ' + state.store);
}

function discountPill(state) {
  if (state.discount === 'any') return '';
  const found = DISCOUNTS.find((d) => d.value === state.discount);
  return pill('discount', 'any', 'Discount: ' + (found ? found.label : state.discount));
}

function activeSummary(state) {
  const pills = [queryPill(state), categoryPill(state), storePill(state), discountPill(state)].filter(Boolean);
  return pills.length ? pills.join('') : '<span class="pill-none">No filters — showing the full ledger</span>';
}

function activeLabel(state) {
  const active = activeFilterCount(state);
  return active ? ' &nbsp;·&nbsp; ' + active + ' active' : '';
}

function searchField(state) {
  return `
        <div class="search-row">
          <span class="search-icon" aria-hidden="true">⌕</span>
          <input id="q" type="search" autocomplete="off" placeholder="Search product, store, source…" value="${esc(state.q)}" aria-label="Search deals">
        </div>`;
}

function categoryChips(state) {
  return chipGroup('Category', 'category', CATEGORIES, state.category, 'All categories', false);
}

function storeChips(state) {
  return chipGroup('Store', 'store', STORES, state.store, 'All stores', false);
}

function discountChips(state) {
  return `<div class="chip-group"><span class="chip-label">Discount</span>${DISCOUNTS
    .map((d) => chip('discount', d.value, d.value === 'any' ? 'Any' : d.value + '%+', state.discount, true)).join('')}</div>`;
}

function sortField(state) {
  return `
        <div class="sort-row">
          <label class="sort-label" for="sort">Sort by</label>
          <select id="sort">${options(SORTS, state.sort)}</select>
        </div>`;
}

function hiddenSelects(state) {
  return `
      <div class="sr-only">
        <label for="category">Category</label><select id="category">${options(CATEGORIES, state.category, 'All categories')}</select>
        <label for="store">Store</label><select id="store">${options(STORES, state.store, 'All stores')}</select>
        <label for="discount">Discount</label><select id="discount">${options(DISCOUNTS, state.discount)}</select>
      </div>`;
}

function controlsTop(state) {
  return `
      <div class="controls-top">
        <div class="panel-label">Refine the ledger${activeLabel(state)}</div>
        <div class="active-summary">${activeSummary(state)}</div>
      </div>`;
}

function toolbar(state, count, total) {
  const active = activeFilterCount(state);
  return `
    <div class="toolbar">
      <h2>Showing ${count} of ${total} deals</h2>
      <div><span class="count">single check · ${esc(CHECK_TIME)}</span>${active ? ' <button class="clear" id="clear" type="button">Clear filters</button>' : ''}</div>
    </div>`;
}

function controls(state, count, total) {
  return `
    <section class="controls" aria-label="Filters">
      ${controlsTop(state)}
      <div class="controls-body">
        ${searchField(state)}
        ${categoryChips(state)}
        ${storeChips(state)}
        ${discountChips(state)}
        ${sortField(state)}
      </div>
      ${hiddenSelects(state)}
    </section>
    ${toolbar(state, count, total)}`;
}

// Direct links only: the second card action opens deal.url, never a search page.
// Card sections are named separately so the compact cover and detail views share copy.
function cardTop(deal) {
  return `
      <div class="card-top">
        <div>
          <span class="store-tag">${esc(deal.store)}</span>
          <span class="card-kicker">${esc(deal.category)} / checked ledger</span>
        </div>
        <div class="discount"><b>${deal.pct.toFixed(1)}%</b><span>OFF</span></div>
      </div>`;
}

function cardPrice(deal) {
  return `
      <div class="price-row">
        <span class="now">${money(deal.price)}</span>
        <span class="was">${money(deal.usual)}</span>
        <span class="save">save ${money(deal.saved)}</span>
      </div>`;
}

function cardVerdict(deal) {
  return `
      <div class="verdict-row">
        <span class="verdict">${deal.grade}</span>
        ${meter(deal.grade)}
        ${deal.usualEstimated ? '<span class="estimate">usual price estimated</span>' : ''}
      </div>`;
}

function cardNote(deal) {
  return `      <p class="card-note">${esc(deal.note)}</p>`;
}

function cardMeta(deal) {
  return `
      <div class="card-meta">
        <div><b>Source:</b> ${esc(deal.source)}</div>
        <div><b>Checked:</b> ${esc(deal.checked)}</div>
      </div>`;
}

function cardActions(deal) {
  return `
      <div class="card-actions">
        <a class="card-link" href="#/deal/${esc(deal.id)}">Full check &amp; verdict <span>→</span></a>
        <a class="card-link card-link--quiet" href="${esc(deal.url)}" target="_blank" rel="noopener noreferrer">View at ${esc(deal.store)} <span>↗</span></a>
      </div>`;
}

export function dealCard(deal) {
  return `
    <article class="card${deal.grade === 'STRONG' ? ' card--featured' : ''}" style="--verdict-color:${deal.color}" data-grade="${esc(deal.grade)}">
      ${cardTop(deal)}
      <h3>${esc(deal.product)}</h3>
      ${cardPrice(deal)}
      ${cardVerdict(deal)}
      ${signalRow(deal, false)}
      ${cardNote(deal)}
      ${cardMeta(deal)}
      ${cardActions(deal)}
    </article>`;
}

function verdictHelpRow(key) {
  return `<div><b style="color:var(--${key.toLowerCase()})">${key}</b>${esc(VERDICT_HELP[key])}</div>`;
}

function legend() {
  return `
    <div class="legend">
      ${Object.keys(VERDICT_HELP).map(verdictHelpRow).join('')}
      <div><b style="color:var(--teal)">SIGNAL</b>How strong the evidence is, in the source's own words.</div>
      <div><b style="color:var(--faint)">SOURCE</b>Every card names where the price was reported.</div>
      <div><b style="color:var(--faint)">METER</b>Three bars show STRONG / GOOD / MILD at a glance.</div>
    </div>`;
}

function footerStamp() {
  return `The Price Ledger · one check at ${esc(CHECK_TIME)} · prices in USD · every store link opens the product page from this check.`;
}

function footer() {
  return `
    <footer class="footer">
      ${footerStamp()}<br>
      No search links and no affiliate tracking. Verify price, stock and conditions at the store before buying.
    </footer>`;
}

function listingEmpty() {
  return '<div class="empty"><b>No deals match those filters.</b>Try clearing a filter or searching a different product.</div>';
}

export function listingHtml(deals, state, pool) {
  const cards = deals.length ? deals.map(dealCard).join('') : listingEmpty();
  return `
    <div class="shell">
      ${masthead()}
      ${hero(pool)}
      ${controls(state, deals.length, pool.length)}
      <div class="grid">${cards}</div>
      ${legend()}
      ${footer()}
    </div>`;
}

// TRACE: a deterministic SVG path derived only from the recorded usual and sale prices.
function sparkline(deal) {
  const values = priceTrace(deal);
  const w = 520;
  const h = 108;
  const pad = 7;
  const min = Math.min.apply(null, values);
  const max = Math.max.apply(null, values);
  const range = (max - min) || 1;
  const points = values.map((v, i) => {
    const x = pad + (i * (w - pad * 2)) / (values.length - 1);
    const y = h - pad - ((v - min) / range) * (h - pad * 2);
    return x.toFixed(1) + ',' + y.toFixed(1);
  }).join(' ');
  const area = pad + ',' + (h - pad) + ' ' + points + ' ' + (w - pad) + ',' + (h - pad);
  const endpoint = points.split(' ')[values.length - 1].split(',');
  const id = 'spark-' + esc(deal.id);
  return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" role="img" aria-label="Derived price trace from usual price to checked price">
    <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#2ec4b6" stop-opacity=".34"/><stop offset="100%" stop-color="#2ec4b6" stop-opacity="0"/></linearGradient></defs>
    <line x1="${pad}" y1="${h - pad}" x2="${w - pad}" y2="${h - pad}" stroke="#27394b" stroke-width="1"/>
    <polygon points="${area}" fill="url(#${id})"/>
    <polyline points="${points}" fill="none" stroke="#2ec4b6" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>
    <circle cx="${endpoint[0]}" cy="${endpoint[1]}" r="4" fill="#ffd166"/>
  </svg>`;
}

// VIEWS: the detail page sets the verdict, checked facts, derived trace and caveats side by side.
// Only checked deals are linked here; every product action is a direct page from the snapshot.
function detailFact(label, value) {
  return `<div class="fact"><span>${esc(label)}</span><b>${esc(value)}</b></div>`;
}

function detailFacts(deal) {
  return [
    detailFact('Sale price', money(deal.price)),
    detailFact('Usual price', money(deal.usual) + (deal.usualEstimated ? ' (estimated)' : '')),
    detailFact('You save', money(deal.saved)),
    detailFact('Discount', deal.pct.toFixed(1) + '%'),
    detailFact('Store', deal.store),
    detailFact('Source', deal.source),
    detailFact('Checked', deal.checked),
    detailFact('Code / condition', deal.code)
  ].join('\n          ');
}

function detailSpecs(deal) {
  const specs = [
    ['Category', deal.category],
    ['Store', deal.store],
    ['Reported by', deal.source],
    ['Checked at', deal.checked],
    ['Sale / usual', money(deal.price) + ' / ' + money(deal.usual)],
    ['You save', money(deal.saved) + ' (' + deal.pct.toFixed(1) + '%)'],
    ['Code / condition', deal.code],
    ['Verdict', deal.grade + ' · ' + ratingFor(deal.grade) + '/3']
  ];
  return `
        <div class="spec-grid">
          ${specs.map(([k, v]) => `<div class="spec"><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join('')}
        </div>`;
}

function tracePanel(deal) {
  return `
          <div class="trace">
            <div class="trace-head"><b>Derived price trace</b><span>Illustrative, not a recorded history</span></div>
            ${sparkline(deal)}
            <div class="trace-foot"><span>Usual <strong>${money(deal.usual)}</strong></span><span>Checked price <strong>${money(deal.price)}</strong></span></div>
          </div>`;
}

function detailWhere(deal) {
  return `
          <div class="where">
            <div class="side-title">Where to buy</div>
            <div class="store-line">${esc(deal.store)} — ${money(deal.price)}</div>
            <p>Price recorded at ${esc(deal.checked)} and reported by ${esc(deal.source)}. Confirm stock and final price before checkout.</p>
            <div class="detail-actions">
              <a class="primary" href="${esc(deal.url)}" target="_blank" rel="noopener noreferrer">See it at ${esc(deal.store)} ↗</a>
              <a class="secondary" href="#/">Compare all deals</a>
            </div>
          </div>`;
}

function detailHero(deal) {
  return `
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
            ${meter(deal.grade)}
            ${deal.usualEstimated ? '<span class="estimate">usual price estimated</span>' : ''}
          </div>
          ${signalRow(deal, true)}
          <div class="honest">
            <div class="panel-label">The honest read</div>
            <p>${esc(deal.note)}</p>
          </div>
          ${tracePanel(deal)}
        </section>
        <aside class="detail-side">
          <div class="side-title">The checked facts</div>
          ${detailFacts(deal)}
          ${detailWhere(deal)}
        </aside>
      </div>`;
}

function prosConsPanel(deal) {
  const rated = prosAndCons(deal);
  return `
        <div class="pros-cons">
          <div class="pc pc--pro"><h3>In favour</h3><ul>${rated.pros.map((p) => `<li>${esc(p)}</li>`).join('')}</ul></div>
          <div class="pc pc--con"><h3>Watch out</h3><ul>${rated.cons.map((c) => `<li>${esc(c)}</li>`).join('')}</ul></div>
        </div>`;
}

function verdictBand(deal) {
  return `
        <div class="verdict-band" style="--verdict-color:${deal.color}">
          <span class="verdict">${deal.grade}</span>
          <p>${esc(deal.note)}</p>
        </div>`;
}

function conditionsPanel(deal) {
  return `
        <ul class="conditions">
          ${deal.conditions.map((c) => `<li><i>!</i><span>${esc(c)}</span></li>`).join('')}
        </ul>`;
}

function relatedPanel(deal, pool) {
  const related = relatedDeals(deal, pool);
  return `
        <div class="mini-grid">
          ${related.length ? related.map((d) => `<a class="mini" href="#/deal/${esc(d.id)}"><b>${esc(d.product)}</b><small>${d.pct.toFixed(1)}% off · ${money(d.price)} at ${esc(d.store)}</small></a>`).join('') : '<div class="empty">No other deals in this category were checked.</div>'}
        </div>`;
}

export function detailHtml(deal, pool) {
  return `
    <div class="shell">
      ${masthead()}
      <a class="back" href="#/">← Back to the ledger</a>
      ${detailHero(deal)}

      <section class="section">
        <h2>Key specifications</h2>
        <p>Only figures from this single check — nothing invented or fetched live.</p>
        ${detailSpecs(deal)}
      </section>

      <section class="section">
        <h2>What stands out</h2>
        <p>Derived from the recorded price, verdict and caveats above.</p>
        ${prosConsPanel(deal)}
      </section>

      <section class="section">
        <h2>The verdict</h2>
        ${verdictBand(deal)}
      </section>

      <section class="section">
        <h2>Conditions &amp; fine print</h2>
        <p>Read these before you buy — a good price can still be the wrong purchase.</p>
        ${conditionsPanel(deal)}
      </section>

      <section class="section">
        <h2>Also in ${esc(deal.category)}</h2>
        <p>Other checked deals in the same category, strongest discount first.</p>
        ${relatedPanel(deal, pool)}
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
