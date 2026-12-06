'use strict';
/* ================= reference data ================= */
const TIMED = /plank|hold|carry|hang\b/i;
const CARDIO_KINDS = [['walk', 'Outdoor walk'], ['incline', 'Incline treadmill walk'], ['run', 'Run / walk-jog'], ['bike', 'Bike'], ['elliptical', 'Cross trainer'], ['row', 'Rowing machine'], ['stairs', 'Stair climber'], ['swim', 'Swim']];
const CARDIO_NAME = Object.fromEntries(CARDIO_KINDS);
CARDIO_NAME.cardio = 'Cardio';
const KIND_LABEL = { gym: 'Gym', walk: 'Walk', cardio: 'Cardio', mobility: 'Mobility', rest: 'Rest' };
const PAGES_URL = 'https://suvagiyaabhi111-tech.github.io/Kasrat/';

/* ================= icons (inline SVG, stroke = currentColor) ================= */
const I = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICON = {
  today: I('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
  train: I('<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>'),
  moves: I('<circle cx="13" cy="4.5" r="1.8"/><path d="M8 21l3.5-6.5L14 16v5"/><path d="M11.5 14.5l1-5.5-4 1.5-1.5 3"/><path d="M12.5 9l3 3 3.5-1"/>'),
  progress: I('<path d="M3 20h18"/><path d="M5 16l4.5-5 3.5 3 6-7"/><path d="M15 7h4v4"/>'),
  you: I('<circle cx="12" cy="8" r="3.6"/><path d="M4.5 20c1.2-3.6 4.1-5.4 7.5-5.4s6.3 1.8 7.5 5.4"/>'),
  plus: I('<path d="M12 5v14M5 12h14"/>'),
  check: I('<path d="M5 12.5l4.2 4.2L19 7"/>'),
  close: I('<path d="M6 6l12 12M18 6L6 18"/>'),
  left: I('<path d="M15 5l-7 7 7 7"/>'),
  right: I('<path d="M9 5l7 7-7 7"/>'),
  up: I('<path d="M5 15l7-7 7 7"/>'),
  down: I('<path d="M5 9l7 7 7-7"/>'),
  walk: I('<circle cx="13" cy="4.5" r="1.8"/><path d="M10.5 21l2-6-2.5-2.5 1-4.5 3 2.5 3 1"/><path d="M8.5 13.5L7 21M11 8l-3 1.5-1 3"/>'),
  dumbbell: I('<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>'),
  moon: I('<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>'),
  stretch: I('<circle cx="12" cy="4.5" r="1.8"/><path d="M4 9.5l8 1.5 8-1.5M12 11v4.5l-3.5 5M12 15.5l3.5 5"/>'),
  alert: I('<path d="M12 4l9 16H3z"/><path d="M12 10v4.5M12 17.5v.1"/>'),
  info: I('<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.8v.1"/>'),
  search: I('<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>'),
  trash: I('<path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/>'),
  download: I('<path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/>'),
  upload: I('<path d="M12 16V5M7 9.5l5-5 5 5M5 20h14"/>'),
  swap: I('<path d="M7 7h11l-3-3M17 17H6l3 3"/>'),
  phone: I('<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>'),
  doc: I('<path d="M7 3.5h7l4 4v13H7z"/><path d="M14 3.5v4h4M10 12h5M10 15.5h5"/>'),
  more: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.8" fill="currentColor"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/><circle cx="19" cy="12" r="1.8" fill="currentColor"/></svg>',
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>',
};
/* ================= utilities ================= */
const ESC_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ESC_MAP[c]);
const RAW = Symbol('raw');
const raw = (s) => ({ [RAW]: String(s) });
function fmtv(v) {
  if (v == null || v === false || v === true) return '';
  if (Array.isArray(v)) return v.map(fmtv).join('');
  if (typeof v === 'object' && v[RAW] !== undefined) return v[RAW];
  return esc(v);
}
// Tagged template: every interpolated value is escaped unless it is itself html`` / raw().
function html(strings, ...vals) {
  let out = strings[0];
  for (let i = 0; i < vals.length; i++) out += fmtv(vals[i]) + strings[i + 1];
  return raw(out);
}
const icon = (name) => raw(ICON[name] || '');
const attr = (cond, a) => (cond ? raw(' ' + a) : '');

const pad2 = (n) => String(n).padStart(2, '0');
const ymd = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
const isYmd = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);
const parseYmd = (s) => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, (m || 1) - 1, d || 1); };
const addDays = (s, n) => { const d = parseYmd(s); d.setDate(d.getDate() + n); return ymd(d); };
const daysBetween = (a, b) => Math.round((parseYmd(b) - parseYmd(a)) / 86400000);
const today = () => ymd(new Date());
const DOW = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const DOW_ORDER = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const DOW_SHORT = { mon: 'Mon', tue: 'Tue', wed: 'Wed', thu: 'Thu', fri: 'Fri', sat: 'Sat', sun: 'Sun' };
const dowKey = (s) => DOW[parseYmd(s).getDay()];
const fmtDate = (s, o) => parseYmd(s).toLocaleDateString('en-AU', o || { weekday: 'short', day: 'numeric', month: 'short' });
const fmtShort = (s) => fmtDate(s, { day: 'numeric', month: 'short' });
const fmtLong = (s) => fmtDate(s, { weekday: 'long', day: 'numeric', month: 'long' });
const fmtDay = (s) => { const t = today(); if (s === t) return 'Today'; if (s === addDays(t, -1)) return 'Yesterday'; if (s === addDays(t, 1)) return 'Tomorrow'; return fmtDate(s); };
const mondayOf = (s) => { const d = parseYmd(s); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return ymd(d); };

const NF0 = new Intl.NumberFormat('en-AU', { maximumFractionDigits: 0 });
const NF1 = new Intl.NumberFormat('en-AU', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const n0 = (v) => NF0.format(Math.round(+v || 0));
const n1 = (v) => NF1.format(+v || 0);
const r1 = (v) => Math.round(v * 10) / 10;
function num(v) {
  if (v == null) return null;
  let s = String(v).trim();
  if (!s) return null;
  if (/^-?\d+,\d{1,2}$/.test(s)) s = s.replace(',', '.');
  else s = s.replace(/,/g, '');
  const x = Number(s);
  return Number.isFinite(x) ? x : null;
}
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const uid = (p = '') => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const clone = (o) => (o == null ? o : JSON.parse(JSON.stringify(o)));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const plural = (n, one, many) => `${n} ${n === 1 ? one : many || one + 's'}`;
const normName = (s) => String(s || '').trim().toLowerCase().replace(/\s+/g, ' ');
const cap = (t) => String(t || '').charAt(0).toUpperCase() + String(t || '').slice(1);

const LS = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } },
  del(k) { try { localStorage.removeItem(k); } catch (e) { /* storage blocked */ } },
};
const HOSTED = !!(window.claude && typeof window.claude.use === 'function');
const STANDALONE = (() => { try { return window.navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches; } catch (e) { return false; } })();

/* ================= DOM morphing (keeps focus and scroll while re-rendering) ================= */
const keyOf = (n) => (n.nodeType === 1 ? n.getAttribute('data-key') : null);
const sameNode = (a, b) => a.nodeType === b.nodeType && (a.nodeType !== 1 || (a.nodeName === b.nodeName && keyOf(a) === keyOf(b)));
function selectedValue(sel) {
  const opts = sel.querySelectorAll('option');
  for (const o of opts) if (o.hasAttribute('selected')) return o.getAttribute('value') ?? o.textContent;
  return opts[0] ? (opts[0].getAttribute('value') ?? opts[0].textContent) : '';
}
function patchNode(a, b) {
  if (a.nodeType !== 1) { if (a.nodeValue !== b.nodeValue) a.nodeValue = b.nodeValue; return; }
  const isDetails = a.nodeName === 'DETAILS';
  for (let i = a.attributes.length - 1; i >= 0; i--) {
    const n = a.attributes[i].name;
    if (isDetails && n === 'open') continue;
    if (!b.hasAttribute(n)) a.removeAttribute(n);
  }
  for (const { name, value } of Array.from(b.attributes)) {
    if (isDetails && name === 'open') continue;
    if (a.getAttribute(name) !== value) a.setAttribute(name, value);
  }
  // A demo stage draws its own children every frame; the render pass leaves them alone.
  if (a.hasAttribute('data-own')) return;
  const tag = a.nodeName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
    const focused = document.activeElement === a;
    if (tag === 'INPUT') {
      if (a.type === 'checkbox' || a.type === 'radio') { if (!focused) a.checked = b.hasAttribute('checked'); }
      else if (a.type !== 'file' && !focused) { const v = b.getAttribute('value') ?? ''; if (a.value !== v) a.value = v; }
      return;
    }
    if (tag === 'TEXTAREA') { if (!focused && a.value !== b.textContent) a.value = b.textContent; return; }
    morphChildren(a, b);
    if (!focused) a.value = selectedValue(b);
    return;
  }
  morphChildren(a, b);
}
function morphChildren(from, to) {
  let f = from.firstChild;
  let t = to.firstChild;
  while (t) {
    const tNext = t.nextSibling;
    if (!f) { from.appendChild(t); t = tNext; continue; }
    if (sameNode(f, t)) { patchNode(f, t); f = f.nextSibling; t = tNext; continue; }
    const key = keyOf(t);
    let match = null;
    if (key) for (let n = f.nextSibling; n; n = n.nextSibling) if (sameNode(n, t)) { match = n; break; }
    if (match) { from.insertBefore(match, f); patchNode(match, t); }
    else from.insertBefore(t, f);
    t = tNext;
  }
  while (f) { const n = f.nextSibling; from.removeChild(f); f = n; }
}

/* ================= state ================= */
// Storage keys stay as they were so an existing log and any unsaved changes carry over.
const KEY_LOCAL = 'rr-local-v1';
const KEY_CACHE = 'rr-cache-v1';
const KEY_OUTBOX = 'rr-outbox-v1';
const KEY_UI = 'rr-ui-v1';
const S = {
  mode: 'boot', // boot | local | cloud
  ready: false,
  stale: false,
  offline: false,
  privateView: false,
  readOnly: false,
  profile: null,
  plan: null,
  days: {},
  pending: new Set(),
  outbox: {},
};
const U = {
  tab: 'today', date: today(), trainView: 'today', sheet: null,
  tables: {}, toast: null, rest: null, exSel: '', confirm: null, cw: 0,
  movesG: 'all', movesQ: '', exQ: '', planPhase: null,
};
let DB = null;
let DOWNLOADS = null;

function exportState() {
  return { app: 'kasrat', version: 2, exported: new Date().toISOString(), profile: S.profile, plan: S.plan, days: S.days };
}
function applyAll(d) {
  if (!d || typeof d !== 'object') return;
  S.profile = d.profile && typeof d.profile === 'object' ? d.profile : null;
  S.plan = d.plan && typeof d.plan === 'object' ? d.plan : null;
  S.days = {};
  const days = Array.isArray(d.days) ? d.days : Object.values(d.days || {});
  for (const x of days) if (x && isYmd(x.date)) S.days[x.date] = x;
}

/* ================= persistence ================= */
let localTimer = 0;
function saveLocalSoon() {
  clearTimeout(localTimer);
  localTimer = setTimeout(() => {
    if (!LS.set(KEY_LOCAL, exportState())) toast("Couldn't save on this device. Download a backup from the You tab.", 'bad');
  }, 250);
}
let cacheTimer = 0;
function cacheSoon() {
  clearTimeout(cacheTimer);
  cacheTimer = setTimeout(() => LS.set(KEY_CACHE, exportState()), 1200);
}
const Q = {};
function put(path, data) {
  if (S.mode === 'local') { saveLocalSoon(); return; }
  S.outbox[path] = data === null ? { __del: 1 } : data;
  LS.set(KEY_OUTBOX, S.outbox);
  S.pending.add(path);
  if (S.mode !== 'cloud') return; // flushed once the store connects
  const e = Q[path] || (Q[path] = { running: false, dirty: false, data: null });
  e.data = data;
  e.dirty = true;
  if (!e.running) runQueue(path);
}
function withTimeout(p, ms) {
  return Promise.race([p, new Promise((_, rej) => setTimeout(() => rej({ code: 'timeout' }), ms))]);
}
async function writeOnce(path, data) {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const ref = DB.doc(path);
      await withTimeout(data === null ? ref.delete() : ref.set(data), 20000);
      return 'ok';
    } catch (err) {
      const code = (err && err.code) || 'unavailable';
      if (code === 'timeout') return 'retry';
      if (code === 'unavailable' || code === 'resource_exhausted') { await sleep(700 + Math.random() * 1500); continue; }
      if (code === 'quota_exceeded') { toast('Storage is full, so this change was not saved. Download a backup and clear old data.', 'bad'); return 'drop'; }
      if (code === 'invalid_argument' || code === 'transform_error') {
        toast("This change couldn't be saved. You may not have edit access to this tracker.", 'bad');
        return 'drop';
      }
      if (code === 'revoked' || code === 'not_granted' || code === 'capability_disabled' || code === 'capability_removed') {
        toast('Sync stopped. Your last changes are kept on this device; reopen the page to try again.', 'bad');
        return 'retry';
      }
      return 'retry';
    }
  }
  return 'retry';
}
async function runQueue(path) {
  const e = Q[path];
  e.running = true;
  render();
  while (e.dirty) {
    e.dirty = false;
    const data = e.data;
    const res = await writeOnce(path, data);
    if (res === 'retry') { e.running = false; S.offline = true; scheduleRetry(); render(); return; }
  }
  e.running = false;
  S.pending.delete(path);
  delete S.outbox[path];
  LS.set(KEY_OUTBOX, S.outbox);
  if (!Object.keys(S.outbox).length) S.offline = false;
  cacheSoon();
  render();
}
let retryTimer = 0;
function scheduleRetry() {
  clearTimeout(retryTimer);
  retryTimer = setTimeout(flushOutbox, 30000);
}
function flushOutbox() {
  if (S.mode !== 'cloud') return;
  for (const [path, v] of Object.entries(S.outbox)) {
    const e = Q[path] || (Q[path] = { running: false, dirty: false, data: null });
    if (e.running) continue;
    e.data = v && v.__del ? null : v;
    e.dirty = true;
    S.pending.add(path);
    runQueue(path);
  }
}

