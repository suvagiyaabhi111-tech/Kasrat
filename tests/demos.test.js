// node tests/demos.test.js: every demo solves to real numbers at every moment, and plan names map to the right demo.
global.window = { matchMedia: () => ({ matches: false }) };
global.document = { addEventListener() {}, querySelectorAll: () => [] };
global.performance = { now: () => 0 };
const fs = require('fs');
const assert = require('assert');
eval(fs.readFileSync(__dirname + '/../src/moves.js', 'utf8') + ';global.DEMO = DEMO;');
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
console.log('ok:', DEMO._all().length, 'demos');
