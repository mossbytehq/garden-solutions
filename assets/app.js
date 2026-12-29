/* Garden Solutions concept: catalog, availability and order builder. Demo only, nothing is sent. */
(function () {
  const { plants, skus, brands, types, grow, snapshot } = window.GS;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = (n) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
  const num = (n) => n.toLocaleString('en-US');
  const plural = (n, w) => `${num(n)} ${w}${n === 1 ? '' : 's'}`;

  /* ---------- Weeks ---------- */
  const WEEKS = Array.from({ length: 36 }, (_, i) => {
    const d = new Date(Date.UTC(2026, 11, 28 + i * 7));
    const short = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
    return { i, short, month: d.toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' }), label: i ? `${short} (week ${i})` : short };
  });
  const stockAt = (o, w) => {
    if (!o.stock) return 0;
    const s = o.stock.find(([a, b]) => w >= a && w <= b);
    return s ? s[2] : 0;
  };
  const traysAt = (o, w) => (o.fmt === 'rack' ? (stockAt(o, w) ? Infinity : 0) : Math.floor(stockAt(o, w) / o.count));
  const firstWeek = (o) => (o.stock && o.stock.length ? o.stock[0][0] : null);
  const lastWeek = (o) => (o.stock && o.stock.length ? o.stock[o.stock.length - 1][1] : null);

  /* ---------- Order rules (published on the 2027 order form) ---------- */
  const MIN_STANDARD = 4, MIN_FREIGHT = 32;
  const SAMPLES = {
    boxed: { name: 'Hardy starter', week: 11, city: 'Grand Rapids', state: 'MI', zip: '49503', fmt: 'retail', lines: [['pink-angelina', 'retail', 2], ['black-label', 'retail', 2], ['strawberry-shortcake', 'retail', 1], ['tropical-toucan', 'retail', 1], ['blue-ox', 'retail', 2]] },
    liners: { name: 'Grower liners', week: 6, city: 'Columbus', state: 'OH', zip: '43215', fmt: 'liner', lines: [['gold-nugget', 'liner', 4], ['neon-nova', 'liner', 3], ['cherry-flare', 'liner', 3], ['green-angelina', 'liner', 2]] },
    freight: { name: 'Living Canvas freight', week: 14, city: 'Nashville', state: 'TN', zip: '37203', fmt: 'retail', lines: [['string-of-pearls', 'retail', 6], ['echeveria-seafoam', 'retail', 6], ['sunlight-highlights', 'retail', 6], ['ocean-oasis', 'retail', 4], ['candy-crisp', 'retail', 4], ['fierce-falcon', 'retail', 6]] },
  };
  const findSku = (frag, fmt) => {
    const p = plants.find((x) => x.id.startsWith(frag)) || plants.find((x) => x.id.includes(frag));
    return p.options.find((o) => o.fmt === fmt).id;
  };

  /* ---------- State ---------- */
  const KEY = 'gs-concept-order-v1';
  const filter = { q: '', fmt: '', brand: '', type: '', pack: '', week: '', isNew: false };
  let shown = 12;
  let order = { lines: {}, week: 11, city: '', state: '', zip: '', sample: '' };
  let pickFmt = 'retail';

  function loadSample(k) {
    const s = SAMPLES[k];
    order = { lines: {}, week: s.week, city: s.city, state: s.state, zip: s.zip, sample: s.name };
    s.lines.forEach(([f, fmt, q]) => { order.lines[findSku(f, fmt)] = q; });
    pickFmt = s.fmt;
  }
  function restore() {
    try {
      const o = JSON.parse(localStorage.getItem(KEY));
      if (!o || typeof o.lines !== 'object') return false;
      const lines = {};
      Object.entries(o.lines).forEach(([id, q]) => { if (skus[id] && Number.isInteger(q) && q > 0) lines[id] = Math.min(q, 999); });
      order = { ...order, ...o, lines, week: WEEKS[o.week] ? o.week : 11 };
      return true;
    } catch (e) { return false; }
  }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(order)); } catch (e) { /* storage unavailable */ } };

  function calc() {
    const lines = Object.entries(order.lines).map(([id, qty]) => ({ o: skus[id], qty }));
    const trays = lines.reduce((n, l) => n + l.qty * l.o.trays, 0);
    const lcTrays = lines.reduce((n, l) => n + (l.o.isLC ? l.qty * l.o.trays : 0), 0);
    const hasRack = lines.some((l) => l.o.fmt === 'rack');
    return {
      lines, trays, lcTrays, hasRack, isFreight: lcTrays > 0,
      plants: lines.reduce((n, l) => n + l.qty * l.o.count, 0),
      total: lines.reduce((n, l) => n + l.qty * l.o.trayPrice, 0),
      min: lcTrays > 0 ? MIN_FREIGHT : MIN_STANDARD,
      short: lines.filter((l) => traysAt(l.o, order.week) < l.qty),
    };
  }

  /* ---------- Shared pieces ---------- */
  const trayLabel = (o) => (o.fmt === 'rack' ? `${o.size}, ${o.count} plants` : o.fmt === 'liner' ? `${o.count}-cell liner tray` : `${o.size} pots, ${o.count} per tray`).replace('bowl pots', 'bowls').replace('oval pots', 'ovals');
  const unitPrice = (o) => (o.fmt === 'rack' ? `${money(o.trayPrice)} per rack` : `${money(o.price)} each, ${money(o.trayPrice)} a tray`);
  const unit = (o) => (o.fmt === 'rack' ? 'rack' : 'tray');
  const windowText = (o) => {
    if (!o.stock) return 'Ask staff about stock';
    if (!o.stock.length) return o.plant.id === 'rack-fall' ? 'Ships weeks 32 to 41' : 'No stock listed';
    const a = firstWeek(o), b = lastWeek(o);
    return a === 0 ? (b === 35 ? 'Ships now, year round' : `Ships now to ${WEEKS[b].short}`) : `Ships ${WEEKS[a].short} to ${WEEKS[b].short}`;
  };
  const ico = (name, cls = '') => `<svg class="ico ${cls}" aria-hidden="true"><use href="#i-${name}"/></svg>`;
  const strip = (o) => `<span class="mt-1.5 grid h-1.5 gap-px" style="grid-template-columns:repeat(36,minmax(0,1fr))" aria-hidden="true">${WEEKS.map((w) => `<span class="${stockAt(o, w.i) ? (o.fmt === 'liner' ? 'bg-leaf' : 'bg-teal') : 'bg-line'}"></span>`).join('')}</span>`;
  const stepper = (o, where) => {
    const q = order.lines[o.id] || 0;
    const nm = esc(`${o.plant.name}, ${trayLabel(o)}`);
    if (!q) return `<button type="button" class="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-md border border-fir/40 px-3 text-sm font-semibold text-fir hover:bg-fir hover:text-white" data-add="${o.id}" data-where="${where}" aria-label="Add one ${unit(o)} of ${nm}">${ico('plus')}Add ${unit(o)}</button>`;
    return `<span class="inline-flex shrink-0 items-center rounded-md border border-fir/40 bg-white" role="group" aria-label="${nm}">
      <button type="button" class="step rounded-l-md" data-dec="${o.id}" data-where="${where}" aria-label="Remove one ${unit(o)}">${ico('minus')}</button>
      <input class="h-11 w-11 bg-transparent text-center font-semibold tabular-nums [appearance:textfield]" inputmode="numeric" maxlength="3" value="${q}" data-qty="${o.id}" data-where="${where}" aria-label="Number of ${unit(o)}s">
      <button type="button" class="step rounded-r-md" data-add="${o.id}" data-where="${where}" aria-label="Add one ${unit(o)}">${ico('plus')}</button></span>`;
  };
  const photo = (p, cls, extra = '') => `<img src="${esc(p.img)}" alt="${esc(p.brand === 'Wood racks' ? 'Plants from the ' + p.name : p.name + ', ' + p.brand)}" class="photo ${cls}" loading="lazy" decoding="async" ${extra}>`;

  let toastTimer;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.style.opacity = 1;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.style.opacity = 0; }, 2600);
  }

  /* ---------- Hero tray ---------- */
  const HERO = ['gold-nugget', 'neon-nova', 'echeveria-seafoam', 'cherries-jubilee', 'tropical-toucan', 'pink-angelina', 'berry-blues', 'cherry-flare', 'giant:maroon-mountain', 'lotus-blossom', 'fierce-falcon', 'gold-crown', 'sinocrassula', 'mint-marvel', 'black-label', 'yellow-angelina', 'cosmic-candy', 'giant:steel-appeal'];
  const heroPlants = HERO.map((f) => { const k = f.replace('giant:', ''); return plants.find((p) => p.id.startsWith(k)) || plants.find((p) => p.id.includes(k)); });
  function heroCaption(p) {
    const o = p.options[0];
    $$('#hero-tray .cell').forEach((c) => c.setAttribute('aria-current', c.dataset.plant === p.id));
    $('#hero-caption').innerHTML = `<strong class="text-white">${esc(p.name)}</strong> by ${esc(p.brand)}. ${esc(trayLabel(o))}, ${money(o.price)} each. ${esc(windowText(o))}.`;
  }
  function renderHero() {
    $('#hero-tray').innerHTML = heroPlants.map((p) => `<button type="button" class="cell aspect-square" data-plant="${p.id}" aria-label="${esc(p.name)}, ${esc(p.brand)}"><img src="${esc(p.img)}" alt="" decoding="async"></button>`).join('');
    $$('#hero-tray .cell').forEach((c, i) => {
      c.addEventListener('mouseenter', () => heroCaption(heroPlants[i]));
      c.addEventListener('focus', () => heroCaption(heroPlants[i]));
    });
    heroCaption(heroPlants[0]);
  }

  /* ---------- Availability chart ---------- */
  const all = Object.values(skus);
  const counts = WEEKS.map((w) => ({
    liner: all.filter((o) => o.fmt === 'liner' && stockAt(o, w.i) > 0).length,
    retail: all.filter((o) => o.fmt !== 'liner' && stockAt(o, w.i) > 0).length,
  }));
  const peak = Math.max(...counts.map((c) => c.liner + c.retail));
  function renderWeeks() {
    const sel = order.week;
    $('#weeks').innerHTML = WEEKS.map((w) => {
      const c = counts[w.i], h = (n) => Math.round((n / peak) * 150), on = w.i === sel;
      return `<button type="button" data-week="${w.i}" aria-pressed="${on}" class="group flex flex-col items-stretch justify-end rounded-md px-0.5 pb-1 pt-2 ${on ? 'bg-lime' : 'hover:bg-sage'}" aria-label="Week of ${w.label}: ${c.retail} retail-ready and ${c.liner} liner options">
        <span class="mb-1 text-center text-xs font-semibold tabular-nums ${on ? 'text-firdeep' : 'text-soft'}">${c.liner + c.retail}</span>
        ${c.retail ? `<span class="mb-0.5 block rounded-sm bg-teal" style="height:${h(c.retail)}px"></span>` : ''}
        <span class="block rounded-sm bg-leaf" style="height:${h(c.liner)}px"></span></button>`;
    }).join('');
    const c = counts[sel];
    $('#week-summary').innerHTML = `<strong>Week of ${WEEKS[sel].label}:</strong> ${c.retail} retail-ready and ${c.liner} liner options with stock listed`;
  }
  $('#months').innerHTML = WEEKS.map((w, i) => `<span class="whitespace-nowrap">${i === 0 || WEEKS[i - 1].month !== w.month ? w.month : ''}</span>`).join('');

  /* ---------- Catalog ---------- */
  const PACKS = [
    ['r18', '18 pots per tray', (o) => o.fmt === 'retail' && o.count === 18],
    ['r32', '32 pots per tray', (o) => o.fmt === 'retail' && o.count === 32],
    ['r10', '10 pots per tray', (o) => o.fmt === 'retail' && o.count === 10],
    ['bowl', '3 or 4 bowls per tray', (o) => o.fmt === 'retail' && o.count < 10],
    ['l50', '50-cell liners', (o) => o.fmt === 'liner' && o.count === 50],
    ['l72', '72-cell liners', (o) => o.fmt === 'liner' && o.count === 72],
    ['l144', '144-cell liners', (o) => o.fmt === 'liner' && o.count === 144],
    ['rack', 'Half wood rack', (o) => o.fmt === 'rack'],
  ];
  const opt = (v, t) => `<option value="${esc(v)}">${esc(t)}</option>`;
  $('#f-brand').innerHTML = opt('', 'All brands') + brands.map((b) => opt(b, b)).join('');
  $('#f-type').innerHTML = opt('', 'All types') + types.map((b) => opt(b, b)).join('');
  $('#f-pack').innerHTML = opt('', 'All pack sizes') + PACKS.map(([v, t]) => opt(v, t)).join('');
  $('#f-week').innerHTML = opt('', 'Any week') + WEEKS.map((w) => opt(w.i, w.label)).join('');
  $('#o-week').innerHTML = WEEKS.map((w) => opt(w.i, 'Week of ' + w.label)).join('');

  const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9 ]/g, '');
  const matchText = (p, q) => { const hay = norm([p.name, p.brand, p.type].join(' ')); return norm(q).split(/\s+/).filter(Boolean).every((t) => hay.includes(t)); };
  function matches() {
    const pack = PACKS.find((x) => x[0] === filter.pack);
    return plants.map((p) => {
      if (filter.brand && p.brand !== filter.brand) return null;
      if (filter.type && p.type !== filter.type) return null;
      if (filter.isNew && !p.isNew) return null;
      if (filter.q && !matchText(p, filter.q)) return null;
      const options = p.options.filter((o) => (!filter.fmt || o.fmt === filter.fmt) && (!pack || pack[2](o)) && (filter.week === '' || stockAt(o, +filter.week) > 0));
      return options.length ? { p, options } : null;
    }).filter(Boolean);
  }
  const optionRow = (o, where) => `<li class="py-3">
      <div class="flex items-center gap-3">
        <div class="mr-auto min-w-0"><p class="font-semibold leading-snug">${esc(trayLabel(o))}</p><p class="text-sm text-soft">${unitPrice(o)}</p></div>
        ${stepper(o, where)}
      </div>
      <p class="mt-2 flex items-center gap-1.5 text-sm ${o.stock && o.stock.length ? 'text-soft' : 'font-medium text-leek'}">${ico(o.stock && o.stock.length ? 'cal' : 'warn')}${esc(windowText(o))}</p>${o.stock && o.stock.length ? strip(o) : ''}</li>`;
  function renderCards() {
    const m = matches();
    const nOpts = m.reduce((n, x) => n + x.options.length, 0);
    $('#result-count').textContent = m.length ? `${plural(m.length, 'plant')}, ${plural(nOpts, 'tray option')}` : 'No matches';
    $('#cards').innerHTML = m.slice(0, shown).map(({ p, options }) => `<li class="flex flex-col" data-card="${p.id}">
        <button type="button" class="group relative block overflow-hidden rounded-xl text-left" data-plant="${p.id}" aria-label="See details for ${esc(p.name)}">
          ${photo(p, 'aspect-[4/3] w-full')}
          ${p.isNew || p.isUpdated ? `<span class="absolute left-3 top-3 rounded bg-lime px-2.5 py-1 text-sm font-semibold text-firdeep">${p.isNew ? 'New' : 'Updated'} for 2027</span>` : ''}
        </button>
        <h3 class="mt-4 font-display text-2xl leading-tight">${esc(p.name)}</h3>
        <p class="mt-1 text-soft">${esc(p.brand)}${p.brand === 'Wood racks' ? '' : ', ' + esc(p.type.toLowerCase())}</p>
        <ul class="mt-2 divide-y divide-line border-t border-line" data-options="${options.map((o) => o.id).join(' ')}">${options.map((o) => optionRow(o, 'card')).join('')}</ul></li>`).join('');
    $('#empty').hidden = m.length > 0;
    const left = m.length - shown;
    $('#more').hidden = left <= 0;
    $('#more').innerHTML = `${ico('down')}Show ${Math.min(12, left)} more plants`;
    $('#f-clear').hidden = !(filter.q || filter.fmt || filter.brand || filter.type || filter.pack || filter.week !== '' || filter.isNew);
  }
  const resetCards = () => { shown = 12; renderCards(); };
  function syncFilters() {
    $('#f-q').value = filter.q; $('#f-brand').value = filter.brand; $('#f-type').value = filter.type;
    $('#f-pack').value = filter.pack; $('#f-week').value = filter.week; $('#f-new').checked = filter.isNew;
    $$('#f-fmt input').forEach((i) => { i.checked = i.value === filter.fmt; });
  }
  function clearFilters() {
    Object.assign(filter, { q: '', fmt: '', brand: '', type: '', pack: '', week: '', isNew: false });
    syncFilters(); resetCards(); $('#f-q').focus({ preventScroll: true });
  }

  /* ---------- Order builder ---------- */
  const STATES = 'AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY'.split(' ');
  $('#o-state').innerHTML = opt('', 'Choose') + STATES.map((s) => opt(s, s)).join('');
  const FMT_NOTE = {
    retail: 'Finished pots, tagged and ready for the bench.',
    liner: 'Young plants to pot up and finish yourself. Priced per cell.',
    rack: 'Curated mixes that arrive on a half wood rack, with 16 to 43 trays each.',
  };
  let pickQ = '';
  function renderPicker() {
    $$('#o-fmt input').forEach((i) => { i.checked = i.value === pickFmt; });
    $('#o-fmt-note').textContent = FMT_NOTE[pickFmt];
    const pool = all.filter((o) => o.fmt === pickFmt && (!pickQ || matchText(o.plant, pickQ)));
    const ok = pool.filter((o) => traysAt(o, order.week) > 0);
    const list = ok.slice(0, 5);
    $('#o-results').innerHTML = list.map((o) => {
      const t = traysAt(o, order.week);
      return `<li class="grid grid-cols-[3.5rem_1fr] items-center gap-x-4 gap-y-2 py-3 sm:grid-cols-[3.5rem_1fr_auto]">
        ${photo(o.plant, 'size-14 shrink-0 rounded-md')}
        <div class="min-w-0"><p class="font-semibold leading-snug">${esc(o.plant.name)}</p><p class="text-sm text-soft">${esc(o.plant.brand)}. ${esc(trayLabel(o))}</p>
        <p class="text-sm text-soft">${money(o.trayPrice)} a ${unit(o)}${t === Infinity ? '' : `, ${plural(t, 'tray')} listed`}</p></div><div class="col-start-2 sm:col-start-3">${stepper(o, 'pick')}</div></li>`;
    }).join('');
    const wk = WEEKS[order.week].short;
    let note = '';
    if (!pool.length) note = `Nothing called "${pickQ}" in this format. Try another name or switch format.`;
    else if (!ok.length) {
      const f = pool.map(firstWeek).filter((x) => x !== null && x > order.week).sort((a, b) => a - b)[0];
      note = `No stock listed for the week of ${wk}.` + (f !== undefined ? ` The next week with stock is ${WEEKS[f].short}.` : ' Try another ship week.');
    } else if (ok.length > list.length) note = `Showing ${list.length} of ${ok.length} that ship the week of ${wk}. Type a name to narrow it down.`;
    $('#o-results-note').textContent = note;
  }

  function meter(c) {
    const slots = c.isFreight ? 32 : c.trays > 4 ? Math.min(32, Math.ceil(c.trays / 4) * 4) : 4;
    const lcOn = Math.min(c.lcTrays, slots);
    const cells = Array.from({ length: slots }, (_, i) => `<span class="slot ${i < Math.min(c.trays, slots) ? 'on' + (i < lcOn ? ' lc' : '') : i < c.min ? 'need' : ''}"></span>`).join('');
    const left = c.min - c.trays;
    const msg = !c.trays ? 'Add 4 trays to reach the minimum.'
      : left > 0 ? `Add ${plural(left, 'more tray')} to reach the ${c.min}-tray ${c.isFreight ? 'freight ' : ''}minimum.`
        : `${c.min}-tray ${c.isFreight ? 'freight ' : ''}minimum met.`;
    return `<div class="rounded-lg bg-linen p-4"><div class="flex items-baseline gap-3"><p class="mr-auto font-semibold">${plural(c.trays, 'tray')}</p><p class="text-sm text-soft">Minimum ${c.min}</p></div>
      <div class="mt-3 grid grid-cols-8 gap-1.5 sm:grid-cols-[repeat(16,minmax(0,1fr))]" aria-hidden="true">${cells}</div>
      <p class="mt-3 flex items-center gap-2 font-medium ${left > 0 ? 'text-leek' : 'text-moss'}" role="status">${ico(left > 0 ? 'info' : 'check')}${msg}</p>
      ${c.isFreight ? '<p class="mt-1 text-sm text-soft">Living Canvas is in this order, so everything ships together by FedEx Freight. Any Garden Solutions trays count.</p>' : ''}</div>`;
  }
  const bestWeek = (lines) => WEEKS.map((w) => w.i).filter((w) => lines.every((l) => traysAt(l.o, w) >= l.qty)).sort((a, b) => Math.abs(a - order.week) - Math.abs(b - order.week))[0];

  function renderOrder() {
    const c = calc();
    const isSample = !!order.sample && c.lines.length > 0;
    $('#head-label').textContent = isSample ? 'Sample order:' : 'Your order:';
    $('#head-label').className = isSample ? 'max-sm:block max-sm:text-xs' : 'max-sm:sr-only';
    $('#head-count').textContent = plural(c.trays, 'tray');
    $('#o-sample').textContent = order.sample && c.lines.length ? `Sample order: ${order.sample}. Change anything.` : '';
    $('#o-clear').hidden = !c.lines.length;
    $('#o-lines').innerHTML = c.lines.map(({ o, qty }) => {
      const t = traysAt(o, order.week);
      const warn = t >= qty ? '' : `<p class="mt-1 flex gap-1.5 text-sm font-medium text-leek">${ico('warn', 'mt-0.5')}<span>${t > 0 ? `Only ${plural(t, 'tray')} listed for this week` : `Not listed for the week of ${WEEKS[order.week].short}. ${esc(windowText(o))}.`}</span></p>`;
      return `<li class="py-4"><div class="flex gap-3"><div class="mr-auto min-w-0"><p class="font-semibold leading-snug">${esc(o.plant.name)}</p><p class="text-sm text-soft">${esc(trayLabel(o))}, ${money(o.trayPrice)}</p></div>
        <p class="font-semibold tabular-nums">${money(qty * o.trayPrice)}</p></div>${warn}
        <div class="mt-2 flex items-center gap-4">${stepper(o, 'line')}<button type="button" class="txt txt-i min-h-11 text-sm" data-remove="${o.id}" aria-label="Remove ${esc(o.plant.name)}">${ico('trash')}Remove</button></div></li>`;
    }).join('') || '<li class="py-6 text-soft">No trays yet. Add plants here or from the catalog, or load a sample order.</li>';
    $('#o-meter').innerHTML = meter(c);
    let alert = '';
    if (c.short.length) {
      const b = bestWeek(c.lines);
      alert = `<div class="rounded-lg border border-leek/40 p-4"><p class="flex gap-2 font-medium">${ico('warn', 'mt-0.5 text-leek')}<span>${plural(c.short.length, 'line')} can't be filled from the stock listed for the week of ${WEEKS[order.week].short}, as of ${snapshot}.</span></p>
        ${b !== undefined ? `<button type="button" class="txt txt-i mt-1 min-h-11" data-move="${b}">${ico('cal')}Move order to the week of ${WEEKS[b].short}</button>` : '<p class="mt-1 text-sm text-soft">No single week covers every line. Lower a quantity or ask staff about a split shipment.</p>'}</div>`;
    }
    $('#o-alert').innerHTML = alert;
    const row = (a, b, big) => `<div class="flex items-baseline gap-4 ${big ? 'pt-2 text-xl font-semibold' : ''}"><dt class="mr-auto ${big ? '' : 'text-soft'}">${a}</dt><dd class="text-right tabular-nums">${b}</dd></div>`;
    $('#o-totals').innerHTML = row('Plants', num(c.plants))
      + row(`${ico(c.isFreight || c.hasRack ? 'truck' : 'box', 'mr-2 inline align-[-.22em]')}Shipping`, !c.trays ? 'Add trays first' : c.isFreight ? 'FedEx Freight on a wood rack' : c.hasRack ? 'Wood rack' : `${plural(Math.ceil(c.trays / 4), 'box').replace('boxs', 'boxes')}, up to 4 trays each`)
      + row('Freight cost', 'Quoted by staff')
      + row('Sample total before freight', money(c.total), true);
  }
  function syncOrderFields() {
    $('#o-week').value = order.week; $('#o-city').value = order.city; $('#o-state').value = order.state; $('#o-zip').value = order.zip;
    setErr('state', ''); setErr('zip', '');
  }

  // Re-render everything that shows quantities, then put focus back where the buyer was.
  function changed(focusId, where) {
    save(); renderOrder(); renderPicker();
    $$('#cards [data-options]').forEach((ul) => { ul.innerHTML = ul.dataset.options.split(' ').map((id) => optionRow(skus[id], 'card')).join(''); });
    const dlg = $('#plant-dialog [data-options]');
    if (dlg) dlg.innerHTML = dlg.dataset.options.split(' ').map((id) => optionRow(skus[id], 'dialog')).join('');
    if (focusId) {
      const el = $(`${where === 'dialog' ? '#plant-dialog ' : ''}[data-add="${focusId}"][data-where="${where}"]`);
      if (el) el.focus({ preventScroll: true });
    }
  }
  function setQty(id, q, where, focus = true) {
    q = Math.max(0, Math.min(999, q || 0));
    const had = order.lines[id];
    if (q) order.lines[id] = q; else delete order.lines[id];
    order.sample = '';
    changed(focus ? id : null, where);
    if (!had && q) toast(`${skus[id].plant.name} added. ${plural(calc().trays, 'tray')} in your order.`);
  }
  function setWeek(w, fromChart) {
    order.week = w;
    if (fromChart) { filter.week = String(w); syncFilters(); resetCards(); }
    $('#o-week').value = w;
    save(); renderWeeks(); renderOrder(); renderPicker();
  }

  /* ---------- Validation and preview ---------- */
  function setErr(f, msg) { $('#e-' + f).textContent = msg; $('#o-' + f).setAttribute('aria-invalid', msg ? 'true' : 'false'); }
  const checkState = () => { setErr('state', order.state ? '' : 'Choose a state'); return !!order.state; };
  const checkZip = () => { const ok = /^\d{5}$/.test(order.zip); setErr('zip', ok ? '' : 'Enter a 5-digit ZIP code so staff can quote freight'); return ok; };

  function summaryText(c) {
    return ['Garden Solutions order request (MossByte demo, not sent)', '',
      `Requested ship week: week of ${WEEKS[order.week].label}`,
      `Ship to: ${[order.city, order.state].filter(Boolean).join(', ')} ${order.zip}`, '',
      ...c.lines.map(({ o, qty }) => `${qty} x ${o.plant.name}, ${trayLabel(o)} @ ${money(o.trayPrice)} = ${money(qty * o.trayPrice)}`), '',
      `Trays: ${c.trays} (minimum ${c.min})`, `Total before freight: ${money(c.total)}`, 'Final availability and freight to be confirmed by Garden Solutions staff.'].join('\n');
  }
  function openPreview() {
    const c = calc();
    if (!c.lines.length) { toast('Add at least one tray to preview an order'); $('#o-q').focus(); return; }
    const okS = checkState(), okZ = checkZip();
    if (!okS || !okZ) { $(okS ? '#o-zip' : '#o-state').focus(); return; }
    const issues = [];
    if (c.trays < c.min) issues.push(`This order is ${plural(c.min - c.trays, 'tray')} below the ${c.min}-tray minimum.`);
    if (c.short.length) issues.push(`${plural(c.short.length, 'line')} can't be filled from the stock listed for this week, as of ${snapshot}.`);
    const d = $('#preview-dialog');
    d.innerHTML = `<div class="p-6 sm:p-8">
      <p class="flex items-center gap-2 rounded-md bg-lime px-4 py-2.5 font-medium text-firdeep">${ico('info')}Demo only. This request has not been sent.</p>
      <h2 id="pv-title" class="mt-5 font-display text-3xl">Order request preview</h2>
      <p class="mt-2 text-soft">Week of ${WEEKS[order.week].label}, shipping to ${esc([order.city, order.state].filter(Boolean).join(', '))} ${esc(order.zip)}</p>
      ${issues.length ? `<ul class="mt-4 space-y-1 rounded-md border border-leek/40 px-4 py-3 font-medium text-leek">${issues.map((i) => `<li class="flex gap-2">${ico('warn', 'mt-0.5')}<span>${i}</span></li>`).join('')}</ul>` : ''}
      <ul class="mt-5 divide-y divide-line border-y border-line">${c.lines.map(({ o, qty }) => `<li class="flex gap-4 py-3"><span class="w-8 shrink-0 font-semibold tabular-nums">${qty}</span><span class="mr-auto"><span class="font-semibold">${esc(o.plant.name)}</span><br><span class="text-sm text-soft">${esc(trayLabel(o))} at ${money(o.trayPrice)}</span></span><span class="font-semibold tabular-nums">${money(qty * o.trayPrice)}</span></li>`).join('')}</ul>
      <p class="mt-4 flex text-xl font-semibold"><span class="mr-auto">${plural(c.trays, 'tray')}, before freight</span><span class="tabular-nums">${money(c.total)}</span></p>
      <p class="mt-4 leading-relaxed text-soft">On a live site, this would go to the Garden Solutions sales team. Staff would confirm final availability and freight before anything is billed.</p>
      <div class="mt-6 flex flex-wrap gap-3"><button type="button" class="btn-fir" data-copy>${ico('copy')}<span>Copy summary</span></button><button type="button" class="btn-line" data-close>${ico('pencil')}Keep editing</button></div></div>`;
    $('[data-copy]', d).onclick = async (e) => {
      const b = e.currentTarget, say = (icon, text) => { b.innerHTML = `${ico(icon)}<span>${text}</span>`; };
      try { await navigator.clipboard.writeText(summaryText(c)); say('check', 'Summary copied'); }
      catch (err) { say('warn', 'Copy blocked by browser'); }
    };
    d.showModal();
    d.scrollTop = 0;
  }

  /* ---------- Plant details ---------- */
  function openPlant(id) {
    const p = plants.find((x) => x.id === id), d = $('#plant-dialog');
    d.innerHTML = `<div class="grid md:grid-cols-2">${photo(p, 'h-60 w-full md:h-full')}
      <div class="p-6 sm:p-8"><h2 id="pd-title" class="font-display text-3xl leading-tight">${esc(p.name)}</h2><p class="mt-1 text-soft">${esc(p.brand)}${p.isNew ? ', new for 2027' : ''}</p>
      <p class="mt-4 leading-relaxed">${esc(p.blurb || grow[p.type] + '.')}</p>
      ${p.brand === 'Living Canvas' || p.hasLC ? '<p class="mt-3 flex gap-2 text-sm leading-relaxed text-soft">' + ico('truck', 'mt-0.5') + '<span>Ships by FedEx Freight. Orders with Living Canvas need 32 trays in total.</span></p>' : ''}
      <ul class="mt-4 divide-y divide-line border-y border-line" data-options="${p.options.map((o) => o.id).join(' ')}">${p.options.map((o) => optionRow(o, 'dialog')).join('')}</ul>
      <p class="mt-3 text-sm text-soft">Ship dates are a stock snapshot from ${snapshot}, not live inventory.</p>
      <div class="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3"><button type="button" class="btn-fir" data-close>${ico('x')}Close</button>
      <a class="txt txt-i min-h-11" href="${esc(p.page)}" target="_blank" rel="noopener">${p.brand === 'Wood racks' ? 'Current availability page' : 'Plant page on the current site'}${ico('out')}</a></div></div></div>`;
    d.showModal();
    d.scrollTop = 0;
  }

  /* ---------- Static bits ---------- */
  $('#rule-4').innerHTML = '<span class="slot on"></span>'.repeat(4);
  $('#rule-32').innerHTML = '<span class="slot on lc"></span>'.repeat(32);
  $$('[data-snap]').forEach((el) => { el.textContent = snapshot; });
  const S = 'https://gardensolutionsplants.com/';
  $('#docs').innerHTML = [
    ['book', '2027 catalog', 'The flipbook on the current site', S + 'home/catalog/'],
    ['file', '2027 order form, PDF', 'Print it or fill it in by hand', S + 'wp-content/uploads/2026/12/Garden-Solutions-Order-Form-PDF.pdf#page=1'],
    ['sheet', '2027 order form, Excel', 'The editable version', S + 'wp-content/uploads/2026/12/Garden-Solutions-Order-Form-Excel.xlsx'],
    ['cal', 'Current availability', 'Live stock sheet and fall rack program', S + 'availability-2/'],
    ['mail', 'Contact Garden Solutions', 'Reach the team directly', S + 'about-2/contact-us/'],
  ].map(([i, a, b, h]) => `<li><a class="flex min-h-16 items-center gap-4 py-3 hover:bg-sage sm:px-3" href="${h}" target="_blank" rel="noopener">${ico(i, 'text-xl text-teal')}<span class="flex grow flex-col sm:flex-row sm:items-center sm:gap-6"><span class="mr-auto text-lg font-semibold text-teal underline decoration-teal/40 underline-offset-4">${a}</span><span class="text-soft">${b}</span></span></a></li>`).join('');

  /* ---------- Events ---------- */
  document.addEventListener('click', (e) => {
    const t = e.target.closest('button, a, dialog');
    if (!t) return;
    const d = t.dataset;
    if (d.add) setQty(d.add, (order.lines[d.add] || 0) + 1, d.where);
    else if (d.dec) {
      const id = d.dec, where = d.where, scope = where === 'dialog' ? '#plant-dialog ' : '';
      setQty(id, order.lines[id] - 1, where);
      const el = $(`${scope}[data-dec="${id}"][data-where="${where}"]`);
      if (el) el.focus({ preventScroll: true });
      else if (where === 'line') $('#o-q').focus({ preventScroll: true });
    }
    else if (d.remove) { setQty(d.remove, 0, 'line', false); $('#o-q').focus({ preventScroll: true }); }
    else if (d.plant) openPlant(d.plant);
    else if (d.week) { setWeek(+d.week, true); $(`#weeks [data-week="${d.week}"]`).focus({ preventScroll: true }); }
    else if (d.move) { setWeek(+d.move); $('#o-week').focus({ preventScroll: true }); toast(`Ship week moved to ${WEEKS[order.week].short}`); }
    else if (d.sample) { loadSample(d.sample); pickQ = ''; $('#o-q').value = ''; syncOrderFields(); renderWeeks(); changed(); toast(`${SAMPLES[d.sample].name} sample loaded`); }
    else if ('close' in d) t.closest('dialog').close();
    else if (t.tagName === 'DIALOG' && e.target === t) t.close();
  });
  document.addEventListener('change', (e) => {
    const id = e.target.dataset.qty;
    if (id) setQty(id, parseInt(e.target.value, 10), e.target.dataset.where, false);
  });

  // Mobile menu: closes on a link, a click outside it, or Escape
  const menu = $('#menu'), menuBtn = $('#menuBtn');
  const menuOpen = () => menu.classList.contains('open');
  const toggleMenu = (open) => {
    menu.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', open);
    menuBtn.ariaLabel = menuBtn.title = open ? 'Close menu' : 'Open menu';
  };
  menuBtn.addEventListener('click', () => toggleMenu(!menuOpen()));
  document.addEventListener('click', (e) => { if (menuOpen() && !e.target.closest('#menuBtn') && (e.target.closest('a') || !e.target.closest('#menu'))) toggleMenu(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menuOpen()) { toggleMenu(false); menuBtn.focus(); } });

  document.addEventListener('error', (e) => { if (e.target.tagName === 'IMG') { e.target.style.visibility = 'hidden'; } }, true);

  // Plant variety search: filters the cards as you type and suggests up to five names
  const fq = $('#f-q'), box = $('#suggest');
  let active = -1;
  const closeSuggest = () => { box.classList.remove('open'); fq.setAttribute('aria-expanded', 'false'); fq.removeAttribute('aria-activedescendant'); active = -1; };
  function openSuggest() {
    const q = fq.value.trim();
    const hits = q ? matches().slice(0, 5).map((m) => m.p) : [];
    if (!hits.length || hits.some((p) => p.name === q)) return closeSuggest();
    active = -1; fq.removeAttribute('aria-activedescendant');
    box.innerHTML = hits.map((p, i) => `<li id="s${i}" role="option" aria-selected="false" data-name="${esc(p.name)}" class="flex min-h-12 cursor-pointer items-center gap-3 rounded-md px-2 py-1.5 hover:bg-sage"><img src="${esc(p.img)}" alt="" class="photo size-9 shrink-0 rounded"><span class="min-w-0"><span class="block font-semibold leading-tight">${esc(p.name)}</span><span class="block text-sm text-soft">${esc(p.brand)}</span></span></li>`).join('');
    box.classList.add('open'); fq.setAttribute('aria-expanded', 'true');
  }
  const pickName = (name) => { fq.value = filter.q = name; closeSuggest(); resetCards(); };
  fq.addEventListener('input', () => { filter.q = fq.value; resetCards(); openSuggest(); });
  fq.addEventListener('focus', openSuggest);
  fq.addEventListener('blur', closeSuggest);
  fq.addEventListener('keydown', (e) => {
    const items = box.classList.contains('open') ? [...box.children] : [];
    if (!items.length) return;
    if (e.key === 'Escape') { e.preventDefault(); closeSuggest(); }
    else if (e.key === 'Enter') { e.preventDefault(); if (active >= 0) pickName(items[active].dataset.name); else closeSuggest(); }
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      active = e.key === 'ArrowDown' ? (active + 1) % items.length : (active <= 0 ? items.length : active) - 1;
      items.forEach((li, i) => li.setAttribute('aria-selected', i === active));
      fq.setAttribute('aria-activedescendant', 's' + active);
    }
  });
  box.addEventListener('mousedown', (e) => { e.preventDefault(); const li = e.target.closest('[data-name]'); if (li) pickName(li.dataset.name); });
  [['#f-brand', 'brand'], ['#f-type', 'type'], ['#f-pack', 'pack'], ['#f-week', 'week']].forEach(([s, k]) => $(s).addEventListener('change', (e) => { filter[k] = e.target.value; resetCards(); }));
  $('#f-fmt').addEventListener('change', (e) => { filter.fmt = e.target.value; resetCards(); });
  $('#f-new').addEventListener('change', (e) => { filter.isNew = e.target.checked; resetCards(); });
  $('#f-clear').addEventListener('click', clearFilters);
  $('#empty-clear').addEventListener('click', clearFilters);
  $('#week-go').addEventListener('click', () => { filter.week = String(order.week); syncFilters(); resetCards(); });
  $('#more').addEventListener('click', () => {
    const at = shown; shown += 12; renderCards();
    const next = $$('#cards > li')[at]; if (next) $('button', next).focus({ preventScroll: true });
  });

  $('#o-week').addEventListener('change', (e) => setWeek(+e.target.value));
  $('#o-fmt').addEventListener('change', (e) => { pickFmt = e.target.value; renderPicker(); });
  $('#o-q').addEventListener('input', (e) => { pickQ = e.target.value.trim(); renderPicker(); });
  $('#o-city').addEventListener('input', (e) => { order.city = e.target.value; save(); });
  $('#o-state').addEventListener('change', (e) => { order.state = e.target.value; checkState(); save(); });
  $('#o-zip').addEventListener('input', (e) => { order.zip = e.target.value.trim(); setErr('zip', ''); save(); });
  $('#o-zip').addEventListener('blur', () => { if (order.zip) checkZip(); });
  $('#o-clear').addEventListener('click', () => { order.lines = {}; order.sample = ''; changed(); $('#o-q').focus({ preventScroll: true }); });
  $('#o-preview').addEventListener('click', openPreview);

  /* ---------- Start ---------- */
  if (!restore()) loadSample('boxed');
  syncOrderFields();
  renderHero(); renderWeeks(); renderCards(); renderOrder(); renderPicker();
})();
