'use strict';
/* ================= reference data ================= */
const TIMED = /plank|hold|carry|stretch|hang\b|wall sit|balance|soft knees/i;
const CARDIO_KINDS = [['walk', 'Outdoor walk'], ['incline', 'Incline treadmill walk'], ['run', 'Run / walk-jog'], ['bike', 'Bike'], ['elliptical', 'Cross trainer'], ['row', 'Rowing machine'], ['stairs', 'Stair climber'], ['swim', 'Swim'], ['studio', 'Studio class']];
const CARDIO_NAME = Object.fromEntries(CARDIO_KINDS);
CARDIO_NAME.cardio = 'Cardio';
// A session keeps its Studio classes in the same list as its cardio; on screen the two are named, counted and shown apart.
const isStudio = (c) => c.kind === 'studio';
const cardioName = (c) => (isStudio(c) && c.name ? `Studio ${c.name.toLowerCase()}` : CARDIO_NAME[c.kind] || 'Cardio');
const splitCardio = (w) => { const all = (w && w.cardio) || []; return [all.filter((c) => !isStudio(c)), all.filter(isStudio)]; };
function doneBlocks(w) {
  const [c, s] = splitCardio(w).map((l) => l.filter((x) => x.done).length);
  return [c ? plural(c, 'cardio block') : '', s ? plural(s, 'Studio class', 'Studio classes') : ''].filter(Boolean).join(' · ');
}
const KIND_LABEL = { gym: 'Gym', walk: 'Walk', cardio: 'Cardio', mobility: 'Mobility', rest: 'Rest' };
const PAGES_URL = 'https://suvagiyaabhi111-tech.github.io/Kasrat/';