/* ================= boot & sync ================= */
function startLocal() {
  S.mode = 'local';
  const d = LS.get(KEY_LOCAL, null);
  if (d) applyAll(d);
  // The phone build ships with the current plan: it fills an empty app and replaces an older plan. Logged sessions stay.
  if (typeof DEFAULT_PLAN !== 'undefined' && (!S.plan || String(S.plan.generated || '') < DEFAULT_PLAN.generated)) { S.plan = clone(DEFAULT_PLAN); saveLocalSoon(); }
  S.ready = true;
  render();
}
function startCloud(db) {
  DB = db;
  S.mode = 'cloud';
  S.outbox = LS.get(KEY_OUTBOX, {}) || {};
  // Unsaved edits from an earlier visit win over what the store says until they are written.
  for (const [path, v] of Object.entries(S.outbox)) {
    S.pending.add(path);
    const [col, id] = path.split('/');
    const val = v && v.__del ? null : v;
    if (col === 'days') { if (val) S.days[id] = val; else delete S.days[id]; }
    else if (path === 'profile/main') S.profile = val;
    else if (path === 'plan/training') S.plan = val;
  }
  const fresh = new Set();
  const need = 3;
  const staleTimer = setTimeout(() => { if (fresh.size < need) { S.stale = true; render(); } }, 10000);
  const mark = (k, meta) => {
    if (meta && meta.fromCache === false) fresh.add(k);
    if (fresh.size >= need) { S.ready = true; S.stale = false; clearTimeout(staleTimer); }
  };
  const fail = () => () => { S.stale = true; render(); };
  const docSub = (path, key, field) => db.doc(path).onSnapshot((snap) => {
    if (!S.pending.has(path)) S[field] = snap.exists ? snap.data() : null;
    mark(key, snap.metadata);
    cacheSoon();
    render();
  }, fail());
  docSub('profile/main', 'profile', 'profile');
  docSub('plan/training', 'plan', 'plan');
  db.collection('days').onSnapshot((qs) => {
    const next = {};
    for (const d of qs.docs) if (d.exists) next[d.id] = d.data();
    for (const p of S.pending) if (p.startsWith('days/')) {
      const id = p.slice(5);
      if (S.days[id]) next[id] = S.days[id]; else delete next[id];
    }
    S.days = next;
    mark('days', qs.metadata);
    cacheSoon();
    render();
  }, fail());
  flushOutbox();
  window.addEventListener('online', flushOutbox);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') flushOutbox(); });
  checkMigration();
  render();
}
function checkMigration() {
  const loc = LS.get(KEY_LOCAL, null);
  const n = loc && loc.days ? Object.values(loc.days).filter((d) => d && isYmd(d.date) && d.workout).length : 0;
  U.migrate = n ? { n } : null;
}
async function boot() {
  const ui = LS.get(KEY_UI, null);
  if (ui && typeof ui === 'object') { if (ui.trainView === 'today' || ui.trainView === 'week') U.trainView = ui.trainView; }
  onHash();
  window.addEventListener('hashchange', onHash);
  const host = HOSTED ? window.claude : null;
  if (!host) { startLocal(); return; }
  const cached = LS.get(KEY_CACHE, null);
  if (cached) applyAll(cached);
  render();
  initExtras(host);
  let db = null;
  try { db = await host.use('db'); } catch (e) { db = null; }
  try {
    const user = await host.use('user');
    if (user) {
      const canWrite = await user.can('data.write');
      const canEdit = await user.canEdit();
      if (canWrite === false && canEdit === false) S.privateView = true;
    }
  } catch (e) { /* identity is optional */ }
  if (S.privateView) { render(); return; }
  if (!db) { startLocal(); return; }
  startCloud(db);
}
async function initExtras(host) {
  try { DOWNLOADS = await host.use('downloads'); } catch (e) { DOWNLOADS = null; }
  render();
}

/* ================= domain ================= */
function mutateDay(date, fn) {
  if (S.readOnly) { toast('This tracker is read-only for you.', 'bad'); return; }
  const cur = S.days[date] ? clone(S.days[date]) : { date };
  fn(cur);
  cur.date = date;
  cur.updatedAt = new Date().toISOString();
  S.days = Object.assign({}, S.days, { [date]: cur });
  put('days/' + date, cur);
  render();
}
function saveProfile(patch) {
  const cur = Object.assign({}, clone(S.profile) || {}, patch, { updatedAt: new Date().toISOString() });
  S.profile = cur;
  put('profile/main', cur);
  render();
}
function savePlan(plan) {
  S.plan = plan;
  put('plan/training', plan);
  render();
}

/* ---------- training plan ---------- */
function phases() {
  return S.plan && Array.isArray(S.plan.phases) ? S.plan.phases.filter((p) => p && p.week && typeof p.week === 'object') : [];
}
function activePhase(date) {
  const ph = phases();
  if (!ph.length) return null;
  const hit = ph.find((p) => (!isYmd(p.start) || p.start <= date) && (!isYmd(p.end) || date <= p.end));
  if (hit) return hit;
  const started = ph.filter((p) => !isYmd(p.start) || p.start <= date);
  return started.length ? started[started.length - 1] : ph[0];
}
function planDay(date) {
  const ph = activePhase(date);
  if (!ph) return null;
  const d = abSwap(ph, date, dowKey(date));
  if (!d) return { title: 'Rest', kind: 'rest', exercises: [], phase: ph };
  return Object.assign({ kind: 'gym', exercises: [] }, d, { phase: ph });
}
// A phase that runs two "X A" days and one "X B" day alternates A-B-A with B-A-B week to week.
function abSwap(ph, date, key) {
  const wk = ph.week;
  const d = wk[key];
  const m = /^(.*\S)\s+([AB])$/.exec((d && d.title) || '');
  if (!m) return d;
  const days = { A: [], B: [] };
  for (const k of DOW_ORDER) {
    const t = /^(.*\S)\s+([AB])$/.exec((wk[k] && wk[k].title) || '');
    if (t && t[1] === m[1]) days[t[2]].push(k);
  }
  if (!days.A.length || !days.B.length || days.A.length === days.B.length) return d;
  const startMon = mondayOf(isYmd(ph.start) ? ph.start : date);
  if (Math.floor(daysBetween(startMon, date) / 7) % 2 === 0) return d;
  const other = wk[(m[2] === 'A' ? days.B : days.A)[0]];
  return Object.assign({}, other, { notes: `This week runs ${days.A.length > days.B.length ? 'B-A-B' : 'A-B-A'}: the plan swaps A and B every week.` });
}
function repRange(reps) {
  const m = String(reps || '').match(/(\d+)\s*(?:[-–to]+\s*(\d+))?/);
  if (!m) return null;
  const lo = +m[1];
  const hi = m[2] ? +m[2] : lo;
  return { lo: Math.min(lo, hi), hi: Math.max(lo, hi) };
}
function exUnit(ex) {
  return (ex.target && ex.target.unit) || ex.unit || (TIMED.test(ex.name) ? 'sec' : 'reps');
}
function lastPerformance(name, before) {
  const key = normName(name);
  const dates = Object.keys(S.days).filter((d) => d < before).sort().reverse();
  for (const d of dates) {
    const w = S.days[d] && S.days[d].workout;
    if (!w || !Array.isArray(w.exercises)) continue;
    const ex = w.exercises.find((e) => normName(e.name) === key);
    if (!ex) continue;
    const sets = (ex.sets || []).filter((s) => s.done && (num(s.reps) || num(s.kg)));
    if (sets.length) return { date: d, sets };
  }
  return null;
}
function prefillKg(name, j, date) {
  const last = lastPerformance(name, date);
  if (!last) return '';
  const s = last.sets[j] || last.sets[last.sets.length - 1];
  return s && num(s.kg) != null ? String(num(s.kg)) : '';
}
function countSets(w) {
  let done = 0; let all = 0; let vol = 0;
  for (const ex of (w && w.exercises) || []) for (const s of ex.sets || []) {
    all++;
    if (s.done) { done++; vol += (num(s.kg) || 0) * (num(s.reps) || 0); }
  }
  return { done, all, vol };
}
const cardioMin = (w) => ((w && w.cardio) || []).filter((c) => c.done).reduce((a, c) => a + (num(c.minutes) || 0), 0);
// Deload and taper weeks both halve the sets; only a deload also takes about 10% off the weight.
function setCount(sets, deload) {
  const n = clamp(parseInt(sets, 10) || 3, 1, 10);
  return deload ? Math.max(1, Math.ceil(n / 2)) : n;
}
function deloadKg(kg, deload) {
  const v = num(kg);
  if (v == null || !deload || deload.kind === 'taper') return kg;
  return String(Math.round(v * 0.9 * 2) / 2);
}
function newWorkout(date, pd) {
  const kind = (pd && pd.kind) || 'gym';
  const deload = pd && kind === 'gym' ? deloadFor(date) : null;
  const w = {
    title: (pd && pd.title) || 'Workout', kind, planned: !!pd,
    phase: pd && pd.phase ? pd.phase.name || '' : '',
    started: new Date().toISOString(), finished: null, notes: '', rpe: null,
    warmup: (pd && pd.warmup) || '',
    exercises: ((pd && pd.exercises) || []).filter((ex) => ex && ex.name).map((ex) => ({
      key: uid('x'), name: String(ex.name),
      target: { sets: ex.sets, reps: ex.reps, restSec: ex.restSec, unit: ex.unit || (TIMED.test(ex.name) ? 'sec' : 'reps') },
      notes: ex.notes || '', alt: ex.alt || '',
      sets: Array.from({ length: setCount(ex.sets, deload) }, (_, j) => ({ kg: deloadKg(prefillKg(ex.name, j, date), deload), reps: '', done: false })),
    })),
    cardio: [],
    deload: deload ? deload.kind || 'deload' : '',
  };
  const c = pd && pd.cardio;
  if (c && (c.minutes || c.kind)) w.cardio.push({ kind: c.kind || 'walk', minutes: c.minutes || '', km: '', done: false, notes: c.notes || '' });
  else if (kind === 'walk' || kind === 'cardio') w.cardio.push({ kind: kind === 'walk' ? 'walk' : 'incline', minutes: (pd && pd.durationMin) || 40, km: '', done: false, notes: '' });
  return w;
}
function deloadFor(date) {
  const d = S.plan && Array.isArray(S.plan.deloads) ? S.plan.deloads : [];
  return d.find((x) => x && isYmd(x.start) && isYmd(x.end) && x.start <= date && date <= x.end) || null;
}
function testDayFor(date, ph) {
  const tw = ph && ph.testWeek;
  if (!tw || !isYmd(tw.start) || !isYmd(tw.end) || date < tw.start || date > tw.end) return null;
  return (tw.days && tw.days[dowKey(date)]) || 'Test week';
}
function cardioBlockFor(date, c) {
  if (!c || !Array.isArray(c.progression)) return null;
  const b = c.progression.find((x) => x && isYmd(x.start) && isYmd(x.end) && x.start <= date && date <= x.end);
  return b ? b.session : null;
}
function planStart() {
  const ph = phases();
  const g = S.plan && S.plan.goal;
  if (g && isYmd(g.startDate)) return g.startDate;
  if (ph.length && isYmd(ph[0].start)) return ph[0].start;
  return null;
}
function weekNumber(date) {
  const start = planStart();
  if (!start || date < start) return null;
  return Math.floor(daysBetween(mondayOf(start), date) / 7) + 1;
}
function progressionStep(name) {
  const n = String(name).toLowerCase();
  if (/machine|cable|pulldown|pushdown|leg press|leg curl|leg extension|pec deck|smith/.test(n)) return 'pin';
  if (/barbell/.test(n)) return /squat|deadlift|hip thrust|lunge|rdl|romanian/.test(n) ? 5 : 2.5;
  if (/dumbbell|\bdb\b|goblet|kettlebell/.test(n)) return 2;
  return 2.5;
}
function suggestion(ex, last) {
  if (!last || !ex.target) return null;
  const rr = repRange(ex.target.reps);
  if (!rr) return null;
  const kgs = last.sets.map((s) => num(s.kg)).filter((v) => v > 0);
  if (!kgs.length) return null;
  const need = parseInt(ex.target.sets, 10) || last.sets.length;
  const allTop = last.sets.length >= need && last.sets.every((s) => num(s.reps) >= rr.hi);
  if (!allTop) return null;
  const step = progressionStep(ex.name);
  if (step === 'pin') return 'Go up one pin';
  return `Try ${String(r1(Math.max(...kgs) + step))} kg`;
}
// The plan thread's app-plan.json (training and meals in one file): only the training half is used here.
function planFromAppPlan(j) {
  if (!j || !j.training || !Array.isArray(j.training.phases)) return null;
  const t = j.training;
  return {
    title: t.title || 'Training plan', notes: t.notes || '', source: j.source || '', generated: j.generated || '',
    phases: t.phases, deloads: Array.isArray(t.deloads) ? t.deloads : [], goal: j.goal || null,
    updatedAt: new Date().toISOString(),
  };
}
// Every plan exercise, for demos: the plan's own numbers travel with the move.
function planExercises() {
  const seen = new Map();
  for (const ph of phases()) for (const k of DOW_ORDER) {
    const d = ph.week[k];
    for (const ex of (d && d.exercises) || []) {
      if (!ex || !ex.name) continue;
      if (!seen.has(normName(ex.name))) seen.set(normName(ex.name), ex);
    }
  }
  return seen;
}
function phaseExercises(ph) {
  const out = [];
  const seen = new Set();
  for (const k of DOW_ORDER) {
    const d = ph && ph.week[k];
    for (const ex of (d && d.exercises) || []) {
      if (!ex || !ex.name || seen.has(normName(ex.name))) continue;
      seen.add(normName(ex.name));
      out.push(Object.assign({ day: d.title || DOW_SHORT[k] }, ex));
    }
  }
  return out;
}

/* ---------- export / import ---------- */
function csvCell(v) {
  const s = v == null ? '' : String(v);
  return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}
