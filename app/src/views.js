// Every displayed figure is derived from the enriched pool at render time.
import { CHECK_TIME, CHECK_DATE, CATEGORIES, STORES } from './data.js';
import {
  FLAG_HELP, FLAG_COLOR, relatedDeals, money, totalSavings, savingsByCategory,
  featuredDeal, priceTrace, prosAndCons, flagCounts, newLowCount, inflatedCount,
  fakeCount, storeCount, checkedCount
} from './deal.js';
import { SORTS, DISCOUNTS, FLAGS, activeFilterCount } from './filters.js';

// Deterministic string grouping: no locale, clock or random input is involved.
function groupNumber(value) {
  const raw = String(value);
  const negative = raw.startsWith('-');
  const unsigned = negative ? raw.slice(1) : raw;
  const parts = unsigned.split('.');
  const grouped = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return (negative ? '-' : '') + grouped + (parts.length > 1 ? '.' + parts[1] : '');
}

// Money keeps its two-decimal formatting while gaining thousands separators.
function groupedMoney(value) {
  const text = money(value);
  const negative = text.startsWith('-$');
  const plain = text.replace(/^\-?\$/, '');
  return (negative ? '-$' : '$') + groupNumber(plain);
}

export function esc(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function domain(url) {
  return String(url).replace(/^https?:\/\//, '').split('/')[0].replace(/^www\./, '');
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

function flagChips(deal, detail) {
  const extra = detail ? ' flag-row--detail' : '';
  return `<div class="flag-row${extra}">${deal.flags.map((flag) =>
    `<span class="flag-chip" style="--flag-color:${FLAG_COLOR[flag]}"><b>${esc(flag)}</b></span>`).join('')}</div>`;
}

function masthead() {
  return `
    <header class="masthead">
      <div class="brand">
        <div class="brand-mark">P$</div>
        <div class="brand-name">The Price Ledger <span>/ ${CHECK_DATE}</span></div>
      </div>
      <div class="stamp">Checked ${esc(CHECK_TIME)}</div>
    </header>`;
}

function statBlock(value, label) {
  return `<div class="stat"><b>${esc(value)}</b><span>${esc(label)}</span></div>`;
}

function barRows(pool) {
  const rows = savingsByCategory(pool).slice(0, 4);
  const max = rows.reduce((m, r) => Math.max(m, r.saved), 0) || 1;
  return rows.map((r) => `
    <div class="bar-row">
      <span class="bar-label">${esc(r.category)}</span>
      <span class="bar-track"><i class="bar-fill" style="width:${((r.saved / max) * 100).toFixed(1)}%"></i></span>
      <span class="bar-val">${groupedMoney(r.saved)}</span>
    </div>`).join('');
}

function heroStats(pool) {
  return `
    <div class="hero-numbers">
      ${statBlock(groupedMoney(totalSavings(pool)), 'total listed savings')}
      ${statBlock(groupNumber(pool.length), 'verified deals')}
      ${statBlock(groupNumber(storeCount(pool)), 'stores compared')}
      ${statBlock(groupNumber(newLowCount(pool)), 'new lows')}
    </div>
    <div class="hero-warnings">
      <span class="warn">${groupNumber(inflatedCount(pool) || 0)} inflated references</span>
      <span class="warn">${groupNumber(fakeCount(pool) || 0)} fake discounts</span>
      <span class="quiet">${groupNumber(checkedCount(pool))} source checks</span>
      <a href="#/audit">Open the audit table →</a>
    </div>`;
}

function spotlightHtml(featured) {
  if (!featured) return '';
  return `
    <a class="spotlight" href="#/deal/${esc(featured.id)}">
      <span class="spotlight-tag">Featured find</span>
      <span class="spotlight-name">${esc(featured.product)}</span>
      <span class="spotlight-line"><strong>${groupedMoney(featured.price)}</strong>
        <span class="was">${groupedMoney(featured.usual)}</span>
        <span class="up">save ${groupedMoney(featured.saved)} · ${featured.pct.toFixed(1)}%</span></span>
    </a>`;
}

function hero(pool) {
  const featured = featuredDeal(pool);
  return `
    <section class="hero">
      <div class="hero-copy">
        <div class="eyebrow">Black Friday / Cyber Monday · one snapshot</div>
        <h1>${groupNumber(pool.length)} deals.<br><em>One honest receipt.</em></h1>
        <p>Every price below was recorded at a single moment from a named source. Flags come from the recorded prices and reference type, not from a hand-written verdict.</p>
        ${heroStats(pool)}
      </div>
      <aside class="ledger" aria-label="Savings summary">
        <div class="panel-label">The savings ledger</div>
        <div class="ledger-total">${groupedMoney(totalSavings(pool))}</div>
        <div class="ledger-sub">total listed savings · ${esc(CHECK_TIME)}</div>
        <div class="bars">${barRows(pool)}</div>
        ${spotlightHtml(featured)}
      </aside>
    </section>`;
}

function setControl(kind, value) {
  if (kind === 'q') {
    return "var i=document.getElementById('q');i.value='';i.dispatchEvent(new Event('input',{bubbles:true}))";
  }
  return `var s=document.getElementById('${kind}');s.value='${esc(value)}';s.dispatchEvent(new Event('change',{bubbles:true}))`;
}

function chip(kind, value, label, current) {
  const on = current === value;
  return `<button type="button" class="chip${on ? ' is-on' : ''}" aria-pressed="${on}" onclick="${setControl(kind, value)}">${esc(label)}</button>`;
}

function controls(state, count, total) {
  const active = activeFilterCount(state);
  return `
    <section class="controls" aria-label="Filters">
      <div class="filter-row">
        <div class="search-row">
          <span class="search-icon" aria-hidden="true">⌕</span>
          <input id="q" type="search" autocomplete="off" placeholder="Search product, store, source…" value="${esc(state.q)}" aria-label="Search deals">
        </div>
        <select id="category" aria-label="Category">${options(CATEGORIES, state.category, 'All categories')}</select>
        <select id="store" aria-label="Store">${options(STORES, state.store, 'All stores')}</select>
        <select id="discount" aria-label="Discount">${options(DISCOUNTS, state.discount)}</select>
        <select id="sort" aria-label="Sort by">${options(SORTS, state.sort)}</select>
        <div class="chip-scroller" aria-label="Flag filter">
          ${FLAGS.map((f) => chip('flag', f, f === 'All' ? 'All flags' : f, state.flag)).join('')}
        </div>
        <select id="flag" class="sr-only" aria-label="Flag">${options(FLAGS, state.flag)}</select>
      </div>
      <div class="filter-foot">
        <span>Showing ${groupNumber(count)} of ${groupNumber(total)} deals${active ? ' · ' + groupNumber(active) + ' active' : ''}</span>
        ${active ? '<button class="clear" id="clear" type="button">Clear filters</button>' : ''}
      </div>
    </section>`;
}

export function dealCard(deal) {
  return `
    <article class="card" style="--flag-color:${deal.color}" data-flag="${esc(deal.flag)}">
      <div class="card-top">
        <span class="store-tag">${esc(deal.store)}</span>
        <div class="discount"><b>${deal.pct.toFixed(1)}%</b><span>OFF</span></div>
      </div>
      <h3>${esc(deal.product)}</h3>
      <div class="price-row">
        <span class="now">${groupedMoney(deal.price)}</span>
        <span class="was">${groupedMoney(deal.usual)}</span>
        <span class="save">save ${groupedMoney(deal.saved)}</span>
      </div>
      ${flagChips(deal, false)}
      <div class="evidence">
        <div class="ev-line">${groupedMoney(deal.price)} · ${esc(domain(deal.url))} · ${esc(deal.checked)}</div>
        <div class="ev-quote">source: ${esc(deal.source)} — “${esc(deal.evidence)}”</div>
      </div>
      <p class="card-note">${esc(deal.note)}</p>
      <a class="card-link" href="#/deal/${esc(deal.id)}">Full check &amp; verdict <span>→</span></a>
    </article>`;
}

function legend() {
  return `<div class="legend">${Object.keys(FLAG_HELP).map((key) =>
    `<div><b style="color:${FLAG_COLOR[key]}">${esc(key)}</b>${esc(FLAG_HELP[key])}</div>`).join('')}</div>`;
}

function footer() {
  return `<footer class="footer">The Price Ledger · one check at ${esc(CHECK_TIME)} · prices in USD · every product link opens the exact page recorded in the check.</footer>`;
}

function listingEmpty() {
  return '<div class="empty"><b>No deals match those filters.</b>Clear a filter or search a different product.</div>';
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

function sparkline(deal) {
  const values = priceTrace(deal);
  const w = 520;
  const h = 104;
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
  return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" role="img" aria-label="Derived trace between the recorded usual and checked prices">
    <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#2ec4b6" stop-opacity=".34"/><stop offset="100%" stop-color="#2ec4b6" stop-opacity="0"/></linearGradient></defs>
    <polygon points="${area}" fill="url(#${id})"/>
    <polyline points="${points}" fill="none" stroke="#2ec4b6" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>
    <circle cx="${endpoint[0]}" cy="${endpoint[1]}" r="4" fill="#ffd166"/>
  </svg>`;
}

function prosConsPanel(deal) {
  const rated = prosAndCons(deal);
  return `<div class="pros-cons">
    <div class="pc pc--pro"><h3>In favour</h3><ul>${rated.pros.map((p) => `<li>${esc(p)}</li>`).join('')}</ul></div>
    <div class="pc pc--con"><h3>Watch out</h3><ul>${rated.cons.map((c) => `<li>${esc(c)}</li>`).join('')}</ul></div>
  </div>`;
}

function receipt(deal) {
  return `
    <section class="receipt">
      <div class="receipt-head"><b>THE RECEIPT</b><span>${esc(deal.store)} · ${esc(deal.category)} · ${esc(deal.checked)}</span></div>
      <blockquote>“${esc(deal.evidence)}”</blockquote>
      <div class="receipt-grid">
        <div class="receipt-field"><span>Quoted evidence</span><b>${esc(deal.evidence)}</b></div>
        <div class="receipt-field"><span>Source name</span><b>${esc(deal.source)}</b></div>
        <div class="receipt-field"><span>Direct product URL</span><a href="${esc(deal.url)}" target="_blank" rel="noopener noreferrer">${esc(deal.url)}</a></div>
        <div class="receipt-field"><span>Source URL</span><a href="${esc(deal.sourceUrl)}" target="_blank" rel="noopener noreferrer">${esc(deal.sourceUrl)}</a></div>
      </div>
    </section>`;
}

export function detailHtml(deal, pool) {
  const rated = FLAG_HELP[deal.flag];
  const related = relatedDeals(deal, pool).slice(0, 4);
  return `
    <div class="shell">
      ${masthead()}
      <a class="back" href="#/">← Back to the ledger</a>
      <section class="detail-head" style="--flag-color:${deal.color}">
        <h1>${esc(deal.product)}</h1>
        <div class="detail-price">
          <span class="now">${groupedMoney(deal.price)}</span>
          <span class="was">${groupedMoney(deal.usual)}</span>
          <span class="save">save ${groupedMoney(deal.saved)} · ${deal.pct.toFixed(1)}% off</span>
        </div>
        ${flagChips(deal, true)}
      </section>
      ${receipt(deal)}
      <section class="section">
        <h2>Verdict</h2>
        <div class="verdict-band" style="--flag-color:${deal.color}">
          <b>${esc(deal.flag)}</b>
          <p>${esc(rated)} ${esc(deal.note)}</p>
        </div>
        ${prosConsPanel(deal)}
      </section>
      <section class="section">
        <h2>Conditions &amp; fine print</h2>
        <ul class="conditions">${deal.conditions.map((c) => `<li><i>!</i><span>${esc(c)}</span></li>`).join('')}</ul>
      </section>
      <section class="section">
        <h2>Derived price trace</h2>
        <p>Illustrative path between the two recorded prices, not a price history.</p>
        <div class="trace">${sparkline(deal)}
          <div class="trace-foot"><span>Usual <strong>${groupedMoney(deal.usual)}</strong></span><span>Checked price <strong>${groupedMoney(deal.price)}</strong></span></div>
        </div>
      </section>
      <section class="section">
        <h2>Also in ${esc(deal.category)}</h2>
        <div class="mini-grid">${related.length
          ? related.map((d) => `<a class="mini" href="#/deal/${esc(d.id)}"><b>${esc(d.product)}</b><small>${d.pct.toFixed(1)}% off · ${groupedMoney(d.price)} at ${esc(d.store)}</small></a>`).join('')
          : '<div class="empty">No other checked deals in this category.</div>'}</div>
      </section>
      ${footer()}
    </div>`;
}

// The audit screen keeps six columns and right-aligns its numeric cells.
export function auditHtml(pool) {
  const storeRefs = pool.filter((d) => d.usualSource === 'store').length;
  const aggregatorRefs = pool.filter((d) => d.usualSource === 'aggregator').length;
  const rows = pool.filter((d) => d.usualSource === 'aggregator')
    .slice().sort((a, b) => b.pct - a.pct || a.id.localeCompare(b.id)).slice(0, 10);
  const body = rows.map((deal) => `
        <tr>
          <td class="product"><a href="#/deal/${esc(deal.id)}">${esc(deal.product)}</a></td>
          <td>${esc(deal.store)}</td>
          <td class="num">${groupedMoney(deal.price)}</td>
          <td class="num">${groupedMoney(deal.usual)}</td>
          <td><span class="ref-tag">aggregator</span> ${deal.flags.map((f) => `<span class="audit-flag" style="--flag-color:${FLAG_COLOR[f]}">${esc(f)}</span>`).join('')}</td>
          <td class="num">${esc(CHECK_TIME.slice(5))}</td>
        </tr>`).join('');
  return `
    <div class="shell">
      ${masthead()}
      <section class="audit-head">
        <div class="eyebrow">Method / reference-price audit</div>
        <h1>Show the working.</h1>
        <p class="audit-summary">${groupNumber(storeRefs)} of ${groupNumber(pool.length)} deals have a store-confirmed reference price; ${groupNumber(aggregatorRefs)} use an aggregator figure and are marked. ${groupNumber(fakeCount(pool))} estimated references are checked against the 60% rule.</p>
        <a class="back" href="#/">← Back to the ledger</a>
      </section>
      <table class="audit-table">
        <thead><tr><th>Product</th><th>Store</th><th class="num">Price</th><th class="num">Usual</th><th>Ref source / flag</th><th class="num">Checked</th></tr></thead>
        <tbody>${body}</tbody>
      </table>
      <p class="audit-note">Rows show the ten aggregator-sourced deals with the largest calculated discounts. Flags and savings are derived from the recorded prices at ${esc(CHECK_DATE)}.</p>
      ${footer()}
    </div>`;
}

export function notFoundHtml(slug) {
  return `
    <div class="shell">
      ${masthead()}
      <div class="empty" style="margin-top:60px">
        <b>No checked deal for “${esc(slug)}”.</b>
        <p>The ledger only contains prices that were actually recorded.</p>
        <a class="secondary" style="display:inline-block;margin-top:16px" href="#/">Back to the ledger</a>
      </div>
      ${footer()}
    </div>`;
}