/* ================= icons (inline SVG, stroke = currentColor) ================= */
const I = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICON = {
  today: I('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
  train: I('<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>'),
  moves: I('<circle cx="13" cy="4.5" r="1.8"/><path d="M8 21l3.5-6.5L14 16v5"/><path d="M11.5 14.5l1-5.5-4 1.5-1.5 3"/><path d="M12.5 9l3 3 3.5-1"/>'),
  looks: I('<path d="M8.5 4L3.500 6.500l2 4.500 2.500-1V20h8V10l2.500 1 2-4.500L15.500 4c-.7 1.700-1.900 2.500-3.500 2.500S9.200 5.700 8.500 4z"/>'),
  care: I('<path d="M19.500 14.800A8 8 0 1 1 10.200 4.300a6.300 6.300 0 0 0 9.300 10.500z"/><path d="M17.500 3.500v4M15.500 5.500h4"/>'),
  food: I('<path d="M3.500 11.500h17a8.500 8.500 0 0 1-5 7.500h-7a8.500 8.500 0 0 1-5-7.500z"/><path d="M9 8.500c-1.200-1.500 1.200-2.200 0-4M13.500 8.500c-1.200-1.500 1.200-2.200 0-4"/>'),
  progress: I('<path d="M3 20h18"/><path d="M5 16l4.5-5 3.5 3 6-7"/><path d="M15 7h4v4"/>'),
  you: I('<circle cx="12" cy="8" r="3.6"/><path d="M4.5 20c1.2-3.6 4.1-5.4 7.5-5.4s6.3 1.8 7.5 5.4"/>'),
  plus: I('<path d="M12 5v14M5 12h14"/>'),
  minus: I('<path d="M5 12h14"/>'),
  sliders: I('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'),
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
  out: I('<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>'),
  pair: I('<circle cx="8.500" cy="8" r="3"/><path d="M2.800 19c.6-3.400 2.800-5.200 5.700-5.200s5.100 1.800 5.700 5.200"/><circle cx="16.500" cy="9" r="2.500"/><path d="M16.500 14.200c2.500 0 4.200 1.500 4.800 4.300"/>'),
  joint: I('<path d="M4.500 4.500l7 5.200M12.600 13.700l-1.800 6h4.700"/><circle cx="14" cy="11" r="2.700"/>'),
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
// One formatter per option set: building a new one on every call is the slow part of toLocaleDateString.
const DTF = new Map();
const fmtDate = (s, o) => {
  const k = o ? JSON.stringify(o) : '';
  let f = DTF.get(k);
  if (!f) DTF.set(k, f = new Intl.DateTimeFormat('en-AU', o || { weekday: 'short', day: 'numeric', month: 'short' }));
  return f.format(parseYmd(s));
};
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
  const was = a.getAttribute('data-thumb') || a.getAttribute('data-art');
  for (let i = a.attributes.length - 1; i >= 0; i--) {
    const n = a.attributes[i].name;
    if (n === 'inert' || (isDetails && n === 'open')) continue; // inert is owned by syncSheetFocus
    if (!b.hasAttribute(n)) a.removeAttribute(n);
  }
  for (const { name, value } of Array.from(b.attributes)) {
    if (isDetails && name === 'open') continue;
    if (a.getAttribute(name) !== value) a.setAttribute(name, value);
  }
  // A demo stage draws its own children every frame; the render pass leaves them alone.
  if (a.hasAttribute('data-own')) return;
  // A thumbnail (or a drawing) never changes for the same key: keep it, or empty it when the node now shows another one.
  const own = a.getAttribute('data-thumb') || a.getAttribute('data-art');
  if (own) { if (was !== own) a.textContent = ''; return; }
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
  looks: null, // the private looks plan: clothes, skin care, hair, posture, food
  looksWait: false, // true while the phone still reads it
  days: {},
  pending: new Set(),
  outbox: {},
};
const U = {
  tab: '', date: today(), trainView: 'today', sheet: null,
  tables: {}, toast: null, rest: null, exSel: '', progView: 'overview', calMonth: '', bestsAll: false, histN: 12, confirm: null, cw: 0,
  movesOpen: '', startOpen: null, todayList: false, movesQ: '', exQ: '', planPhase: null,
  exOpen: null, act: {}, editNote: null, hold: null, celebrate: null, scrollTo: null,
  food: { day: null }, looks: { seg: 'clothes', part: null, alt: {}, garment: 'tee', colour: 0, any: '', spot: 0, view: 'left', beard: 'mo', cmp: {} },
};
let DB = null;
let DOWNLOADS = null;

function exportState() {
  return { app: 'kasrat', version: 2, exported: new Date().toISOString(), profile: S.profile, plan: S.plan, looks: S.looks, days: S.days };
}
function applyAll(d) {
  if (!d || typeof d !== 'object') return;
  S.profile = d.profile && typeof d.profile === 'object' ? d.profile : null;
  S.plan = d.plan && typeof d.plan === 'object' ? d.plan : null;
  S.looks = d.looks && typeof d.looks === 'object' ? d.looks : null;
  S.days = {};
  const days = Array.isArray(d.days) ? d.days : Object.values(d.days || {});
  for (const x of days) if (x && isYmd(x.date)) S.days[x.date] = x;
}

/* ================= persistence ================= */
let localTimer = 0;
function saveLocalSoon() {
  clearTimeout(localTimer);
  localTimer = setTimeout(() => {
    // The looks plan holds photos, so on the phone it has a store of its own (saveLooks).
    if (!LS.set(KEY_LOCAL, Object.assign(exportState(), { looks: undefined }))) toast("Couldn't save on this device. Download a backup from the You tab.", 'bad');
  }, 250);
}
let cacheTimer = 0;
function cacheSoon() {
  clearTimeout(cacheTimer);
  cacheTimer = setTimeout(() => LS.set(KEY_CACHE, exportState()), 1200);
}
/* A bigger store on the phone, for the looks plan with its photos. */
function idb(mode, fn) {
  return new Promise((res, rej) => {
    const open = indexedDB.open('kasrat', 1);
    open.onupgradeneeded = () => open.result.createObjectStore('files');
    open.onerror = () => rej(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const tx = db.transaction('files', mode);
      const rq = fn(tx.objectStore('files'));
      tx.oncomplete = () => { db.close(); res(rq.result); };
      tx.onerror = tx.onabort = () => { db.close(); rej(tx.error); };
    };
  });
}
// Keeps a looks plan that came in a file. The phone stores it whole; the synced log has no room for photos, so there it only
// fills an empty place, without them.
async function saveLooks(looks) {
  if (S.mode === 'local') {
    try { await idb('readwrite', (st) => st.put(looks, 'looks')); } catch (e) { toast("Couldn't save the photos on this device", 'bad'); return false; }
    S.looks = looks; render();
    return true;
  }
  if (S.looks) return false;
  const photos = Object.fromEntries(Object.entries(looks.photos || {}).map(([k, p]) => [k, { w: p.w, h: p.h, id: p.id || '' }]));
  S.looks = Object.assign({}, looks, { photos });
  put('plan/looks', S.looks); render();
  return true;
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
  // A plan written for one person (`own`) stays until a file replaces it.
  if (typeof DEFAULT_PLAN !== 'undefined' && (!S.plan || (!S.plan.own && String(S.plan.generated || '') < DEFAULT_PLAN.generated))) { S.plan = clone(DEFAULT_PLAN); saveLocalSoon(); }
  S.ready = true;
  render();
  S.looksWait = !!window.indexedDB;
  if (window.indexedDB) idb('readonly', (st) => st.get('looks')).then((l) => { S.looksWait = false; if (l && l.v) S.looks = l; render(); }, () => { S.looksWait = false; render(); /* no looks plan on this phone */ });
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
    if (col === 'days') { const next = Object.assign({}, S.days); if (val) next[id] = val; else delete next[id]; S.days = next; }
    else if (path === 'profile/main') S.profile = val;
    else if (path === 'plan/training') S.plan = val;
    else if (path === 'plan/looks') S.looks = val;
  }
  const fresh = new Set();
  const need = 4;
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
  docSub('plan/looks', 'looks', 'looks');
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
  if (ui && typeof ui === 'object') {
    if (['today', 'week', 'moves'].includes(ui.trainView)) U.trainView = ui.trainView;
    if (['clothes', 'care', 'more'].includes(ui.looks)) U.looks.seg = ui.looks;
  }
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
// The plan has no fixed weekdays: its gym days are a cycle (Upper A, Lower A, Upper B, Lower B) that you do whenever you go.
const CYCLE_KEYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
// `check` is how the joint you look after feels that day (see below); without it you get the plan as it stands.
function gymCycle(ph, check) {
  if (!ph) return [];
  return CYCLE_KEYS.map((k) => ph.week[k]).filter((d) => d && d.kind === 'gym' && (d.exercises || []).length).map((d) => fitDay(Object.assign({}, d, { phase: ph }), check));
}
/* ---------- a joint to look after, and a training partner ----------
   Both come from the plan file, and an app without them looks as it always did.
   joint: one question a day, what your physio has cleared, and the rules. An exercise marked `joint` loads it. Its `gentle`
   version takes its place on a sore day, or until the physio has cleared what it `needs`; on a bad day it is left out.
   partner: who trains next to you. `with` on an exercise is 'same' for a machine you share, or what they do meanwhile. */
const planOf = (k) => (S.plan && S.plan[k]) || null;
const jointOf = () => planOf('joint');
const partnerOf = () => planOf('partner');
const checkOf = (date) => (jointOf() && S.days[date] && S.days[date].check) || '';
const cleared = (id) => !!(S.profile && S.profile.cleared && S.profile.cleared[id]);
const avoidIds = () => new Set((planOf('avoid') || {}).ids || []);
const hasStudio = () => !(S.plan && S.plan.studio === false);
const lowFirst = (t) => String(t || '').charAt(0).toLowerCase() + String(t || '').slice(1);
function jointFit(e, check) {
  let out = Object.assign({}, e);
  if (!e.joint || !jointOf()) return out;
  if (check === 'bad') return null;
  const ease = (why) => { out = Object.assign({}, out, { notes: '', alt: '', needs: '', gentle: null }, out.gentle, { from: e.name, why }); };
  while (out.needs && !cleared(out.needs) && out.gentle) ease('wait');
  if (check === 'sore' && out.gentle) ease('sore');
  return out;
}
/* ---------- make it yours: the plan, fitted to the person ----------
   The choices live in the profile (on this device, and in the synced log), never in the plan file itself. */
const PREF_DEFAULT = { minutes: 60, focus: ['Chest', 'Arms'], easy: [], cardio: 'jog' };
const prefs = () => Object.assign({}, PREF_DEFAULT, planOf('prefs'), S.profile && S.profile.prefs);
// Suggested start for a new lifter who wants to lose fat and build muscle: joint-friendly cardio, nothing skipped, chest, arms and back first.
const SUGGESTED = { minutes: 60, focus: ['Chest', 'Arms', 'Back'], easy: [], cardio: 'low' };
const suggested = () => Object.assign({}, SUGGESTED, planOf('prefs'));
const isSuggested = () => { const pf = prefs(); const sg = suggested(); const same = (k) => pf[k].slice().sort().join() === sg[k].slice().sort().join(); return pf.minutes === sg.minutes && pf.cardio === sg.cardio && same('easy') && same('focus'); };
const isFitted = () => { const pf = prefs(); return pf.minutes !== 60 || pf.easy.length > 0 || pf.cardio !== 'jog' || pf.focus.slice().sort().join() !== 'Arms,Chest'; };
function fitCardio(c, check) {
  if (!c) return c;
  if (check === 'bad') return null;
  const pf = prefs();
  const o = Object.assign({}, c, check === 'sore' ? c.gentle : null);
  if ((pf.cardio !== 'jog' || pf.easy.includes('knee')) && o.kind === 'run') Object.assign(o, { kind: 'elliptical', notes: 'Cross trainer or bike at a steady pace you can talk at' });
  if (pf.cardio === 'more' && num(o.minutes)) o.minutes = num(o.minutes) + 10;
  return o;
}
function fitOther(d) {
  if (!d || !d.cardio) return d;
  const c = fitCardio(d.cardio);
  return Object.assign({}, d, { cardio: c, title: c.kind !== d.cardio.kind ? 'Cross trainer or bike' : d.title, durationMin: num(c.minutes) || d.durationMin });
}
function fitDay(d, check) {
  const pf = prefs();
  const skip = avoidIds();
  const idOf = (e) => { const m = moveOf(e.name); return m ? m.id : ''; };
  const areaOf = (e) => { const m = moveOf(e.name); return m ? GUIDE.area(m) : ''; };
  const have0 = new Set();
  const given = (d.exercises || []).map((e) => jointFit(e, check)).filter((e) => { if (!e || have0.has(normName(e.name))) return false; have0.add(normName(e.name)); return true; });
  // posture work sits outside the session length: it is short, and it is never the part that gets cut
  let exs = given.filter((e) => !e.posture);
  const post = given.filter((e) => e.posture);
  const lifts = (d.exercises || []).filter((e) => !e.posture);
  const planned = lifts.length;
  // gentler swaps for the sore spots you chose
  for (const kind of pf.easy) for (const part of [exs, post]) {
    for (let i = 0; i < part.length; i++) {
      const opts = GUIDE.easy(kind, idOf(part[i]));
      if (!opts) continue;
      const have = new Set(exs.concat(post).map(idOf));
      const pick = opts.find((id) => !have.has(id) && !skip.has(id));
      if (!pick) { part.splice(i--, 1); continue; }
      const m = DEMO.byId(pick);
      const timed = TIMED.test(m.name);
      part[i] = Object.assign({}, part[i], { name: m.name, alt: '', notes: '', unit: timed ? 'sec' : 'reps', reps: timed ? '20-40' : part[i].reps });
    }
  }
  // a short session keeps the opening lift and the areas you chose; a long one adds more of those areas
  const cap = { 45: 5, 60: 7, 90: 9 }[pf.minutes] || 7;
  if (exs.length > cap) {
    const score = (e, i) => (i === 0 ? -1 : pf.focus.includes(areaOf(e)) ? 0 : 1);
    const keep = new Set(exs.map((e, i) => [e, i]).sort((a, b) => score(a[0], a[1]) - score(b[0], b[1]) || a[1] - b[1]).slice(0, cap).map((x) => x[0]));
    exs = exs.filter((e) => keep.has(e));
  } else if (pf.minutes === 90) {
    const fits = /upper/i.test(d.title) ? ['Chest', 'Arms', 'Shoulders', 'Back'] : /lower/i.test(d.title) ? ['Legs', 'Core'] : GUIDE.muscles;
    const sets = Math.min(...exs.map((e) => +e.sets || 3), 3);
    const avoid = GUIDE.avoid(pf.easy);
    for (const a of pf.focus.filter((x) => fits.includes(x)).concat(fits)) {
      if (exs.length >= cap) break;
      const id = GUIDE.bonus(a).find((x) => !avoid.has(x) && !skip.has(x) && !exs.concat(post).some((e) => idOf(e) === x));
      if (!id) continue;
      const m = DEMO.byId(id);
      const timed = TIMED.test(m.name);
      exs.push({ name: m.name, sets, reps: timed ? '20-40' : '12-15', restSec: 60, unit: timed ? 'sec' : 'reps' });
    }
  }
  const cardio = fitCardio(d.cardio, check);
  const out = Object.assign({}, d, { exercises: exs.concat(post), cardio, heavy: lifts.filter((e) => e.joint).length * 2 > lifts.length });
  if (exs.length !== planned || !cardio !== !d.cardio || (cardio && d.cardio && cardio.minutes !== d.cardio.minutes)) out.durationMin = Math.round((8 + exs.length * 7 + post.length * 3 + (num(cardio && cardio.minutes) || 0)) / 5) * 5;
  return out;
}
function prefSummary() {
  const pf = prefs();
  const easy = GUIDE.easyKinds.filter(([k]) => pf.easy.includes(k)).map(([, l]) => l.toLowerCase());
  return [`${pf.minutes} min`, pf.focus.length ? pf.focus.join(', ') : 'no focus area', easy.length ? `easy on ${easy.join(' and ')}` : '', pf.cardio === 'low' ? 'low-impact cardio' : pf.cardio === 'more' ? 'more cardio' : ''].filter(Boolean).join(' · ');
}
const setPrefs = (patch) => saveProfile({ prefs: Object.assign({}, S.profile && S.profile.prefs, patch) });
function lastGym(date, titles) {
  for (const d of Object.keys(S.days).filter((x) => x <= date).sort().reverse()) {
    const w = S.days[d].workout;
    if (w && w.kind === 'gym' && countSets(w).done && (!titles || titles.includes(w.title))) return { date: d, title: w.title };
  }
  return null;
}
// The next session is the one after the last plan session you did, whatever day it is today.
function suggestedDay(date) {
  const check = checkOf(date);
  const cyc = gymCycle(activePhase(date), check);
  if (!cyc.length) return planDay(date);
  const last = lastGym(date, cyc.map((d) => d.title));
  const i = last ? cyc.findIndex((d) => d.title === last.title) : -1;
  const from = cyc.map((_, k) => cyc[(i + 1 + k) % cyc.length]);
  // On a bad day for the joint, the next session that is mostly about something else comes first.
  return (check === 'bad' && from.find((d) => !d.heavy)) || from[0];
}
// How many gym days to aim for: what the phase asks for, else one for each session in the cycle.
const weekGoal = (date) => { const ph = activePhase(date); return (ph && num(ph.gymDays)) || gymCycle(ph).length; };
/* A plan can name its gym days (in the routine's "Your week"). Then the card for any other day is the walk, or a day off, and the
   gym stays one tap away. `off` marks such a day. A plan without them keeps the next session in front of you every day. */
function dayPlan(date) {
  const wk = LOOKS.trainWeek(); const dow = dowKey(date);
  if (!wk || !wk.gym.length || wk.gym.includes(dow)) return suggestedDay(date);
  const ph = activePhase(date);
  const d = ph && CYCLE_KEYS.map((k) => ph.week[k]).find((x) => x && x.kind === 'walk' && x.cardio);
  const c = d && wk.walk.includes(dow) ? fitCardio(d.cardio, checkOf(date)) : null;
  const next = Array.from({ length: 7 }, (_, i) => addDays(date, i + 1)).find((x) => wk.gym.includes(dowKey(x)));
  return Object.assign(c ? { kind: 'walk', title: `${d.title}${num(c.minutes) ? `, ${c.minutes} min` : ''}`, cardio: c, notes: c.notes } : { kind: 'rest', title: 'Rest day', notes: '' }, { off: true, next });
}
const agoText = (d, t) => { const n = daysBetween(d, t); return n <= 0 ? 'today' : n === 1 ? 'yesterday' : `${n} days ago`; };
function weekGymDays(t) {
  const mon = mondayOf(t);
  return DOW_ORDER.filter((_, i) => { const w = S.days[addDays(mon, i)] && S.days[addDays(mon, i)].workout; return w && countSets(w).done; }).length;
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
/* ---------- what you did before ----------
   One pass over the log, kept until the log changes (every change replaces S.days). Each lift gets its sessions in date
   order with the sets that count and the top set of the day, so "last time" and "new best" are quick lookups. */
const lowerWins = (name) => /assist/i.test(name); // on an assisted machine, less help is the better set
const topKey = (kg, name) => (lowerWins(name) && kg > 0 ? -kg : kg);
// The set that stands for a day: heaviest weight, then most reps; with no weights, the most reps (or seconds).
function topSet(sets, name, onlyDone) {
  let best = null;
  for (let j = 0; j < sets.length; j++) {
    if (onlyDone && !sets[j].done) continue;
    const kg = num(sets[j].kg) || 0; const reps = num(sets[j].reps) || 0;
    if (!kg && !reps) continue;
    if (!best || topKey(kg, name) > topKey(best.kg, name) || (kg === best.kg && reps > best.reps)) best = { kg, reps, j };
  }
  return best;
}
// Is set a better than set b? Weighted and bodyweight sets are not compared with each other.
function beats(a, b, name) {
  if (!a || !b) return false;
  if (lowerWins(name)) return a.kg !== b.kg ? topKey(a.kg, name) > topKey(b.kg, name) : a.reps > b.reps;
  if ((a.kg > 0) !== (b.kg > 0)) return false;
  return a.kg !== b.kg ? a.kg > b.kg : a.reps > b.reps;
}
let IX = null;
let IX_FOR = null;
// A day's lifts, worked out once. Saving replaces only the day you changed, so every other day keeps its workout object and its rows.
const DAY_IX = new WeakMap();
function dayLifts(date, w) {
  const hit = DAY_IX.get(w);
  if (hit && hit.date === date) return hit.rows;
  const rows = [];
  for (const ex of w.exercises) {
    const sets = (ex.sets || []).filter((s) => s.done && (num(s.reps) || num(s.kg)));
    if (!sets.length) continue;
    rows.push([normName(ex.name), { date, name: ex.name, sets, unit: exUnit(ex), feel: w.feel || '', top: topSet(sets, ex.name) }]);
  }
  DAY_IX.set(w, { date, rows });
  return rows;
}
function ix() {
  if (IX && IX_FOR === S.days) return IX;
  const names = new Map();
  for (const d of Object.keys(S.days).sort()) {
    const w = S.days[d] && S.days[d].workout;
    if (!w || !Array.isArray(w.exercises)) continue;
    for (const [k, e] of dayLifts(d, w)) {
      let list = names.get(k);
      if (!list) names.set(k, list = []);
      list.push(e);
    }
  }
  IX = { names }; IX_FOR = S.days;
  return IX;
}
function lastPerformance(name, before) {
  const list = ix().names.get(normName(name));
  if (!list) return null;
  for (let i = list.length - 1; i >= 0; i--) if (list[i].date < before) return list[i];
  return null;
}
// The best set for a lift on days before `date`, and the day it was first reached.
function bestBefore(name, date) {
  let best = null;
  for (const e of ix().names.get(normName(name)) || []) {
    if (e.date >= date) break;
    if (e.top && (!best || beats(e.top, best.set, name))) best = { set: e.top, date: e.date, unit: e.unit };
  }
  return best;
}
// The lifts in a session that beat everything logged on earlier days. The first time a lift is logged sets the mark; it is not a best.
function workoutBests(date, w) {
  const out = [];
  for (const ex of (w && w.exercises) || []) {
    const top = topSet(ex.sets || [], ex.name, true);
    if (!top) continue;
    const prev = bestBefore(ex.name, date);
    if (prev && beats(top, prev.set, ex.name)) out.push({ name: ex.name, top, prev: prev.set, unit: exUnit(ex), key: ex.key });
  }
  return out;
}
const BODYWEIGHT_IDS = new Set(['pushup', 'inclinepush', 'pullup', 'bridge', 'sideplank', 'plank', 'deadbug', 'birddog', 'kneeraise', 'abwheel', 'chintuck', 'doorstretch', 'backext', 'wallpush', 'sitstand', 'wallsit', 'slr', 'quadset', 'sideleg', 'clamshell', 'lowstep', 'balance', 'squeeze', 'softknees']);
// Does this lift take a weight? Bodyweight moves hide the weight stepper unless you add one.
function usesWeight(ex, last) {
  if (ex.weighted || (ex.sets || []).some((s) => num(s.kg) > 0) || (last && last.sets.some((s) => num(s.kg) > 0))) return true;
  const m = moveOf(ex.name);
  return !(m && BODYWEIGHT_IDS.has(m.id));
}
const has = (v) => String(v == null ? '' : v).trim() !== '';
// What a set will log if you tap Log without changing anything: what you typed, else the same as last time, else the plan.
function setNow(ex, j, last) {
  const s = ex.sets[j];
  const prev = j > 0 ? ex.sets[j - 1] : null;
  const lj = last && last.sets[j];
  const ls = last && (lj || last.sets[last.sets.length - 1]);
  const rr = repRange(ex.target && ex.target.reps);
  const kg = has(s.kg) ? String(s.kg) : prev && has(prev.kg) ? String(prev.kg) : ls && num(ls.kg) != null ? String(num(ls.kg)) : '';
  const reps = has(s.reps) ? String(s.reps) : lj && num(lj.reps) ? String(num(lj.reps)) : prev && has(prev.reps) ? String(prev.reps) : ls && num(ls.reps) ? String(num(ls.reps)) : rr ? String(rr.lo) : '';
  return { kg, reps };
}
// Changing one set's weight carries to the sets after it that still had the same weight (or none) and are not logged yet.
function setKg(ex, j, v) {
  const old = String(ex.sets[j].kg == null ? '' : ex.sets[j].kg);
  ex.sets[j].kg = v;
  for (let k = j + 1; k < ex.sets.length; k++) { const t = ex.sets[k]; if (!t.done && String(t.kg == null ? '' : t.kg) === old) t.kg = v; }
}
const xk = (ex, i) => ex.key || 'x' + i;
// The set you are on: the one you tapped, else the first not logged yet (-1 when every set is logged).
function activeSet(ex, i) {
  const p = U.act && U.act[xk(ex, i)];
  if (p != null && ex.sets[p] && !ex.sets[p].done) return p;
  return (ex.sets || []).findIndex((s) => !s.done);
}
// The exercise that is open: the one you chose, else the first with sets left. '' means none.
function openKey(w) {
  const exs = (w && w.exercises) || [];
  if (U.exOpen === '-') return '';
  if (U.exOpen && (exs.some((e, i) => xk(e, i) === U.exOpen) || (w.cardio || []).some((c, k) => 'c' + k === U.exOpen))) return U.exOpen;
  if (w && w.finished) return '';
  const i = exs.findIndex((e) => (e.sets || []).some((s) => !s.done));
  return i < 0 ? '' : xk(exs[i], i);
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
const doneMin = (list) => list.filter((c) => c.done).reduce((a, c) => a + (num(c.minutes) || 0), 0);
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
// One planned exercise, ready to log: the plan's numbers, and the weights from last time.
function planEx(ex, date, deload) {
  const o = {
    key: uid('x'), name: String(ex.name),
    target: { sets: ex.sets, reps: ex.reps, restSec: ex.restSec, unit: ex.unit || (TIMED.test(ex.name) ? 'sec' : 'reps') },
    notes: ex.notes || '', alt: ex.alt || '',
    sets: Array.from({ length: setCount(ex.sets, deload) }, (_, j) => ({ kg: deloadKg(prefillKg(ex.name, j, date), deload), reps: '', done: false })),
  };
  for (const k of ['posture', 'with', 'joint', 'gentle', 'from', 'why']) if (ex[k]) o[k] = ex[k];
  return o;
}
function newWorkout(date, pd) {
  const kind = (pd && pd.kind) || 'gym';
  const deload = pd && kind === 'gym' ? deloadFor(date) : null;
  const w = {
    title: (pd && pd.title) || 'Workout', kind, planned: !!pd,
    phase: pd && pd.phase ? pd.phase.name || '' : '',
    started: new Date().toISOString(), finished: null, notes: '', rpe: null, feel: '',
    warmup: (pd && pd.warmup) || '',
    exercises: ((pd && pd.exercises) || []).filter((ex) => ex && ex.name).map((ex) => planEx(ex, date, deload)),
    cardio: [],
    deload: deload ? deload.kind || 'deload' : '',
  };
  const c = pd && pd.cardio;
  if (c && (c.minutes || c.kind)) w.cardio.push({ kind: c.kind || 'walk', minutes: c.minutes || '', km: '', done: false, notes: c.notes || '', ...(jointOf() ? { plan: true } : {}) });
  else if (kind === 'walk' || kind === 'cardio') w.cardio.push({ kind: kind === 'walk' ? 'walk' : 'incline', minutes: (pd && pd.durationMin) || 40, km: '', done: false, notes: '' });
  return w;
}
// The answer about the joint changed while a session is going: the moves that load it and have no set logged change with it.
function refit(w, date, check) {
  const day = w && w.planned && !w.finished && gymCycle(activePhase(date), check).find((d) => d.title === w.title);
  if (!day) return;
  const id = (e) => normName(e.from || e.name);
  const keep = w.exercises.filter((e) => !e.joint || e.sets.some((s) => s.done));
  const out = [];
  for (const e of day.exercises) {
    const i = keep.findIndex((k) => id(k) === id(e));
    if (i >= 0) out.push(keep.splice(i, 1)[0]);
    else if (e.joint) out.push(planEx(e, date, deloadFor(date)));
  }
  w.exercises = out.concat(keep);
  if (!w.cardio.some((c) => c.plan && c.done)) w.cardio = newWorkout(date, { kind: 'gym', cardio: day.cardio }).cardio.concat(w.cardio.filter((c) => !c.plan));
}
function deloadFor(date) {
  const d = S.plan && Array.isArray(S.plan.deloads) ? S.plan.deloads : [];
  return d.find((x) => x && isYmd(x.start) && isYmd(x.end) && x.start <= date && date <= x.end) || null;
}
function testDayFor(date, ph) {
  const tw = ph && ph.testWeek;
  if (!tw || !isYmd(tw.start) || !isYmd(tw.end) || date < tw.start || date > tw.end) return null;
  const list = tw.days ? Object.values(tw.days).filter(Boolean) : [];
  return list.length ? list.join(' · ') : 'Test week';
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
// One line of advice for this lift, from last time's sets and how that session felt.
// Every set at the top of the range, or "easy" with every set inside it: go up. "Too hard": stay, or step down if reps fell short.
function suggestion(ex, last) {
  if (!last || !ex.target) return null;
  const rr = repRange(ex.target.reps);
  if (!rr) return null;
  const kgs = last.sets.map((s) => num(s.kg)).filter((v) => v > 0);
  if (!kgs.length) return null;
  const need = parseInt(ex.target.sets, 10) || last.sets.length;
  const full = last.sets.length >= need;
  const step = progressionStep(ex.name);
  const top = Math.max(...kgs);
  if (last.feel === 'hard') {
    if (last.sets.some((s) => num(s.reps) < rr.lo)) {
      if (step === 'pin') return { text: 'Go down one pin', tone: 'warn' };
      const kg = Math.max(0, r1(top - step));
      return { text: `Go lighter: ${kg} kg`, kg, tone: 'warn' };
    }
    return { text: 'Same weight again', tone: 'warn' };
  }
  if (full && (last.sets.every((s) => num(s.reps) >= rr.hi) || (last.feel === 'easy' && last.sets.every((s) => num(s.reps) >= rr.lo)))) {
    if (step === 'pin') return { text: 'Go up one pin', tone: 'good' };
    const kg = r1(top + step);
    return { text: `Try ${kg} kg`, kg, tone: 'good' };
  }
  return null;
}
// What a plan for one person can add: whose plan it is, the tabs at the bottom, the figure in the demos, a partner, a joint to look after, moves to leave out.
const PLAN_EXTRAS = ['own', 'tabs', 'figure', 'studio', 'prefs', 'fitNote', 'partner', 'joint', 'avoid'];
// The plan thread's app-plan.json (training and meals in one file): only the training half is used here.
function planFromAppPlan(j) {
  if (!j || !j.training || !Array.isArray(j.training.phases)) return null;
  const t = j.training;
  return {
    title: t.title || 'Training plan', notes: t.notes || '', source: j.source || '', generated: j.generated || '',
    phases: t.phases, deloads: Array.isArray(t.deloads) ? t.deloads : [], goal: j.goal || null,
    ...Object.fromEntries(PLAN_EXTRAS.filter((k) => t[k] != null).map((k) => [k, t[k]])),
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
  for (const d of ph ? gymCycle(ph) : []) {
    for (const ex of d.exercises || []) {
      if (!ex || !ex.name || seen.has(normName(ex.name))) continue;
      seen.add(normName(ex.name));
      out.push(Object.assign({ day: d.title }, ex));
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
    for (const c of w.cardio || []) if (c.done) rows.push([d, w.title, cardioName(c), '', '', '', c.minutes, c.km, w.rpe || '', '']);
    if (w.notes) rows.push([d, w.title, '', '', '', '', '', '', w.rpe || '', w.notes]);
  }
  return [head.join(','), ...rows.map((r) => r.map(csvCell).join(','))].join('\n');
}
function mergeImport(data) {
  let days = 0; const fresh = !inUse();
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
  if ((!S.plan || (fresh && ownerOf(data.plan))) && data.plan && Array.isArray(data.plan.phases)) { savePlan(data.plan); plan = true; }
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
const TABS = [['today', 'Today'], ['train', 'Train'], ['looks', 'Looks'], ['progress', 'Progress'], ['you', 'You']];
// A plan made for one person can choose the tabs and their order, and the first one opens first. The routine and the food only have a
// tab in such a plan. Progress has no place at the bottom then: it opens from You.
const TAB_NAMES = Object.assign(Object.fromEntries(TABS), { care: 'Routine', food: 'Food' });
const isTab = (k) => typeof k === 'string' && typeof TAB_NAMES[k] === 'string';
function tabs() {
  const own = planOf('tabs');
  const keys = Array.isArray(own) ? own.filter((k, i) => isTab(k) && own.indexOf(k) === i).slice(0, 5) : [];
  return keys.length > 2 && keys.includes('you') ? keys.map((k) => [k, TAB_NAMES[k]]) : TABS;
}
const hasTab = (k) => tabs().some((t) => t[0] === k);
const tabNow = () => (hasTab(U.tab) || U.tab === 'progress' ? U.tab : tabs()[0][0]);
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
const fmtTarget = (ex) => (ex && ex.reps ? `${ex.sets || 3} × ${ex.reps}${ex.unit === 'sec' ? ' s' : ''}${ex.restSec ? ` · rest ${ex.restSec} s` : ''}` : '');
const moveOf = (name) => DEMO.find(name);
function thumbOf(move, size) {
  // The drawing is filled in after the render pass (fillThumbs), so a re-render never parses or compares it again.
  return move ? html`<span class="thumb${size === 'sm' ? ' sm' : ''}" data-thumb="${move.id}|${planOf('figure') || ''}"></span>` : html`<span class="thumb none${size === 'sm' ? ' sm' : ''}">${icon('dumbbell')}</span>`;
}
const cardioMove = (c) => DEMO.forCardio(c && c.kind, c && c.notes);

function view() {
  if (S.privateView) {
    return html`<main data-key="private"><header class="topbar"><h1 class="screen-title">Kasrat</h1></header>
      <div class="note">${icon('info')}<div class="grow">This tracker is private. Only its owner can see and log sessions.</div></div></main>`;
  }
  const screens = { today: viewToday, train: viewTrain, looks: LOOKS.view, care: LOOKS.careTab, food: FOOD.view, progress: viewProgress, you: viewYou };
  return html`${screens[tabNow()]()}${tabbar()}${sheetView()}${restView()}${toastView()}`;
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
  const cur = hasTab(tabNow()) ? tabNow() : 'you';
  return html`<nav class="tabbar" aria-label="Sections"><div class="tabbar-inner">${tabs().map(([k, l]) => html`<a class="tab" href="#${k}" data-act="tab" data-tab="${k}"${attr(cur === k, 'aria-current="page"')}>${icon(k)}<span>${l}</span></a>`)}</div></nav>`;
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
  const wk = weekNumber(t);
  return html`<main data-key="today">
  ${topbar('Today', fmtLong(t) + (wk ? ` · Week ${wk}` : ''))}
  ${banners()}
  ${sessionCard(t, dayPlan(t), day.workout, true)}
  ${LOOKS.todayCard()}
  ${gettingStarted()}
  ${weekBlock(t)}
  </main>`;
}
function weekBlock(t) {
  const a = weekStats(mondayOf(t));
  const streak = weekStreak(t);
  return html`<h2 class="sec-h"><span>This week</span><span class="meta-r">${a.gym} of ${a.planned || 3} gym days</span></h2>
  ${weekStrip(t)}
  ${streak ? html`<p class="small muted mt8 px4">${plural(streak, 'week')} in a row with every gym day done.</p>` : ''}`;
}
// What a new lifter does first, in one card: fit the plan to you, then the phase's short checklist.
const needsFit = () => phases().length > 0 && !planOf('own') && !(S.profile && S.profile.prefs && S.profile.prefs.seen);
const startOpen = () => (U.startOpen == null ? needsFit() : U.startOpen);
function gettingStarted() {
  const ph = activePhase(today());
  const list = ph && Array.isArray(ph.checklist) ? ph.checklist : [];
  const done = (S.profile && S.profile.checklists && ph && S.profile.checklists[ph.name]) || [];
  const n = list.filter((_, i) => done.includes(i)).length;
  const ask = needsFit();
  if (!ask && n >= list.length && U.startOpen !== true) return '';
  const open = startOpen();
  return html`<div class="group started mt12" data-key="started">
    <button type="button" class="row" data-act="toggleStart" aria-expanded="${open ? 'true' : 'false'}"><span class="grow"><span class="title">Getting started</span><span class="meta">${list.length ? `${ph.name} · ${n} of ${list.length} done` : 'Make the plan fit you'}</span></span>${icon(open ? 'up' : 'down')}</button>
    ${open ? html`<div class="started-body">
      ${ask ? html`<div class="started-ask stack"><p class="small"><b>Make the plan fit you.</b> Suggested for you: 60 minute sessions, chest, arms and back first, and gentle cardio.</p><div class="row-flex"><button type="button" class="btn sm primary" data-act="useSuggested">Use this</button><button type="button" class="btn sm" data-act="openSetup">Change it</button><button type="button" class="btn sm" data-act="dismissSetup">Not now</button></div></div>` : ''}
      ${list.map((item, i) => { const on = done.includes(i); return html`<button type="button" class="row" data-act="toggleCheck" data-i="${i}" aria-pressed="${on ? 'true' : 'false'}" data-key="ck-${i}"><span class="tick${on ? ' on' : ''}">${icon('check')}</span><span class="grow${on ? ' struck' : ''}">${item}</span></button>`; })}
    </div>` : ''}
  </div>`;
}
// The planned exercises as rows with their demo thumbnail; tapping one opens the demo.
// The posture exercises come last in a session, under their own small heading.
const postureHead = (exs, i) => (exs[i].posture && !(i && exs[i - 1].posture) ? html`<h4 class="sub-h post-h">For your posture</h4>` : '');
// Under an exercise: what a gentle version stands in for, and what your partner does when it is not the same move.
// Inside an open exercise (`full`) it also says how to share one that is the same.
const onMachine = (name) => { const m = moveOf(name); return !!m && /machine|cable|station|pec deck/i.test(m.kit || ''); };
function asideOf(ex, full) {
  const p = partnerOf();
  const same = ex.with === 'same';
  const duo = p && ex.with && (!same || full) ? html`<span class="mate-l${same ? ' same' : ''}">${same ? html`${icon('pair')}${onMachine(ex.name) ? 'Take turns with' : 'Together with'} ${p.name}` : `${p.name}: ${lowFirst(ex.with)}`}</span>` : '';
  return html`${ex.from ? html`<span class="meta held">Instead of ${lowFirst(ex.from)}${ex.why === 'wait' ? ', until your physio says yes' : ', for today'}</span>` : ''}${duo}`;
}
function planRows(pd, date) {
  const exs = (pd && pd.exercises) || [];
  const lighter = pd && pd.kind === 'gym' ? deloadFor(date) : null;
  const rows = exs.map((ex, i) => {
    const m = moveOf(ex.name);
    return html`${postureHead(exs, i)}<button type="button" class="row" data-act="openDemo" data-name="${ex.name}" data-key="pr-${date}-${i}">${thumbOf(m, 'sm')}<span class="grow"><span class="title">${ex.name}</span><span class="meta">${fmtTarget(lighter ? Object.assign({}, ex, { sets: setCount(ex.sets, lighter) }) : ex)}</span>${asideOf(ex)}</span>${icon('right')}</button>`;
  });
  const c = pd && pd.cardio;
  if (c && (c.minutes || c.kind)) {
    const m = cardioMove(c);
    rows.push(html`<button type="button" class="row" data-act="openDemo" data-id="${m ? m.id : ''}" data-name="${CARDIO_NAME[c.kind] || 'Cardio'}" data-key="pr-${date}-c"${attr(!m, 'disabled')}>${thumbOf(m, 'sm')}<span class="grow"><span class="title">${c.kind === 'cardio' ? 'Cardio' : CARDIO_NAME[c.kind] || 'Cardio'}${c.minutes ? `, ${c.minutes} min` : ''}</span><span class="meta">${c.notes || ''}</span></span>${m ? icon('right') : ''}</button>`);
  }
  return rows.length ? html`<div class="plan-list">${rows}</div>` : '';
}
// "Chest · Back · Arms": the muscle areas a list of exercises works, in the order they first appear.
function focusOf(exs) {
  const seen = [];
  const main = (exs || []).filter((ex) => !ex.joint);
  for (const ex of main.length * 2 > (exs || []).length ? main : exs || []) {
    const m = ex.posture ? null : moveOf(ex.name);
    const a = m && GUIDE.area(m);
    if (GUIDE.muscles.includes(a) && !seen.includes(a)) seen.push(a);
  }
  return seen.slice(0, 4).join(' · ');
}
// The card for one day. On Today it stays short and keeps the exercise list behind a link; on Train it shows the list.
function sessionCard(date, pd, w, compact) {
  if (!pd && !w) {
    return html`<div class="session"><h2>Open day</h2>
      <p class="meta">No plan is loaded. Build a workout from the exercise list, or load your plan from the You tab.</p>
      <div class="actions"><button type="button" class="btn primary" data-act="openBuild" data-date="${date}">Build my own workout</button><button type="button" class="btn" data-act="openWalk" data-date="${date}">Log a walk</button></div></div>`;
  }
  const kind = (w && w.kind) || (pd && pd.kind) || 'gym';
  const title = (w && w.title) || (pd && pd.title) || 'Session';
  const deload = kind === 'gym' ? deloadFor(date) : null;
  const test = pd ? testDayFor(date, pd.phase) : null;
  const block = pd && pd.cardio ? cardioBlockFor(date, pd.cardio) : null;
  const finished = !!(w && w.finished);
  let status = '';
  let actions;
  let nextTime = '';
  if (!w) {
    if (pd && pd.off) {
      const nx = pd.next && suggestedDay(date);
      status = pd.notes || 'Rest and recover. An easy walk is a bonus.';
      if (nx && nx.title) nextTime = `Next gym day: ${fmtDate(pd.next, { weekday: 'long' })}, ${nx.title}`;
      actions = html`<button type="button" class="btn primary" data-act="openWalk" data-date="${date}" data-min="${(pd.cardio && pd.cardio.minutes) || ''}">Log ${kind === 'rest' ? 'a' : 'the'} walk</button><button type="button" class="btn" data-act="openPick" data-date="${date}">Go to the gym</button>`;
    } else if (kind === 'rest') {
      status = (pd && pd.notes) || 'Rest and recover. An easy walk is a bonus.';
      actions = html`<button type="button" class="btn" data-act="openWalk" data-date="${date}">Log a walk</button><button type="button" class="btn" data-act="openPick" data-date="${date}">Choose a workout</button>`;
    } else {
      const exs = (pd && pd.exercises) || [];
      const last = lastGym(date);
      const post = exs.filter((e) => e.posture).length;
      status = [exs.length ? `${plural(exs.length - post, 'exercise')}${post ? ` + ${post} for posture` : ''}` : '', pd.durationMin ? `about ${pd.durationMin} min` : '', last && !compact ? `last gym day ${agoText(last.date, date)}` : ''].filter(Boolean).join(' · ');
      actions = html`<button type="button" class="btn primary" data-act="startSession" data-date="${date}">Start session</button><button type="button" class="btn" data-act="openPick" data-date="${date}">Change workout</button>`;
    }
  } else {
    const cs = countSets(w);
    if (!finished) {
      status = cs.all ? `In progress · ${cs.done} of ${cs.all} sets done` : 'In progress';
      actions = html`<button type="button" class="btn primary" data-act="goTrain" data-date="${date}">Continue</button>`;
    } else {
      const mins = durationMin(w);
      status = [cs.done ? plural(cs.done, 'set') : '', doneBlocks(w), mins ? `${mins} min` : ''].filter(Boolean).join(' · ');
      actions = html`<button type="button" class="btn" data-act="goTrain" data-date="${date}">View session</button>`;
      const nx = suggestedDay(date);
      if (nx && nx.title && (nx.exercises || []).length) nextTime = `Next time: ${nx.title}`;
    }
  }
  const focus = kind === 'rest' ? '' : focusOf(w ? w.exercises : pd && pd.exercises);
  const mate = kind === 'gym' && !finished ? partnerOf() : null;
  const shared = mate ? ((w || pd).exercises || []).filter((e) => e.with === 'same').length : 0;
  const list = !w && pd && kind !== 'rest' && !pd.off ? planRows(pd, date) : '';
  return html`<div class="session">
    <h2>${title}</h2>
    ${focus ? html`<p class="focus">${focus}</p>` : ''}
    ${finished || status ? html`<p class="meta">${finished ? html`<span class="ok-line">${icon('check')}Done</span>${status ? ' · ' : ''}` : ''}${status}</p>` : ''}
    ${deload || test ? html`<div class="row-flex">${deload ? html`<span class="tag warn">${deload.name || (deload.kind === 'taper' ? 'Taper week' : 'Lighter week')}</span>` : ''}${test ? html`<span class="tag warn">Test week</span>` : ''}</div>` : ''}
    ${nextTime ? html`<p class="meta">${nextTime}</p>` : ''}
    ${!compact && test && typeof test === 'string' && test !== 'Test week' ? html`<p class="meta">Tests this week: ${test}</p>` : ''}
    ${!compact && deload && !w ? html`<p class="meta">${deload.say || (deload.kind === 'taper' ? 'Half the sets at your usual weights. The app halves the sets for you.' : 'Half the sets, about 10% lighter. The app sets this up for you.')}</p>` : ''}
    ${!compact && block ? html`<p class="meta">This block: ${block}</p>` : ''}
    ${mate && shared ? html`<button type="button" class="btn-link more" data-act="openPair" data-id="${title}" data-date="${date}">${icon('pair')}With ${mate.name}, ${shared} moves the same${icon('right')}</button>` : ''}
    ${!w && (kind === 'gym' || (pd && pd.off)) && date === today() ? jointAsk(date) : ''}
    <div class="actions">${actions}</div>
    ${list && compact ? html`<button type="button" class="btn-link more" data-act="toggleList" aria-expanded="${U.todayList ? 'true' : 'false'}">${U.todayList ? 'Hide the exercises' : 'See the exercises'}${icon(U.todayList ? 'up' : 'down')}</button>` : ''}
    ${list && (!compact || U.todayList) ? list : ''}
  </div>`;
}
/* ---------- the joint you look after: one question a day, and a page with the rules ---------- */
function jointAsk(date, bare) {
  const j = jointOf();
  if (!j) return '';
  const v = checkOf(date);
  const o = j.options.find((x) => x.k === v);
  return html`<div class="jc" data-key="jc"><div class="jc-q" id="jc-q">${j.ask}</div>
    <div class="seg" role="group" aria-labelledby="jc-q">${j.options.map((x) => html`<button type="button" data-act="setCheck" data-v="${x.k}" data-date="${date}" aria-pressed="${v === x.k ? 'true' : 'false'}">${x.label}</button>`)}</div>
    <p class="jc-a">${o ? o.line : j.hint}${bare ? '' : html` <button type="button" class="jc-more" data-act="openJoint">${j.more}</button>`}</p></div>`;
}
const jointDays = (t, n) => Array.from({ length: n }, (_, i) => addDays(t, i - n + 1));
// One dot a day, oldest first. The word under the row says the same thing, so nothing hangs on the colour.
function jointDots(t, n) {
  const j = jointOf();
  const days = jointDays(t, n);
  const count = (k) => days.filter((d) => checkOf(d) === k).length;
  const say = j.options.filter((x) => count(x.k)).map((x) => `${x.label} ${plural(count(x.k), 'day')}`).join(' · ');
  return html`<div class="jd" role="img" aria-label="Last ${n} days. ${say || 'No answers yet'}">${days.map((d) => html`<i class="${checkOf(d)}"></i>`)}</div>
    <div class="spread tiny faint"><span>${fmtShort(days[0])}</span><span>${say || 'No answers yet'}</span><span>Today</span></div>`;
}
function jointSheet() {
  const j = jointOf();
  if (!j) return '';
  const list = (r) => html`<h4 class="sub-h">${r.h}</h4><div class="group pad"><ul class="dolist ${r.tone || ''}">${r.items.map((x) => html`<li>${icon(r.tone === 'good' ? 'check' : r.tone === 'bad' ? 'close' : 'right')}<span>${x}</span></li>`)}</ul></div>`;
  return html`<div class="group pad stack">${jointAsk(today(), true)}${jointDots(today(), 14)}</div>
  <h4 class="sub-h">${j.clearTitle}</h4>
  <div class="group">${j.clear.map((c) => { const on = cleared(c.id); return html`<button type="button" class="row" data-act="toggleClear" data-id="${c.id}" aria-pressed="${on ? 'true' : 'false'}" data-key="cl-${c.id}"><span class="tick${on ? ' on' : ''}">${icon('check')}</span><span class="grow"><span class="title">${c.title}</span><span class="meta">${c.text}</span></span></button>`; })}</div>
  ${j.lists.map(list)}
  <div class="note bad">${icon('alert')}<div class="grow"><b>${j.stop.h}</b> ${j.stop.t}</div></div>`;
}
/* ---------- side by side: your session next to your partner's ---------- */
function swapSheet(sh) {
  const mine = ownerOf(S.plan); const who = sh.own ? `for ${sh.own}` : mine ? `for someone other than ${mine}` : 'for someone else';
  return html`<div class="note warn">${icon('info')}<div class="grow">${sh.backup ? `This backup was made ${who}. Adding it here would mix two people’s sessions, so nothing was loaded.` : `This file was made ${who}. Loading it would replace your training plan${sh.looks && S.mode === 'local' ? ' and your looks plan' : ''} here. Your logged sessions would stay.`}</div></div>`;
}
const swapFoot = (sh) => (sh.backup ? html`<button type="button" class="btn primary block" data-act="closeSheet">OK</button>` : html`<div class="actions two"><button type="button" class="btn" data-act="swapYes">Replace mine</button><button type="button" class="btn primary" data-act="closeSheet">Keep my plan</button></div>`);
function pairSheet(sh) {
  const p = partnerOf();
  const w = (S.days[sh.date] || {}).workout;
  const day = w && !w.finished && w.title === sh.id ? w : gymCycle(activePhase(sh.date), checkOf(sh.date)).find((d) => d.title === sh.id);
  if (!p || !day) return '';
  const pic = (name, who) => { const m = moveOf(name); return m ? html`<span class="thumb" data-thumb="${m.id}|${who}"></span>` : html`<span class="thumb none">${icon('dumbbell')}</span>`; };
  const me = planOf('figure') || '';
  const row = (ex, i) => (ex.with === 'same'
    ? html`<button type="button" class="mate same" data-act="openDemo" data-name="${ex.name}" data-key="du-${i}">${pic(ex.name, me)}<span class="mate-m"><b>${ex.name}</b><span>${onMachine(ex.name) ? 'Take turns' : 'Together'}</span></span>${pic(ex.name, p.figure || '')}</button>`
    : html`<button type="button" class="mate" data-act="openDemo" data-name="${ex.name}" data-key="du-${i}">${pic(ex.name, me)}<span class="mate-m two"><b>${ex.name}</b><b>${ex.with}</b></span>${pic(ex.with, p.figure || '')}</button>`);
  const c = Array.isArray(day.cardio) ? day.cardio.find((x) => x.plan) : day.cardio;
  return html`<p class="small muted">${p.how}</p>
  <div class="group"><div class="mate-h"><span>You</span><span>${p.name}</span></div>${(day.exercises || []).filter((ex) => ex.with).map(row)}</div>
  ${c && p.cardio ? html`<p class="small muted px4">${p.cardio}</p>` : ''}
  <div class="group"><button type="button" class="row" data-act="openPick" data-date="${sh.date}">${icon('swap')}<span class="grow"><span class="title">${p.other}</span><span class="meta">Choose the same one</span></span>${icon('right')}</button></div>`;
}
// Which days you trained this week; you choose the days, so nothing here is planned in advance.
function weekStrip(t) {
  const mon = mondayOf(t); const wk = LOOKS.trainWeek(); const plan = wk ? wk.gym : [];
  return html`<div class="week">${DOW_ORDER.map((k, i) => {
    const date = addDays(mon, i);
    const w = S.days[date] && S.days[date].workout;
    const mark = dayMark(date);
    const done = !!mark;
    return html`<button type="button" class="wday" data-act="jumpDay" data-date="${date}" data-kind="${mark || 'rest'}" data-today="${date === t ? 1 : 0}" data-done="${done ? 1 : 0}" data-plan="${!done && date >= t && plan.includes(k) ? 'gym' : ''}" aria-label="${DOW_SHORT[k]}${!done && date >= t && plan.includes(k) ? ': gym day' : ''}${done ? ': ' + (w.title || 'Workout') + ', done' : ''}"><b>${DOW_SHORT[k]}</b><span class="k">${done ? icon('check') : ''}</span></button>`;
  })}</div>`;
}

/* ---------- Train ---------- */
function viewTrain() {
  const views = [['today', 'Session'], ['week', 'Plan'], ['moves', 'Moves']];
  const sub = U.trainView === 'today' ? fmtLong(U.date) : U.trainView === 'moves' ? 'How to do each exercise' : (S.plan && S.plan.title) || 'Your plan';
  return html`<main data-key="train">
  ${topbar('Train', sub)}
  <div class="seg" role="group" aria-label="Train view">${views.map(([k, l]) => html`<button type="button" data-act="trainView" data-v="${k}" aria-pressed="${U.trainView === k ? 'true' : 'false'}">${l}</button>`)}</div>
  ${U.trainView === 'today' ? trainSession() : U.trainView === 'moves' ? viewMoves() : trainPlan()}
  </main>`;
}
function trainSession() {
  const d = U.date;
  const day = S.days[d] || {};
  const w = day.workout;
  const pd = dayPlan(d);
  if (!w) {
    return html`<div class="mt12">${datePager()}</div>${sessionCard(d, pd, null)}
    ${pd && pd.warmup ? html`<p class="small muted mt12 px4">Warm-up: ${pd.warmup}</p>` : ''}
    ${pd && pd.notes && pd.kind !== 'rest' && !pd.off ? html`<p class="small muted mt8 px4">${pd.notes}</p>` : ''}
    ${hasTab('today') ? '' : [gettingStarted(), weekBlock(today())]}`;
  }
  const cs = countSets(w);
  const open = openKey(w);
  const exs = w.exercises || [];
  return html`<div class="mt12">${datePager()}</div>
  ${w.finished ? finishCard(w, d, cs) : html`<div class="group pad stack work-head" data-key="head">
    <div class="spread"><div class="tb-title"><div class="ex-name">${w.title || 'Workout'}</div><div class="small muted">${sessionLine(w, cs)}</div></div>
    <button type="button" class="btn sm primary" data-act="finishSession">Finish</button></div>
    ${cs.all ? html`<div class="meter" aria-hidden="true"><span style="transform:scaleX(${(cs.done / cs.all).toFixed(3)})"></span></div>` : ''}
    ${w.deload ? html`<div class="note warn">${icon('info')}<div class="grow">${(deloadFor(d) || {}).say || (w.deload === 'taper' ? 'Taper week: half the sets at your usual weights.' : 'Lighter week: half the sets, about 10% less weight.')}</div></div>` : ''}
    ${w.warmup && !cs.done ? html`<p class="small muted">Warm-up: ${w.warmup}</p>` : ''}
    ${jointLine(d, w)}
  </div>`}
  ${[false, true].map((post) => { const part = exs.map((ex, i) => [ex, i]).filter(([ex]) => !!ex.posture === post); return part.length ? html`${post ? html`<h2 class="sec-h"><span>Posture</span></h2>` : ''}<div class="stack${post ? '' : ' mt12'}">${part.map(([ex, i]) => exCard(ex, i, d, open))}</div>` : ''; })}
  ${[['Cardio', false], ['The Studio', true]].map(([h, st]) => ((w.cardio || []).some((c) => isStudio(c) === st) ? html`<h2 class="sec-h"><span>${h}</span></h2><div class="stack">${w.cardio.map((c, k) => (isStudio(c) === st ? cardioCard(c, k, d, open) : ''))}</div>` : ''))}
  <div class="row-flex mt12">${exs.length ? '' : html`<button type="button" class="btn soft" data-act="openPick" data-date="${d}">${icon('plus')}Gym session</button>`}<button type="button" class="btn soft" data-act="openExPick" data-mode="add">${icon('plus')}Exercise</button><button type="button" class="btn soft" data-act="addCardio">${icon('plus')}Cardio</button>${hasStudio() ? html`<button type="button" class="btn soft" data-act="openStudio" data-date="${d}">${icon('plus')}Studio</button>` : ''}</div>
  <div class="mt16">${U.confirm === 'delSession'
    ? html`<div class="note bad">${icon('alert')}<div class="grow stack"><span>Delete this session and all its sets?</span><div class="row-flex"><button type="button" class="btn danger sm" data-act="deleteSession">Delete</button><button type="button" class="btn sm" data-act="cancelConfirm">Keep it</button></div></div></div>`
    : html`<button type="button" class="btn-link danger-link" data-act="askConfirm" data-what="delSession">Delete session</button>`}</div>`;
}
// While a session is going, the answer about the joint stays in view; tapping it opens the page where you can change it.
function jointLine(date, w) {
  const j = jointOf();
  if (!j || w.kind !== 'gym' || date !== today()) return '';
  const o = j.options.find((x) => x.k === checkOf(date));
  return html`<button type="button" class="note-line jl ${o ? o.k : ''}" data-act="openJoint">${icon('joint')}<span>${o ? html`<b>${j.name}: ${lowFirst(o.label)}.</b> ${o.line}` : j.ask}</span>${icon('right')}</button>`;
}
function sessionLine(w, cs) {
  const [cardio, studio] = splitCardio(w);
  const of = (list, what) => `${list.filter((c) => c.done).length} of ${what}`;
  const out = [cs.all ? `${cs.done} of ${cs.all} sets done` : ''];
  if (cardio.length) out.push(cs.all ? of(cardio, `${cardio.length} cardio`) : `${of(cardio, plural(cardio.length, 'cardio block'))} done`);
  if (studio.length) out.push(of(studio, plural(studio.length, 'Studio class', 'Studio classes')) + (cs.all ? '' : ' done'));
  return out.filter(Boolean).join(' · ') || 'Add an exercise or some cardio';
}
const FEELS = [['easy', 'Easy'], ['good', 'Good'], ['hard', 'Too hard']];
const FEEL_HINT = { easy: 'Next time the app suggests a little more weight where you finished every set.', good: 'Good. Keep going the same way.', hard: 'Next time the app keeps the weight, or suggests less if reps fell short.' };
// "16 kg × 8", "12 reps", "40 s": a set as a person says it.
function fmtBest(t, unit) {
  if (t.kg > 0) return unit === 'sec' ? `${r1(t.kg)} kg, ${t.reps} s` : `${r1(t.kg)} kg × ${t.reps}`;
  return unit === 'sec' ? `${t.reps} s` : `${t.reps} reps`;
}
// A finished session reads as one card: what you did, what beat your past, how it felt. It stays here when you come back.
function finishCard(w, date, cs) {
  const bests = workoutBests(date, w);
  const mins = durationMin(w);
  const line = [cs.done ? plural(cs.done, 'set') : '', cs.vol ? `${n0(cs.vol)} kg lifted` : '', mins ? `${mins} min` : '', doneBlocks(w)].filter(Boolean).join(' · ');
  return html`<section class="session done-card${U.celebrate === date ? ' fresh' : ''}" data-key="done" aria-labelledby="done-h">
    <h2 id="done-h"><span class="done-mark">${icon('check')}</span>Workout done</h2>
    <p class="meta">${w.title || 'Workout'}${line ? ` · ${line}` : ''}</p>
    <div class="session-body">
    ${bests.length ? html`<div class="bests-box"><div class="sub-h">${bests.length === 1 ? 'New best' : `${bests.length} new bests`}</div>
      <ul class="bests">${bests.map((b) => html`<li><span class="grow">${b.name}</span><b>${fmtBest(b.top, b.unit)}</b><span class="was">was ${fmtBest(b.prev, b.unit)}</span></li>`)}</ul></div>` : ''}
    <div><div class="small muted mb8" id="feel-h">How did it feel?</div>
      <div class="seg" role="group" aria-labelledby="feel-h">${FEELS.map(([k, l]) => html`<button type="button" data-act="setFeel" data-v="${k}" aria-pressed="${w.feel === k ? 'true' : 'false'}">${l}</button>`)}</div>
      ${w.feel ? html`<p class="tiny faint mt8">${FEEL_HINT[w.feel]}</p>` : ''}</div>
    <label class="field"><span>Notes</span><textarea id="wo-notes" rows="2" data-change="woNotes" placeholder="Anything sore? What felt easy?">${w.notes || ''}</textarea></label>
    <div class="actions"><button type="button" class="btn" data-act="reopenSession">Reopen to add more</button></div>
    </div>
  </section>`;
}
const machineNote = (name) => (S.profile && S.profile.machineNotes && S.profile.machineNotes[normName(name)]) || '';
const kgStep = (ex) => { const s = progressionStep(ex.name); return s === 'pin' ? 5 : s; };
function exCard(ex, i, date, open) {
  const key = xk(ex, i);
  const isOpen = open === key;
  const unit = exUnit(ex);
  const tg = ex.target || {};
  const sets = ex.sets || [];
  const done = sets.filter((s) => s.done).length;
  const complete = sets.length > 0 && done === sets.length;
  const light = ((S.days[date] || {}).workout || {}).deload;
  const targetTxt = tg.reps ? `${tg.sets ? setCount(tg.sets, light) : sets.length} × ${tg.reps}${unit === 'sec' ? ' s' : ''}${tg.restSec ? ` · rest ${tg.restSec} s` : ''}` : '';
  const m = moveOf(ex.name);
  return html`<article class="ex${isOpen ? ' is-open' : ''}${complete ? ' is-done' : ''}" data-key="${key}">
    <div class="ex-head">
      ${m ? html`<button type="button" class="thumb-btn" data-act="openDemo" data-name="${ex.name}" data-i="${i}" aria-label="How to do ${ex.name}">${thumbOf(m, 'sm')}<span class="play-dot">${icon('play')}</span></button>` : thumbOf(null, 'sm')}
      <button type="button" class="ex-toggle" data-act="exOpen" data-key="${key}" aria-expanded="${isOpen ? 'true' : 'false'}">
        <span class="tb-title"><span class="ex-name">${ex.name}</span>${targetTxt ? html`<span class="ex-target">${targetTxt}</span>` : ''}</span>
        <span class="ex-prog${complete ? ' ok' : ''}">${complete ? icon('check') : ''}${done}/${sets.length}<span class="vh"> sets done</span></span>
        ${icon('down')}
      </button>
      <button type="button" class="icon-btn" data-act="exMenu" data-i="${i}" aria-label="Options for ${ex.name}">${icon('more')}</button>
    </div>
    ${isOpen ? exBody(ex, i, date, key) : ''}
  </article>`;
}
function suggTag(sg, i) {
  const cls = `tag ${sg.tone || ''}`;
  if (sg.kg == null) return html`<span class="${cls}">${sg.text}</span>`;
  return html`<button type="button" class="${cls}" data-act="applySugg" data-i="${i}" data-kg="${sg.kg}" aria-label="${sg.text}. Tap to use ${sg.kg} kg for the sets left">${sg.text}</button>`;
}
function exBody(ex, i, date, key) {
  const last = lastPerformance(ex.name, date);
  const unit = exUnit(ex);
  const sets = ex.sets || [];
  const act = activeSet(ex, i);
  const m = moveOf(ex.name);
  const sg = suggestion(ex, last);
  const note = machineNote(ex.name);
  const withKg = usesWeight(ex, last);
  const hold = U.hold && U.hold.key === key ? U.hold : null;
  const pb = workoutBests(date, { exercises: [ex] })[0];
  const pbJ = pb ? pb.top.j : -1;
  return html`<div class="ex-body">
    ${m && !sets.some((s) => s.done) ? html`<div class="ex-tip">Form: ${m.cues[0]}</div>` : ''}
    ${last ? html`<div class="ex-last"><span>Last time (${fmtShort(last.date)}): ${last.sets.map((s) => fmtSet(s, unit)).join(', ')}</span>${sg ? suggTag(sg, i) : ''}</div>` : html`<div class="ex-last">First time: ${withKg ? 'pick a weight that leaves 2 reps in the tank.' : unit === 'sec' ? 'stop while your form is still good.' : 'stop while you could still do 2 more.'}</div>`}
    ${ex.notes ? html`<div class="ex-notes">${ex.notes}</div>` : ''}
    ${ex.from || ex.with ? html`<div class="ex-aside">${asideOf(ex, true)}</div>` : ''}
    ${U.editNote === key
    ? html`<form class="note-form" data-submit="saveNote" data-name="${ex.name}"><label class="field"><span>Your settings for ${ex.name}</span><input id="mn-input" name="note" type="text" maxlength="80" autocomplete="off" value="${note}" placeholder="Seat 4, back pad 3"></label><div class="row-flex"><button type="submit" class="btn sm primary">Save</button><button type="button" class="btn sm" data-act="cancelNote">Cancel</button></div></form>`
    : note ? html`<button type="button" class="note-line" data-act="editNote" data-key="${key}" aria-label="Your settings: ${note}. Tap to change">${icon('sliders')}<span>${note}</span></button>` : ''}
    <div class="sets">${sets.map((s, j) => (j === act ? setPanel(ex, i, j, last, withKg, hold) : setRow(ex, i, j, last, withKg, unit, j === pbJ)))}</div>
    <div class="ex-foot"><button type="button" class="btn-link" data-act="addSet" data-i="${i}">Add set</button>${sets.length > 1 ? html`<button type="button" class="btn-link" data-act="removeSet" data-i="${i}">Remove last set</button>` : ''}${!note && U.editNote !== key ? html`<button type="button" class="btn-link" data-act="editNote" data-key="${key}">Machine settings</button>` : ''}${!withKg ? html`<button type="button" class="btn-link" data-act="exWeighted" data-i="${i}">Add weight</button>` : ''}</div>
  </div>`;
}
function setRow(ex, i, j, last, withKg, unit, isBest) {
  const s = ex.sets[j];
  if (s.done) {
    const txt = fmtBest({ kg: num(s.kg) || 0, reps: num(s.reps) || 0 }, unit);
    return html`<button type="button" class="srow done${U.fresh === `${xk(ex, i)}:${j}` ? ' fresh' : ''}" data-key="s${j}-d" data-act="toggleSet" data-i="${i}" data-j="${j}" aria-label="Set ${j + 1}: ${txt}, logged. Tap to change it"><span class="tick on">${icon('check')}</span><span class="srow-t">Set ${j + 1}</span><span class="srow-v">${txt}</span>${isBest ? html`<span class="tag good">New best</span>` : ''}<span class="srow-edit">Edit</span></button>`;
  }
  const now = setNow(ex, j, last);
  const txt = fmtBest({ kg: withKg ? num(now.kg) || 0 : 0, reps: num(now.reps) || 0 }, unit);
  return html`<button type="button" class="srow pend" data-key="s${j}-p" data-act="pickSet" data-i="${i}" data-j="${j}" aria-label="Set ${j + 1}: ${txt}, not done. Tap to do this set now"><span class="tick">${icon('check')}</span><span class="srow-t">Set ${j + 1}</span><span class="srow-v">${txt}</span></button>`;
}
function stepper(i, j, f, val, small, label) {
  const id = `${f === 'kg' ? 'kg' : 'rp'}-${i}-${j}`;
  return html`<div class="step" role="group" aria-label="${label}">
    <button type="button" class="step-b" data-act="step" data-i="${i}" data-j="${j}" data-f="${f}" data-d="-1" aria-label="${label}, less">${icon('minus')}</button>
    <label class="step-v"><input id="${id}" type="text" inputmode="${f === 'kg' ? 'decimal' : 'numeric'}" autocomplete="off" placeholder="0" value="${val}" aria-label="${label}" data-change="setField" data-i="${i}" data-j="${j}" data-f="${f}"><small>${small}</small></label>
    <button type="button" class="step-b" data-act="step" data-i="${i}" data-j="${j}" data-f="${f}" data-d="1" aria-label="${label}, more">${icon('plus')}</button>
  </div>`;
}
// The set you are on: big − and + for weight and reps, one big Log button. Typing a number still works.
function setPanel(ex, i, j, last, withKg, hold) {
  const unit = exUnit(ex);
  const now = setNow(ex, j, last);
  const tg = ex.target || {};
  const goal = tg.reps ? `Goal ${tg.reps}${unit === 'sec' ? ' s' : ' reps'}` : '';
  const timed = unit === 'sec';
  return html`<div class="setpanel" data-key="s${j}-a" role="group" aria-label="Set ${j + 1} of ${ex.sets.length}">
    <div class="setpanel-h"><b>Set ${j + 1} of ${ex.sets.length}</b>${goal ? html`<span class="small muted">${goal}</span>` : ''}<button type="button" class="btn-link kbd-done" data-act="blurField">Done</button></div>
    ${hold
    ? html`<div class="hold${hold.reached ? ' reached' : ''}"><span class="hold-t num" id="hold-t" role="timer">${fmtClock(Math.floor((Date.now() - hold.start) / 1000))}</span>${hold.goal ? html`<span class="small muted">Goal ${hold.goal} s</span>` : ''}</div>
      <div class="actions"><button type="button" class="btn primary" data-act="holdStop" data-i="${i}" data-j="${j}">Stop and log</button><button type="button" class="btn" data-act="holdCancel">Cancel</button></div>`
    : html`<div class="steps${withKg ? '' : ' one'}">${withKg ? stepper(i, j, 'kg', now.kg, 'kg', 'Weight in kilograms') : ''}${stepper(i, j, 'reps', now.reps, timed ? 'seconds' : 'reps', timed ? 'Seconds held' : 'Reps')}</div>
      ${timed
    ? html`<div class="actions"><button type="button" class="btn primary log" data-act="holdStart" data-i="${i}" data-j="${j}">Start timer</button><button type="button" class="btn log" data-act="toggleSet" data-i="${i}" data-j="${j}">Log ${now.reps || 0} s</button></div>`
    : html`<button type="button" class="btn primary block log" data-act="toggleSet" data-i="${i}" data-j="${j}">Log set</button>`}`}
  </div>`;
}
// The kinds of cardio on offer: without the ones the plan leaves out, unless this block already is one.
function cardioKinds(cur) {
  const out = (planOf('avoid') || {}).cardio || [];
  return CARDIO_KINDS.filter(([v]) => v === cur || (!out.includes(v) && (v !== 'studio' || hasStudio())));
}
function cardioCard(c, k, date, open) {
  const key = 'c' + k;
  const isOpen = open === key;
  const pd = planDay(date);
  const block = isStudio(c) ? null : cardioBlockFor(date, pd && pd.cardio);
  const m = cardioMove(c);
  const sum = [c.minutes ? `${c.minutes} min` : '', c.km ? `${c.km} km` : ''].filter(Boolean).join(' · ');
  return html`<div class="ex${isOpen ? ' is-open' : ''}${c.done ? ' is-done' : ''}" data-key="${key}">
    <div class="ex-head">${m ? html`<button type="button" class="thumb-btn" data-act="openDemo" data-id="${m.id}" data-name="${CARDIO_NAME[c.kind] || 'Cardio'}" aria-label="How to: ${m.name}">${thumbOf(m, 'sm')}<span class="play-dot">${icon('play')}</span></button>` : isStudio(c) ? studioThumb() : thumbOf(null, 'sm')}
      <button type="button" class="ex-toggle" data-act="exOpen" data-key="${key}" aria-expanded="${isOpen ? 'true' : 'false'}">
        <span class="tb-title"><span class="ex-name">${(isStudio(c) && c.name) || cardioName(c)}</span><span class="ex-target">${sum || c.notes || 'Tap to add minutes'}</span></span>${icon('down')}</button>
      <button type="button" class="check" data-act="toggleCardio" data-k="${k}" aria-pressed="${c.done ? 'true' : 'false'}" aria-label="${cardioName(c)} done">${icon('check')}</button></div>
    ${isOpen ? html`<div class="ex-body">
      ${c.notes ? html`<div class="ex-notes">${c.notes}</div>` : ''}${block ? html`<div class="ex-notes">This block: ${block}</div>` : ''}
      <label class="field"><span>Type</span><select id="ck-${k}" data-change="cardioField" data-k="${k}" data-f="kind">${cardioKinds(c.kind).concat([['cardio', 'Cardio']]).map(([v, l]) => html`<option value="${v}"${attr(v === c.kind, 'selected')}>${l}</option>`)}</select></label>
      <div class="grid2">
        <label class="field"><span>Minutes</span><input id="cm-${k}" type="text" inputmode="numeric" value="${c.minutes ?? ''}" data-change="cardioField" data-k="${k}" data-f="minutes"></label>
        ${isStudio(c) ? '' : html`<label class="field"><span>Distance, km</span><input id="cd-${k}" type="text" inputmode="decimal" value="${c.km ?? ''}" data-change="cardioField" data-k="${k}" data-f="km"></label>`}
      </div>
      <div class="ex-foot"><span></span><button type="button" class="btn-link" data-act="removeCardio" data-k="${k}">Remove</button></div></div>` : ''}
  </div>`;
}
function jointRow() {
  const j = jointOf();
  if (!j) return '';
  const n = j.clear.filter((c) => cleared(c.id)).length;
  return html`<button type="button" class="row" data-act="openJoint">${icon('joint')}<span class="grow"><span class="title">${j.title}</span><span class="meta">${n ? `${n} of ${j.clear.length} cleared by your physio` : j.waiting}</span></span>${icon('right')}</button>`;
}
// "Tue and Sat"
const sayDays = (days) => { const n = DOW_ORDER.filter((d) => days.includes(d)).map((d) => DOW_SHORT[d]); return n.length < 2 ? n.join('') : `${n.slice(0, -1).join(', ')} and ${n[n.length - 1]}`; };
function trainPlan() {
  const ph = phases();
  if (!ph.length) return html`<div class="group empty mt12">No training plan is loaded yet. Load one from the You tab.</div>`;
  const t = today();
  const cur = activePhase(t);
  const sel = U.planPhase != null && ph[U.planPhase] ? ph[U.planPhase] : cur;
  const dl = S.plan && Array.isArray(S.plan.deloads) ? S.plan.deloads : [];
  const cyc = gymCycle(sel);
  const others = CYCLE_KEYS.map((k) => sel.week[k]).filter((d) => d && d.kind !== 'gym' && d.kind !== 'rest' && d.cardio).map(fitOther);
  const own = LOOKS.trainWeek(); const onDays = own && own.gym.length ? own : null; // the days you chose
  if (onDays) others.splice(1);
  const rests = onDays ? 7 - new Set(own.gym.concat(own.walk)).size : CYCLE_KEYS.filter((k) => sel.week[k] && sel.week[k].kind === 'rest').length;
  return html`
  <div class="group mt12"><button type="button" class="row" data-act="openSetup">${icon('you')}<span class="grow"><span class="title">Make it yours</span><span class="meta">${prefSummary()}</span></span>${icon('right')}</button>${jointRow()}</div>
  <div class="chips mt8">${ph.map((p, i) => html`<button type="button" class="chip" data-act="planPhase" data-i="${i}" aria-pressed="${p === sel ? 'true' : 'false'}">${p.name}${p === cur ? ' · now' : ''}</button>`)}</div>
  <div class="group pad stack mt8">
    <div><div class="ex-name">${sel.name}</div><div class="small muted">${isYmd(sel.start) ? fmtShort(sel.start) : ''}${isYmd(sel.end) ? ' to ' + fmtDate(sel.end, { day: 'numeric', month: 'short', year: 'numeric' }) : ''}</div></div>
    ${sel.focus ? html`<p class="small">${sel.focus}</p>` : ''}
    ${sel.notes ? html`<p class="small muted">${sel.notes}</p>` : ''}
  </div>
  ${cyc.length ? html`<h2 class="sec-h"><span>Gym sessions</span><span class="meta-r">In this order, ${onDays ? `on ${sayDays(onDays.gym)}` : 'on any days'}</span></h2>
  <div class="stack">${cyc.map((d, i) => planSessionDetails(d, sel, i))}</div>` : ''}
  ${others.length || rests ? html`<h2 class="sec-h"><span>Also each week</span></h2><div class="group">
    ${others.map((d, i) => { const c = d.cardio; const cm = cardioMove(c); return html`<button type="button" class="row" data-act="openDemo" data-id="${cm ? cm.id : ''}" data-name="${CARDIO_NAME[c.kind] || 'Cardio'}" data-key="oth-${sel.name}-${i}"${attr(!cm, 'disabled')}>${thumbOf(cm, 'sm')}<span class="grow"><span class="title">${d.title}${c.minutes ? `, ${c.minutes} min` : ''}</span><span class="meta">${onDays && own.walk.length ? `On ${sayDays(own.walk)}. ` : ''}${c.notes || ''}</span></span>${cm ? icon('right') : ''}</button>`; })}
    ${rests ? html`<div class="row">${icon('moon')}<span class="grow"><span class="title">${plural(rests, 'rest day')}</span><span class="meta">Muscles grow while you rest</span></span></div>` : ''}
  </div>` : ''}
  ${hasStudio() ? html`<h2 class="sec-h"><span>The Studio</span><span class="meta-r">Optional, 1 or 2 a week</span></h2>
  ${studioList(t)}` : ''}
  ${(S.plan && S.plan.notes) || dl.length ? html`<details class="plan-day mt12" data-key="plan-more"><summary><span class="grow"><b>How to progress</b>${dl.length ? html`<span class="small muted"> · and lighter weeks</span>` : ''}</span>${icon('down')}</summary>
  <div class="body">${S.plan && S.plan.notes ? html`<div>${S.plan.notes}</div>` : ''}
  ${dl.length ? html`<div><b>Lighter weeks</b></div>${dl.map((x, i) => html`<div class="spread" data-key="dl-${i}"><span>${x.name || (x.kind === 'taper' ? 'Taper' : 'Lighter week')}${x.week ? ` · week ${x.week}` : ''}</span><span class="small muted num">${isYmd(x.start) ? fmtShort(x.start) : ''} to ${isYmd(x.end) ? fmtShort(x.end) : ''}</span></div>`)}` : ''}</div></details>` : ''}`;
}
/* ---------- the Studio: a list of its own, apart from the gym sessions ---------- */
const studioThumb = () => html`<span class="thumb sm none">${icon('stretch')}</span>`;
function studioList(date) {
  return html`<div class="group">${GUIDE.studio.map((c) => html`<button type="button" class="row" data-act="openClass" data-id="${c.id}" data-date="${date}" data-key="st-${c.id}">${studioThumb()}<span class="grow"><span class="title">${c.name}${c.top ? html` <span class="tag good">Top pick</span>` : ''}</span><span class="meta">${c.length} · ${c.when}</span></span>${icon('right')}</button>`)}</div>
  <p class="small muted mt8 px4">These are extra. Keep your walks: in the same time, a brisk walk usually burns more. In a lighter week, stay with the beginner class or the cooldown.</p>`;
}
function planSessionDetails(d, ph, i) {
  const exs = d.exercises || [];
  const c = d.cardio;
  const cm = c ? cardioMove(c) : null;
  return html`<details class="plan-day" data-kind="gym" data-key="pd-${ph.name}-${i}"><summary><span class="day-tag n">${i + 1}</span><span class="grow"><b>${d.title || 'Session'}</b><span class="small muted"> · ${plural(exs.length, 'exercise')}${d.durationMin ? ` · ${d.durationMin} min` : ''}</span></span>${icon('down')}</summary>
  <div class="body">${d.warmup ? html`<div>Warm-up: ${d.warmup}</div>` : ''}
    ${exs.map((ex, k) => { const m = moveOf(ex.name); return html`${postureHead(exs, k)}<button type="button" class="row" data-act="openDemo" data-name="${ex.name}" data-key="pdx-${i}-${k}">${thumbOf(m, 'sm')}<span class="grow"><span class="title">${ex.name}</span><span class="meta">${fmtTarget(ex)}${ex.alt ? ` · swap: ${ex.alt}` : ''}</span>${asideOf(ex)}</span></button>`; })}
    ${c ? html`<button type="button" class="row" data-act="openDemo" data-id="${cm ? cm.id : ''}" data-name="${CARDIO_NAME[c.kind] || 'Cardio'}"${attr(!cm, 'disabled')}>${thumbOf(cm, 'sm')}<span class="grow"><span class="title">${CARDIO_NAME[c.kind] || 'Cardio'}${c.minutes ? `, ${c.minutes} min` : ''}</span><span class="meta">${c.notes || ''}</span></span></button>` : ''}
    ${d.notes ? html`<div>${d.notes}</div>` : ''}</div></details>`;
}

/* ---------- Moves: every exercise with its demo ---------- */
// The demos grouped by the muscle they work, each list in name order. Built once.
// The one exercise whose figure stands for each muscle area on its card.
const AREA_FACE = { Chest: 'chestpress', Back: 'pulldown', Shoulders: 'machinepress', Arms: 'cablecurl', Legs: 'legpress', Core: 'cablecrunch', Posture: 'chintuck', Cardio: 'bike' };
let BYAREA = null;
const movesByArea = () => BYAREA || (BYAREA = GUIDE.areas.map((a) => [a, DEMO.list().filter((m) => GUIDE.area(m) === a).sort((x, y) => x.name.localeCompare(y.name))]));
function viewMoves() {
  const q = U.movesQ.trim().toLowerCase();
  const ph = activePhase(today());
  const mine = ph ? phaseExercises(ph).map((ex) => [ex, moveOf(ex.name)]).filter(([, m]) => m) : [];
  const skip = avoidIds();
  const av = planOf('avoid');
  const out = skip.size ? DEMO.list().filter((m) => skip.has(m.id) && (!q || m.name.toLowerCase().includes(q))).sort((x, y) => x.name.localeCompare(y.name)) : [];
  const secs = movesByArea().map(([a, l]) => [a, skip.size ? l.filter((m) => !skip.has(m.id)) : l]).map(([a, l]) => [a, q ? l.filter((m) => (m.name + ' ' + m.kit + ' ' + a).toLowerCase().includes(q)) : l]).filter(([, l]) => l.length);
  const row = (m) => html`<button type="button" class="row" data-act="openDemo" data-id="${m.id}" data-key="mv-${m.id}">${thumbOf(m)}<span class="grow"><span class="title">${m.name}</span><span class="meta">${m.kit}</span></span>${icon('right')}</button>`;
  // One list is open at a time; the rest stay closed, so the screen starts short and only draws what you open.
  const card = (k, label, n, meta, rows, face) => {
    const on = U.movesOpen === k;
    return html`<div class="group acc" data-key="acc-${k}"><button type="button" class="row acc-h" data-act="movesOpen" data-k="${k}" aria-expanded="${on ? 'true' : 'false'}">${face}<span class="grow"><span class="title">${label}</span>${meta ? html`<span class="meta">${meta}</span>` : ''}</span><span class="small muted num">${n}</span>${icon(on ? 'up' : 'down')}</button>${on ? html`<div class="acc-body">${rows}</div>` : ''}</div>`;
  };
  return html`<div class="pv mt12" data-key="pv-moves">
  <input type="search" id="moves-q" data-input="movesQ" placeholder="Search" value="${U.movesQ}" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="Search exercises">
  ${q
    ? (secs.length || out.length ? secs.concat(out.length ? [[av.title, out]] : []).map(([name, list]) => html`<h2 class="sec-h"><span>${name}</span><span class="meta-r">${list.length}</span></h2><div class="group">${list.map(row)}</div>`) : html`<div class="group empty mt12">No exercise matches “${U.movesQ.trim()}”.</div>`)
    : html`<div class="stack mt12">
      ${mine.length ? card('mine', 'In your plan now', mine.length, ph.name, mine.map(([ex, m], i) => html`<button type="button" class="row" data-act="openDemo" data-name="${ex.name}" data-key="mm-${i}">${thumbOf(m)}<span class="grow"><span class="title">${ex.name}</span><span class="meta">${ex.day} · ${fmtTarget(ex)}</span></span>${icon('right')}</button>`), html`<span class="thumb plan">${icon('doc')}</span>`) : ''}
      ${secs.map(([name, list]) => { const f = DEMO.byId(AREA_FACE[name]); return card(name, name, list.length, '', list.map(row), thumbOf(f && !skip.has(f.id) ? f : list[0])); })}
      ${out.length ? card('out', av.title, out.length, av.meta, out.map(row), html`<span class="thumb none out">${icon('close')}</span>`) : ''}
    </div>`}
  <p class="foot-note">The demos show the movement, not your exact machine. Ask the gym staff to check your setup the first time you use one.</p>
  <button type="button" class="btn-link" data-act="openBasics">New to the gym? Read the basics</button>
  </div>`;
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
  let gym = 0; let sets = 0; let vol = 0; let cmin = 0; let smin = 0; const planned = weekGoal(mon);
  for (const d of days) {
    const w = S.days[d] && S.days[d].workout;
    if (!w) continue;
    const cs = countSets(w);
    if (cs.done) gym++;
    const [cardio, studio] = splitCardio(w).map(doneMin);
    sets += cs.done; vol += cs.vol; cmin += cardio; smin += studio;
  }
  return { gym, sets, vol, cmin, smin, planned };
}
// Best logged set for each fitness test in the plan's goal.
const GOAL_TESTS = [
  ['squat5RmKg', 'Squat, 5 reps', /back squat|^squat$/i, 'kg5'],
  ['bench5RmKg', 'Bench press, 5 reps', /^(barbell )?bench press|close-grip bench/i, 'kg5'],
  ['deadlift5RmKg', 'Deadlift, 5 reps', /deadlift(?!.*romanian)/i, 'kg5'],
  ['pushUps', 'Push-ups in a row', /^push-?ups?( in a row)?$/i, 'reps'],
  ['strictPullUps', 'Strict pull-ups', /strict pull|^pull-?ups?$/i, 'reps'],
  ['run5kNonStop', '5 km run without stopping', null, 'run'],
  ['walk5kUnderMin', '5 km walk', null, 'walk5'],
  ['plankSec', 'Plank', /^(?!.*side).*plank/i, 'sec'],
  ['inclinePushUps', 'Incline push-ups in a row', /incline push/i, 'reps'],
  ['painFreeStepUps', 'Low step-ups without pain', /step-?up/i, 'calm'],
];
function goalBest(re, mode) {
  let best = null;
  for (const d of Object.keys(S.days)) {
    const w = S.days[d] && S.days[d].workout;
    if (!w) continue;
    if (mode === 'run') { for (const c of w.cardio || []) if (c.done && c.kind === 'run' && num(c.km) >= 5) best = Math.max(best || 0, num(c.km)); continue; }
    if (mode === 'walk5') { for (const c of w.cardio || []) if (c.done && ['walk', 'incline'].includes(c.kind) && num(c.km) >= 5 && num(c.minutes)) best = Math.min(best || 999, Math.round((num(c.minutes) / num(c.km)) * 5)); continue; }
    for (const ex of w.exercises || []) {
      if (!re.test(ex.name) || /romanian/i.test(ex.name)) continue;
      for (const s of ex.sets || []) {
        if (!s.done) continue;
        if (mode === 'kg5' && num(s.reps) >= 5 && num(s.kg) > 0) best = Math.max(best || 0, num(s.kg));
        if ((mode === 'reps' || mode === 'sec') && num(s.reps) > 0) best = Math.max(best || 0, num(s.reps));
        if (mode === 'calm' && num(s.reps) > 0 && checkOf(d) === 'ok' && checkOf(addDays(d, 1)) === 'ok') best = 1; // that day and the next were fine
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
    const pct = mode === 'run' || mode === 'calm' ? (best ? 1 : 0) : best != null && tNum ? clamp(mode === 'walk5' ? tNum / best : best / tNum, 0, 1) : 0;
    const tTxt = { kg5: `${n0(target)} kg`, run: 'Non-stop', walk5: `${target} min`, sec: `${target} s`, calm: 'No pain' }[mode] || `${target}`;
    const bTxt = best == null ? 'Not logged' : { kg5: `${n1(best).replace(/\.0$/, '')} kg`, run: 'Done', walk5: `${n0(best)} min`, sec: `${n0(best)} s`, calm: 'Done' }[mode] || `${n0(best)}`;
    return html`<div class="goal-row" data-key="g-${k}"><span>${label}</span><span class="fig"><b>${bTxt}</b> / ${tTxt}</span><div class="meter" role="meter" aria-label="${label}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(pct * 100)}"><span style="transform:scaleX(${pct.toFixed(3)})"></span></div></div>`;
  });
  if (!rows.length) return '';
  return html`<h2 class="sec-h"><span>Goal tests</span>${isYmd(g.date) ? html`<span class="meta-r">By ${fmtDate(g.date, { day: 'numeric', month: 'short', year: 'numeric' })}</span>` : ''}</h2><div class="group">${rows}</div>`;
}
/* ---------- weeks in a row, sets by muscle, the month ---------- */
const hasGym = (date) => { const w = S.days[date] && S.days[date].workout; return !!(w && countSets(w).done); };
// What a day shows on Today's week strip and on the calendar: 'gym' once a set is logged, 'walk' for any other day
// that was finished or has a ticked cardio item, '' for nothing.
function dayMark(date) {
  const w = S.days[date] && S.days[date].workout;
  if (!w) return '';
  if (countSets(w).done) return 'gym';
  return w.finished || (w.cardio || []).some((c) => c.done) ? 'walk' : '';
}
// Weeks in a row with every planned gym day done. The week you are in never breaks the run; it counts once it is complete.
function weekStreak(t) {
  const hit = (mon) => { const a = weekStats(mon); return a.gym >= (a.planned || 3); };
  const first = Object.keys(S.days).filter(hasGym).sort()[0];
  if (!first) return 0;
  const floor = mondayOf(first);
  let mon = mondayOf(t);
  let n = hit(mon) ? 1 : 0;
  for (mon = addDays(mon, -7); mon >= floor && hit(mon); mon = addDays(mon, -7)) n++;
  return n;
}
// Sets finished per muscle area in the week from `mon`, by the demo each lift maps to. Lifts you added yourself have no area.
function weekMuscles(mon) {
  const out = {};
  for (let i = 0; i < 7; i++) {
    const w = (S.days[addDays(mon, i)] || {}).workout;
    for (const ex of (w && w.exercises) || []) {
      const n = (ex.sets || []).filter((s) => s.done).length;
      const m = n ? moveOf(ex.name) : null;
      const a = m ? GUIDE.area(m) : '';
      if (GUIDE.muscles.includes(a)) out[a] = (out[a] || 0) + n;
    }
  }
  return out;
}
// Every date shown for a month (Monday first), with the few days of the next and last month that fill the rows.
function calCells(ym) {
  const end = addDays(mondayOf(`${ym}-${pad2(new Date(+ym.slice(0, 4), +ym.slice(5, 7), 0).getDate())}`), 6);
  const out = [];
  for (let d = mondayOf(ym + '-01'); d <= end; d = addDays(d, 1)) out.push(d);
  return out;
}
function viewProgress() {
  const v = U.progView === 'strength' || U.progView === 'history' ? U.progView : 'overview';
  const body = v === 'strength' ? progStrength() : v === 'history' ? progHistory() : progOverview();
  return html`<main data-key="progress">
  ${topbar('Progress', hasTab('care') ? 'Routine, food and gym' : (S.plan && S.plan.title) || '')}
  ${hasTab('progress') ? '' : html`<button type="button" class="btn-link back" data-act="goYou">${icon('left')}You</button>`}
  <div class="seg" role="group" aria-label="Progress view">${[['overview', 'Overview'], ['strength', 'Strength'], ['history', 'History']].map(([k, l]) => html`<button type="button" data-act="progView" data-v="${k}" aria-pressed="${v === k ? 'true' : 'false'}">${l}</button>`)}</div>
  ${body}
  </main>`;
}
function progOverview() {
  const t = today();
  const mon = mondayOf(t);
  const a = weekStats(mon);
  const target = a.planned || 3;
  const streak = weekStreak(t);
  const cur = weekMuscles(mon);
  const prev = weekMuscles(addDays(mon, -7));
  const focus = prefs().focus;
  const areas = GUIDE.muscles;
  const order = areas.filter((x) => focus.includes(x)).concat(areas.filter((x) => !focus.includes(x)));
  const max = Math.max(8, ...order.map((x) => cur[x] || 0));
  const sub = [a.sets ? plural(a.sets, 'set') : '', a.vol ? `${n0(a.vol)} kg lifted` : '', a.cmin ? `${n0(a.cmin)} min cardio` : '', a.smin ? `${n0(a.smin)} min Studio` : ''].filter(Boolean).join(' · ');
  const first = tabs()[0][0] === 'care'; // whose app is about the routine sees that first
  return html`<div class="pv" data-key="pv-overview">
  ${first ? [LOOKS.progressCard(), FOOD.progressCard()] : ''}
  ${first ? html`<h2 class="sec-h"><span>Training</span></h2>` : ''}
  <section class="group pad stack mt12 week-card" aria-label="This week">
    <div class="spread"><div class="tb-title"><div class="ex-name">${a.gym} of ${target} gym days</div><div class="small muted">This week, Monday to Sunday</div></div>${streak ? html`<span class="tag good">${plural(streak, 'week')} in a row</span>` : ''}</div>
    <div class="segs" role="img" aria-label="${a.gym} of ${target} gym days done this week">${Array.from({ length: target }, (_, i) => html`<i class="${i < a.gym ? 'on' : ''}"></i>`)}</div>
    <p class="small muted">${sub ? sub + '.' : 'No sets logged yet this week.'}${streak ? '' : ` Finish ${target === 2 ? 'both' : `all ${target}`} gym days in a week to start a streak.`}</p>
  </section>
  <h2 class="sec-h"><span>Sets by muscle</span><span class="meta-r">This week</span></h2>
  ${order.some((x) => cur[x] || prev[x]) ? html`<div class="group pad bars">
    ${order.map((x) => { const n = cur[x] || 0; const d = n - (prev[x] || 0); return html`<div class="bar-row${focus.includes(x) ? ' focus' : ''}" role="img" aria-label="${x}: ${plural(n, 'set')} this week, ${d === 0 ? 'same as last week' : `${Math.abs(d)} ${d > 0 ? 'more' : 'fewer'} than last week`}"><span class="bar-name">${x}</span><span class="bar-track"><i style="transform:scaleX(${(n / max).toFixed(3)})"></i></span><span class="bar-n num">${n}</span><span class="bar-d tiny faint num">${d > 0 ? '+' + d : d < 0 ? '−' + Math.abs(d) : '–'}</span></div>`; })}
    <p class="tiny faint">Bold names are the muscles you want to grow most. The small number is the change since last week.</p>
  </div>` : html`<div class="group empty">Your sets for each muscle show here once you log a workout.</div>`}
  ${calendarCard(t)}
  ${jointCard(t)}
  ${first ? '' : [LOOKS.progressCard(), FOOD.progressCard()]}
  </div>`;
}
function jointCard(t) {
  const j = jointOf();
  return j ? html`<h2 class="sec-h"><span>${j.title}</span><span class="meta-r">Last 4 weeks</span></h2>
  <div class="group"><div class="pad stack">${jointDots(t, 28)}</div><button type="button" class="row" data-act="openJoint"><span class="grow"><span class="title">${j.open}</span></span>${icon('right')}</button></div>` : '';
}
function calendarCard(t) {
  const ym = U.calMonth || t.slice(0, 7);
  const first = Object.keys(S.days).filter((d) => S.days[d] && S.days[d].workout).sort()[0];
  const title = fmtDate(ym + '-01', { month: 'long', year: 'numeric' });
  const cell = (d) => {
    if (d.slice(0, 7) !== ym) return html`<span class="cal-d out" aria-hidden="true"></span>`;
    const w = S.days[d] && S.days[d].workout;
    const mark = dayMark(d);
    const gym = mark === 'gym';
    const cls = `cal-d${gym ? ' gym' : mark ? ' cardio' : ''}${d === t ? ' today' : ''}${d > t ? ' future' : ''}`;
    return mark
      ? html`<button type="button" class="${cls}" data-act="jumpDay" data-date="${d}" aria-label="${fmtDate(d)}: ${w.title || (gym ? 'Gym day' : 'Walk or cardio')}">${+d.slice(8)}</button>`
      : html`<span class="${cls}" aria-hidden="true">${+d.slice(8)}</span>`;
  };
  return html`<h2 class="sec-h"><span>Your gym days</span></h2>
  <div class="group pad stack cal">
    <div class="cal-head"><button type="button" class="icon-btn" data-act="calShift" data-n="-1" aria-label="Earlier month"${attr(!first || ym <= first.slice(0, 7), 'disabled')}>${icon('left')}</button><b>${title}</b><button type="button" class="icon-btn" data-act="calShift" data-n="1" aria-label="Later month"${attr(ym >= t.slice(0, 7), 'disabled')}>${icon('right')}</button></div>
    <div class="cal-grid" role="group" aria-label="${title}: the days you trained">${DOW_ORDER.map((k) => html`<span class="cal-w" aria-hidden="true">${DOW_SHORT[k].slice(0, 1)}</span>`)}${calCells(ym).map(cell)}</div>
    <p class="cal-key tiny faint"><i class="dot gym"></i>Gym day<i class="dot cardio"></i>Walk or cardio</p>
  </div>`;
}
// The best set for each lift (heaviest weight, or most reps with no weight), and the first day it was reached.
function personalBests() {
  const t = today();
  const better = (a, b, name) => beats(a, b, name) || (!lowerWins(name) && a.kg > 0 && !(b.kg > 0));
  const rows = [];
  for (const list of ix().names.values()) {
    const name = list[list.length - 1].name;
    let best = null;
    for (const e of list) if (e.top && (!best || better(e.top, best.top, name))) best = e;
    if (best) rows.push({ name, top: best.top, unit: best.unit, date: best.date, fresh: best !== list[0] && best.date >= addDays(t, -14) });
  }
  return rows.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.name.localeCompare(b.name)));
}
function progStrength() {
  const names = exerciseNames();
  const sel = names.find((n) => n === U.exSel) || names[0];
  const bests = personalBests();
  const shown = U.bestsAll ? bests : bests.slice(0, 6);
  return html`<div class="pv" data-key="pv-strength">
  ${names.length ? html`<div class="chart-card mt12"><label class="field"><span>Exercise</span><select id="ex-sel" data-change="exSel">${names.map((n) => html`<option value="${n}"${attr(n === sel, 'selected')}>${n}</option>`)}</select></label>${strengthChart(sel)}</div>`
    : html`<div class="group empty mt12">Log a few sessions and the trend for each lift shows here.</div>`}
  ${bests.length ? html`<h2 class="sec-h"><span>Best sets</span><span class="meta-r">Your top set for each lift</span></h2>
  <div class="group">${shown.map((b) => html`<div class="row" data-key="pb-${normName(b.name)}"><span class="grow"><span class="title">${b.name}</span><span class="meta">${fmtDate(b.date, { day: 'numeric', month: 'short', year: 'numeric' })}</span></span><span class="right num"><b>${fmtBest(b.top, b.unit)}</b>${b.fresh ? html`<span class="tag good ml8">New</span>` : ''}</span></div>`)}
  ${bests.length > 6 ? html`<button type="button" class="row" data-act="bestsAll"><span class="grow">${U.bestsAll ? 'Show fewer' : `Show all ${bests.length}`}</span>${icon(U.bestsAll ? 'up' : 'down')}</button>` : ''}</div>` : ''}
  ${goalTests()}
  </div>`;
}
function progHistory() {
  const list = Object.values(S.days)
    .filter((d) => d && d.workout && (d.workout.finished || countSets(d.workout).done || (d.workout.cardio || []).some((c) => c.done)))
    .sort((x, y) => (x.date < y.date ? 1 : -1));
  const n = U.histN || 12;
  return html`<div class="pv" data-key="pv-history">
  ${list.length ? html`<h2 class="sec-h"><span>Sessions</span><span class="meta-r">${list.length} logged</span></h2><div class="stack">${list.slice(0, n).map(historyItem)}</div>
  ${list.length > n ? html`<button type="button" class="btn block mt12" data-act="moreHist">Show ${Math.min(12, list.length - n)} more</button>` : ''}` : html`<div class="group empty mt12">No sessions logged yet.</div>`}
  </div>`;
}
function historyItem(d) {
  const w = d.workout;
  const cs = countSets(w);
  const mins = durationMin(w);
  const bests = workoutBests(d.date, w);
  const nb = new Set(bests.map((b) => normName(b.name)));
  const meta = [cs.done ? plural(cs.done, 'set') : '', cs.vol ? `${n0(cs.vol)} kg` : '', mins ? `${mins} min` : ''].filter(Boolean).join(' · ');
  return html`<details class="plan-day" data-key="h-${d.date}"><summary><span class="day-tag num">${fmtShort(d.date)}</span><span class="grow"><b>${w.title || 'Workout'}</b>${meta ? html`<span class="small muted"> · ${meta}</span>` : ''}${bests.length ? html` <span class="tag good">${plural(bests.length, 'new best')}</span>` : ''}</span>${icon('down')}</summary>
  <div class="body">${(w.exercises || []).filter((ex) => (ex.sets || []).some((s) => s.done)).map((ex) => html`<div>${ex.name}: ${ex.sets.filter((s) => s.done).map((s) => fmtSet(s, exUnit(ex))).join(', ')}${nb.has(normName(ex.name)) ? html` <span class="tag good">New best</span>` : ''}</div>`)}
  ${(w.cardio || []).filter((c) => c.done).map((c) => html`<div>${cardioName(c)}: ${[c.minutes ? c.minutes + ' min' : '', c.km ? c.km + ' km' : ''].filter(Boolean).join(', ')}</div>`)}
  ${w.feel ? html`<div>Felt: ${(FEELS.find((f) => f[0] === w.feel) || [0, w.feel])[1].toLowerCase()}</div>` : ''}${w.rpe ? html`<div>Effort ${w.rpe}/10</div>` : ''}${w.notes ? html`<div>${w.notes}</div>` : ''}
  <div><button type="button" class="btn sm" data-act="jumpDay" data-date="${d.date}">Open this session</button></div></div></details>`;
}

/* ---------- You ---------- */
function viewYou() {
  const canSave = !!DOWNLOADS || !HOSTED;
  return html`<main data-key="you">
  ${topbar('You', '')}
  ${banners()}
  ${hasTab('progress') ? '' : html`<div class="group mt12"><button type="button" class="row" data-act="goProgress">${icon('progress')}<span class="grow"><span class="title">Your progress</span><span class="meta">Routine, food, gym days and strength</span></span>${icon('right')}</button></div>`}
  <h2 class="sec-h"><span>Training</span></h2>
  <div class="group">
    ${trainingRows()}
    <button type="button" class="row" data-act="openBasics">${icon('info')}<span class="grow"><span class="title">Gym basics</span><span class="meta">A 2-minute guide for your first weeks</span></span>${icon('right')}</button>
  </div>
  <h2 class="sec-h"><span>Your data</span></h2>
  <div class="group">
    <div class="row"><span class="grow"><span class="title">Where it's saved</span><span class="meta">${S.mode === 'cloud' ? 'Synced to this tracker. Only you can see it.' : S.mode === 'local' ? (HOSTED ? 'On this device only.' : 'On this phone only. Back up now and then.') : 'Connecting…'}</span></span>${HOSTED ? syncChip() : ''}</div>
    <button type="button" class="row" data-act="exportJson"${attr(!canSave, 'disabled')}>${icon('download')}<span class="grow"><span class="title">Download a backup</span><span class="meta">Your plan and every session in one file</span></span></button>
    <button type="button" class="row" data-act="exportCsv"${attr(!canSave, 'disabled')}>${icon('download')}<span class="grow"><span class="title">Download your sets</span><span class="meta">A CSV file for a spreadsheet</span></span></button>
    <label class="row">${icon('upload')}<span class="grow"><span class="title">Import a backup or plan file</span><span class="meta">A backup adds what’s missing. A plan file replaces your plan.</span></span><input class="vh" type="file" accept="application/json,.json" data-change="importFile"></label>
  </div>
  ${phoneSection()}
  <p class="foot-note">Kasrat (કસરત) means exercise.</p>
  </main>`;
}
function phoneSection() {
  if (HOSTED) {
    return html`<h2 class="sec-h"><span>On your iPhone</span></h2><div class="group">
      <a class="row" href="${PAGES_URL}" target="_blank" rel="noopener">${icon('phone')}<span class="grow"><span class="title">Open the iPhone version</span><span class="meta">Open it in Safari, tap Share, then Add to Home Screen. To bring your data over, download a backup here and import it in that app.</span></span>${icon('right')}</a></div>`;
  }
  if (STANDALONE) return '';
  return html`<h2 class="sec-h"><span>Add it to your Home Screen</span></h2><div class="group pad small">In Safari, tap the Share button, then Add to Home Screen. Kasrat then opens full screen and works offline at the gym.</div>`;
}
// The plan, and the setup that fits it to you. These sit with Gym basics in one list.
function trainingRows() {
  if (!S.plan) {
    return html`<div class="row">${icon('doc')}<span class="grow"><span class="title">No plan loaded yet</span><span class="meta">Import a backup or plan file below to load your plan.</span></span></div>`;
  }
  const src = typeof S.plan.source === 'string' ? S.plan.source : '';
  const m = src.match(/https:\/\/claude\.ai\/[A-Za-z0-9/_-]+/);
  return html`<div class="row">${icon('doc')}<span class="grow"><span class="title">${S.plan.title || 'Training plan'}</span><span class="meta">${plural(phases().length, 'phase')}${S.plan.generated ? `, written ${fmtShort(S.plan.generated)}` : ''}</span></span>${m ? html`<a class="btn sm" href="${m[0]}" target="_blank" rel="noopener">Open</a>` : ''}</div>
    <button type="button" class="row" data-act="openSetup">${icon('you')}<span class="grow"><span class="title">Make it yours</span><span class="meta">${prefSummary()}</span></span>${icon('right')}</button>`;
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
    pick: ['Today’s workout', pickSheet],
    build: ['Build a workout', buildSheet, buildFoot],
    basics: ['Gym basics', basicsSheet],
    setup: ['Make it yours', setupSheet, setupFoot],
    exPick: [sh.mode === 'swap' ? 'Swap exercise' : 'Add exercise', exPickSheet],
    walk: ['Log a walk or cardio', walkSheet],
    studio: ['The Studio', studioSheet],
    studioClass: [sh.title, classSheet, classFoot],
    exMenu: ['Exercise options', exMenuSheet],
    sync: ['Saving and sync', syncSheet],
    joint: [(jointOf() || {}).title, jointSheet],
    pair: [sh.id, pairSheet],
    swap: ['Someone else’s file', swapSheet, swapFoot],
  };
  const d = defs[sh.kind] || LOOKS.sheets(sh)[sh.kind] || FOOD.sheets(sh)[sh.kind];
  if (!d) return '';
  return html`<div class="scrim" data-act="scrim" data-key="sheet-${sh.kind}"><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title" tabindex="-1">
    <div class="sheet-head"><div class="tb-title"><h3 id="sheet-title">${d[0]}</h3>${sh.sub ? html`<p class="small muted">${sh.sub}</p>` : ''}</div><button type="button" class="icon-btn" data-act="closeSheet" aria-label="Close">${icon('close')}</button></div>
    <div class="sheet-body">${d[1](sh)}</div>${d[2] ? html`<div class="sheet-foot">${d[2](sh)}</div>` : ''}</div></div>`;
}
/* ---------- the exercise demo ---------- */
function demoSheet(sh) {
  const m = DEMO.byId(sh.id);
  if (!m) return html`<div class="group empty">There's no demo for this one yet.</div>`;
  const g = GUIDE.of(m);
  const pe = sh.name ? planExercises().get(normName(sh.name)) : null;
  const plan = pe || Array.from(planExercises().values()).find((ex) => { const x = moveOf(ex.name); return x && x.id === m.id; });
  const w = curWorkout();
  const inSession = sh.i != null && w && w.exercises && w.exercises[sh.i] && normName(w.exercises[sh.i].name) === normName(sh.name);
  const alt = (inSession && w.exercises[sh.i].alt) || (plan && plan.alt) || '';
  const altMove = alt ? moveOf(alt) : null;
  return html`${avoidIds().has(m.id) ? html`<div class="note bad">${icon('alert')}<div class="grow">${planOf('avoid').why}</div></div>` : ''}<div class="stage" data-own data-move="${m.id}" data-act="demoToggle" data-key="stage-${m.id}" role="group" aria-label="${m.name}, animated demo"></div>
  <div class="legend"><span><i class="key muscle"></i>Working muscles</span>${m.load ? html`<span><i class="key load"></i>The weight</span>` : ''}</div>
  <div class="group pad stack">
    <dl class="kv">
      <dt>Equipment</dt><dd>${m.kit}</dd>
      <dt>Feel it in</dt><dd>${m.feel}</dd>
      ${plan ? html`<dt>Your plan</dt><dd>${fmtTarget(plan) || plan.reps}</dd>` : ''}
      ${machineNote(sh.name || m.name) ? html`<dt>Your settings</dt><dd>${machineNote(sh.name || m.name)}</dd>` : ''}
    </dl>
  </div>
  <h4 class="sub-h">Watch</h4>
  <div class="group">
    ${g.video ? html`<a class="row" href="${g.video.url}" target="_blank" rel="noopener">${icon('play')}<span class="grow"><span class="title">Watch a how-to video</span><span class="meta">${g.video.title}</span></span>${icon('out')}</a>` : ''}
    <a class="row" href="${g.search}" target="_blank" rel="noopener">${icon('search')}<span class="grow"><span class="title">${g.video ? 'More videos on YouTube' : 'Find videos on YouTube'}</span><span class="meta">Opens YouTube in your browser</span></span>${icon('out')}</a>
  </div>
  <h4 class="sub-h">Set up</h4>
  <div class="group pad small">${m.setup}</div>
  <h4 class="sub-h">How to do it</h4>
  <div class="group pad"><ol class="cues">${m.cues.map((c) => html`<li>${c}</li>`)}</ol></div>
  ${g.mistakes.length ? html`<h4 class="sub-h">Common mistakes</h4><div class="group pad"><ul class="tips-list">${g.mistakes.map((c) => html`<li>${c}</li>`)}</ul></div>` : ''}
  <h4 class="sub-h">First time</h4>
  <div class="group pad stack small"><p>${g.start}</p>${g.askStaff ? html`<p>Ask a staff member to watch your first sets.</p>` : ''}${g.tempo ? html`<p>${g.tempo}</p>` : ''}${g.breath ? html`<p>${g.breath}</p>` : ''}</div>
  ${alt ? html`<h4 class="sub-h">Machine busy?</h4><div class="group">
    ${inSession ? html`<button type="button" class="row" data-act="exAlt" data-i="${sh.i}">${thumbOf(altMove, 'sm')}<span class="grow"><span class="title">Swap to ${alt} for this session</span><span class="meta">Your sets so far stay as they are</span></span></button>` : ''}
    ${altMove ? html`<button type="button" class="row" data-act="openDemo" data-name="${alt}">${thumbOf(altMove, 'sm')}<span class="grow"><span class="title">See how to do ${alt}</span><span class="meta">${altMove.kit}</span></span>${icon('right')}</button>` : ''}
  </div>` : ''}
  <button type="button" class="btn-link" data-act="openBasics">New to machines? Read the gym basics</button>`;
}
/* ---------- today's workout: pick from the plan, or build your own ---------- */
function pickSheet(sh) {
  const date = sh.date || U.date;
  const cyc = gymCycle(activePhase(date), checkOf(date));
  const nx = suggestedDay(date);
  return html`<p class="small muted">${partnerOf() ? partnerOf().pick : 'No fixed days: go when you can, then choose what to do.'}</p>
  ${cyc.length ? html`<h4 class="sub-h">From your plan</h4><div class="group">${cyc.map((d, i) => { const last = lastGym(date, [d.title]); return html`<button type="button" class="row" data-act="startTpl" data-k="${i}" data-date="${date}" data-key="pk-${i}">${icon('dumbbell')}<span class="grow"><span class="title">${d.title}${nx && nx.title === d.title ? html` <span class="tag">Next</span>` : ''}</span><span class="meta">${plural(d.exercises.length, 'exercise')}${d.durationMin ? ` · ${d.durationMin} min` : ''} · ${last ? 'last ' + agoText(last.date, date) : 'not done yet'}</span></span>${icon('right')}</button>`; })}</div>` : ''}
  <h4 class="sub-h">Your own</h4>
  <div class="group">
    <button type="button" class="row" data-act="openBuild" data-date="${date}">${icon('plus')}<span class="grow"><span class="title">Build my own workout</span><span class="meta">Choose by muscle area, or start from a ready-made one</span></span>${icon('right')}</button>
    <button type="button" class="row" data-act="openWalk" data-date="${date}">${icon('walk')}<span class="grow"><span class="title">Log a walk or cardio</span></span>${icon('right')}</button>
    ${hasStudio() ? html`<button type="button" class="row" data-act="openStudio" data-date="${date}">${icon('stretch')}<span class="grow"><span class="title">Do a Studio class</span><span class="meta">Optional reformer classes, 10 to 20 min</span></span>${icon('right')}</button>` : ''}
  </div>`;
}
/* ---------- the Studio list, and one class ---------- */
function studioSheet(sh) {
  return html`<p class="small muted">Short on-demand classes on the reformer beds. You need the Level Two membership.</p>${studioList(sh.date)}`;
}
function classSheet(sh) {
  const c = GUIDE.studio.find((x) => x.id === sh.id);
  return html`<div class="group pad"><dl class="kv"><dt>Good for</dt><dd>${c.why}</dd><dt>When</dt><dd>${c.when}</dd><dt>Length</dt><dd>${c.length}</dd></dl></div>
  <h4 class="sub-h">How to start</h4>
  <div class="group pad"><ol class="cues"><li>Choose a free reformer and connect your headphones by Bluetooth.</li><li>${c.how}</li><li>Get the accessories the class asks for, then follow the screen.</li></ol></div>
  <p class="tiny faint px4">There are about 20 class styles and the names can differ a little, so pick the closest one.</p>
  <h4 class="sub-h">First time</h4>
  <div class="group"><p class="pad small">Ask staff to show you the springs, the straps and the foot bar. Move slowly, and stop if something hurts.</p>
    <a class="row" href="${GUIDE.search('reformer pilates for beginners springs straps foot bar')}" target="_blank" rel="noopener">${icon('play')}<span class="grow"><span class="title">Watch beginner reformer videos</span><span class="meta">Opens YouTube in your browser</span></span>${icon('out')}</a></div>`;
}
function classFoot(sh) { return html`<button type="button" class="btn primary block" data-act="addClass" data-id="${sh.id}" data-date="${sh.date}">Add to ${dayLabel(sh.date)}</button>`; }
const buildState = () => U.build || (U.build = { areas: [], names: [] });
const presetNames = (p) => { const skip = avoidIds(); return p.ids.filter((id) => !skip.has(id)).map((id) => DEMO.byId(id).name); };
function presetOn(p) {
  const b = buildState();
  const n = presetNames(p);
  return b.names.length === n.length && n.every((x) => b.names.includes(x));
}
function buildSheet() {
  const b = buildState();
  const skip = avoidIds();
  const all = DEMO.list().filter((m) => !skip.has(m.id) && (!b.areas.length || b.areas.includes(GUIDE.area(m))));
  const row = (m) => { const on = b.names.includes(m.name); const g = GUIDE.of(m); return html`<div class="row" data-key="bp-${m.id}"><button type="button" class="plain pick-main" data-act="buildToggle" data-name="${m.name}" aria-pressed="${on ? 'true' : 'false'}"><span class="tick${on ? ' on' : ''}">${icon('check')}</span>${thumbOf(m, 'sm')}<span class="grow"><span class="title">${m.name}</span><span class="meta">${m.kit}${g.askStaff ? ' · ask staff to watch your form' : ''}</span></span></button><button type="button" class="icon-btn" data-act="openDemo" data-id="${m.id}" aria-label="How to do ${m.name}">${icon('play')}</button></div>`; };
  return html`<p class="small muted">Start from a ready-made workout, or tick the exercises you want. Machines come first.</p>
  <div class="chips" role="group" aria-label="Ready-made workouts">${GUIDE.presets.map((p, i) => html`<button type="button" class="chip" data-act="buildPreset" data-i="${i}" aria-pressed="${presetOn(p) ? 'true' : 'false'}">${p.name}</button>`)}</div>
  <h4 class="sub-h">Muscle area</h4>
  <div class="chips" role="group" aria-label="Muscle area">${GUIDE.areas.map((a) => html`<button type="button" class="chip" data-act="buildArea" data-v="${a}" aria-pressed="${b.areas.includes(a) ? 'true' : 'false'}">${a}</button>`)}</div>
  ${GUIDE.areas.map((a) => {
    const list = all.filter((m) => GUIDE.area(m) === a).sort((x, y) => GUIDE.rank(x) - GUIDE.rank(y) || x.name.localeCompare(y.name));
    return list.length ? html`<h4 class="sub-h" data-key="bh-${a}">${a}</h4><div class="group" data-key="bg-${a}">${list.map(row)}</div>` : '';
  })}${skip.size ? html`<p class="tiny faint px4">${planOf('avoid').note}</p>` : ''}`;
}
function buildFoot() {
  const n = buildState().names.length;
  return html`<button type="button" class="btn primary block" data-act="buildStart"${attr(!n, 'disabled')}>${n ? `Start workout · ${plural(n, 'exercise')}` : 'Pick at least one exercise'}</button>`;
}
function setupSheet() {
  const pf = prefs();
  const chip = (act, v, label, on) => html`<button type="button" class="chip" data-act="${act}" data-v="${v}" aria-pressed="${on ? 'true' : 'false'}">${label}</button>`;
  const cardio = [['low', 'Low impact'], ['jog', 'Walk, then jog'], ['more', 'More cardio']].filter(([k]) => k !== 'jog' || !((planOf('avoid') || {}).cardio || []).includes('run'));
  const note = { low: 'Walking, bike and cross trainer only. No running.', jog: 'The plan as written: walks now, walk-jog intervals from spring.', more: 'Low impact, with 10 extra minutes on every cardio block. Good for fat loss.' }[pf.cardio];
  return html`<p class="small muted">The plan changes as you choose. Your answers stay on your device${S.mode === 'cloud' ? ' and in your synced log' : ''}.</p>
  <div class="note">${icon('info')}<div class="grow stack"><span>${planOf('fitNote') || html`<b>Suggested start.</b> 60 min, chest, arms and back first, low-impact cardio. Made for a new lifter who wants to lose fat and build muscle.`}</span>${isSuggested() ? html`<span class="ok-line">${icon('check')}You are using it</span>` : html`<div class="row-flex"><button type="button" class="btn sm primary" data-act="useSuggested">Use this</button></div>`}</div></div>
  <h4 class="sub-h">How long is a gym session?</h4>
  <div class="seg" role="group" aria-label="Session length">${[45, 60, 90].map((n) => html`<button type="button" data-act="prefMinutes" data-v="${n}" aria-pressed="${pf.minutes === n ? 'true' : 'false'}">${n} min</button>`)}</div>
  <h4 class="sub-h">What do you want to grow most?</h4>
  <div class="chips wrap">${GUIDE.muscles.map((a) => chip('prefFocus', a, a, pf.focus.includes(a)))}</div>
  <p class="tiny faint px4">These come first, so a short session never skips them. On 90 minutes you get more of them.</p>
  <h4 class="sub-h">Go easy on</h4>
  <div class="chips wrap">${GUIDE.easyKinds.filter(([k]) => k !== (jointOf() || {}).easy).map(([k, l]) => chip('prefEasy', k, l, pf.easy.includes(k)))}</div>
  <p class="tiny faint px4">${jointOf() ? jointOf().covered + ' ' : ''}Swaps in gentler exercises. If something hurts, stop and ask a doctor or physio.</p>
  <h4 class="sub-h">Cardio</h4>
  <div class="seg" role="group" aria-label="Cardio">${cardio.map(([k, l]) => html`<button type="button" data-act="prefCardio" data-v="${k}" aria-pressed="${pf.cardio === k ? 'true' : 'false'}">${l}</button>`)}</div>
  <p class="tiny faint px4">${note}</p>`;
}
function setupFoot() { return html`<button type="button" class="btn primary block" data-act="closeSheet">Done</button>`; }
function basicsSheet() {
  return html`<p class="small muted">The 2-minute version of what a first-timer needs to know.</p>
  <div class="group"><ol class="basics">${GUIDE.basics.map(([h, t]) => html`<li><b>${h}</b><span>${t}</span></li>`)}</ol></div>
  <div class="group"><a class="row" href="${GUIDE.search('gym machines for beginners how to use')}" target="_blank" rel="noopener">${icon('play')}<span class="grow"><span class="title">Watch beginner gym videos</span><span class="meta">Opens YouTube in your browser</span></span>${icon('out')}</a></div>`;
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
  const skip = avoidIds();
  const more = DEMO.list().filter((m) => m.g !== 'Cardio' && !skip.has(m.id) && !used.has(normName(m.name)) && match(m.name)).map((m) => [m.name, m.kit]);
  if (more.length) groups.push(['More exercises', more]);
  const exact = q && Array.from(used).concat(DEMO.list().map((m) => normName(m.name))).includes(normName(q));
  return html`<input type="search" id="ex-q" data-input="exQ" placeholder="Search exercises" value="${U.exQ || ''}" autocomplete="off" autocorrect="off" aria-label="Search exercises">
  ${q && !exact ? html`<div class="group"><button type="button" class="row add-row" data-act="pickEx" data-name="${(U.exQ || '').trim()}">${icon('plus')}<span class="grow">Add “${(U.exQ || '').trim()}”</span></button></div>` : ''}
  ${groups.map(([g, list]) => html`<h4 class="sub-h">${g}</h4><div class="group">${list.slice(0, 80).map(([n, meta]) => html`<button type="button" class="row" data-act="pickEx" data-name="${n}" data-key="ep-${n}">${thumbOf(moveOf(n), 'sm')}<span class="grow"><span class="title">${n}</span><span class="meta">${meta}</span></span></button>`)}</div>`)}
  ${!groups.length && !q ? html`<div class="group empty">No exercises found.</div>` : ''}${skip.size ? html`<p class="tiny faint px4">${planOf('avoid').note}</p>` : ''}`;
}
function exMenuSheet(sh) {
  const w = curWorkout();
  const ex = w && w.exercises && w.exercises[sh.i];
  if (!ex) return html`<div class="group empty">This exercise isn't in the session any more.</div>`;
  const n = w.exercises.length;
  const tg = ex.target || {};
  const m = moveOf(ex.name);
  return html`<div><div class="ex-name">${ex.name}</div>${tg.reps ? html`<div class="small muted">Plan: ${tg.sets} × ${tg.reps}${exUnit(ex) === 'sec' ? ' s' : ''}${tg.restSec ? `, rest ${tg.restSec} s` : ''}</div>` : ''}</div>
  <div class="group">
    ${m ? html`<button type="button" class="row" data-act="openDemo" data-name="${ex.name}" data-i="${sh.i}">${thumbOf(m, 'sm')}<span class="grow"><span class="title">How to do it</span><span class="meta">${m.kit}</span></span>${icon('right')}</button>` : ''}
    ${ex.alt ? html`<button type="button" class="row" data-act="exAlt" data-i="${sh.i}">${icon('swap')}<span class="grow"><span class="title">Swap to ${ex.alt}</span><span class="meta">The plan's alternative if the machine is busy</span></span></button>` : ''}
    ${ex.gentle ? html`<button type="button" class="row" data-act="exGentle" data-i="${sh.i}">${icon('joint')}<span class="grow"><span class="title">Make it gentler: ${lowFirst(ex.gentle.name)}</span><span class="meta">Sets you have logged stay as they are</span></span></button>` : ''}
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
      <label class="field"><span>Type</span><select id="wk-kind" name="kind">${cardioKinds('walk').map(([v, l]) => html`<option value="${v}"${attr(v === 'walk', 'selected')}>${l}</option>`)}</select></label>
      <label class="field"><span>Day</span><input id="wk-date" name="date" type="date" value="${date}" max="${today()}"></label>
      <label class="field"><span>Minutes</span><input id="wk-min" name="minutes" type="text" inputmode="numeric" autocomplete="off" value="${sh.min || ''}" required></label>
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
  if (!isTab(k)) return;
  U.tab = k;
  U.confirm = null;
  try { history.replaceState(null, '', '#' + k); } catch (e) { /* sandboxed frame */ }
  render();
  window.scrollTo(0, 0);
}
// A different day or session starts with the first unfinished exercise open and no timer running.
function resetTrainUi() { U.exOpen = null; U.act = {}; U.editNote = null; U.celebrate = null; U.fresh = null; stopHold(); }
function openSheet(sh, focusSel) {
  U.sheet = sh;
  U.focus = focusSel || null;
  renderNow();
}
/* A sheet is a dialog: focus moves into it, the page behind it can't be reached (no Tab stops, hidden from
   screen readers), and when it closes focus goes back to the control that opened it. */
let lastActed = null; // the last [data-act] control that was activated
let sheetFrom = null; // the control that opened the sheet on screen
let sheetShown = ''; // which sheet is on screen, so each new sheet takes focus once
function syncSheetFocus(root) {
  const sh = U.sheet;
  for (const el of root.children) el.inert = !!sh && !el.classList.contains('scrim') && !el.classList.contains('toast');
  const key = sh ? `${sh.kind}:${sh.id || ''}:${sh.i == null ? '' : sh.i}` : '';
  if (key === sheetShown) return;
  const was = sheetShown;
  sheetShown = key;
  if (sh) {
    if (!was) sheetFrom = lastActed && lastActed.isConnected ? lastActed : null;
    const box = root.querySelector('.sheet');
    if (box) { try { box.focus({ preventScroll: true }); } catch (e) { /* not focusable */ } }
  } else if (sheetFrom) {
    const back = sheetFrom;
    sheetFrom = null;
    if (back.isConnected) { try { back.focus({ preventScroll: true }); } catch (e) { /* gone */ } }
  }
}
// A demo opened from the picker returns to the picker when it is closed.
function closeSheet() { const back = U.sheet && U.sheet.from; U.sheet = back || null; U.exQ = ''; render(); }
function saveUi() { LS.set(KEY_UI, { trainView: U.trainView, looks: U.looks.seg }); }
const dayLabel = (d) => { const s = fmtDay(d); return s === 'Today' || s === 'Yesterday' ? s.toLowerCase() : s; };

function planTargetFor(name) {
  const ex = planExercises().get(normName(name));
  if (ex) return { target: { sets: ex.sets, reps: ex.reps, restSec: ex.restSec, unit: ex.unit || (TIMED.test(ex.name) ? 'sec' : 'reps') }, notes: ex.notes || '', alt: ex.alt || '' };
  const timed = TIMED.test(name);
  return { target: { sets: 3, reps: timed ? '20-40' : '10-15', restSec: 75, unit: timed ? 'sec' : 'reps' }, notes: '', alt: '' };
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
// The looks plan with its photos inside, so a backup from the synced app also brings them to the phone.
async function packLooks() {
  if (!S.looks || !S.looks.photos) return S.looks;
  const photos = {};
  await Promise.all(Object.entries(S.looks.photos).map(async ([k, p]) => {
    photos[k] = p;
    if (p.src || !p.id) return;
    try {
      const res = await fetch('/_blob/' + p.id);
      if (!res.ok) return;
      const blob = await res.blob();
      const src = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(blob); });
      photos[k] = { w: p.w, h: p.h, src };
    } catch (e) { /* this photo stays out of the backup */ }
  }));
  return Object.assign({}, S.looks, { photos });
}
async function importFile(el) {
  const file = el.files && el.files[0];
  el.value = '';
  if (!file) return;
  if (file.size > 25 * 1024 * 1024) { toast('That file is too big to be a backup', 'bad'); return; }
  let data;
  try { data = JSON.parse(await file.text()); } catch (e) { toast("That file isn't a Kasrat backup", 'bad'); return; }
  await loadData(data, false);
}
// Whose plan is it? A plan made for one person says so (`own`). A file for somebody else asks first, once there is something here to lose.
const ownerOf = (p) => (p && p.own ? String(p.own) : '');
const inUse = () => Object.keys(S.days).length > 0 || !!S.looks;
async function loadData(data, sure) {
  const ap = planFromAppPlan(data);
  const looks = data && data.looks && data.looks.v ? data.looks : null;
  const theirs = ap || (data && data.plan);
  if (!sure && theirs && inUse() && ownerOf(theirs) !== ownerOf(S.plan)) { U.swap = data; openSheet({ kind: 'swap', own: ownerOf(theirs), backup: !ap, looks: !!looks }); return; }
  if (ap) {
    savePlan(ap); const more = looks && await saveLooks(looks);
    if (ap.tabs) { U.tab = ""; setTab(tabNow()); } // a plan with its own tabs opens on its first one
    toast(more ? 'Your plan is loaded' : 'Training plan loaded'); return;
  }
  if (looks && !data.days) { toast(await saveLooks(looks) ? 'Looks plan loaded' : 'You already have a looks plan here'); return; }
  if (!data || typeof data !== 'object' || (data.app !== 'kasrat' && data.app !== 'rotli-reps' && !data.days)) { toast("That file isn't a Kasrat backup", 'bad'); return; }
  const r = mergeImport(data);
  const lk = looks && (S.mode === 'local' || !S.looks) && await saveLooks(looks);
  toast(`Imported ${plural(r.days, 'day')}${r.plan ? ', plus your plan' : ''}${lk ? ', plus your looks plan' : ''}`);
}
const CARDIO_OF_MOVE = { 'incline-walk': 'incline', run: 'run', bike: 'bike', rower: 'row', elliptical: 'elliptical', stairs: 'stairs', walk: 'walk' };
// Starts a workout from the exercises you picked (or adds them to today's session if one is already going).
function startOwn(date, names, title) {
  const dl = deloadFor(date);
  const lifts = []; const cardio = [];
  for (const name of names) {
    const m = moveOf(name);
    if (m && m.g === 'Cardio') { cardio.push({ kind: CARDIO_OF_MOVE[m.id] || 'walk', minutes: '20', km: '', done: false, notes: '' }); continue; }
    const p = planTargetFor(name);
    lifts.push({ key: uid('x'), name, target: p.target, notes: p.notes, alt: p.alt, sets: Array.from({ length: setCount(p.target.sets, dl) }, (_, j) => ({ kg: deloadKg(prefillKg(name, j, date), dl), reps: '', done: false })) });
  }
  mutateDay(date, (d) => {
    if (d.workout) {
      const have = new Set((d.workout.exercises || []).map((e) => normName(e.name)));
      d.workout.exercises = (d.workout.exercises || []).concat(lifts.filter((e) => !have.has(normName(e.name))));
      d.workout.cardio = (d.workout.cardio || []).concat(cardio);
      return;
    }
    d.workout = Object.assign(newWorkout(date, null), { title, planned: false, deload: dl ? dl.kind || 'deload' : '', exercises: lifts, cardio });
  });
  U.date = date; U.trainView = 'today';
  if (tabNow() !== 'train') setTab('train');
}
function openDemo(el) {
  const id = el.dataset.id;
  const name = el.dataset.name || '';
  const m = id ? DEMO.byId(id) : moveOf(name);
  if (!m) { toast("There's no demo for this one yet"); return; }
  const i = el.dataset.i != null ? +el.dataset.i : (U.sheet && U.sheet.kind === 'demo' ? U.sheet.i : null);
  const title = name && !/^(cardio|outdoor walk)$/i.test(name) ? name : m.name;
  const cur = U.sheet;
  const from = cur && ['build', 'pick', 'posture', 'pair'].includes(cur.kind) ? cur : cur && cur.kind === 'demo' ? cur.from || null : null;
  openSheet({ kind: 'demo', id: m.id, name, i, title, from });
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
    U.date = d; U.confirm = null; resetTrainUi();
    render();
  },
  dateToday: () => { U.date = today(); resetTrainUi(); render(); },
  goProgress: () => setTab('progress'),
  goTrain: (el) => { U.date = el.dataset.date || today(); U.trainView = 'today'; resetTrainUi(); setTab('train'); },
  startSession: (el) => {
    const date = el.dataset.date || U.date;
    const pd = suggestedDay(date);
    mutateDay(date, (d) => { if (!d.workout) d.workout = newWorkout(date, pd); });
    U.date = date; U.trainView = 'today'; resetTrainUi();
    if (tabNow() !== 'train') setTab('train');
  },
  startFree: (el) => {
    const date = el.dataset.date || U.date;
    mutateDay(date, (d) => { if (!d.workout) d.workout = newWorkout(date, null); });
    U.date = date; U.trainView = 'today'; U.exQ = '';
    if (tabNow() !== 'train') setTab('train');
    openSheet({ kind: 'exPick', mode: 'add' });
  },
  openWalk: (el) => openSheet({ kind: 'walk', date: el.dataset.date || U.date, min: el.dataset.min || '' }),
  openPick: (el) => openSheet({ kind: 'pick', date: el.dataset.date || U.date }),
  setCheck: (el) => {
    const date = el.dataset.date || today();
    const v = checkOf(date) === el.dataset.v ? '' : el.dataset.v;
    mutateDay(date, (d) => { if (v) d.check = v; else delete d.check; refit(d.workout, date, v); });
  },
  openJoint: () => openSheet({ kind: 'joint' }),
  toggleClear: (el) => {
    const id = el.dataset.id; const date = today();
    saveProfile({ cleared: Object.assign({}, S.profile && S.profile.cleared, { [id]: !cleared(id) }) });
    if ((S.days[date] || {}).workout) mutateDay(date, (d) => refit(d.workout, date, d.check || ''));
  },
  openPair: (el) => openSheet({ kind: 'pair', id: el.dataset.id, date: el.dataset.date || U.date, sub: `You and ${(partnerOf() || {}).name}, side by side` }),
  // The gentle version takes over for the sets that are left; sets already logged stay with the exercise they belong to.
  exGentle: (el) => {
    const i = +el.dataset.i; const date = U.date;
    const g = curWorkout() && curWorkout().exercises[i] && curWorkout().exercises[i].gentle;
    if (!g) return;
    editWorkoutOn(date, (w) => {
      const ex = w.exercises[i];
      const next = planEx(Object.assign({ joint: true, posture: ex.posture }, g, { from: ex.name, why: 'sore' }), date, deloadFor(date));
      const done = ex.sets.filter((s) => s.done);
      if (done.length) { ex.sets = done; ex.gentle = null; w.exercises.splice(i + 1, 0, next); } else w.exercises[i] = next;
    });
    closeSheet();
    toast(`Swapped to ${lowFirst(g.name)}`);
  },
  openStudio: (el) => openSheet({ kind: 'studio', date: el.dataset.date || U.date, from: U.sheet && U.sheet.kind === 'pick' ? U.sheet : null }),
  openClass: (el) => {
    const c = GUIDE.studio.find((x) => x.id === el.dataset.id);
    if (c) openSheet({ kind: 'studioClass', id: c.id, title: c.name, date: el.dataset.date || today(), from: U.sheet && U.sheet.kind === 'studio' ? U.sheet : null });
  },
  // Goes into that day's session, or starts a small session of its own that never counts as a gym day.
  addClass: (el) => {
    const c = GUIDE.studio.find((x) => x.id === el.dataset.id);
    const date = el.dataset.date || today();
    if (!c) return;
    if (U.date !== date) resetTrainUi();
    mutateDay(date, (d) => {
      if (!d.workout) d.workout = Object.assign(newWorkout(date, null), { title: 'The Studio', kind: 'cardio' });
      d.workout.cardio = (d.workout.cardio || []).concat([{ kind: 'studio', name: c.name, minutes: String(c.min), km: '', done: false, notes: c.how }]);
      U.scrollTo = 'c' + (d.workout.cardio.length - 1);
    });
    U.sheet = null; U.date = date; U.trainView = 'today';
    saveUi();
    if (tabNow() !== 'train') setTab('train');
    toast(`${c.name} added to ${dayLabel(date)}`);
  },
  openBuild: (el) => { U.build = { areas: [], names: [] }; openSheet({ kind: 'build', date: el.dataset.date || (U.sheet && U.sheet.date) || U.date }); },
  openBasics: () => openSheet({ kind: 'basics', from: U.sheet && U.sheet.kind === 'demo' ? U.sheet : null }),
  startTpl: (el) => {
    const date = el.dataset.date || U.date;
    const pd = gymCycle(activePhase(date), checkOf(date))[+el.dataset.k];
    if (!pd) return;
    mutateDay(date, (d) => {
      const had = d.workout;
      if (had && (had.exercises || []).length) return;
      d.workout = newWorkout(date, pd);
      // A walk or Studio class already logged that day stays with the session.
      if (had) { d.workout.cardio = d.workout.cardio.concat(had.cardio || []); d.workout.notes = had.notes || ''; }
    });
    U.sheet = null; U.date = date; U.trainView = 'today'; resetTrainUi();
    if (tabNow() !== 'train') setTab('train'); else render();
  },
  buildArea: (el) => { const b = buildState(); const v = el.dataset.v; b.areas = b.areas.includes(v) ? b.areas.filter((x) => x !== v) : b.areas.concat([v]); render(); },
  buildToggle: (el) => { const b = buildState(); const n = el.dataset.name; b.names = b.names.includes(n) ? b.names.filter((x) => x !== n) : b.names.concat([n]); render(); },
  buildPreset: (el) => { const p = GUIDE.presets[+el.dataset.i]; buildState().names = presetOn(p) ? [] : presetNames(p); render(); },
  buildStart: () => {
    const b = U.build; const sh = U.sheet;
    if (!b || !b.names.length || !sh) return;
    const preset = GUIDE.presets.find(presetOn);
    const names = b.names.slice();
    U.sheet = null; U.build = null;
    startOwn(sh.date || U.date, names, preset ? preset.name : 'My workout');
  },
  demoSpeed: (el) => DEMO.speed(el.closest('.stage')),
  openSetup: () => { if (!(S.profile && S.profile.prefs && S.profile.prefs.seen)) setPrefs({ seen: true }); openSheet({ kind: 'setup' }); },
  dismissSetup: () => setPrefs({ seen: true }),
  useSuggested: () => { setPrefs(Object.assign({}, suggested(), { seen: true })); toast('Plan fitted to you'); },
  prefMinutes: (el) => setPrefs({ minutes: +el.dataset.v }),
  prefCardio: (el) => setPrefs({ cardio: el.dataset.v }),
  prefFocus: (el) => { const v = el.dataset.v; const cur = prefs().focus; setPrefs({ focus: cur.includes(v) ? cur.filter((x) => x !== v) : cur.concat([v]) }); },
  prefEasy: (el) => { const v = el.dataset.v; const cur = prefs().easy; setPrefs({ easy: cur.includes(v) ? cur.filter((x) => x !== v) : cur.concat([v]) }); },
  openDemo: (el) => openDemo(el),
  demoToggle: (el) => DEMO.toggle(el.closest('.stage')),
  movesOpen: (el) => { const k = el.dataset.k; U.movesOpen = U.movesOpen === k ? '' : k; if (U.movesOpen) U.scrollTo = 'acc-' + k; render(); },
  toggleList: () => { U.todayList = !U.todayList; render(); },
  toggleStart: () => { U.startOpen = !startOpen(); render(); },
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
  progView: (el) => { U.progView = el.dataset.v; render(); },
  calShift: (el) => {
    const [y, m] = (U.calMonth || today().slice(0, 7)).split('-').map(Number);
    const d = new Date(y, m - 1 + (+el.dataset.n || 0), 1);
    U.calMonth = `${d.getFullYear()}-${pad2(d.getMonth() + 1)}`;
    render();
  },
  bestsAll: () => { U.bestsAll = !U.bestsAll; render(); },
  moreHist: () => { U.histN = (U.histN || 12) + 12; render(); },
  finishSession: () => {
    const date = U.date;
    editWorkout((w) => { w.finished = new Date().toISOString(); });
    stopRest(); stopHold();
    U.exOpen = '-'; U.celebrate = date;
    window.scrollTo(0, 0);
  },
  reopenSession: () => { U.celebrate = null; U.exOpen = null; editWorkout((w) => { w.finished = null; }); },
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
  setFeel: (el) => editWorkout((w) => { const v = el.dataset.v; w.feel = w.feel === v ? '' : v; }),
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
    const date = U.date;
    let rest = 0;
    editWorkout((w) => {
      const ex = w.exercises[i];
      const s = ex && ex.sets[j];
      if (!s) return;
      const key = xk(ex, i);
      if (kgEl) setKg(ex, j, cleanNum(kgEl.value));
      if (rpEl) s.reps = cleanNum(rpEl.value);
      s.done = !s.done;
      U.act = Object.assign({}, U.act, { [key]: null });
      if (!s.done) { U.exOpen = key; U.act[key] = j; U.fresh = null; return; } // tapping a logged set opens it again to change
      U.fresh = `${key}:${j}`;
      const now = setNow(ex, j, lastPerformance(ex.name, date));
      if (!has(s.reps)) s.reps = now.reps;
      if (!has(s.kg)) s.kg = now.kg;
      const left = w.exercises.some((e) => (e.sets || []).some((x) => !x.done));
      if (!left) { U.exOpen = '-'; } else if (ex.sets.every((x) => x.done)) { U.exOpen = null; U.scrollTo = openKey(w); }
      if (left) rest = num(ex.target && ex.target.restSec) || 90;
    });
    if (rest) startRest(rest);
  },
  exOpen: (el) => {
    const k = el.dataset.key;
    const w = curWorkout();
    const now = w ? openKey(w) : '';
    U.exOpen = now === k ? '-' : k;
    U.scrollTo = U.exOpen === '-' ? null : k;
    render();
  },
  pickSet: (el) => {
    const i = +el.dataset.i;
    const w = curWorkout();
    const ex = w && w.exercises[i];
    if (ex) { U.act = Object.assign({}, U.act, { [xk(ex, i)]: +el.dataset.j }); render(); }
  },
  step: (el) => {
    const i = +el.dataset.i; const j = +el.dataset.j;
    const f = el.dataset.f === 'kg' ? 'kg' : 'reps';
    const dir = +el.dataset.d || 0;
    const field = document.getElementById(`${f === 'kg' ? 'kg' : 'rp'}-${i}-${j}`);
    let out = '';
    editWorkout((w) => {
      const ex = w.exercises[i];
      const s = ex && ex.sets[j];
      if (!s) return;
      const now = setNow(ex, j, lastPerformance(ex.name, U.date));
      const typed = field && has(field.value) ? cleanNum(field.value) : '';
      const base = num(typed) ?? num(s[f]) ?? num(now[f]) ?? 0;
      const by = f === 'kg' ? kgStep(ex) : (exUnit(ex) === 'sec' ? 5 : 1);
      out = String(Math.max(0, r1(base + dir * by)));
      if (f === 'kg') setKg(ex, j, out); else s.reps = out;
    });
    if (field && out !== '') field.value = out; // a box with the cursor in it is not redrawn
  },
  applySugg: (el) => {
    const i = +el.dataset.i;
    const kg = String(+el.dataset.kg);
    editWorkout((w) => { const ex = w.exercises[i]; if (ex) for (const s of ex.sets) if (!s.done) s.kg = kg; });
  },
  blurField: () => { const a = document.activeElement; if (a && a.blur) a.blur(); },
  holdStart: (el) => startHold(+el.dataset.i, +el.dataset.j),
  holdStop: (el) => stopHold(true, +el.dataset.i, +el.dataset.j),
  holdCancel: () => { stopHold(); render(); },
  exWeighted: (el) => editWorkout((w) => { const ex = w.exercises[+el.dataset.i]; if (ex) ex.weighted = true; }),
  editNote: (el) => { U.editNote = el.dataset.key; U.focus = '#mn-input'; render(); },
  cancelNote: () => { U.editNote = null; render(); },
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
    U.trainView = 'today'; resetTrainUi();
    saveUi();
    if (tabNow() !== 'train') setTab('train'); else { render(); window.scrollTo(0, 0); }
  },
  planPhase: (el) => { U.planPhase = +el.dataset.i; render(); },
  exportCsv: () => download(`kasrat-sets-${today()}.csv`, buildCsv(), 'text/csv'),
  swapYes: () => { const d = U.swap; U.swap = null; closeSheet(); if (d) loadData(d, true); },
  exportJson: async () => { const all = Object.assign(exportState(), { looks: await packLooks() }); download(`kasrat-backup-${today()}.json`, JSON.stringify(all), 'application/json'); },
  restAdd: () => { if (U.rest) { U.rest.end += 30000; scheduleBeep(); render(); } },
  restSkip: () => stopRest(),
  scrim: (el, e) => { if (e.target === el) closeSheet(); },
  closeSheet: () => closeSheet(),
  table: (el) => { const id = el.dataset.id; U.tables = Object.assign({}, U.tables, { [id]: !U.tables[id] }); render(); },
  toastUndo: () => { const t = U.toast; if (t && t.undo) { U.toast = null; t.undo(); toast('Undone'); } },
};
Object.assign(ACT, LOOKS.act, FOOD.act);
const CHG = {
  woNotes: (el) => editWorkout((w) => { w.notes = String(el.value).slice(0, 1000); }),
  setField: (el) => {
    const i = +el.dataset.i; const j = +el.dataset.j; const f = el.dataset.f === 'kg' ? 'kg' : 'reps';
    const v = cleanNum(el.value);
    editWorkout((w) => { const ex = w.exercises[i]; const s = ex && ex.sets[j]; if (!s) return; if (f === 'kg') setKg(ex, j, v); else s.reps = v; });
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
Object.assign(CHG, LOOKS.chg, FOOD.chg);
Object.assign(INP, LOOKS.inp);
const SUB = {
  saveNote: (form) => {
    const v = String(new FormData(form).get('note') || '').trim().slice(0, 80);
    const k = normName(form.dataset.name);
    const all = Object.assign({}, (S.profile && S.profile.machineNotes) || {});
    if (v) all[k] = v; else delete all[k];
    U.editNote = null;
    saveProfile({ machineNotes: all });
  },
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
function playBeeps(at) { // two short beeps from audio time `at`
  if (!audioCtx) return;
  try {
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
function scheduleBeep() {
  for (const o of beeps) { try { o.stop(); } catch (e) { /* already stopped */ } }
  beeps = [];
  if (!audioCtx || !U.rest) return;
  playBeeps(audioCtx.currentTime + Math.max(0, (U.rest.end - Date.now()) / 1000));
}
function warmAudio() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) { audioCtx = audioCtx || new AC(); if (audioCtx.state === 'suspended') audioCtx.resume(); }
  } catch (e) { audioCtx = null; }
}
function startRest(sec) {
  U.rest = { end: Date.now() + sec * 1000 };
  clearInterval(restTimer);
  restTimer = setInterval(tickRest, 500);
  warmAudio();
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
/* ---------- hold timer ---------- */
let holdTimer = 0;
function startHold(i, j) {
  const w = curWorkout();
  const ex = w && w.exercises[i];
  if (!ex) return;
  if (U.rest) stopRest();
  warmAudio();
  const rr = repRange(ex.target && ex.target.reps);
  U.hold = { key: xk(ex, i), j, start: Date.now(), goal: rr ? rr.lo : 0, reached: false };
  clearInterval(holdTimer);
  holdTimer = setInterval(tickHold, 250);
  render();
}
function tickHold() {
  const h = U.hold;
  if (!h) { clearInterval(holdTimer); return; }
  const sec = Math.floor((Date.now() - h.start) / 1000);
  const el = document.getElementById('hold-t');
  if (el) el.textContent = fmtClock(sec);
  if (h.goal && !h.reached && sec >= h.goal) {
    h.reached = true;
    if (el && el.parentNode) el.parentNode.classList.add('reached');
    playBeeps(audioCtx ? audioCtx.currentTime : 0);
  }
}
// Stops the timer. With log set, the seconds held go into that set and the set is ticked, which starts the rest.
function stopHold(log, i, j) {
  const h = U.hold;
  U.hold = null;
  clearInterval(holdTimer);
  if (!h || !log) return;
  const sec = String(Math.max(1, Math.round((Date.now() - h.start) / 1000)));
  editWorkout((w) => { const s = w.exercises[i] && w.exercises[i].sets[j]; if (s) s.reps = sec; });
  ACT.toggleSet({ dataset: { i: String(i), j: String(j) } });
}
let wakeLock = null;
let wakeBusy = false;
async function syncWakeLock() {
  if (wakeBusy || !('wakeLock' in navigator)) return;
  const w = curWorkout();
  const want = tabNow() === 'train' && U.trainView === 'today' && !!w && !w.finished && document.visibilityState === 'visible';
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
  DEMO.figure(planOf('figure'));
  fillThumbs(root);
  DEMO.mount(root);
  document.body.style.overflow = U.sheet ? 'hidden' : '';
  syncSheetFocus(root);
  if (U.focus) {
    const el = document.querySelector(U.focus);
    U.focus = null;
    if (el) { try { el.focus({ preventScroll: true }); } catch (e) { /* not focusable */ } }
  }
  syncWakeLock();
  document.body.classList.toggle('resting', !!U.rest);
  if (U.scrollTo) {
    const k = U.scrollTo;
    U.scrollTo = null;
    requestAnimationFrame(() => {
      const el = k && Array.from(root.querySelectorAll('[data-key]')).find((n) => n.getAttribute('data-key') === k);
      if (el) el.scrollIntoView({ block: 'start', behavior: reducedMotion() ? 'auto' : 'smooth' });
    });
  }
}
// Draw the thumbnails that are new or changed. Those inside a closed list wait until it is opened.
function fillThumbs(root) {
  for (const el of root.querySelectorAll('[data-thumb]:empty')) {
    if (el.closest('details:not([open])')) continue;
    const [id, who] = el.getAttribute('data-thumb').split('|');
    el.innerHTML = DEMO.thumb(DEMO.byId(id), who);
  }
  for (const el of root.querySelectorAll('[data-art]:empty')) el.innerHTML = LOOKS.draw(el.getAttribute('data-art'));
}
const reducedMotion = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
function onHash() {
  const h = String(location.hash || '').replace(/^#/, '');
  if (h === 'moves') { U.tab = 'train'; U.trainView = 'moves'; render(); return; }
  if (isTab(h) && h !== U.tab) { U.tab = h; render(); }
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
  if (fn) { lastActed = el; fn(el, e); }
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
document.addEventListener('focusin', (e) => { const t = e.target; if (t.matches && t.matches('.step-v input')) setTimeout(() => { try { t.setSelectionRange(0, 99); } catch (x) { t.select(); } }, 0); });
// A filter chip that keyboard focus reaches while only partly in view is scrolled fully in, ring included.
// A closed list draws its thumbnails when you open it.
document.addEventListener('toggle', (e) => { if (e.target.open) fillThumbs(e.target); }, true);
document.addEventListener('focusin', (e) => { const t = e.target; if (t.matches && t.matches('.chips > .chip:focus-visible')) t.scrollIntoView({ block: 'nearest', inline: 'nearest' }); });
/* iPhone can leave the page panned up after the keyboard closes: the tab bar and the rest timer float in the middle
   of the screen and the title bar is out of sight. When no field has focus and the screen is still offset from where
   the page thinks it is, scroll the page to where the screen already is, so nothing visibly moves. */
const FIELD = /^(INPUT|TEXTAREA|SELECT)$/;
let realignTimers = [];
function panned() {
  const vv = window.visualViewport;
  const a = document.activeElement;
  return vv && vv.scale <= 1.01 && vv.offsetTop >= 2 && !(a && FIELD.test(a.tagName)) ? vv : null; // not zoomed, keyboard gone
}
function realignViewport() {
  if (!panned()) return;
  const y = window.scrollY;
  setTimeout(() => { // only once it has stopped moving
    const vv = panned();
    if (!vv || window.scrollY !== y) return;
    window.scrollTo(vv.pageLeft, vv.pageTop);
    setTimeout(() => { // still off? a 1px scroll there and back is what a finger swipe does
      if (!panned()) return;
      const dy = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2 ? -1 : 1;
      window.scrollBy(0, dy);
      requestAnimationFrame(() => window.scrollBy(0, -dy));
    }, 200);
  }, 150);
}
function realignSoon() {
  realignTimers.forEach(clearTimeout);
  realignTimers = [400, 1100].map((ms) => setTimeout(realignViewport, ms)); // the keyboard takes about 300 ms to go
}
document.addEventListener('focusout', (e) => { if (FIELD.test(e.target.tagName || '')) realignSoon(); });
if (window.visualViewport) window.visualViewport.addEventListener('resize', realignSoon);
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