// One row per completed set or cardio block, so it opens straight into a spreadsheet.
function buildCsv() {
  const head = ['date', 'session', 'exercise', 'set', 'kg', 'reps_or_sec', 'cardio_minutes', 'cardio_km', 'effort', 'notes'];
  const rows = [];
  for (const d of Object.keys(S.days).sort()) {
    const w = S.days[d] && S.days[d].workout;
    if (!w) continue;
    for (const ex of w.exercises || []) (ex.sets || []).forEach((s, j) => {
      if (s.done) rows.push([d, w.title, ex.name, j + 1, s.kg, s.reps, '', '', w.rpe || '', '']);
    });
    for (const c of w.cardio || []) if (c.done) rows.push([d, w.title, CARDIO_NAME[c.kind] || 'Cardio', '', '', '', c.minutes, c.km, w.rpe || '', '']);
    if (w.notes) rows.push([d, w.title, '', '', '', '', '', '', w.rpe || '', w.notes]);
  }
  return [head.join(','), ...rows.map((r) => r.map(csvCell).join(','))].join('\n');
}
function mergeImport(data) {
  let days = 0;
  const inDays = Array.isArray(data.days) ? data.days : Object.values(data.days || {});
  for (const d of inDays) {
    if (!d || !isYmd(d.date)) continue;
    const cur = S.days[d.date];
    if (!cur) { S.days = Object.assign({}, S.days, { [d.date]: d }); put('days/' + d.date, d); days++; continue; }
    const merged = clone(cur);
    let changed = false;
    for (const k of Object.keys(d)) if (merged[k] == null && d[k] != null) { merged[k] = d[k]; changed = true; }
    if (changed) { S.days = Object.assign({}, S.days, { [d.date]: merged }); put('days/' + d.date, merged); days++; }
  }
  if (!S.profile && data.profile && typeof data.profile === 'object') saveProfile(data.profile);
  let plan = false;
  if (!S.plan && data.plan && Array.isArray(data.plan.phases)) { savePlan(data.plan); plan = true; }
  render();
  return { days, plan };
}

/* ---------- toast ---------- */
let toastTimer = 0;
function toast(msg, kind, undo) {
  U.toast = { msg, kind: kind || '', undo: typeof undo === 'function' ? undo : null };
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { U.toast = null; render(); }, undo ? 6000 : kind === 'bad' ? 5200 : 2600);
  render();
}

/* ================= views ================= */
const TABS = [['today', 'Today'], ['train', 'Train'], ['moves', 'Moves'], ['progress', 'Progress'], ['you', 'You']];
const TAB_KEYS = TABS.map((t) => t[0]);
const fmtClock = (s) => `${Math.floor(s / 60)}:${pad2(s % 60)}`;
const kindIcon = (kind) => (kind === 'gym' ? 'dumbbell' : kind === 'rest' ? 'moon' : kind === 'mobility' ? 'stretch' : 'walk');
function durationMin(w) {
  if (!w || !w.started || !w.finished) return null;
  const m = Math.round((new Date(w.finished) - new Date(w.started)) / 60000);
  return m > 0 && m < 600 ? m : null;
}
function fmtSet(s, unit) {
  const kg = num(s.kg); const r = num(s.reps);
  if (unit === 'sec') return `${r ?? '?'} s${kg ? ` @ ${kg} kg` : ''}`;
  return kg ? `${kg}×${r ?? '?'}` : `${r ?? '?'} reps`;
}
const fmtTarget = (ex) => (ex && ex.reps ? `${ex.sets || 3} × ${ex.reps}${ex.unit === 'sec' ? ' s' : ''}${ex.restSec ? ` · rest ${ex.restSec} s` : ''}` : '');
const moveOf = (name) => DEMO.find(name);
function thumbOf(move, size) {
  return move ? html`<span class="thumb${size === 'sm' ? ' sm' : ''}">${raw(DEMO.thumb(move))}</span>` : html`<span class="thumb none${size === 'sm' ? ' sm' : ''}">${icon('dumbbell')}</span>`;
}
const cardioMove = (c) => DEMO.forCardio(c && c.kind, c && c.notes);

function view() {
  if (S.privateView) {
    return html`<main data-key="private"><header class="topbar"><h1 class="screen-title">Kasrat</h1></header>
      <div class="note">${icon('info')}<div class="grow">This tracker is private. Only its owner can see and log sessions.</div></div></main>`;
  }
  const screens = { today: viewToday, train: viewTrain, moves: viewMoves, progress: viewProgress, you: viewYou };
  return html`${(screens[U.tab] || viewToday)()}${tabbar()}${sheetView()}${restView()}${toastView()}`;
}
function topbar(title, sub) {
  const showSync = HOSTED || S.mode === 'cloud';
  return html`<header class="topbar"><div class="tb-title"><h1 class="screen-title">${title}</h1>${sub ? html`<p class="screen-sub">${sub}</p>` : ''}</div>${showSync ? syncChip() : ''}</header>`;
}
function syncState() {
  if (S.mode === 'local') return ['local', HOSTED ? 'This device only' : 'On this phone'];
  if (S.mode === 'boot') return ['saving', 'Connecting'];
  if (S.offline && Object.keys(S.outbox).length) return ['offline', 'Not saved yet'];
  if (S.pending.size) return ['saving', 'Saving'];
  if (S.stale) return ['offline', 'Sync delayed'];
  return ['synced', 'Synced'];
}
function syncChip() {
  const [st, label] = syncState();
  return html`<button type="button" class="sync" data-state="${st}" data-act="syncInfo"><i></i>${label}</button>`;
}
function tabbar() {
  return html`<nav class="tabbar" aria-label="Sections"><div class="tabbar-inner">${TABS.map(([k, l]) => html`<a class="tab" href="#${k}" data-act="tab" data-tab="${k}"${attr(U.tab === k, 'aria-current="page"')}>${icon(k)}<span>${l}</span></a>`)}</div></nav>`;
}
function banners() {
  const out = [];
  if (S.mode === 'local' && HOSTED) {
    out.push(html`<div class="note warn">${icon('info')}<div class="grow">Sync isn't available in this view, so sessions are saved on this device only. Open the link in Claude while signed in to sync.</div></div>`);
  }
  if (U.migrate && S.mode === 'cloud') {
    out.push(html`<div class="note">${icon('upload')}<div class="grow stack"><span>${plural(U.migrate.n, 'session')} were saved only on this device. Add them to your synced log?</span><div class="row-flex"><button type="button" class="btn sm primary" data-act="migrate">Add them</button><button type="button" class="btn sm" data-act="dismissMigrate">Not now</button></div></div></div>`);
  }
  if (S.stale && S.mode === 'cloud') {
    out.push(html`<div class="note warn">${icon('alert')}<div class="grow">Can't reach your synced log right now, so this may be out of date. New sets save once the connection is back.</div></div>`);
  }
  return out.length ? html`<div class="stack banner">${out}</div>` : '';
}
function datePager() {
  const d = U.date; const t = today();
  return html`<div class="pager"><button type="button" class="icon-btn" data-act="dateShift" data-n="-1" aria-label="Previous day">${icon('left')}</button>
    <div class="pager-mid"><b>${fmtDay(d)}</b>${d !== t ? html`<button type="button" class="btn-link" data-act="dateToday">Back to today</button>` : html`<span class="tiny faint">${fmtDate(d, { weekday: 'long', day: 'numeric', month: 'short' })}</span>`}</div>
    <button type="button" class="icon-btn" data-act="dateShift" data-n="1" aria-label="Next day"${attr(d >= t, 'disabled')}>${icon('right')}</button></div>`;
}

/* ---------- Today ---------- */
function viewToday() {
  const t = today();
  const day = S.days[t] || { date: t };
  const pd = planDay(t);
  const wk = weekNumber(t);
  const ph = activePhase(t);
  return html`<main data-key="today">
  ${topbar('Today', fmtLong(t) + (wk ? ` · Week ${wk}` : ''))}
  ${banners()}
  ${sessionCard(t, pd, day.workout)}
  ${setupChecklist(ph)}
  ${phases().length ? html`<h2 class="sec-h"><span>This week</span></h2>${weekStrip(t)}` : ''}
  ${nextUp(t)}
  </main>`;
}
function setupChecklist(ph) {
  if (!ph || !Array.isArray(ph.checklist) || !ph.checklist.length) return '';
  const done = (S.profile && S.profile.checklists && S.profile.checklists[ph.name]) || [];
  const n = ph.checklist.filter((_, i) => done.includes(i)).length;
  return html`<h2 class="sec-h"><span>${ph.name}</span><span class="meta-r">${n} of ${ph.checklist.length} done</span></h2>
  <div class="group">${ph.checklist.map((item, i) => { const on = done.includes(i); return html`<button type="button" class="row" data-act="toggleCheck" data-i="${i}" aria-pressed="${on ? 'true' : 'false'}" data-key="ck-${i}"><span class="tick${on ? ' on' : ''}">${icon('check')}</span><span class="grow${on ? ' struck' : ''}">${item}</span></button>`; })}</div>`;
}
// The planned exercises as rows with their demo thumbnail; tapping one opens the demo.
function planRows(pd, date) {
  const exs = (pd && pd.exercises) || [];
  const rows = exs.map((ex, i) => {
    const m = moveOf(ex.name);
    return html`<button type="button" class="row" data-act="openDemo" data-name="${ex.name}" data-key="pr-${date}-${i}">${thumbOf(m, 'sm')}<span class="grow"><span class="title">${ex.name}</span><span class="meta">${fmtTarget(ex)}</span></span>${icon('right')}</button>`;
  });
  const c = pd && pd.cardio;
  if (c && (c.minutes || c.kind)) {
    const m = cardioMove(c);
    rows.push(html`<button type="button" class="row" data-act="openDemo" data-id="${m ? m.id : ''}" data-name="${CARDIO_NAME[c.kind] || 'Cardio'}" data-key="pr-${date}-c"${attr(!m, 'disabled')}>${thumbOf(m, 'sm')}<span class="grow"><span class="title">${c.kind === 'cardio' ? 'Cardio' : CARDIO_NAME[c.kind] || 'Cardio'}${c.minutes ? `, ${c.minutes} min` : ''}</span><span class="meta">${c.notes || ''}</span></span>${m ? icon('right') : ''}</button>`);
  }
  return rows.length ? html`<div class="plan-list">${rows}</div>` : '';
}
function sessionCard(date, pd, w) {
  if (!pd && !w) {
    return html`<div class="session"><span class="session-kicker">No plan loaded</span><h2>Open day</h2>
      <p class="meta">Load your training plan from the You tab, or log a workout or a walk now.</p>
      <div class="actions"><button type="button" class="btn primary" data-act="startFree" data-date="${date}">Log a workout</button><button type="button" class="btn" data-act="openWalk" data-date="${date}">Log a walk</button></div></div>`;
  }
  const kind = (w && w.kind) || (pd && pd.kind) || 'gym';
  const title = (w && w.title) || (pd && pd.title) || 'Session';
  const deload = kind === 'gym' ? deloadFor(date) : null;
  const test = pd ? testDayFor(date, pd.phase) : null;
  const block = pd && pd.cardio ? cardioBlockFor(date, pd.cardio) : null;
  let status = '';
  let actions;
  if (!w) {
    if (kind === 'rest') {
      status = (pd && pd.notes) || 'Rest and recover. An easy walk is a bonus.';
      actions = html`<button type="button" class="btn" data-act="openWalk" data-date="${date}">Log a walk</button><button type="button" class="btn" data-act="startFree" data-date="${date}">Log a workout</button>`;
    } else {
      const exs = (pd && pd.exercises) || [];
      const bits = [];
      if (exs.length) bits.push(plural(exs.length, 'exercise'));
      if (pd.durationMin) bits.push(`about ${pd.durationMin} min`);
      status = bits.join(' · ');
      actions = html`<button type="button" class="btn primary" data-act="startSession" data-date="${date}">${kind === 'gym' ? 'Start session' : 'Start'}</button>`;
    }
  } else {
    const cs = countSets(w);
    const cardioDone = (w.cardio || []).filter((c) => c.done).length;
    if (!w.finished) {
      status = cs.all ? `In progress · ${cs.done} of ${cs.all} sets done` : 'In progress';
      actions = html`<button type="button" class="btn primary" data-act="goTrain" data-date="${date}">Continue</button>`;
    } else {
      const mins = durationMin(w);
      status = [cs.done ? plural(cs.done, 'set') : '', cardioDone ? plural(cardioDone, 'cardio block') : '', mins ? `${mins} min` : ''].filter(Boolean).join(' · ');
      actions = html`<button type="button" class="btn" data-act="goTrain" data-date="${date}">View session</button>`;
    }
  }
  const kicker = [KIND_LABEL[kind] || 'Session', pd && pd.phase && pd.phase.name ? pd.phase.name : ''].filter(Boolean).join(' · ');
  return html`<div class="session">
    <div class="session-kicker"><span>${kicker}</span>${w && w.finished ? html`<span class="ok-line">${icon('check')}Done</span>` : ''}${deload ? html`<span class="tag warn">${deload.kind === 'taper' ? 'Taper week' : 'Deload week'}</span>` : ''}${test ? html`<span class="tag warn">Test week</span>` : ''}</div>
    <h2>${title}</h2>
    ${status ? html`<p class="meta">${status}</p>` : ''}
    ${test && typeof test === 'string' && test !== 'Test week' ? html`<p class="meta">Test: ${test}</p>` : ''}
    ${deload && !w ? html`<p class="meta">${deload.kind === 'taper' ? 'Half the sets at your usual weights. The app halves the sets for you.' : 'Half the sets, about 10% lighter. The app sets this up for you.'}</p>` : ''}
    ${block ? html`<p class="meta">This block: ${block}</p>` : ''}
    ${!w && pd && kind !== 'rest' ? planRows(pd, date) : ''}
    <div class="actions">${actions}</div>
  </div>`;
}
function weekStrip(t) {
  const mon = mondayOf(t);
  return html`<div class="week">${DOW_ORDER.map((k, i) => {
    const date = addDays(mon, i);
    const pd = planDay(date);
    const w = S.days[date] && S.days[date].workout;
    const kind = pd ? pd.kind : 'rest';
    const done = !!(w && (w.finished || countSets(w).done || (w.cardio || []).some((c) => c.done)));
    return html`<button type="button" class="wday" data-act="jumpDay" data-date="${date}" data-kind="${kind}" data-today="${date === t ? 1 : 0}" data-done="${done ? 1 : 0}" aria-label="${DOW_SHORT[k]}: ${pd ? pd.title : 'Rest'}${done ? ', done' : ''}"><b>${DOW_SHORT[k]}</b><span class="k">${icon(done ? 'check' : kindIcon(kind))}</span></button>`;
  })}</div>`;
}
function nextUp(t) {
  if (!phases().length) return '';
  const items = [];
  for (let i = 1; i <= 7 && items.length < 3; i++) {
    const d = addDays(t, i);
    const pd = planDay(d);
    if (pd && pd.kind !== 'rest') items.push([d, pd]);
  }
  if (!items.length) return '';
  return html`<h2 class="sec-h"><span>Coming up</span></h2><div class="group">${items.map(([d, pd]) => html`<button type="button" class="row" data-act="jumpDay" data-date="${d}" data-key="nu-${d}"><span class="day-tag">${DOW_SHORT[dowKey(d)]}</span><span class="grow"><span class="title">${pd.title}</span><span class="meta">${[KIND_LABEL[pd.kind] || 'Session', (pd.exercises || []).length ? plural(pd.exercises.length, 'exercise') : '', pd.durationMin ? `${pd.durationMin} min` : ''].filter(Boolean).join(' · ')}</span></span>${icon('right')}</button>`)}</div>`;
}

