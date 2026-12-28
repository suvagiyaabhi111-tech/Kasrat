// node tests/demos.test.js: every demo solves to real numbers at every moment, and plan names map to the right demo.
global.window = { matchMedia: () => ({ matches: false }) };
global.document = { addEventListener() {}, querySelectorAll: () => [] };
global.performance = { now: () => 0 };
const fs = require('fs');
const assert = require('assert');
eval(fs.readFileSync(__dirname + '/../src/moves.js', 'utf8') + ';global.DEMO = DEMO;');
eval(fs.readFileSync(__dirname + '/../src/guide.js', 'utf8') + ';global.GUIDE = GUIDE;');
for (const m of DEMO._all()) for (let t = 0; t < 6; t += 0.25) {
  assert(!/NaN|undefined/.test(DEMO._scene(m, DEMO._stateAt(m, t).f, {})), `${m.id} at ${t}s`);
}
const cases = {
  'Goblet squat to a box': 'goblet-box', 'Hack squat or front squat': 'hack', 'Lat pulldown': 'pulldown',
  'Seated cable row': 'cablerow', 'Assisted pull-up machine': 'assisted', 'Strict pull-ups': 'pullup',
  'Incline push-up, hands on a bench': 'inclinepush', 'Pec deck': 'pecdeck', 'Dumbbell Romanian deadlift': 'rdl', 'Plank, 45 s': 'plank',
};
for (const [name, id] of Object.entries(cases)) assert.strictEqual((DEMO.find(name) || {}).id, id, name);
assert.strictEqual(DEMO.forCardio('swim'), null);
assert.strictEqual(DEMO.forCardio('studio'), null);
// The built-in plan is public: no body measurements or diet targets, and every exercise and swap has a demo.
const plan = require('../src/plan.json');
for (const k of ['startWeightKg', 'weightKg', 'heightCm', 'age']) assert(!(k in plan.goal), 'personal field in public plan: ' + k);
assert(!plan.targets, 'diet targets stay out of the public plan');
for (const ph of plan.phases) for (const d of Object.values(ph.week)) for (const e of d.exercises || []) for (const n of [e.name, e.alt]) if (n) assert(DEMO.find(n), 'no demo for ' + n);
// Every demo has form help, an area, and a name that finds itself again.
const { YT, MISTAKES, AREA_OF } = GUIDE._data;
for (const m of DEMO._all()) {
  assert(MISTAKES[m.id] && MISTAKES[m.id].length >= 2, 'mistakes for ' + m.id);
  assert(AREA_OF[m.id], 'area for ' + m.id);
  assert(GUIDE.of(m).search.startsWith('https://www.youtube.com/results?search_query='), 'search for ' + m.id);
}
for (const m of DEMO.list()) assert.strictEqual(DEMO.find(m.name).id, m.id, 'name round trip: ' + m.name);
for (const id of Object.keys(YT)) { assert(DEMO.byId(id), 'video for unknown move ' + id); assert(/^[A-Za-z0-9_-]{11}$/.test(YT[id][0]), 'video id shape: ' + id); }
for (const p of GUIDE.presets) for (const id of p.ids) assert(DEMO.byId(id), 'preset move ' + id);
// Every class in the Studio list says how long it is, when to do it, what it is for and how to start it.
for (const c of GUIDE.studio) { for (const k of ['id', 'name', 'length', 'when', 'why', 'how']) assert(c[k], `studio class ${c.id || c.name}: ${k}`); assert(c.min > 0, 'minutes for ' + c.id); }
// "Make it yours" tables only point at real demos.
const { BONUS, EASY } = GUIDE._data;
for (const ids of Object.values(BONUS)) for (const id of ids) assert(DEMO.byId(id), 'bonus move ' + id);
for (const [kind, map] of Object.entries(EASY)) for (const [from, to] of Object.entries(map)) { assert(DEMO.byId(from), kind + ' swap from ' + from); for (const id of to) assert(DEMO.byId(id), kind + ' swap to ' + id); }
// Looks: every garment draws to real numbers from the front, and an unknown one is left out.
eval(fs.readFileSync(__dirname + '/../src/wear.js', 'utf8') + ';global.WEAR = WEAR;');
for (const p of WEAR.parts.concat(['no-such-garment'])) for (const view of ['full', 'top', 'legs', 'tee', 'face']) {
  const svg = WEAR.draw({}, [{ p, c: '#22335A' }], { view });
  assert(svg.startsWith('<svg') && !/NaN|undefined|null/.test(svg), `garment ${p} in ${view}`);
}
console.log('ok:', DEMO._all().length, 'demos,', Object.keys(YT).length, 'with a video');
