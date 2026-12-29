/* ================= food =================
   A week of meals that came with the private plan (`food` in the looks plan): the times of the day, what is on the plate, pictures,
   water, seeds and the plan's own rules. This file only knows how to show one, so it says nothing about anyone.
   Saved in the log of that day: food[meal] = when, water = glasses. A meal can share its tick with a step of the routine
   (`care`), so a thing that sits in both places is ticked once. */
const FOOD = (() => {
  const { list, pic, careDate } = LOOKS;
  const plan = () => { const d = LOOKS.data(); const f = d && d.food; return f && isYmd(f.start) && list(f.slots).length && list(f.days).length ? f : null; };
  const dayIx = (date) => { const n = plan().days.length; return ((daysBetween(plan().start, date) % n) + n) % n; };
  const mealOn = (date, s) => { const m = plan().days[dayIx(date)][s.id]; return m && m.name ? m : null; };
  const slotsOn = (date) => plan().slots.filter((s) => mealOn(date, s));
  const logOf = (date) => (S.days[date] && S.days[date].food) || {};
  const had = (date, s) => (s.care ? LOOKS.ticked(date, s.care) : !!logOf(date)[s.id]);
  const share = (date) => { const all = slotsOn(date); return all.length ? all.filter((s) => had(date, s)).length / all.length : 0; };
  // Hours into the day; after midnight it goes on counting, because the day only turns over in the early morning.
  const hourNow = () => { const n = new Date(); const h = n.getHours() + n.getMinutes() / 60; return careDate() === ymd(n) ? h : h + 24; };
  // The meal to show: the one whose time it is, else the one that has just gone by without a tick, else the next. Late at night that is tomorrow's first one.
  function upNext() {
    const t = careDate(); const h = hourNow(); const all = slotsOn(t); const open = all.filter((x) => !had(t, x)); const from = (x) => +x.from - 0.25;
    const last = all.reduce((i, x, j) => (had(t, x) ? j : i), -1); // whatever was passed over before the last tick was left out on purpose
    const now = open.find((x) => h >= from(x) && h <= +x.to); const late = open.filter((x) => h > +x.to && h <= +x.to + 0.75 && all.indexOf(x) > last).pop(); const s = now || late || open.find((x) => h < from(x));
    if (s) return { date: t, s, m: mealOn(t, s), now: s === now, late: s === late };
    const next = addDays(t, 1); const f = slotsOn(next)[0];
    return { date: next, s: f, m: mealOn(next, f), now: false, tomorrow: true };
  }
  const say = (u) => `${u.now ? 'Now' : u.late ? 'Not ticked yet' : u.tomorrow ? 'Tomorrow' : 'Next'}: ${lowFirst(u.s.name)}, ${u.s.at}`;
  const allHad = (t) => slotsOn(t).every((s) => had(t, s));

  /* ---------- water ---------- */
  const glasses = (date) => clamp(+(S.days[date] && S.days[date].water) || 0, 0, plan().water.glasses);
  const litres = (n) => String(+(n * (+plan().water.ml || 250) / 1000).toFixed(2));
  const GLASS = () => raw('<svg viewBox="0 0 24 28" aria-hidden="true"><path class="w" d="M5.300 9h13.400l-1.300 15.200a1.800 1.800 0 0 1-1.800 1.600H8.400a1.800 1.800 0 0 1-1.800-1.600z"/><path class="g" d="M4 2.500h16l-1.900 21.900a2.600 2.600 0 0 1-2.600 2.300H8.500a2.600 2.600 0 0 1-2.600-2.300z"/></svg>');
  function waterCard(date) {
    const w = plan().water; const n = glasses(date); const all = +w.glasses;
    return html`<h2 class="sec-h"><span>Water</span><span class="meta-r">${litres(n)} of ${litres(all)} litres</span></h2>
    <section class="group pad stack" aria-label="Water"><div class="glasses" role="group" aria-label="Glasses of water">${Array.from({ length: all }, (_, i) => html`<button type="button" class="glass" data-act="water" data-n="${i + 1}" data-date="${date}" aria-pressed="${i < n ? 'true' : 'false'}" aria-label="${plural(i + 1, 'glass', 'glasses')}">${GLASS()}</button>`)}</div>
    <p class="small muted">${w.note}</p></section>`;
  }

  /* ---------- the tab ---------- */
  function view() {
    const f = plan();
    if (!f) return html`<main data-key="food">${topbar('Food', '')}${LOOKS.notYet('Your food plan')}</main>`;
    const t = careDate(); const date = isYmd(U.food.day) && mondayOf(U.food.day) === mondayOf(t) ? U.food.day : t;
    const no = dayIx(date) + 1; const past = date <= t;
    return html`<main data-key="food">${topbar('Food', `Day ${no} of ${f.days.length}${f.by ? ` · ${f.by}` : ''}`)}
    <div class="pv lk" data-key="food-${date}">
    ${date === t ? nowCard() : ''}
    ${dayStrip(t, date)}
    ${dayList(date, past)}
    ${past ? waterCard(date) : ''}
    ${weekGrid(t)}
    ${seedCard(t)}
    <h2 class="sec-h"><span>${f.guideTitle || 'The plan’s rules'}</span></h2>
    <div class="group">
      ${list(f.portions).length ? html`<button type="button" class="row" data-act="openPortions">${pic(f.portions[0][0], 'care-pic sm')}<span class="grow"><span class="title">How much on your plate</span><span class="meta">${plural(f.portions.length, 'portion')}, with pictures</span></span>${icon('right')}</button>` : ''}
      ${list(f.rules).map((r, i) => html`<button type="button" class="row" data-act="openRules" data-i="${i}">${r.pic ? pic(r.pic, 'care-pic sm') : ''}<span class="grow"><span class="title">${r.h}</span><span class="meta">${r.line}</span></span>${icon('right')}</button>`)}
    </div>
    ${f.note ? html`<p class="foot-note">${f.note}</p>` : ''}</div></main>`;
  }
  // What to eat now, or next, on the indigo card with its picture.
  function nowCard() {
    const t = careDate(); const u = upNext(); const night = !!u.s.care && !u.tomorrow; const done = allHad(t);
    return html`<section class="session meal${u.tomorrow ? '' : ' go'}" aria-labelledby="meal-h" data-key="meal-now">
      <span class="meal-p" aria-hidden="true">${pic(u.m.pic)}</span>
      <p class="focus">${done ? html`<span class="ok-line">${icon('check')}All of today is ticked</span>` : say(u)}</p>
      <h2 id="meal-h">${u.m.name}</h2>
      <p class="meta">${done ? say(u) : u.m.with || ''}</p>
      ${u.tomorrow ? '' : html`<div class="actions">${night ? html`<button type="button" class="btn primary" data-act="goCare">Open your night routine</button>` : html`<button type="button" class="btn primary" data-act="mealTick" data-id="${u.s.id}" data-date="${u.date}">Done</button><button type="button" class="btn" data-act="openMeal" data-id="${u.s.id}" data-date="${u.date}">See more</button>`}</div>`}
    </section>`;
  }
  // The seven days of this week. Tap one to see what is on it; the ring shows how much of a day was ticked.
  function dayStrip(t, date) {
    const mon = mondayOf(t);
    return html`<div class="week days" role="group" aria-label="Pick a day">${DOW_ORDER.map((k, i) => { const d = addDays(mon, i); const f = d <= t ? share(d) : 0; return html`<button type="button" class="wday" data-act="foodDay" data-date="${d}" data-today="${d === t ? 1 : 0}" aria-pressed="${d === date ? 'true' : 'false'}" aria-label="${fmtDate(d, { weekday: 'long', day: 'numeric', month: 'short' })}, ${Math.round(f * 100)}% ticked"><b>${DOW_SHORT[k]}</b><span class="ring${f >= 1 ? ' full' : ''}" style="--f:${f.toFixed(2)}">${f >= 1 ? icon('check') : ''}</span></button>`; })}</div>`;
  }
  function dayList(date, past) {
    const t = careDate(); const all = slotsOn(date); const u = date === t ? upNext() : null; const tip = prepFor(date);
    const row = (s) => { const m = mealOn(date, s); const on = had(date, s); const hot = u && !u.tomorrow && u.s === s;
      return html`<div class="care-row meal-row${on ? ' on' : ''}${hot ? ' hot' : ''}" data-key="ml-${s.id}"><button type="button" class="care-main" data-act="openMeal" data-id="${s.id}" data-date="${date}">${pic(m.pic, 'meal-i')}<span class="grow"><span class="small when">${s.at}${s.tag ? html`<span class="tag">${s.tag}</span>` : ''}</span><b>${m.name}</b>${m.with ? html`<span class="small muted">${m.with}</span>` : ''}</span></button>${past ? html`<button type="button" class="check" data-act="mealTick" data-id="${s.id}" data-date="${date}" aria-pressed="${on ? 'true' : 'false'}" aria-label="${s.name}: ${m.name}, done">${icon('check')}</button>` : ''}</div>`; };
    const parts = all.reduce((g, s) => { if (!g.length || g[g.length - 1][0] !== s.part) g.push([s.part, []]); g[g.length - 1][1].push(s); return g; }, []);
    return html`<h2 class="sec-h"><span>${date === t ? 'Today' : fmtDate(date, { weekday: 'long' })}</span><span class="meta-r">${past ? `${all.filter((s) => had(date, s)).length} of ${all.length} ticked` : `Day ${dayIx(date) + 1}`}</span></h2>
    ${parts.map(([h, ss]) => html`<h4 class="sub-h part-h">${h}</h4><section class="group meals" aria-label="${h}">${ss.map(row)}</section>`)}
    ${tip ? html`<div class="group mt12"><div class="row prep">${pic(plan().prep.pic, 'care-pic')}<span class="grow"><span class="title">${plan().prep.title}</span><span class="meta">${tip}</span></span></div></div>` : ''}`;
  }
  // What to put in water tonight, so the next day's food can be made.
  const prepFor = (date) => { const p = plan().prep; return (p && list(p.days)[dayIx(date)]) || ''; };

  /* ---------- the week at a glance ---------- */
  function weekGrid(t) {
    const f = plan(); const mon = mondayOf(t); const days = DOW_ORDER.map((k, i) => [k, addDays(mon, i)]); const rows = list(f.week).map((id) => f.slots.find((s) => s.id === id)).filter(Boolean);
    return rows.length ? html`<h2 class="sec-h"><span>The week</span><span class="meta-r">Tap a picture</span></h2>
    <section class="group wk food-wk" aria-label="Meals of the week"><div class="wk-r wk-h"><span></span>${days.map(([k, d]) => html`<span class="wk-c" data-today="${d === t ? 1 : 0}"><b>${DOW_SHORT[k]}</b></span>`)}</div>
    ${rows.map((s, i) => html`<div class="wk-r${i === rows.length - 1 ? ' end' : ''}" data-key="fw-${s.id}"><span class="wk-l">${s.short || s.name}</span>${days.map(([, d]) => { const m = mealOn(d, s); const on = d <= t && had(d, s); return html`<button type="button" class="wk-c${on ? ' done' : d < t ? ' past' : ''}" data-act="openMeal" data-id="${s.id}" data-date="${d}" data-today="${d === t ? 1 : 0}" aria-label="${fmtDate(d, { weekday: 'long' })}, ${s.name}: ${m ? m.name : 'nothing'}">${m ? pic(m.pic) : ''}${on ? html`<i>${icon('check')}</i>` : ''}</button>`; })}</div>`)}</section>` : '';
  }

  /* ---------- seeds by the day of the cycle ---------- */
  function seedCard(t) {
    const q = plan().seeds;
    if (!q || !list(q.halves).length) return '';
    const from = LOOKS.mine().cycle; const n = isYmd(from) && from <= t ? daysBetween(from, t) + 1 : 0; const on = !n ? -1 : n <= 14 ? 0 : n <= 28 ? 1 : 2;
    return html`<h2 class="sec-h"><span>${q.title}</span>${n ? html`<span class="meta-r">Cycle day ${n}</span>` : ''}</h2>
    <section class="group"><div class="halves">${q.halves.map((h, i) => html`<div class="half${on === i ? ' on' : ''}">${on === i ? html`<span class="tag good">Now</span>` : ''}<span class="half-p">${list(h.pics).map((x) => pic(x))}</span><b>${h.seeds}</b><span class="small muted">${h.days}</span><span class="small muted">${h.qty}</span></div>`)}</div>
    ${on === 2 ? html`<p class="small muted px4 pb12">${q.late}</p>` : ''}
    <label class="row"><span class="grow"><span class="title">${q.ask}</span><span class="meta">${n ? fmtDate(from, { weekday: 'long', day: 'numeric', month: 'long' }) : q.why}</span></span><input type="date" class="date" max="${t}" value="${isYmd(from) ? from : ''}" data-change="cycle" aria-label="${q.ask}"></label></section>`;
  }

  /* ---------- sheets ---------- */
  function mealSheet(sh) {
    const f = plan(); const s = f && f.slots.find((x) => x.id === sh.id); const m = s && mealOn(sh.date, s);
    if (!m) return '';
    const por = list(f.portions).find((p) => p[0] === m.portion);
    return html`<div class="where one meal-big">${pic(m.pic, 'where-p')}</div>
    <div class="group pad stack"><p><b>${m.with || m.name}</b></p>${s.note ? html`<p class="muted">${s.note}</p>` : ''}${m.more ? html`<p class="muted">${m.more}</p>` : ''}</div>
    ${por ? html`<h4 class="sub-h">How much</h4><div class="group"><div class="row">${pic(por[0], 'care-pic sm')}<span class="grow"><span class="title">${por[1]}</span><span class="meta">${por[2]}, ${lowFirst(por[3])}</span></span></div></div>` : ''}`;
  }
  function mealFoot(sh) {
    const f = plan(); const s = f && f.slots.find((x) => x.id === sh.id);
    if (!s || sh.date > careDate()) return html`<button type="button" class="btn primary block" data-act="closeSheet">Close</button>`;
    const on = had(sh.date, s);
    return html`<div class="actions two"><button type="button" class="btn" data-act="closeSheet">Close</button><button type="button" class="btn${on ? '' : ' primary'}" data-act="mealTick" data-id="${s.id}" data-date="${sh.date}" data-go="1">${on ? 'Not done yet' : 'Done'}</button></div>`;
  }
  const portionSheet = () => html`<div class="portions">${plan().portions.map(([pn, n, q, a]) => html`<div class="group por">${pic(pn)}<b>${n}</b><span class="por-q">${q}</span><span class="small muted">${a}</span></div>`)}</div>`;
  const rulesSheet = (sh) => { const r = list(plan().rules)[sh.i] || { items: [] }; return html`<div class="group">${list(r.items).map(([h, t, tone]) => html`<div class="row fact">${tone ? html`<span class="mk ${tone === 'good' ? 'good' : 'bad'}">${icon(tone === 'good' ? 'check' : 'close')}</span>` : ''}<span class="grow"><span class="title">${h}</span>${t ? html`<span class="meta">${t}</span>` : ''}</span></div>`)}</div>`; };
  const sheets = (sh) => {
    const f = plan();
    if (!f) return {};
    const s = sh.kind === 'meal' && f.slots.find((x) => x.id === sh.id); const m = s && mealOn(sh.date, s);
    return { meal: [m ? m.name : 'Meal', mealSheet, mealFoot], portions: ['How much on your plate', portionSheet], rules: [(list(f.rules)[sh.i] || {}).h || 'Rules', rulesSheet] };
  };

  /* ---------- on the other tabs ---------- */
  // Two rows for the routine's "Also today": what to eat next, and one more glass of water.
  function nextRow() {
    if (!plan()) return '';
    const t = careDate(); const u = upNext(); const n = glasses(t); const all = +plan().water.glasses;
    return [html`<button type="button" class="row" data-act="goFood" data-key="also-food">${pic(u.m.pic, 'care-pic')}<span class="grow"><span class="title">${u.m.name}</span><span class="meta">${say(u)}</span></span>${icon('right')}</button>`,
      html`<div class="row" data-key="also-water">${pic(plan().water.pic, 'care-pic')}<span class="grow"><span class="title">${n} of ${all} glasses</span><span class="meta">${litres(n)} of ${litres(all)} litres of water</span></span>${n < all ? html`<button type="button" class="btn sm soft" data-act="water" data-n="${n + 1}" data-date="${t}" aria-label="One more glass">${icon('plus')}1 glass</button>` : html`<span class="ok-line">${icon('check')}</span>`}</div>`];
  }
  // On Progress: one ring a day for four weeks.
  function progressCard() {
    if (!plan()) return '';
    const t = careDate(); const days = Array.from({ length: 28 }, (_, i) => addDays(t, i - 27)); const fs = days.map(share); const n = fs.filter((f) => f > 0).length;
    if (!n) return '';
    const full = fs.filter((f) => f >= 1).length;
    return html`<h2 class="sec-h"><span>Food</span><span class="meta-r">Last 4 weeks</span></h2>
    <div class="group"><div class="pad stack"><div class="rings" role="img" aria-label="${plural(full, 'full day')}, ${plural(n - full, 'day')} in part, out of 28">${fs.map((f) => html`<span class="ring${f >= 1 ? ' full' : ''}" style="--f:${f.toFixed(2)}"></span>`)}</div>
    <div class="spread tiny faint"><span>${fmtShort(days[0])}</span><span>${plural(full, 'full day')} · ${n - full} in part</span><span>Today</span></div></div>
    <button type="button" class="row" data-act="goFood"><span class="grow"><span class="title">Open your food plan</span></span>${icon('right')}</button></div>`;
  }

  const act = {
    goFood: () => { U.food.day = null; closeSheet(); setTab('food'); },
    foodDay: (el) => { U.food.day = el.dataset.date === careDate() ? null : el.dataset.date; render(); },
    openMeal: (el) => { const s = plan().slots.find((x) => x.id === el.dataset.id); const d = el.dataset.date; if (s && isYmd(d)) openSheet({ kind: 'meal', id: s.id, date: d, sub: `${fmtDay(d)}, ${lowFirst(s.name)}, ${s.at}` }); },
    mealTick: (el) => {
      const s = plan().slots.find((x) => x.id === el.dataset.id); const date = el.dataset.date;
      if (!s || !isYmd(date) || date > careDate()) return;
      const on = !had(date, s); const was = allHad(date);
      if (s.care) LOOKS.tick(date, s.care, on);
      else mutateDay(date, (d) => { const m = Object.assign({}, d.food); if (on) m[s.id] = new Date().toISOString(); else delete m[s.id]; if (Object.keys(m).length) d.food = m; else delete d.food; });
      if (el.dataset.go) closeSheet();
      if (on && !was && allHad(date)) toast('Every meal ticked. Well done.');
    },
    water: (el) => {
      const date = el.dataset.date; const n = +el.dataset.n || 0;
      if (!plan() || !isYmd(date)) return;
      const now = glasses(date); const next = n === now ? n - 1 : clamp(n, 0, +plan().water.glasses); // tapping the last full glass empties it
      mutateDay(date, (d) => { if (next > 0) d.water = next; else delete d.water; });
      if (next > now && next >= +plan().water.glasses) toast(`${litres(next)} litres. That’s all your water for today.`);
    },
    openPortions: () => openSheet({ kind: 'portions' }),
    openRules: (el) => openSheet({ kind: 'rules', i: +el.dataset.i || 0 }),
  };
  const chg = { cycle: (el) => LOOKS.saveMine({ cycle: isYmd(el.value) && el.value <= today() ? el.value : '' }) };
  return { view, nextRow, progressCard, sheets, act, chg };
})();