/* ---------- Train ---------- */
function viewTrain() {
  const views = [['today', 'Session'], ['week', 'Plan']];
  const sub = U.trainView === 'today' ? fmtLong(U.date) : (S.plan && S.plan.title) || 'Your plan';
  return html`<main data-key="train">
  ${topbar('Train', sub)}
  <div class="seg" role="group" aria-label="Train view">${views.map(([k, l]) => html`<button type="button" data-act="trainView" data-v="${k}" aria-pressed="${U.trainView === k ? 'true' : 'false'}">${l}</button>`)}</div>
  ${U.trainView === 'today' ? trainSession() : trainPlan()}
  </main>`;
}
function trainSession() {
  const d = U.date;
  const day = S.days[d] || {};
  const w = day.workout;
  const pd = planDay(d);
  if (!w) {
    return html`<div class="mt12">${datePager()}</div>${sessionCard(d, pd, null)}
    ${pd && pd.warmup ? html`<p class="small muted mt12 px4">Warm-up: ${pd.warmup}</p>` : ''}
    ${pd && pd.notes && pd.kind !== 'rest' ? html`<p class="small muted mt8 px4">${pd.notes}</p>` : ''}`;
  }
  const cs = countSets(w);
  return html`<div class="mt12">${datePager()}</div>
  <div class="group pad stack">
    <div class="spread"><div class="tb-title"><div class="ex-name">${w.title || 'Workout'}</div><div class="small muted">${sessionLine(w, cs)}</div></div>
    ${w.finished ? html`<button type="button" class="btn sm" data-act="reopenSession">Reopen</button>` : html`<button type="button" class="btn sm primary" data-act="finishSession">Finish</button>`}</div>
    ${w.deload ? html`<div class="note warn">${icon('info')}<div class="grow">${w.deload === 'taper' ? 'Taper week: half the sets at your usual weights.' : 'Deload week: sets halved and weights about 10% lighter.'}</div></div>` : ''}
    ${w.warmup ? html`<p class="small muted">Warm-up: ${w.warmup}</p>` : ''}
  </div>
  ${(w.exercises || []).length ? html`<div class="stack mt12">${w.exercises.map((ex, i) => exCard(ex, i, d))}</div>` : ''}
  ${(w.cardio || []).length ? html`<h2 class="sec-h"><span>Cardio</span></h2><div class="stack">${w.cardio.map((c, k) => cardioCard(c, k, d))}</div>` : ''}
  <div class="row-flex mt12"><button type="button" class="btn soft" data-act="openExPick" data-mode="add">${icon('plus')}Exercise</button><button type="button" class="btn soft" data-act="addCardio">${icon('plus')}Cardio</button></div>
  <h2 class="sec-h"><span>How it went</span></h2>
  <div class="group pad stack">
    <div><div class="small muted mb8">Effort, from 5 (easy) to 10 (all-out)</div><div class="chips">${[5, 6, 7, 8, 9, 10].map((n) => html`<button type="button" class="chip" data-act="setRpe" data-n="${n}" aria-pressed="${w.rpe === n ? 'true' : 'false'}">${n}</button>`)}</div></div>
    <label class="field"><span>Notes</span><textarea id="wo-notes" rows="2" data-change="woNotes" placeholder="Anything sore? What felt easy?">${w.notes || ''}</textarea></label>
  </div>
  <div class="mt16">${U.confirm === 'delSession'
    ? html`<div class="note bad">${icon('alert')}<div class="grow stack"><span>Delete this session and all its sets?</span><div class="row-flex"><button type="button" class="btn danger sm" data-act="deleteSession">Delete</button><button type="button" class="btn sm" data-act="cancelConfirm">Keep it</button></div></div></div>`
    : html`<button type="button" class="btn-link danger-link" data-act="askConfirm" data-what="delSession">Delete session</button>`}</div>`;
}
function sessionLine(w, cs) {
  const cd = (w.cardio || []).filter((c) => c.done).length;
  const cn = (w.cardio || []).length;
  if (w.finished) return ['Finished', cs.done ? plural(cs.done, 'set') : '', cs.vol ? `${n0(cs.vol)} kg lifted` : '', cd ? plural(cd, 'cardio block') : ''].filter(Boolean).join(' · ');
  if (!cs.all) return cn ? `${cd} of ${plural(cn, 'cardio block')} done` : 'Add an exercise or some cardio';
  return `${cs.done} of ${cs.all} sets done${cn ? ` · ${cd} of ${cn} cardio` : ''}`;
}
function exCard(ex, i, date) {
  const last = lastPerformance(ex.name, date);
  const unit = exUnit(ex);
  const tg = ex.target || {};
  const targetTxt = tg.reps ? `${tg.sets || ex.sets.length} × ${tg.reps}${unit === 'sec' ? ' s' : ''}${tg.restSec ? ` · rest ${tg.restSec} s` : ''}` : '';
  const sugg = suggestion(ex, last);
  const lastReps = (j) => { const s = last && (last.sets[j] || last.sets[last.sets.length - 1]); return s && num(s.reps) ? String(num(s.reps)) : ''; };
  const ph = (j) => lastReps(j) || (tg.reps ? String(tg.reps) : unit);
  const m = moveOf(ex.name);
  return html`<article class="ex" data-key="${ex.key || 'ex' + i}">
    <div class="ex-head">
      ${m ? html`<button type="button" class="thumb-btn" data-act="openDemo" data-name="${ex.name}" data-i="${i}" aria-label="How to do ${ex.name}">${thumbOf(m)}<span class="play-dot">${icon('play')}</span></button>` : thumbOf(null)}
      <div class="tb-title"><div class="ex-name">${ex.name}</div>${targetTxt ? html`<div class="ex-target">${targetTxt}</div>` : ''}</div>
      <button type="button" class="icon-btn" data-act="exMenu" data-i="${i}" aria-label="Options for ${ex.name}">${icon('more')}</button></div>
    ${last ? html`<div class="ex-last"><span>Last time (${fmtShort(last.date)}): ${last.sets.map((s) => fmtSet(s, unit)).join(', ')}</span>${sugg ? html`<span class="tag good">${sugg}</span>` : ''}</div>` : html`<div class="ex-last">First time: pick a weight that leaves 2 reps in the tank.</div>`}
    ${ex.notes || ex.alt ? html`<div class="ex-notes">${ex.notes}${ex.alt ? `${ex.notes ? ' · ' : ''}Swap if busy: ${ex.alt}` : ''}</div>` : ''}
    <div class="sets">
      <div class="set head" aria-hidden="true"><span>Set</span><span>kg</span><span>${unit === 'sec' ? 'Seconds' : 'Reps'}</span><span>Done</span></div>
      ${(ex.sets || []).map((s, j) => html`<div class="set${s.done ? ' done' : ''}" data-key="s${j}">
        <span class="idx">${j + 1}</span>
        <input id="kg-${i}-${j}" type="text" inputmode="decimal" autocomplete="off" aria-label="Set ${j + 1} weight in kg" placeholder="kg" value="${s.kg ?? ''}" data-change="setField" data-i="${i}" data-j="${j}" data-f="kg">
        <input id="rp-${i}-${j}" type="text" inputmode="numeric" autocomplete="off" aria-label="Set ${j + 1} ${unit === 'sec' ? 'seconds' : 'reps'}" placeholder="${ph(j)}" value="${s.reps ?? ''}" data-change="setField" data-i="${i}" data-j="${j}" data-f="reps">
        <button type="button" class="check" aria-pressed="${s.done ? 'true' : 'false'}" aria-label="Set ${j + 1} done" data-act="toggleSet" data-i="${i}" data-j="${j}">${icon('check')}</button>
      </div>`)}
    </div>
    <div class="ex-foot"><button type="button" class="btn-link" data-act="addSet" data-i="${i}">Add set</button>${(ex.sets || []).length > 1 ? html`<button type="button" class="btn-link" data-act="removeSet" data-i="${i}">Remove last set</button>` : ''}</div>
  </article>`;
}
function cardioCard(c, k, date) {
  const pd = planDay(date);
  const block = cardioBlockFor(date, pd && pd.cardio);
  const m = cardioMove(c);
  return html`<div class="ex" data-key="c${k}">
    <div class="ex-head">${m ? html`<button type="button" class="thumb-btn" data-act="openDemo" data-id="${m.id}" data-name="${CARDIO_NAME[c.kind] || 'Cardio'}" aria-label="How to: ${m.name}">${thumbOf(m)}<span class="play-dot">${icon('play')}</span></button>` : thumbOf(null)}
      <div class="tb-title"><div class="ex-name">${CARDIO_NAME[c.kind] || 'Cardio'}</div>${c.notes ? html`<div class="ex-target">${c.notes}</div>` : ''}${block ? html`<div class="ex-target">This block: ${block}</div>` : ''}</div>
      <button type="button" class="check" data-act="toggleCardio" data-k="${k}" aria-pressed="${c.done ? 'true' : 'false'}" aria-label="Cardio done">${icon('check')}</button></div>
    <label class="field"><span>Type</span><select id="ck-${k}" data-change="cardioField" data-k="${k}" data-f="kind">${Object.entries(CARDIO_NAME).map(([v, l]) => html`<option value="${v}"${attr(v === c.kind, 'selected')}>${l}</option>`)}</select></label>
    <div class="grid2">
      <label class="field"><span>Minutes</span><input id="cm-${k}" type="text" inputmode="numeric" value="${c.minutes ?? ''}" data-change="cardioField" data-k="${k}" data-f="minutes"></label>
      <label class="field"><span>Distance, km</span><input id="cd-${k}" type="text" inputmode="decimal" value="${c.km ?? ''}" data-change="cardioField" data-k="${k}" data-f="km"></label>
    </div>
    <div class="ex-foot"><span></span><button type="button" class="btn-link" data-act="removeCardio" data-k="${k}">Remove</button></div>
  </div>`;
}
function trainPlan() {
  const ph = phases();
  if (!ph.length) return html`<div class="group empty mt12">No training plan is loaded yet. Load one from the You tab.</div>`;
  const t = today();
  const cur = activePhase(t);
  const sel = U.planPhase != null && ph[U.planPhase] ? ph[U.planPhase] : cur;
  const dl = S.plan && Array.isArray(S.plan.deloads) ? S.plan.deloads : [];
  return html`
  <h2 class="sec-h"><span>This week</span>${weekNumber(t) ? html`<span class="meta-r">Week ${weekNumber(t)}</span>` : ''}</h2>
  ${weekStrip(t)}
  <div class="chips mt12">${ph.map((p, i) => html`<button type="button" class="chip" data-act="planPhase" data-i="${i}" aria-pressed="${p === sel ? 'true' : 'false'}">${p.name}${p === cur ? ' · now' : ''}</button>`)}</div>
  <div class="group pad stack mt8">
    <div><div class="ex-name">${sel.name}</div><div class="small muted">${isYmd(sel.start) ? fmtShort(sel.start) : ''}${isYmd(sel.end) ? ' to ' + fmtDate(sel.end, { day: 'numeric', month: 'short', year: 'numeric' }) : ''}</div></div>
    ${sel.focus ? html`<p class="small">${sel.focus}</p>` : ''}
    ${sel.notes ? html`<p class="small muted">${sel.notes}</p>` : ''}
  </div>
  <div class="stack mt12">${DOW_ORDER.map((k) => planDayDetails(k, sel.week[k] || { title: 'Rest', kind: 'rest' }, sel))}</div>
  ${S.plan && S.plan.notes ? html`<h2 class="sec-h"><span>How to progress</span></h2><div class="group pad small">${S.plan.notes}</div>` : ''}
  ${dl.length ? html`<h2 class="sec-h"><span>Lighter weeks</span></h2><div class="group">${dl.map((x, i) => html`<div class="row" data-key="dl-${i}"><span class="grow">${x.kind === 'taper' ? 'Taper' : 'Deload'}${x.week ? ` · week ${x.week}` : ''}</span><span class="small muted num">${isYmd(x.start) ? fmtShort(x.start) : ''} to ${isYmd(x.end) ? fmtShort(x.end) : ''}</span></div>`)}</div>` : ''}`;
}
function planDayDetails(k, d, ph) {
  const exs = d.exercises || [];
  const kind = d.kind || 'rest';
  const c = d.cardio;
  const cm = c ? cardioMove(c) : null;
  return html`<details class="plan-day" data-kind="${kind}" data-key="pd-${ph.name}-${k}"><summary><span class="day-tag">${DOW_SHORT[k]}</span><span class="grow"><b>${d.title || 'Rest'}</b><span class="small muted"> · ${KIND_LABEL[kind] || 'Session'}${d.durationMin ? ` · ${d.durationMin} min` : ''}</span></span>${icon('down')}</summary>
  <div class="body">${d.warmup ? html`<div>Warm-up: ${d.warmup}</div>` : ''}
    ${exs.map((ex, i) => { const m = moveOf(ex.name); return html`<button type="button" class="row" data-act="openDemo" data-name="${ex.name}" data-key="pdx-${k}-${i}">${thumbOf(m, 'sm')}<span class="grow"><span class="title">${ex.name}</span><span class="meta">${fmtTarget(ex)}${ex.alt ? ` · swap: ${ex.alt}` : ''}</span></span></button>`; })}
    ${c ? html`<button type="button" class="row" data-act="openDemo" data-id="${cm ? cm.id : ''}" data-name="${CARDIO_NAME[c.kind] || 'Cardio'}"${attr(!cm, 'disabled')}>${thumbOf(cm, 'sm')}<span class="grow"><span class="title">${CARDIO_NAME[c.kind] || 'Cardio'}${c.minutes ? `, ${c.minutes} min` : ''}</span><span class="meta">${c.notes || ''}</span></span></button>` : ''}
    ${d.notes ? html`<div>${d.notes}</div>` : ''}${!exs.length && !c && !d.notes ? html`<div>Rest day.</div>` : ''}</div></details>`;
}

/* ---------- Moves: every exercise with its demo ---------- */
function viewMoves() {
  const q = U.movesQ.trim().toLowerCase();
  const g = U.movesG;
  const match = (m, extra) => !q || (m.name + ' ' + m.kit + ' ' + m.g + ' ' + (extra || '')).toLowerCase().includes(q);
  const ph = activePhase(today());
  const mine = ph ? phaseExercises(ph).map((ex) => [ex, moveOf(ex.name)]).filter(([ex, m]) => m && match(m, ex.name)) : [];
  const groups = DEMO.groups.filter((x) => g === 'all' || g === x);
  const all = DEMO.list();
  const chips = [['all', 'All']].concat(ph ? [['mine', 'In my plan']] : []).concat(DEMO.groups.map((x) => [x, x]));
  const showMine = mine.length && (g === 'all' || g === 'mine');
  const sections = g === 'mine' ? [] : groups.map((x) => [x, all.filter((m) => m.g === x && match(m)).sort((a, b) => a.name.localeCompare(b.name))]).filter(([, l]) => l.length);
  return html`<main data-key="moves">
  ${topbar('Moves', 'How to do each exercise, and on which machine')}
  <input type="search" id="moves-q" data-input="movesQ" placeholder="Search" value="${U.movesQ}" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="Search exercises">
  <div class="chips mt8" role="group" aria-label="Exercise group">${chips.map(([k, l]) => html`<button type="button" class="chip" data-act="movesG" data-v="${k}" aria-pressed="${g === k ? 'true' : 'false'}">${l}</button>`)}</div>
  ${showMine ? html`<h2 class="sec-h"><span>In your plan now</span><span class="meta-r">${ph.name}</span></h2>
    <div class="group">${mine.map(([ex, m], i) => html`<button type="button" class="row" data-act="openDemo" data-name="${ex.name}" data-key="mm-${i}">${thumbOf(m)}<span class="grow"><span class="title">${ex.name}</span><span class="meta">${ex.day} · ${fmtTarget(ex)}</span></span>${icon('right')}</button>`)}</div>` : ''}
  ${sections.map(([name, list]) => html`<h2 class="sec-h"><span>${name}</span><span class="meta-r">${list.length}</span></h2><div class="group">${list.map((m) => html`<button type="button" class="row" data-act="openDemo" data-id="${m.id}" data-key="mv-${m.id}">${thumbOf(m)}<span class="grow"><span class="title">${m.name}</span><span class="meta">${m.kit}</span></span>${icon('right')}</button>`)}</div>`)}
  ${!showMine && !sections.length ? html`<div class="group empty mt12">No exercise matches “${U.movesQ.trim()}”.</div>` : ''}
  <p class="foot-note">The demos show the movement, not your exact machine. Ask the gym staff to check your setup the first time you use one.</p>
  </main>`;
}

/* ================= charts (inline SVG; hover data kept in CH for the pointer handlers) ================= */
const CH = {};
const chartW = () => Math.round(clamp((U.cw || 358) - 32, 240, 608));
function niceTicks(lo, hi, n) {
  if (!(hi > lo)) hi = lo + 1;
  const raw0 = (hi - lo) / Math.max(1, n);
  const p = Math.pow(10, Math.floor(Math.log10(raw0)));
  const m = raw0 / p;
  const step = (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p;
  const a = Math.floor(lo / step + 1e-9) * step;
  let b = Math.ceil(hi / step - 1e-9) * step;
  if (b <= a) b = a + step;
  const ticks = [];
  for (let v = a; v <= b + step / 1000; v += step) ticks.push(+v.toFixed(6));
  return { lo: a, hi: b, ticks, step };
}
function dateTicks(d0, d1, maxN) {
  const span = daysBetween(d0, d1);
  let out = [];
  if (span > 100) {
    const d = parseYmd(d0);
    d.setDate(1);
    if (ymd(d) < d0) d.setMonth(d.getMonth() + 1);
    while (ymd(d) <= d1) { out.push(ymd(d)); d.setMonth(d.getMonth() + 1); }
  } else {
    const step = Math.max(1, Math.ceil(span / Math.max(1, maxN) / 7)) * 7;
    let d = mondayOf(d0);
    if (d < d0) d = addDays(d, 7);
    for (; d <= d1; d = addDays(d, step)) out.push(d);
  }
  if (out.length > maxN) { const k = Math.ceil(out.length / maxN); out = out.filter((_, i) => i % k === 0); }
  return out;
}
const f1 = (v) => (+v).toFixed(1);
const pathOf = (pts) => pts.map((p, i) => `${i ? 'L' : 'M'}${f1(p[0])},${f1(p[1])}`).join('');
function chartFrame(id, label, svg, table) {
  const on = !!U.tables[id];
  return html`<div class="chart" data-chart="${id}" tabindex="0" role="group" aria-label="${label}. Drag across it, or use the arrow keys, to read values.">${svg}<div class="tip" style="display:none" aria-hidden="true"></div></div>
  <div class="chart-foot"><button type="button" class="btn-link" data-act="table" data-id="${id}" aria-expanded="${on ? 'true' : 'false'}">${on ? 'Hide table' : 'Show as table'}</button></div>
  ${on ? html`<div class="tbl-wrap">${table()}</div>` : ''}`;
}
function yAxis(yt, Y, M, W, fmt) {
  return yt.ticks.map((v) => html`<line class="grid" x1="${M.l}" x2="${W - M.r}" y1="${f1(Y(v))}" y2="${f1(Y(v))}"/><text x="${M.l - 8}" y="${f1(Y(v) + 3.5)}" text-anchor="end">${fmt(v)}</text>`);
}
/* ---------- strength: top set per session for one exercise ---------- */
function strengthSeries(name) {
  const key = normName(name);
  const pts = [];
  for (const d of Object.keys(S.days).sort()) {
    const w = S.days[d] && S.days[d].workout;
    if (!w) continue;
    const ex = (w.exercises || []).find((e) => normName(e.name) === key);
    if (!ex) continue;
    const sets = (ex.sets || []).filter((s) => s.done);
    if (!sets.length) continue;
    const unit = exUnit(ex);
    const kg = sets.filter((s) => num(s.kg) > 0);
    if (kg.length) {
      const top = kg.reduce((a, s) => (num(s.kg) > num(a.kg) || (num(s.kg) === num(a.kg) && (num(s.reps) || 0) > (num(a.reps) || 0)) ? s : a));
      pts.push({ date: d, v: num(top.kg), txt: `${n1(num(top.kg)).replace(/\.0$/, '')} kg × ${num(top.reps) ?? '?'}`, m: 'kg' });
    } else {
      const best = Math.max(...sets.map((s) => num(s.reps) || 0));
      if (best > 0) pts.push({ date: d, v: best, txt: unit === 'sec' ? `${best} s` : `${best} reps`, m: unit === 'sec' ? 'sec' : 'reps' });
    }
  }
  const metric = pts.some((p) => p.m === 'kg') ? 'kg' : pts.some((p) => p.m === 'sec') ? 'sec' : 'reps';
  return { pts: pts.filter((p) => p.m === metric), metric };
}
function strengthChart(name) {
  if (!name) return '';
  const id = 'strength';
  const { pts, metric } = strengthSeries(name);
  const what = metric === 'kg' ? 'Heaviest set, kg' : metric === 'sec' ? 'Longest hold, seconds' : 'Most reps in a set';
  if (!pts.length) return html`<div class="empty">No completed sets for ${name} yet.</div>`;
  const W = chartW(); const H = 200;
  const M = { l: 40, r: 44, t: 16, b: 24 };
  const pw = W - M.l - M.r; const ph = H - M.t - M.b;
  const d0 = pts[0].date; const d1 = pts[pts.length - 1].date;
  const span = Math.max(1, daysBetween(d0, d1));
  const X = (d) => (pts.length === 1 ? M.l + pw / 2 : M.l + (daysBetween(d0, d) / span) * pw);
  const vs = pts.map((p) => p.v);
  const yt = niceTicks(Math.max(0, Math.min(...vs) - (metric === 'kg' ? 5 : 2)), Math.max(...vs) + (metric === 'kg' ? 5 : 2), 4);
  const Y = (v) => M.t + (1 - (v - yt.lo) / (yt.hi - yt.lo)) * ph;
  const last = pts[pts.length - 1];
  const xt = pts.length === 1 ? [d0] : dateTicks(d0, d1, Math.max(2, Math.floor(pw / 72)));
  CH[id] = {
    W, xs: pts.map((p) => X(p.date)), rows: pts,
    mk: { s: (r) => Y(r.v) },
    tip: (r) => fmtv(html`<div class="d">${fmtDate(r.date, { weekday: 'short', day: 'numeric', month: 'short' })}</div><div class="r"><span>Top set</span><b>${r.txt}</b></div>`),
  };
  const first = pts[0];
  const delta = last.v - first.v;
  const svg = html`<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${name}: ${what}, latest ${last.txt}">
    ${yAxis(yt, Y, M, W, (v) => n0(v))}
    <line class="base" x1="${M.l}" x2="${W - M.r}" y1="${f1(H - M.b)}" y2="${f1(H - M.b)}"/>
    ${xt.map((d) => html`<text x="${f1(X(d))}" y="${H - 6}" text-anchor="middle">${fmtShort(d)}</text>`)}
    ${pts.length > 1 ? html`<path class="ln str" d="${pathOf(pts.map((p) => [X(p.date), Y(p.v)]))}"/>` : ''}
    ${pts.map((p) => html`<circle class="mk str" cx="${f1(X(p.date))}" cy="${f1(Y(p.v))}" r="${p === last ? 4.5 : 3.5}"/>`)}
    <text class="lbl halo" x="${f1(X(last.date) + 8)}" y="${f1(Y(last.v) + 4)}">${n0(last.v)}</text>
    <line class="xh" x1="0" x2="0" y1="${M.t}" y2="${H - M.b}" style="display:none"/>
    <circle class="mk str" data-mk="s" r="5" cx="0" cy="0" style="display:none"/>
  </svg>`;
  const table = () => html`<table class="tbl"><thead><tr><th scope="col">Date</th><th scope="col">Top set</th></tr></thead><tbody>${pts.slice().reverse().map((p) => html`<tr><td>${fmtDate(p.date, { day: 'numeric', month: 'short', year: '2-digit' })}</td><td>${p.txt}</td></tr>`)}</tbody></table>`;
  const unitTxt = metric === 'kg' ? ' kg' : metric === 'sec' ? ' s' : ' reps';
  return html`<p class="sub">${what}. ${pts.length > 1 ? `${delta >= 0 ? 'Up' : 'Down'} ${n0(Math.abs(delta))}${unitTxt} vs ${fmtShort(first.date)}` : 'One session so far'}</p>${chartFrame(id, name + ' chart', svg, table)}`;
}

/* ---------- Progress ---------- */
function exerciseNames() {
  const seen = new Map();
  for (const d of Object.keys(S.days).sort()) {
    const w = S.days[d].workout;
    if (!w) continue;
    for (const ex of w.exercises || []) if ((ex.sets || []).some((s) => s.done)) seen.set(normName(ex.name), ex.name);
  }
  return Array.from(seen.values());
}
function weekStats(mon) {
  const days = DOW_ORDER.map((_, i) => addDays(mon, i));
  let gym = 0; let sets = 0; let vol = 0; let cmin = 0; let planned = 0;
  for (const d of days) {
    const p = planDay(d);
    if (p && p.kind === 'gym') planned++;
    const w = S.days[d] && S.days[d].workout;
    if (!w) continue;
    const cs = countSets(w);
    if (cs.done) gym++;
    sets += cs.done; vol += cs.vol; cmin += cardioMin(w);
  }
  return { gym, sets, vol, cmin, planned };
}
const vsLast = (a, b, unit) => { const d = Math.round(a - b); return d === 0 ? 'Same as last week' : `${d > 0 ? '+' : '−'}${n0(Math.abs(d))}${unit || ''} vs last week`; };
// Best logged set for each fitness test in the plan's goal.
const GOAL_TESTS = [
  ['squat5RmKg', 'Squat, 5 reps', /back squat|^squat$/i, 'kg5'],
  ['bench5RmKg', 'Bench press, 5 reps', /^(barbell )?bench press|close-grip bench/i, 'kg5'],
  ['deadlift5RmKg', 'Deadlift, 5 reps', /deadlift(?!.*romanian)/i, 'kg5'],
  ['pushUps', 'Push-ups in a row', /^push-?ups?( in a row)?$/i, 'reps'],
  ['strictPullUps', 'Strict pull-ups', /strict pull|^pull-?ups?$/i, 'reps'],
  ['run5kNonStop', '5 km run without stopping', null, 'run'],
];
function goalBest(re, mode) {
  let best = null;
  for (const d of Object.keys(S.days)) {
    const w = S.days[d] && S.days[d].workout;
    if (!w) continue;
    if (mode === 'run') { for (const c of w.cardio || []) if (c.done && c.kind === 'run' && num(c.km) >= 5) best = Math.max(best || 0, num(c.km)); continue; }
    for (const ex of w.exercises || []) {
      if (!re.test(ex.name) || /romanian/i.test(ex.name)) continue;
      for (const s of ex.sets || []) {
        if (!s.done) continue;
        if (mode === 'kg5' && num(s.reps) >= 5 && num(s.kg) > 0) best = Math.max(best || 0, num(s.kg));
        if (mode === 'reps' && num(s.reps) > 0) best = Math.max(best || 0, num(s.reps));
      }
    }
  }
  return best;
}
function goalTests() {
  const g = S.plan && S.plan.goal;
  const fit = g && g.fitness;
  if (!fit || typeof fit !== 'object') return '';
  const rows = GOAL_TESTS.filter(([k]) => fit[k] != null && fit[k] !== false).map(([k, label, re, mode]) => {
    const target = fit[k];
    const best = goalBest(re, mode);
    const tNum = typeof target === 'number' ? target : num(String(target).split('-').pop());
    const pct = mode === 'run' ? (best ? 1 : 0) : best != null && tNum ? clamp(best / tNum, 0, 1) : 0;
    const tTxt = mode === 'kg5' ? `${n0(target)} kg` : mode === 'run' ? 'Non-stop' : `${target}`;
    const bTxt = best == null ? 'Not logged' : mode === 'kg5' ? `${n1(best).replace(/\.0$/, '')} kg` : mode === 'run' ? 'Done' : `${n0(best)}`;
    return html`<div class="goal-row" data-key="g-${k}"><span>${label}</span><span class="fig"><b>${bTxt}</b> / ${tTxt}</span><div class="meter" role="meter" aria-label="${label}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(pct * 100)}"><span style="transform:scaleX(${pct.toFixed(3)})"></span></div></div>`;
  });
  if (!rows.length) return '';
  return html`<h2 class="sec-h"><span>Goal tests</span>${isYmd(g.date) ? html`<span class="meta-r">By ${fmtDate(g.date, { day: 'numeric', month: 'short', year: 'numeric' })}</span>` : ''}</h2><div class="group">${rows}</div>`;
}
function viewProgress() {
  const t = today();
  const mon = mondayOf(t);
  const a = weekStats(mon);
  const b = weekStats(addDays(mon, -7));
  const list = Object.values(S.days)
    .filter((d) => d && d.workout && (d.workout.finished || countSets(d.workout).done || (d.workout.cardio || []).some((c) => c.done)))
    .sort((x, y) => (x.date < y.date ? 1 : -1));
  const names = exerciseNames();
  const sel = names.find((n) => n === U.exSel) || names[0];
  return html`<main data-key="progress">
  ${topbar('Progress', (S.plan && S.plan.title) || '')}
  <h2 class="sec-h"><span>This week</span><span class="meta-r">Monday to Sunday</span></h2>
  <div class="tiles">
    ${tile('Gym sessions', a.planned ? html`${a.gym}<small>of ${a.planned}</small>` : a.gym, vsLast(a.gym, b.gym))}
    ${tile('Sets done', n0(a.sets), vsLast(a.sets, b.sets))}
    ${tile('Lifted', html`${n0(a.vol)}<small>kg</small>`, vsLast(a.vol, b.vol, ' kg'))}
    ${tile('Cardio', html`${n0(a.cmin)}<small>min</small>`, vsLast(a.cmin, b.cmin, ' min'))}
  </div>
  <h2 class="sec-h"><span>Strength</span></h2>
  ${names.length ? html`<div class="chart-card"><label class="field"><span>Exercise</span><select id="ex-sel" data-change="exSel">${names.map((n) => html`<option value="${n}"${attr(n === sel, 'selected')}>${n}</option>`)}</select></label>${strengthChart(sel)}</div>`
    : html`<div class="group empty">Log a few sessions and the trend for each lift shows here.</div>`}
  ${goalTests()}
  <h2 class="sec-h"><span>Sessions</span>${list.length ? html`<span class="meta-r">${list.length} logged</span>` : ''}</h2>
  ${list.length ? html`<div class="stack">${list.slice(0, 80).map(historyItem)}</div>` : html`<div class="group empty">No sessions logged yet.</div>`}
  </main>`;
}
function tile(lbl, val, sub) {
  return html`<div class="tile"><span class="lbl">${lbl}</span><span class="val">${val}</span>${sub ? html`<span class="sub">${sub}</span>` : ''}</div>`;
}
function historyItem(d) {
  const w = d.workout;
  const cs = countSets(w);
  const mins = durationMin(w);
  const meta = [cs.done ? plural(cs.done, 'set') : '', cs.vol ? `${n0(cs.vol)} kg` : '', mins ? `${mins} min` : ''].filter(Boolean).join(' · ');
  return html`<details class="plan-day" data-key="h-${d.date}"><summary><span class="day-tag num">${fmtShort(d.date)}</span><span class="grow"><b>${w.title || 'Workout'}</b>${meta ? html`<span class="small muted"> · ${meta}</span>` : ''}</span>${icon('down')}</summary>
  <div class="body">${(w.exercises || []).filter((ex) => (ex.sets || []).some((s) => s.done)).map((ex) => html`<div>${ex.name}: ${ex.sets.filter((s) => s.done).map((s) => fmtSet(s, exUnit(ex))).join(', ')}</div>`)}
  ${(w.cardio || []).filter((c) => c.done).map((c) => html`<div>${CARDIO_NAME[c.kind] || 'Cardio'}: ${[c.minutes ? c.minutes + ' min' : '', c.km ? c.km + ' km' : ''].filter(Boolean).join(', ')}</div>`)}
  ${w.rpe ? html`<div>Effort ${w.rpe}/10</div>` : ''}${w.notes ? html`<div>${w.notes}</div>` : ''}
  <div><button type="button" class="btn sm" data-act="jumpDay" data-date="${d.date}">Open this session</button></div></div></details>`;
}

/* ---------- You ---------- */
function viewYou() {
  const canSave = !!DOWNLOADS || !HOSTED;
  return html`<main data-key="you">
  ${topbar('You', '')}
  ${banners()}
  ${planLink()}
  <h2 class="sec-h"><span>Your data</span></h2>
  <div class="group">
    <div class="row"><span class="grow"><span class="title">Where it's saved</span><span class="meta">${S.mode === 'cloud' ? 'Synced to this tracker. Only you can see it.' : S.mode === 'local' ? (HOSTED ? 'On this device only.' : 'On this phone only. Download a backup now and then.') : 'Connecting…'}</span></span>${HOSTED ? syncChip() : ''}</div>
    <button type="button" class="row" data-act="exportJson"${attr(!canSave, 'disabled')}>${icon('download')}<span class="grow"><span class="title">Download a full backup</span><span class="meta">Your plan and every session, as one file you can import on another device</span></span></button>
    <button type="button" class="row" data-act="exportCsv"${attr(!canSave, 'disabled')}>${icon('download')}<span class="grow"><span class="title">Download your sets (CSV)</span><span class="meta">One row per set, for a spreadsheet</span></span></button>
    <label class="row">${icon('upload')}<span class="grow"><span class="title">Import a backup or a plan file</span><span class="meta">Adds sessions you don't have yet; nothing is overwritten</span></span><input class="vh" type="file" accept="application/json,.json" data-change="importFile"></label>
  </div>
  ${phoneSection()}
  <p class="foot-note">Kasrat (કસરત) means exercise. The demos show the movement, not your exact machine; ask the gym staff to check your setup the first time.</p>
  </main>`;
}
function phoneSection() {
  if (HOSTED) {
    return html`<h2 class="sec-h"><span>On your iPhone</span></h2><div class="group">
      <a class="row" href="${PAGES_URL}" target="_blank" rel="noopener">${icon('phone')}<span class="grow"><span class="title">Open the iPhone version</span><span class="meta">Open it in Safari, tap Share, then Add to Home Screen, and open Kasrat from the new icon. To bring your plan and sessions over, download a backup here and import it inside that app.</span></span>${icon('right')}</a></div>`;
  }
  if (STANDALONE) return '';
  return html`<h2 class="sec-h"><span>Add it to your Home Screen</span></h2><div class="group pad small">In Safari, tap the Share button, then Add to Home Screen. Kasrat then opens full screen and works offline at the gym.</div>`;
}
function planLink() {
  if (!S.plan) {
    return html`<h2 class="sec-h"><span>Your plan</span></h2><div class="group empty">No plan loaded yet. Import a backup or a plan file below to load your training plan.</div>`;
  }
  const src = typeof S.plan.source === 'string' ? S.plan.source : '';
  const m = src.match(/https:\/\/claude\.ai\/[A-Za-z0-9/_-]+/);
  return html`<h2 class="sec-h"><span>Your plan</span></h2><div class="group">
    <div class="row">${icon('doc')}<span class="grow"><span class="title">${S.plan.title || 'Training plan'}</span><span class="meta">${plural(phases().length, 'phase')}${S.plan.generated ? `, written ${fmtShort(S.plan.generated)}` : ''}</span></span>${m ? html`<a class="btn sm" href="${m[0]}" target="_blank" rel="noopener">Open</a>` : ''}</div></div>`;
}

/* ---------- toast, rest timer ---------- */
function toastView() {
  return U.toast ? html`<div class="toast${U.toast.kind ? ' ' + U.toast.kind : ''}" role="status" data-key="toast"><span>${U.toast.msg}</span>${U.toast.undo ? html`<button type="button" class="toast-btn" data-act="toastUndo">Undo</button>` : ''}</div>` : '';
}
function restView() {
  if (!U.rest) return '';
  const left = Math.max(0, Math.ceil((U.rest.end - Date.now()) / 1000));
  return html`<div class="rest" data-key="rest"><span class="small">Rest</span><span class="t" id="rest-t">${fmtClock(left)}</span><button type="button" class="btn" data-act="restAdd">+30 s</button><button type="button" class="btn" data-act="restSkip">Skip</button></div>`;
}

/* ================= bottom sheets ================= */
function sheetView() {
  const sh = U.sheet;
  if (!sh) return '';
  const defs = {
    demo: [sh.title || 'How to', demoSheet],
    exPick: [sh.mode === 'swap' ? 'Swap exercise' : 'Add exercise', exPickSheet],
    walk: ['Log a walk or cardio', walkSheet],
    exMenu: ['Exercise options', exMenuSheet],
    sync: ['Saving and sync', syncSheet],
  };
  const d = defs[sh.kind];
  if (!d) return '';
  return html`<div class="scrim" data-act="scrim" data-key="sheet-${sh.kind}"><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title">
    <div class="sheet-head"><div class="tb-title"><h3 id="sheet-title">${d[0]}</h3>${sh.sub ? html`<p class="small muted">${sh.sub}</p>` : ''}</div><button type="button" class="icon-btn" data-act="closeSheet" aria-label="Close">${icon('close')}</button></div>
    <div class="sheet-body">${d[1](sh)}</div></div></div>`;
}
/* ---------- the exercise demo ---------- */
function demoSheet(sh) {
  const m = DEMO.byId(sh.id);
  if (!m) return html`<div class="group empty">There's no demo for this one yet.</div>`;
  const pe = sh.name ? planExercises().get(normName(sh.name)) : null;
  const plan = pe || Array.from(planExercises().values()).find((ex) => { const x = moveOf(ex.name); return x && x.id === m.id; });
  const w = curWorkout();
  const inSession = sh.i != null && w && w.exercises && w.exercises[sh.i] && normName(w.exercises[sh.i].name) === normName(sh.name);
  const alt = (inSession && w.exercises[sh.i].alt) || (plan && plan.alt) || '';
  const altMove = alt ? moveOf(alt) : null;
  return html`<div class="stage" data-own data-move="${m.id}" data-act="demoToggle" data-key="stage-${m.id}" role="img" aria-label="${m.name}, animated demo"></div>
  <div class="legend"><span><i class="key muscle"></i>Working muscles</span>${m.load ? html`<span><i class="key load"></i>The weight</span>` : ''}</div>
  <div class="group pad stack">
    <dl class="kv">
      <dt>Equipment</dt><dd>${m.kit}</dd>
      <dt>Feel it in</dt><dd>${m.feel}</dd>
      ${plan ? html`<dt>Your plan</dt><dd>${fmtTarget(plan) || plan.reps}</dd>` : ''}
    </dl>
  </div>
  <h4 class="sub-h">Set up</h4>
  <div class="group pad small">${m.setup}</div>
  <h4 class="sub-h">How to do it</h4>
  <div class="group pad"><ol class="cues">${m.cues.map((c) => html`<li>${c}</li>`)}</ol></div>
  ${alt ? html`<h4 class="sub-h">Machine busy?</h4><div class="group">
    ${inSession ? html`<button type="button" class="row" data-act="exAlt" data-i="${sh.i}">${thumbOf(altMove, 'sm')}<span class="grow"><span class="title">Swap to ${alt} for this session</span><span class="meta">Your sets so far stay as they are</span></span></button>` : ''}
    ${altMove ? html`<button type="button" class="row" data-act="openDemo" data-name="${alt}">${thumbOf(altMove, 'sm')}<span class="grow"><span class="title">See how to do ${alt}</span><span class="meta">${altMove.kit}</span></span>${icon('right')}</button>` : ''}
  </div>` : ''}`;
}
function exPickSheet() {
  const q = (U.exQ || '').trim().toLowerCase();
  const plan = planExercises();
  const used = new Set();
  const match = (n) => !q || n.toLowerCase().includes(q);
  const groups = [];
  const planNames = [];
  for (const ex of plan.values()) {
    for (const n of [ex.name, ex.alt]) if (n && !used.has(normName(n))) { used.add(normName(n)); if (match(n)) planNames.push([n, n === ex.name ? fmtTarget(ex) : `Swap for ${ex.name}`]); }
  }
  if (planNames.length) groups.push(['In your plan', planNames]);
  const logged = exerciseNames().filter((n) => !used.has(normName(n))).map((n) => { used.add(normName(n)); return n; }).filter(match).map((n) => [n, 'Logged before']);
  if (logged.length) groups.push(['Logged before', logged]);
  const more = DEMO.list().filter((m) => m.g !== 'Cardio' && !used.has(normName(m.name)) && match(m.name)).map((m) => [m.name, m.kit]);
  if (more.length) groups.push(['More exercises', more]);
  const exact = q && Array.from(used).concat(DEMO.list().map((m) => normName(m.name))).includes(normName(q));
  return html`<input type="search" id="ex-q" data-input="exQ" placeholder="Search exercises" value="${U.exQ || ''}" autocomplete="off" autocorrect="off" aria-label="Search exercises">
  ${q && !exact ? html`<div class="group"><button type="button" class="row add-row" data-act="pickEx" data-name="${(U.exQ || '').trim()}">${icon('plus')}<span class="grow">Add “${(U.exQ || '').trim()}”</span></button></div>` : ''}
  ${groups.map(([g, list]) => html`<h4 class="sub-h">${g}</h4><div class="group">${list.slice(0, 80).map(([n, meta]) => html`<button type="button" class="row" data-act="pickEx" data-name="${n}" data-key="ep-${n}">${thumbOf(moveOf(n), 'sm')}<span class="grow"><span class="title">${n}</span><span class="meta">${meta}</span></span></button>`)}</div>`)}
  ${!groups.length && !q ? html`<div class="group empty">No exercises found.</div>` : ''}`;
}
function exMenuSheet(sh) {
  const w = curWorkout();
  const ex = w && w.exercises && w.exercises[sh.i];
  if (!ex) return html`<div class="group empty">This exercise isn't in the session any more.</div>`;
  const n = w.exercises.length;
  const tg = ex.target || {};
  const m = moveOf(ex.name);
  return html`<div><div class="ex-name">${ex.name}</div>${tg.reps ? html`<div class="small muted">Plan: ${tg.sets} × ${tg.reps}${exUnit(ex) === 'sec' ? ' s' : ''}${tg.restSec ? `, rest ${tg.restSec} s` : ''}</div>` : ''}</div>
  <div class="group">
    ${m ? html`<button type="button" class="row" data-act="openDemo" data-name="${ex.name}" data-i="${sh.i}">${thumbOf(m, 'sm')}<span class="grow"><span class="title">How to do it</span><span class="meta">${m.kit}</span></span>${icon('right')}</button>` : ''}
    ${ex.alt ? html`<button type="button" class="row" data-act="exAlt" data-i="${sh.i}">${icon('swap')}<span class="grow"><span class="title">Swap to ${ex.alt}</span><span class="meta">The plan's alternative if the machine is busy</span></span></button>` : ''}
    <button type="button" class="row" data-act="openExPick" data-mode="swap" data-i="${sh.i}">${icon('search')}<span class="grow"><span class="title">Choose a different exercise</span></span></button>
    ${sh.i > 0 ? html`<button type="button" class="row" data-act="exMove" data-i="${sh.i}" data-d="-1">${icon('up')}<span class="grow"><span class="title">Move earlier</span></span></button>` : ''}
    ${sh.i < n - 1 ? html`<button type="button" class="row" data-act="exMove" data-i="${sh.i}" data-d="1">${icon('down')}<span class="grow"><span class="title">Move later</span></span></button>` : ''}
    <button type="button" class="row danger-row" data-act="exRemove" data-i="${sh.i}">${icon('trash')}<span class="grow"><span class="title">Remove from this session</span></span></button>
  </div>`;
}
function walkSheet(sh) {
  const date = sh.date || U.date || today();
  return html`<form class="stack" data-submit="saveWalk">
    <div class="grid2">
      <label class="field"><span>Type</span><select id="wk-kind" name="kind">${CARDIO_KINDS.map(([v, l]) => html`<option value="${v}"${attr(v === 'walk', 'selected')}>${l}</option>`)}</select></label>
      <label class="field"><span>Day</span><input id="wk-date" name="date" type="date" value="${date}" max="${today()}"></label>
      <label class="field"><span>Minutes</span><input id="wk-min" name="minutes" type="text" inputmode="numeric" autocomplete="off" required></label>
      <label class="field"><span>Distance, km (optional)</span><input id="wk-km" name="km" type="text" inputmode="decimal" autocomplete="off"></label>
    </div>
    <button class="btn primary block" type="submit">Save</button>
  </form>`;
}
function syncSheet() {
  const n = Object.keys(S.outbox).length;
  return html`<div class="group pad stack">
    <div class="spread"><b>Status</b>${syncChip()}</div>
    <p class="small">${S.mode === 'cloud' ? 'Your log is saved to this tracker, so it is the same wherever you open this link while signed in to Claude. Only you can see it.'
      : S.mode === 'local' ? 'Your log is saved in this browser on this device only. Download a backup from the You tab now and then.'
        : 'Connecting to your saved log.'}</p>
    ${n ? html`<p class="small"><b>${plural(n, 'change')} waiting to save.</b> They're kept on this device and save on their own when the connection is back.</p><button type="button" class="btn" data-act="flushNow">Try again now</button>` : ''}
  </div>`;
}
/* ================= actions ================= */
const curWorkout = () => { const d = S.days[U.date]; return d && d.workout; };
function editWorkoutOn(date, fn) { mutateDay(date, (d) => { if (d.workout) fn(d.workout, d); }); }
const editWorkout = (fn) => editWorkoutOn(U.date, fn);
const cleanNum = (v) => String(v == null ? '' : v).trim().replace(',', '.').replace(/[^\d.]/g, '').slice(0, 7);
function setTab(k) {
  if (!TAB_KEYS.includes(k)) return;
  U.tab = k;
  U.confirm = null;
  try { history.replaceState(null, '', '#' + k); } catch (e) { /* sandboxed frame */ }
  render();
  window.scrollTo(0, 0);
}
function openSheet(sh, focusSel) {
  U.sheet = sh;
  U.focus = focusSel || null;
  renderNow();
}
function closeSheet() { U.sheet = null; U.exQ = ''; render(); }
function saveUi() { LS.set(KEY_UI, { trainView: U.trainView }); }
const dayLabel = (d) => { const s = fmtDay(d); return s === 'Today' || s === 'Yesterday' ? s.toLowerCase() : s; };

function planTargetFor(name) {
  const ex = planExercises().get(normName(name));
  if (ex) return { target: { sets: ex.sets, reps: ex.reps, restSec: ex.restSec, unit: ex.unit || (TIMED.test(ex.name) ? 'sec' : 'reps') }, notes: ex.notes || '', alt: ex.alt || '' };
  const timed = TIMED.test(name);
  return { target: { sets: 3, reps: timed ? '20-40' : '8-12', restSec: 90, unit: timed ? 'sec' : 'reps' }, notes: '', alt: '' };
}
function addExercise(name) {
  const date = U.date;
  const dl = deloadFor(date);
  const p = planTargetFor(name);
  editWorkoutOn(date, (w) => {
    w.exercises = (w.exercises || []).concat([{
      key: uid('x'), name, target: p.target, notes: p.notes, alt: p.alt,
      sets: Array.from({ length: setCount(p.target.sets, dl) }, (_, j) => ({ kg: deloadKg(prefillKg(name, j, date), dl), reps: '', done: false })),
    }]);
  });
}
function swapExercise(i, name, altBack) {
  const date = U.date;
  const dl = deloadFor(date);
  editWorkoutOn(date, (w) => {
    const ex = w.exercises[i];
    if (!ex) return;
    const old = ex.name;
    ex.name = name;
    if (altBack) ex.alt = altBack;
    else if (normName(ex.alt) === normName(name)) ex.alt = old;
    ex.sets = ex.sets.map((s, j) => (s.done ? s : Object.assign({}, s, { kg: deloadKg(prefillKg(name, j, date), dl) })));
  });
}
async function download(filename, data, type) {
  if (DOWNLOADS) {
    try { await DOWNLOADS.save({ filename, data }); } catch (e) {
      const c = e && e.code;
      if (c === 'declined') return;
      toast(c === 'rate_limited' ? 'A download is already waiting for you to confirm' : "Couldn't download right now", 'bad');
    }
    return;
  }
  if (HOSTED) { toast('Downloads work when this page is open in Claude', 'bad'); return; }
  // On the phone: the share sheet can save the file to Files or send it anywhere.
  try {
    const file = new File([data], filename, { type });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: filename }); return; }
  } catch (e) { if (e && e.name === 'AbortError') return; }
  try {
    const url = URL.createObjectURL(new Blob([data], { type }));
    const a = document.createElement('a');
    a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  } catch (e) { toast("Couldn't save the file", 'bad'); }
}
async function importFile(el) {
  const file = el.files && el.files[0];
  el.value = '';
  if (!file) return;
  if (file.size > 15 * 1024 * 1024) { toast('That file is too big to be a backup', 'bad'); return; }
  let data;
  try { data = JSON.parse(await file.text()); } catch (e) { toast("That file isn't a Kasrat backup", 'bad'); return; }
  const ap = planFromAppPlan(data);
  if (ap) { savePlan(ap); toast('Training plan loaded'); return; }
  if (!data || typeof data !== 'object' || (data.app !== 'kasrat' && data.app !== 'rotli-reps' && !data.days)) { toast("That file isn't a Kasrat backup", 'bad'); return; }
  const r = mergeImport(data);
  toast(`Imported ${plural(r.days, 'day')}${r.plan ? ', plus your plan' : ''}`);
}
function openDemo(el) {
  const id = el.dataset.id;
  const name = el.dataset.name || '';
  const m = id ? DEMO.byId(id) : moveOf(name);
  if (!m) { toast("There's no demo for this one yet"); return; }
  const i = el.dataset.i != null ? +el.dataset.i : (U.sheet && U.sheet.kind === 'demo' ? U.sheet.i : null);
  const title = name && !/^(cardio|outdoor walk)$/i.test(name) ? name : m.name;
  openSheet({ kind: 'demo', id: m.id, name, i, title });
  const body = document.querySelector('.sheet-body');
  if (body) body.scrollTop = 0;
}

const ACT = {
  tab: (el, e) => { e.preventDefault(); setTab(el.dataset.tab); },
  syncInfo: () => openSheet({ kind: 'sync' }),
  flushNow: () => { flushOutbox(); toast('Trying again…'); },
  migrate: () => {
    const loc = LS.get(KEY_LOCAL, null);
    U.migrate = null;
    if (loc) { const r = mergeImport(loc); LS.del(KEY_LOCAL); toast(`Added ${plural(r.days, 'day')} to your synced log`); }
    render();
  },
  dismissMigrate: () => { U.migrate = null; render(); },
  dateShift: (el) => {
    const d = addDays(U.date, +el.dataset.n || 0);
    if (d > today()) return;
    U.date = d; U.confirm = null;
    render();
  },
  dateToday: () => { U.date = today(); render(); },
  goTrain: (el) => { U.date = el.dataset.date || today(); U.trainView = 'today'; setTab('train'); },
  startSession: (el) => {
    const date = el.dataset.date || U.date;
    const pd = planDay(date);
    mutateDay(date, (d) => { if (!d.workout) d.workout = newWorkout(date, pd); });
    U.date = date; U.trainView = 'today';
    if (U.tab !== 'train') setTab('train');
  },
  startFree: (el) => {
    const date = el.dataset.date || U.date;
    mutateDay(date, (d) => { if (!d.workout) d.workout = newWorkout(date, null); });
    U.date = date; U.trainView = 'today'; U.exQ = '';
    if (U.tab !== 'train') setTab('train');
    openSheet({ kind: 'exPick', mode: 'add' });
  },
  openWalk: (el) => openSheet({ kind: 'walk', date: el.dataset.date || U.date }),
  openDemo: (el) => openDemo(el),
  demoToggle: (el) => DEMO.toggle(el.closest('.stage')),
  movesG: (el) => { U.movesG = el.dataset.v; render(); },
  toggleCheck: (el) => {
    const ph = activePhase(today());
    if (!ph) return;
    const all = Object.assign({}, (S.profile && S.profile.checklists) || {});
    const cur = new Set(all[ph.name] || []);
    const i = +el.dataset.i;
    if (cur.has(i)) cur.delete(i); else cur.add(i);
    all[ph.name] = Array.from(cur).sort((a, b) => a - b);
    saveProfile({ checklists: all });
  },
  trainView: (el) => { U.trainView = el.dataset.v; U.confirm = null; saveUi(); render(); },
  finishSession: () => {
    editWorkout((w) => { w.finished = new Date().toISOString(); });
    stopRest();
    toast('Session saved');
    window.scrollTo(0, 0);
  },
  reopenSession: () => editWorkout((w) => { w.finished = null; }),
  openExPick: (el) => { U.exQ = ''; openSheet({ kind: 'exPick', mode: el.dataset.mode || 'add', i: el.dataset.i != null ? +el.dataset.i : null }); },
  pickEx: (el) => {
    const name = String(el.dataset.name || '').trim().slice(0, 60);
    const sh = U.sheet;
    if (!name || !sh) return;
    if (sh.mode === 'swap' && sh.i != null) swapExercise(sh.i, name);
    else addExercise(name);
    closeSheet();
  },
  addCardio: () => editWorkout((w) => { w.cardio = (w.cardio || []).concat([{ kind: 'walk', minutes: '', km: '', done: false, notes: '' }]); }),
  setRpe: (el) => editWorkout((w) => { const n = +el.dataset.n; w.rpe = w.rpe === n ? null : n; }),
  askConfirm: (el) => { U.confirm = el.dataset.what; render(); },
  cancelConfirm: () => { U.confirm = null; render(); },
  deleteSession: () => {
    const date = U.date;
    const prev = clone(curWorkout());
    mutateDay(date, (d) => { delete d.workout; });
    U.confirm = null;
    stopRest();
    toast('Session deleted', '', () => mutateDay(date, (d) => { d.workout = prev; }));
  },
  exMenu: (el) => openSheet({ kind: 'exMenu', i: +el.dataset.i }),
  exAlt: (el) => {
    const i = +el.dataset.i;
    const ex = curWorkout() && curWorkout().exercises[i];
    if (ex && ex.alt) { swapExercise(i, ex.alt, ex.name); toast(`Swapped to ${ex.alt}`); }
    closeSheet();
  },
  exMove: (el) => {
    const i = +el.dataset.i;
    const j = i + (+el.dataset.d || 0);
    editWorkout((w) => { const a = w.exercises; if (j >= 0 && j < a.length) [a[i], a[j]] = [a[j], a[i]]; });
    closeSheet();
  },
  exRemove: (el) => {
    const i = +el.dataset.i;
    const date = U.date;
    const w0 = curWorkout();
    if (!w0) return;
    const prev = clone(w0.exercises);
    editWorkoutOn(date, (w) => { w.exercises.splice(i, 1); });
    closeSheet();
    toast('Exercise removed', '', () => editWorkoutOn(date, (w) => { w.exercises = prev; }));
  },
  toggleSet: (el) => {
    const i = +el.dataset.i;
    const j = +el.dataset.j;
    const kgEl = document.getElementById(`kg-${i}-${j}`);
    const rpEl = document.getElementById(`rp-${i}-${j}`);
    let rest = 0;
    editWorkout((w) => {
      const ex = w.exercises[i];
      const s = ex && ex.sets[j];
      if (!s) return;
      if (kgEl) s.kg = cleanNum(kgEl.value);
      if (rpEl) s.reps = cleanNum(rpEl.value);
      s.done = !s.done;
      if (!s.done) return;
      if (!String(s.reps).trim()) {
        const prev = lastPerformance(ex.name, U.date);
        const ps = prev && (prev.sets[j] || prev.sets[prev.sets.length - 1]);
        const rr = repRange(ex.target && ex.target.reps);
        if (ps && num(ps.reps)) s.reps = String(num(ps.reps)); else if (rr) s.reps = String(rr.lo);
      }
      if (!String(s.kg).trim() && j > 0 && ex.sets[j - 1].kg) s.kg = ex.sets[j - 1].kg;
      const lastOne = i === w.exercises.length - 1 && j === ex.sets.length - 1;
      if (!lastOne) rest = num(ex.target && ex.target.restSec) || 90;
    });
    if (rest) startRest(rest);
  },
  addSet: (el) => {
    const i = +el.dataset.i;
    editWorkout((w) => { const ex = w.exercises[i]; if (!ex) return; const last = ex.sets[ex.sets.length - 1]; ex.sets.push({ kg: last ? last.kg : '', reps: '', done: false }); });
  },
  removeSet: (el) => { const i = +el.dataset.i; editWorkout((w) => { const ex = w.exercises[i]; if (ex && ex.sets.length > 1) ex.sets.pop(); }); },
  toggleCardio: (el) => editWorkout((w) => {
    const c = (w.cardio || [])[+el.dataset.k];
    if (!c) return;
    c.done = !c.done;
    if (c.done && !String(c.minutes || '').trim()) { const pd = planDay(U.date); c.minutes = String((pd && pd.cardio && pd.cardio.minutes) || (pd && pd.durationMin) || ''); }
  }),
  removeCardio: (el) => editWorkout((w) => { (w.cardio || []).splice(+el.dataset.k, 1); }),
  jumpDay: (el) => {
    U.date = el.dataset.date || today();
    U.trainView = 'today';
    saveUi();
    if (U.tab !== 'train') setTab('train'); else { render(); window.scrollTo(0, 0); }
  },
  planPhase: (el) => { U.planPhase = +el.dataset.i; render(); },
  exportCsv: () => download(`kasrat-sets-${today()}.csv`, buildCsv(), 'text/csv'),
  exportJson: () => download(`kasrat-backup-${today()}.json`, JSON.stringify(exportState()), 'application/json'),
  restAdd: () => { if (U.rest) { U.rest.end += 30000; scheduleBeep(); render(); } },
  restSkip: () => stopRest(),
  scrim: (el, e) => { if (e.target === el) closeSheet(); },
  closeSheet: () => closeSheet(),
  table: (el) => { const id = el.dataset.id; U.tables = Object.assign({}, U.tables, { [id]: !U.tables[id] }); render(); },
  toastUndo: () => { const t = U.toast; if (t && t.undo) { U.toast = null; t.undo(); toast('Undone'); } },
};
const CHG = {
  woNotes: (el) => editWorkout((w) => { w.notes = String(el.value).slice(0, 1000); }),
  setField: (el) => {
    const i = +el.dataset.i; const j = +el.dataset.j; const f = el.dataset.f === 'kg' ? 'kg' : 'reps';
    const v = cleanNum(el.value);
    editWorkout((w) => { const s = w.exercises[i] && w.exercises[i].sets[j]; if (s) s[f] = v; });
  },
  cardioField: (el) => {
    const k = +el.dataset.k; const f = el.dataset.f;
    if (!['kind', 'minutes', 'km'].includes(f)) return;
    editWorkout((w) => { const c = (w.cardio || [])[k]; if (c) c[f] = f === 'kind' ? String(el.value) : cleanNum(el.value); });
  },
  exSel: (el) => { U.exSel = el.value; render(); },
  importFile: (el) => importFile(el),
};
const INP = {
  exQ: (el) => { U.exQ = el.value; render(); },
  movesQ: (el) => { U.movesQ = el.value; render(); },
};
const SUB = {
  saveWalk: (form) => {
    const f = new FormData(form);
    const date = String(f.get('date') || '');
    const kind = CARDIO_NAME[String(f.get('kind'))] ? String(f.get('kind')) : 'walk';
    const min = num(f.get('minutes')); const km = num(f.get('km'));
    if (!isYmd(date) || date > today()) return toast('Pick a day up to today', 'bad');
    if (!(min > 0 && min <= 600)) return toast('Add how many minutes', 'bad');
    const now = new Date().toISOString();
    mutateDay(date, (d) => {
      if (!d.workout) d.workout = { title: CARDIO_NAME[kind], kind: kind === 'walk' ? 'walk' : 'cardio', planned: false, phase: '', started: now, finished: now, notes: '', rpe: null, warmup: '', exercises: [], cardio: [], deload: '' };
      d.workout.cardio = (d.workout.cardio || []).concat([{ kind, minutes: String(Math.round(min)), km: km > 0 ? String(r1(km)) : '', done: true, notes: '' }]);
    });
    closeSheet();
    toast(`Logged ${Math.round(min)} min, ${CARDIO_NAME[kind].toLowerCase()}`);
  },
};

/* ================= rest timer & screen wake ================= */
let restTimer = 0;
let audioCtx = null;
let beeps = [];
function scheduleBeep() {
  for (const o of beeps) { try { o.stop(); } catch (e) { /* already stopped */ } }
  beeps = [];
  if (!audioCtx || !U.rest) return;
  try {
    const at = audioCtx.currentTime + Math.max(0, (U.rest.end - Date.now()) / 1000);
    for (const k of [0, 0.28]) {
      const o = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      o.frequency.value = 880;
      g.gain.setValueAtTime(0.0001, at + k);
      g.gain.exponentialRampToValueAtTime(0.2, at + k + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, at + k + 0.2);
      o.connect(g).connect(audioCtx.destination);
      o.start(at + k);
      o.stop(at + k + 0.22);
      beeps.push(o);
    }
  } catch (e) { beeps = []; }
}
function startRest(sec) {
  U.rest = { end: Date.now() + sec * 1000 };
  clearInterval(restTimer);
  restTimer = setInterval(tickRest, 500);
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) { audioCtx = audioCtx || new AC(); if (audioCtx.state === 'suspended') audioCtx.resume(); }
  } catch (e) { audioCtx = null; }
  scheduleBeep();
  render();
}
function tickRest() {
  if (!U.rest) { clearInterval(restTimer); return; }
  const left = Math.ceil((U.rest.end - Date.now()) / 1000);
  if (left <= 0) {
    U.rest = null;
    clearInterval(restTimer);
    try { if (navigator.vibrate) navigator.vibrate(200); } catch (e) { /* not supported */ }
    toast('Rest done. Next set');
    return;
  }
  const el = document.getElementById('rest-t');
  if (el) el.textContent = fmtClock(left);
}
function stopRest() {
  U.rest = null;
  clearInterval(restTimer);
  for (const o of beeps) { try { o.stop(); } catch (e) { /* already stopped */ } }
  beeps = [];
  render();
}
let wakeLock = null;
let wakeBusy = false;
async function syncWakeLock() {
  if (wakeBusy || !('wakeLock' in navigator)) return;
  const w = curWorkout();
  const want = U.tab === 'train' && U.trainView === 'today' && !!w && !w.finished && document.visibilityState === 'visible';
  if (want === !!wakeLock) return;
  wakeBusy = true;
  try {
    if (want) { wakeLock = await navigator.wakeLock.request('screen'); wakeLock.addEventListener('release', () => { wakeLock = null; }); }
    else { const l = wakeLock; wakeLock = null; await l.release(); }
  } catch (e) { wakeLock = null; }
  wakeBusy = false;
}

/* ================= render ================= */
let renderQueued = false;
function render() {
  if (renderQueued) return;
  renderQueued = true;
  queueMicrotask(renderNow);
}
function loadingView() {
  return '<main data-key="loading"><header class="topbar"><h1 class="screen-title">Kasrat</h1></header><div class="group empty">Loading your training log…</div></main>';
}
function renderNow() {
  renderQueued = false;
  const root = document.getElementById('app');
  if (!root) return;
  const booting = S.mode === 'boot' && !S.profile && !S.plan && !Object.keys(S.days).length && !S.privateView;
  const tpl = document.createElement('template');
  tpl.innerHTML = booting ? loadingView() : fmtv(view());
  morphChildren(root, tpl.content);
  DEMO.mount(root);
  document.body.style.overflow = U.sheet ? 'hidden' : '';
  if (U.focus) {
    const el = document.querySelector(U.focus);
    U.focus = null;
    if (el) { try { el.focus({ preventScroll: true }); } catch (e) { /* not focusable */ } }
  }
  syncWakeLock();
}
function onHash() {
  const h = String(location.hash || '').replace(/^#/, '');
  if (TAB_KEYS.includes(h) && h !== U.tab) { U.tab = h; render(); }
}
function measure() {
  const el = document.getElementById('app');
  if (!el) return;
  const cs = getComputedStyle(el);
  const w = Math.round(el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight));
  if (w > 0 && Math.abs(w - U.cw) > 2) { U.cw = w; render(); }
}

/* ================= chart hover ================= */
function showIdx(c, meta, i0) {
  const i = clamp(i0, 0, meta.xs.length - 1);
  meta.cur = i;
  const row = meta.rows[i];
  const x = meta.xs[i];
  const svg = c.querySelector('svg');
  if (!svg) return;
  const k = svg.getBoundingClientRect().width / meta.W || 1;
  const xh = c.querySelector('.xh');
  if (xh) { xh.setAttribute('x1', x); xh.setAttribute('x2', x); xh.style.display = ''; }
  c.querySelectorAll('[data-mk]').forEach((el) => {
    const f = meta.mk[el.getAttribute('data-mk')];
    const y = f ? f(row) : null;
    if (y == null) el.style.display = 'none';
    else { el.setAttribute('cx', x); el.setAttribute('cy', y); el.style.display = ''; }
  });
  const tip = c.querySelector('.tip');
  if (!tip) return;
  tip.innerHTML = meta.tip(row);
  tip.style.display = '';
  const tw = tip.offsetWidth; const cw = c.clientWidth; const px = x * k;
  let left = px + 16;
  if (left + tw > cw) left = px - tw - 16;
  if (left < 0) left = clamp(px - tw / 2, 0, Math.max(0, cw - tw));
  tip.style.left = left + 'px';
  tip.style.top = '0px';
}
function chartAt(c, clientX) {
  const meta = CH[c.dataset.chart];
  const svg = c.querySelector('svg');
  if (!meta || !meta.xs.length || !svg) return;
  const r = svg.getBoundingClientRect();
  if (!r.width) return;
  const sx = (clientX - r.left) * (meta.W / r.width);
  let lo = 0; let hi = meta.xs.length - 1;
  while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (meta.xs[mid] < sx) lo = mid; else hi = mid; }
  showIdx(c, meta, Math.abs(meta.xs[lo] - sx) <= Math.abs(meta.xs[hi] - sx) ? lo : hi);
}
function hideChart(c) {
  c.querySelectorAll('.xh, [data-mk], .tip').forEach((el) => { el.style.display = 'none'; });
  const meta = CH[c.dataset.chart];
  if (meta) meta.cur = null;
}

/* ================= wiring ================= */
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el || el.disabled) return;
  const fn = ACT[el.dataset.act];
  if (fn) fn(el, e);
});
document.addEventListener('change', (e) => {
  const el = e.target;
  const k = el && el.dataset && el.dataset.change;
  if (k && CHG[k]) CHG[k](el, e);
});
document.addEventListener('input', (e) => {
  const el = e.target;
  const k = el && el.dataset && el.dataset.input;
  if (k && INP[k]) INP[k](el, e);
});
document.addEventListener('submit', (e) => {
  const f = e.target;
  const k = f && f.dataset && f.dataset.submit;
  if (k && SUB[k]) { e.preventDefault(); SUB[k](f, e); }
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && U.sheet) { closeSheet(); return; }
  const c = e.target.closest && e.target.closest('.chart[data-chart]');
  if (c && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
    const meta = CH[c.dataset.chart];
    if (!meta || !meta.xs.length) return;
    e.preventDefault();
    showIdx(c, meta, meta.cur == null ? meta.xs.length - 1 : meta.cur + (e.key === 'ArrowLeft' ? -1 : 1));
  }
});
document.addEventListener('pointermove', (e) => { const c = e.target.closest && e.target.closest('.chart[data-chart]'); if (c) chartAt(c, e.clientX); }, { passive: true });
document.addEventListener('pointerdown', (e) => {
  const c = e.target.closest && e.target.closest('.chart[data-chart]');
  document.querySelectorAll('.chart[data-chart]').forEach((x) => { if (x !== c) hideChart(x); });
  if (c) chartAt(c, e.clientX);
}, { passive: true });
document.addEventListener('pointerout', (e) => {
  const c = e.target.closest && e.target.closest('.chart[data-chart]');
  if (c && e.pointerType === 'mouse' && !c.contains(e.relatedTarget)) hideChart(c);
}, { passive: true });
document.addEventListener('focusout', (e) => { if (e.target.matches && e.target.matches('.chart[data-chart]')) hideChart(e.target); });
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible') return;
  const t = today();
  if (U.lastToday && U.lastToday !== t && U.date === U.lastToday) U.date = t;
  U.lastToday = t;
  render();
});
U.lastToday = today();
try { new ResizeObserver(measure).observe(document.getElementById('app')); } catch (e) { window.addEventListener('resize', measure); }
measure();
boot().catch(() => { if (S.mode === 'boot') startLocal(); });
