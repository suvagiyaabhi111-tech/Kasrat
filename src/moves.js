/* ================= exercise demos =================
   One jointed figure, seen from the side (or from the front for arm raises and flyes).
   Each move is a few key poses; between them the pose is blended and the arms and legs are
   solved with two-bone IK, so feet stay planted and hands stay on the bar or handle.
   Colours: figure = ink, working muscles = madder, the weight that moves = haldi, padding = indigo tint. */
const DEMO = (() => {
  'use strict';
  const TOR = 46, NECK = 5, HR = 9, UA = 27, FA = 25, TH = 38, SH = 37, FT = 12;
  let WOMAN = false; // the figure the plan asks for: DEMO.figure('woman')
  const SW = () => (WOMAN ? 12 : 13), HW = () => (WOMAN ? 8.6 : 8); // half the width of the shoulders and of the hips
  const G = 188; // floor line
  const R = Math.PI / 180;
  const DEP = [-3, -2]; // far-side limbs sit a little up and back
  const lerp = (a, b, k) => a + (b - a) * k;
  const at = (p, a, l) => [p[0] + l * Math.sin(a * R), p[1] + l * Math.cos(a * R)];
  const add = (p, q) => [p[0] + q[0], p[1] + q[1]];
  const ang = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]) / R;
  const cl = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const f1 = (v) => Math.round(v * 10) / 10;

  function ik(root, target, a, b, hint) {
    const dx = target[0] - root[0];
    const dy = target[1] - root[1];
    const d = cl(Math.hypot(dx, dy), Math.abs(a - b) + 0.01, a + b - 0.01);
    const base = Math.atan2(dy, dx);
    const al = Math.acos(cl((a * a + d * d - b * b) / (2 * a * d), -1, 1));
    const c1 = [root[0] + a * Math.cos(base + al), root[1] + a * Math.sin(base + al)];
    const c2 = [root[0] + a * Math.cos(base - al), root[1] + a * Math.sin(base - al)];
    const mx = (root[0] + target[0]) / 2;
    const my = (root[1] + target[1]) / 2;
    const h = hint || [0, 1];
    const s1 = (c1[0] - mx) * h[0] + (c1[1] - my) * h[1];
    const s2 = (c2[0] - mx) * h[0] + (c2[1] - my) * h[1];
    const j = s1 >= s2 ? c1 : c2;
    const e = Math.atan2(target[1] - j[1], target[0] - j[0]);
    return [j, [j[0] + b * Math.cos(e), j[1] + b * Math.sin(e)]];
  }
  const limb = (root, tgt, a1, a2, L1, L2, hint) => {
    if (tgt) return ik(root, tgt, L1, L2, hint);
    const j = at(root, a1 || 0, L1);
    return [j, at(j, a2 || 0, L2)];
  };

  /* ---------- pose solving ---------- */
  function side(f) {
    const hip = f.hip;
    const sho = at(hip, f.t, TOR);
    const neck = at(sho, f.t + (f.hd || 0), NECK);
    const head = at(sho, f.t + (f.hd || 0), NECK + HR);
    const hipF = add(hip, DEP);
    const shoF = add(sho, DEP);
    const ul = f.uaL ?? UA; // shorter when the upper arm points at you
    const [elb, hand] = limb(sho, f.h, f.ua, f.fa, ul, FA, f.eh);
    const [elbF, handF] = limb(shoF, f.hf || (f.h && add(f.h, DEP)), f.uaF ?? f.ua, f.faF ?? f.fa, ul, FA, f.ehF || f.eh);
    const [knee, ank] = limb(hip, f.f, f.th, f.sn, TH, SH, f.kh || [1, 0]);
    const [kneeF, ankF] = limb(hipF, f.ff || (f.f && add(f.f, DEP)), f.thF ?? f.th, f.snF ?? f.sn, TH, SH, f.khF || f.kh || [1, 0]);
    const toe = at(ank, f.ft ?? 90, FT);
    const toeF = at(ankF, f.ftF ?? f.ft ?? 90, FT);
    return { view: 'side', hip, sho, neck, head, hipF, shoF, elb, hand, elbF, handF, knee, ank, toe, kneeF, ankF, toeF, t: f.t, ld: f.ld || 0, up: f.level ? [0, -1] : null };
  }
  function front(f) {
    const c = f.hip;
    const nk = at(c, f.t, TOR);
    const head = at(nk, f.t, NECK + HR);
    const shoR = [nk[0] + SW(), nk[1] + 3];
    const shoL = [nk[0] - SW(), nk[1] + 3];
    const hipR = [c[0] + HW(), c[1]];
    const hipL = [c[0] - HW(), c[1]];
    const mir = (p) => [2 * c[0] - p[0], p[1]];
    let elbR, handR, elbL, handL;
    if (f.h) {
      const eh = f.eh || [1, 0.4];
      [elbR, handR] = ik(shoR, f.h, UA, FA, eh);
      [elbL, handL] = ik(shoL, mir(f.h), UA, FA, [-eh[0], eh[1]]);
    } else {
      const ul = f.uaL ?? UA;
      elbR = at(shoR, f.ua, ul); handR = at(elbR, f.fa, FA);
      elbL = at(shoL, f.ua2 ?? -f.ua, ul); handL = at(elbL, f.fa2 ?? -f.fa, FA); // ua2, fa2: the other arm does something else
    }
    // thL and shL: a thigh or shin that points at you looks shorter. The names ending in 2 are the other leg.
    const tl = f.thL || TH;
    const sl = f.shL || SH;
    const kneeR = at(hipR, f.th ?? 3, tl);
    const ankR = at(kneeR, f.sn ?? 2, sl);
    const kneeL = at(hipL, f.th2 ?? -(f.th ?? 3), f.thL2 || tl);
    const ankL = at(kneeL, f.sn2 ?? -(f.sn ?? 2), f.shL2 || sl);
    return { view: 'front', c, neck: nk, head, shoR, shoL, hipR, hipL, elbR, handR, elbL, handL, kneeR, ankR, kneeL, ankL, hand: handR, handF: handL, ld: f.ld || 0, sq: f.sq || 0, lie: f.lie || 0 };
  }
  // A figure lying on its side is the front figure turned a quarter to the left: head left, feet right, the R side on top.
  const turn = (c, p) => [c[0] + p[1] - c[1], c[1] - p[0] + c[0]];
  function mix(a, b, k) {
    const o = {};
    for (const key of new Set(Object.keys(a).concat(Object.keys(b)))) {
      const x = a[key];
      const y = b[key];
      if (x == null) o[key] = y;
      else if (y == null) o[key] = x;
      else if (Array.isArray(x)) o[key] = [lerp(x[0], y[0], k), lerp(x[1], y[1], k)];
      else if (typeof x === 'number') o[key] = lerp(x, y, k);
      else o[key] = k < 0.5 ? x : y;
    }
    return o;
  }

  /* ---------- drawing ---------- */
  const ln = (a, b, w, c, extra) => `<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"${extra || ''}/>`;
  const ci = (p, r, fill, extra) => `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${r}" fill="${fill}"${extra || ''}/>`;
  const rc = (x, y, w, h, rx, fill) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${rx}" fill="${fill}"/>`;
  const pl = (pts, w, c) => `<polyline points="${pts.map((p) => f1(p[0]) + ',' + f1(p[1])).join(' ')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const FIG = 'var(--fig)', FAR = 'var(--fig-far)', MUS = 'var(--muscle)', STEEL = 'var(--steel)', PAD = 'var(--pad)', LOAD = 'var(--load)', CAB = 'var(--cable)', PLATE = 'var(--plate)', STAGE = 'var(--stage)';

  // Muscle patches: [segment, from, to, side (+1 back of limb / front of torso)]. The work is drawn as a red belly on the body.
  const MUSCLE = {
    quads: ['th', 0.18, 0.85, -1], glutes: ['th', -0.06, 0.3, 1], hams: ['th', 0.3, 0.88, 1],
    calves: ['sn', 0.12, 0.55, 1], hipflex: ['th', 0.02, 0.38, -1],
    chest: ['tor', 0.62, 0.93, 1], abs: ['tor', 0.1, 0.58, 1], obliques: ['tor', 0.12, 0.55, 0],
    lats: ['tor', 0.42, 0.86, -1], upperback: ['tor', 0.72, 1, -1], lowback: ['tor', 0.04, 0.42, -1],
    delts: ['ua', -0.04, 0.34, 0], reardelt: ['ua', -0.04, 0.32, 1],
    biceps: ['ua', 0.28, 0.86, -1], triceps: ['ua', 0.2, 0.86, 1], neck: ['nk', 0.2, 0.62, 1],
  };
  const SEGR = { th: [7, 5], sn: [5, 3.2], tor: [8, 7], ua: [5, 4], fa: [4, 3], nk: [4.4, 3.8] };

  // ----- the figure: tapered limbs, a shaped torso, skin, clothes, shoes and hair -----
  const COLOR = { skin: 'var(--skin)', skinF: 'var(--skin-far)', shirt: 'var(--shirt)', shorts: 'var(--shorts)', shortsF: 'var(--shorts-far)', shoe: 'var(--shoe)', shoeF: 'var(--shoe-far)', sole: 'var(--sole)', hair: 'var(--hair)' };
  const MONO = { skin: 'var(--fig-thumb)', skinF: 'var(--fig-thumb-far)', shirt: 'var(--fig-thumb)', shorts: 'var(--fig-thumb)', shortsF: 'var(--fig-thumb-far)', shoe: 'var(--fig-thumb)', shoeF: 'var(--fig-thumb-far)', sole: 'var(--fig-thumb)', hair: 'var(--fig-thumb)', mono: true };
  const pt = (p) => f1(p[0]) + ',' + f1(p[1]);
  const mid = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  const away = (p, v, k) => [p[0] + v[0] * k, p[1] + v[1] * k];
  // A tapered limb from a to b: radius r0 at a, r1 at b. fr and bk swell the front and back edge in the middle (a muscle belly).
  function shape(a, b, r0, r1, col, fr = 0, bk = 0) {
    const [ux, uy] = unit(a, b);
    const nx = uy, ny = -ux; // the front of a right-facing body
    const m = mid(a, b, 0.5);
    const rm = (r0 + r1) / 2;
    const c1 = [m[0] + nx * (rm + 2 * fr), m[1] + ny * (rm + 2 * fr)];
    const c2 = [m[0] - nx * (rm + 2 * bk), m[1] - ny * (rm + 2 * bk)];
    return `<path d="M${pt([a[0] + nx * r0, a[1] + ny * r0])}Q${pt(c1)} ${pt([b[0] + nx * r1, b[1] + ny * r1])}L${pt([b[0] - nx * r1, b[1] - ny * r1])}Q${pt(c2)} ${pt([a[0] - nx * r0, a[1] - ny * r0])}Z" fill="${col}"/>` + ci(a, r0, col) + ci(b, r1, col);
  }
  const smooth = (p) => { let d = ''; for (let i = 1; i < p.length - 1; i++) d += `Q${pt(p[i])} ${pt(mid(p[i], p[i + 1], 0.5))}`; return d + `L${pt(p[p.length - 1])}`; };
  const tableAt = (T, t, i) => { for (let k = 1; k < T.length; k++) if (t <= T[k][0]) { const a = T[k - 1]; const b = T[k]; return a[i] + (b[i] - a[i]) * ((t - a[0]) / (b[0] - a[0] || 1)); } return T[T.length - 1][i]; };
  const closedPath = (A, B, col) => `<path d="M${pt(A[0])}${smooth(A)}L${pt(B[B.length - 1])}${smooth(B.slice().reverse())}Z" fill="${col}"/>`;
  // Side torso from the shoulder (0) to the hip (1): [t, front half-width, back half-width]
  const TORSO = [[0, 5.4, 6], [0.16, 8.8, 6.6], [0.4, 7.8, 6.2], [0.68, 6.9, 6], [1, 7.3, 8]];
  const TORSO_W = [[0, 5, 5.4], [0.2, 9, 6], [0.42, 6.8, 5.2], [0.68, 6, 5.6], [1, 7.4, 8.9]];
  function torsoShape(J, t0, t1, grow, col) {
    const [ux, uy] = unit(J.sho, J.hip);
    const nx = uy, ny = -ux;
    const A = []; const B = [];
    for (let k = 0; k <= 8; k++) {
      const t = t0 + (t1 - t0) * (k / 8);
      const c = mid(J.sho, J.hip, t);
      const wf = tableAt(WOMAN ? TORSO_W : TORSO, t, 1) + grow; const wb = tableAt(WOMAN ? TORSO_W : TORSO, t, 2) + grow;
      A.push([c[0] + nx * wf, c[1] + ny * wf]); B.push([c[0] - nx * wb, c[1] - ny * wb]);
    }
    return closedPath(A, B, col);
  }
  // A loose plait that hangs down from the back of the head, whichever way the body leans.
  function plait(p, sho, C) {
    const back = Math.sign(p[0] - sho[0]) || -1;
    const room = G - 4 - p[1]; // lying down, the plait rests on the floor instead of going through it
    const pts = room > 21 ? [p, [p[0] + back * 1.6, p[1] + 7], [p[0] + back * 1.2, p[1] + 14], [p[0] + back * 0.4, p[1] + 20.5]]
      : [p, [p[0] + back * 5, p[1] + Math.min(room, 4)], [p[0] + back * 12, p[1] + Math.min(room, 7)], [p[0] + back * 18, p[1] + Math.min(room, 8)]];
    return pts.map((q, i) => ci(q, [3.8, 3.5, 3, 2][i], C.hair)).join('') + ln(pts[0], pts[2], 4.6, C.hair) + ln(pts[2], pts[3], 3, C.hair);
  }
  function headSide(J, C) {
    const hu = J.up || unit(J.neck, J.head); const d = [-hu[0], -hu[1]]; const f = [d[1], -d[0]]; // up: the eyes stay level while the head slides
    const c = J.head;
    let s = shape(J.sho, c, 3.9, 3.3, C.skin);
    if (WOMAN) s = plait(away(away(c, f, -HR + 0.6), d, 2.5), J.sho, C) + s;
    if (C.mono) return s + ci(c, HR, C.skin);
    s += ci(away(away(c, f, -0.8), hu, 0.5), HR + 0.7, C.hair); // hair: a crescent behind and above the face
    s += ci(away(away(c, f, 1.1), d, 0.7), HR - 0.6, C.skin); // face
    s += ci(away(away(c, f, 2.2), hu, HR - 2), 3.1, C.hair); // fringe
    s += ci(away(away(c, f, HR + 0.1), d, 0.4), 1.6, C.skin); // nose
    s += ci(away(away(c, f, -1), d, 1), 1.7, C.skinF); // ear
    s += ci(away(away(c, f, 5), hu, 1), 0.9, C.hair); // eye
    return s;
  }
  function legSide(hip, knee, ank, toe, C, far) {
    const sk = far ? C.skinF : C.skin; const sh = far ? C.shortsF : C.shorts; const shoe = far ? C.shoeF : C.shoe;
    let s = shape(hip, knee, 7, 5, sk, 1.3, 0.5) + shape(knee, ank, 5, 3.1, sk, 0.2, 1.6) + shape(hip, mid(hip, knee, 0.56), 7.9, 6.7, sh, 0.5, 0.5);
    s += shape(ank, toe, 4.3, 3.1, shoe);
    if (!C.mono && !far) {
      const [ux, uy] = unit(ank, toe); const nx = uy; const ny = -ux;
      s += ln([ank[0] - ux * 2.5 - nx * 3.7, ank[1] - uy * 2.5 - ny * 3.7], [toe[0] + ux * 1.2 - nx * 2.7, toe[1] + uy * 1.2 - ny * 2.7], 1.9, C.sole);
    }
    return s;
  }
  // The muscle that is working, as a soft red belly over the limb or torso.
  function patch(J, name) {
    const [seg, a0, a1, side] = MUSCLE[name];
    const [a, b] = { th: [J.hip, J.knee], sn: [J.knee, J.ank], tor: [J.hip, J.sho], ua: [J.sho, J.elb], fa: [J.elb, J.hand], nk: [J.sho, J.head] }[seg];
    const [ux, uy] = unit(a, b); const nx = -uy; const ny = ux; const [r0, r1] = SEGR[seg];
    const at2 = (t) => { const r = r0 + (r1 - r0) * t; const o = side * r * 0.36; return [[a[0] + (b[0] - a[0]) * t + nx * o, a[1] + (b[1] - a[1]) * t + ny * o], r * 0.52]; };
    const [p, rp] = at2(a0); const [q, rq] = at2(a1);
    return `<g opacity="0.82">${shape(p, q, rp, rq, MUS, 1, 1)}</g>`;
  }
  function figSide(J, mus, mono) {
    const C = mono ? MONO : COLOR;
    const m = mono ? [] : mus || [];
    const on = (seg) => m.filter((x) => MUSCLE[x] && MUSCLE[x][0] === seg && x !== 'delts' && x !== 'reardelt').map((x) => patch(J, x)).join('');
    let s = '';
    // the far side sits behind the body
    s += legSide(J.hipF, J.kneeF, J.ankF, J.toeF, C, true);
    s += shape(J.shoF, J.elbF, 4.5, 3.6, C.skinF, 0.6, 0.3) + shape(J.elbF, J.handF, 3.6, 2.7, C.skinF, 0.3, 0.4) + ci(J.handF, 3.1, C.skinF) + ci(J.shoF, 5, C.skinF);
    s += torsoShape(J, 0, 0.78, 0, C.shirt) + torsoShape(J, 0.7, 1, 0.9, C.shorts) + on('tor');
    s += headSide(J, C) + on('nk');
    s += legSide(J.hip, J.knee, J.ank, J.toe, C, false) + on('th') + on('sn');
    s += ci(J.sho, 5.4, C.skin) + shape(J.sho, J.elb, 5, 4, C.skin, 1, 0.5) + shape(J.elb, J.hand, 4, 3, C.skin, 0.5, 0.6) + ci(J.hand, 3.4, C.skin) + on('ua');
    if (m.includes('delts') || m.includes('reardelt')) s += `<g opacity="0.8">${ci(J.sho, 5, MUS)}</g>`;
    return s;
  }
  // Front torso from the neck (0) to the hips (1): [t, half-width]
  const FRONT = [[0, 15.5], [0.2, 13.8], [0.5, 10.2], [0.78, 8.6], [1, 9.8]];
  const FRONT_W = [[0, 14], [0.2, 12.8], [0.5, 8.8], [0.78, 8.8], [1, 11]];
  function frontTorso(J, t0, t1, grow, col) {
    const [ux, uy] = unit(J.neck, J.c); const px = uy; const py = -ux;
    const R = []; const L = [];
    for (let k = 0; k <= 8; k++) {
      const t = t0 + (t1 - t0) * (k / 8);
      const c = mid(J.neck, J.c, t); const w = tableAt(WOMAN ? FRONT_W : FRONT, t, 1) + grow;
      R.push([c[0] + px * w, c[1] + py * w]); L.push([c[0] - px * w, c[1] - py * w]);
    }
    return closedPath(R, L, col);
  }
  function figFront(J, mus, mono, backToCamera) {
    const C = mono ? MONO : COLOR;
    const m = mono ? [] : mus || [];
    let s = '';
    for (const [hip, knee, ank, dx] of [[J.hipR, J.kneeR, J.ankR, 1], [J.hipL, J.kneeL, J.ankL, -1]]) {
      s += shape(hip, knee, 7, 5.2, C.skin, 0.8, 0.8) + shape(knee, ank, 5, 3.3, C.skin, 0.7, 0.9) + shape(hip, mid(hip, knee, 0.56), 7.9, 6.8, C.shorts, 0.4, 0.4);
      s += `<ellipse cx="${f1(ank[0] + dx * 2.4)}" cy="${f1(ank[1] + 2.2)}" rx="5.8" ry="3.6" fill="${C.shoe}"/>`;
      if (m.includes('hipside') && (dx > 0 || !J.lie)) s += `<g opacity="0.82">${shape([hip[0] + dx * 4, hip[1] - 4], [hip[0] + dx * 4 + (knee[0] - hip[0]) * 0.32, hip[1] + (knee[1] - hip[1]) * 0.32], 4.4, 3, MUS, 0.6, 0.6)}</g>`; // the side of the hip
    }
    s += frontTorso(J, 0.03, 0.78, 0, C.shirt) + frontTorso(J, 0.7, 1, 0.8, C.shorts);
    if (m.includes('chest')) s += `<g opacity="0.82"><ellipse cx="${f1(J.neck[0] - 7.2)}" cy="${f1(J.neck[1] + 12)}" rx="6.6" ry="4.4" fill="${MUS}"/><ellipse cx="${f1(J.neck[0] + 7.2)}" cy="${f1(J.neck[1] + 12)}" rx="6.6" ry="4.4" fill="${MUS}"/></g>`;
    if (m.includes('upperback')) s += `<g opacity="0.82">${[-1, 1].map((k) => shape([J.neck[0] + k * (7 - 2.6 * (J.sq || 0)), J.neck[1] + 9], [J.neck[0] + k * (5 - 2.4 * (J.sq || 0)), J.neck[1] + 21], 3.2, 2.6, MUS, 0.8, 0.8)).join('')}</g>`; // between the shoulder blades
    s += shape(J.neck, J.head, 4.2, 3.8, C.skin);
    const hu = unit(J.neck, J.head); const d = [-hu[0], -hu[1]]; const h = J.head;
    if (C.mono) s += ci(h, HR, C.skin);
    else {
      s += ci([h[0] - HR - 0.3, h[1] + 0.8], 1.9, C.skinF) + ci([h[0] + HR + 0.3, h[1] + 0.8], 1.9, C.skinF); // ears
      s += ci(away(h, hu, 0.9), HR + 0.5, C.hair);
      if (!backToCamera) {
        s += ci(away(h, d, 0.8), HR - 0.2, C.skin);
        s += `<ellipse cx="${f1(h[0])}" cy="${f1(h[1] - 6)}" rx="7.6" ry="3.2" fill="${C.hair}"/>`;
        s += ci([h[0] - 3.2, h[1] + 0.2], 0.9, C.hair) + ci([h[0] + 3.2, h[1] + 0.2], 0.9, C.hair);
      }
      if (WOMAN) s += backToCamera ? ln([h[0], h[1] + 6], [h[0], h[1] + 28], 5.4, C.hair) + ci([h[0], h[1] + 31], 2.2, C.hair) : ln([h[0] - 8.4, h[1] + 2], [h[0] - 9.2, h[1] + 13], 4, C.hair) + ln([h[0] - 9.2, h[1] + 13], [h[0] - 8.6, h[1] + 21], 3, C.hair); // the plait
    }
    for (const [so, el, ha] of [[J.shoR, J.elbR, J.handR], [J.shoL, J.elbL, J.handL]]) {
      s += ci(so, 5.4, C.skin) + shape(so, el, 5, 4, C.skin, 0.6, 0.6) + shape(el, ha, 4, 3, C.skin, 0.4, 0.4) + ci(ha, 3.4, C.skin);
      if (m.includes('delts') || m.includes('reardelt')) s += `<g opacity="0.8">${ci(so, 5.2, MUS)}</g>`;
    }
    return s;
  }
  // A soft shadow on the floor under whatever the figure stands, sits or lies on.
  function groundShadow(J) {
    const xs = (J.lie ? [turn(J.c, J.head), turn(J.c, J.ankL)] : J.view === 'front' ? [J.ankR, J.ankL] : [J.ank, J.ankF, J.hip]).map((p) => p[0]);
    const a = Math.min(...xs); const b = Math.max(...xs);
    return `<ellipse cx="${f1((a + b) / 2)}" cy="${G + 2}" rx="${f1((b - a) / 2 + 22)}" ry="3.4" fill="var(--ground-shadow)"/>`;
  }

  /* ---------- equipment ---------- */
  const unit = (a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; };
  function dumbbell(p, angDeg) {
    // a dumbbell drawn along angDeg (bar) with plates at both ends
    const a = at(p, angDeg, 8);
    const b = at(p, angDeg + 180, 8);
    return ln(a, b, 3, STEEL) + ln(at(a, angDeg, 1), at(a, angDeg, 4), 9, LOAD, ' stroke-linecap="butt"') + ln(at(b, angDeg + 180, 1), at(b, angDeg + 180, 4), 9, LOAD, ' stroke-linecap="butt"');
  }
  const endOn = (p, r) => ci(p, r, LOAD) + ci(p, Math.max(1.6, r * 0.34), STAGE);
  function stackTower(x, top, ld, n = 9) {
    let s = ln([x, top], [x, G], 2.5, STEEL) + ln([x + 22, top], [x + 22, G], 2.5, STEEL) + ln([x - 2, top], [x + 24, top], 3, STEEL);
    s += ln([x + 11, top + 4], [x + 11, G - 2], 1.2, STEEL);
    const lift = ld * 16;
    for (let i = 0; i < n; i++) {
      const y = G - 3 - (i + 1) * 7.2;
      const sel = i >= n - 3;
      s += rc(x + 3, y - (sel ? lift : 0), 16, 6, 1.5, sel ? LOAD : PLATE);
    }
    return s;
  }
  const pulley = (p) => ci(p, 3.6, STAGE, ` stroke="${STEEL}" stroke-width="2"`);
  const P = {
    bench: (J, o) => rc(o.x1, o.y, o.x2 - o.x1, 7, 3, PAD) + ln([o.x1 + 8, o.y + 7], [o.x1 + 8, G], 3, STEEL) + ln([o.x2 - 8, o.y + 7], [o.x2 - 8, G], 3, STEEL),
    box: (J, o) => rc(o.x1, o.y, o.x2 - o.x1, G - o.y, 3, 'var(--box)'),
    wall: (J, o) => rc(o.x1, o.top || -40, o.x2 - o.x1, G - (o.top || -40), 1, 'var(--box)'),
    mat: (J, o) => rc(o.x1, G - 3, o.x2 - o.x1, 4, 2, PAD),
    seat: (J, o) => rc(o.x1, o.y, o.x2 - o.x1, 7, 3, PAD) + ln([(o.x1 + o.x2) / 2, o.y + 7], [(o.x1 + o.x2) / 2, G], 3.5, STEEL) + ln([(o.x1 + o.x2) / 2 - 14, G - 1], [(o.x1 + o.x2) / 2 + 14, G - 1], 3, STEEL),
    padline: (J, o) => ln(o.a, o.b, o.w || 8, PAD),
    padTor: (J, o) => {
      const [vx, vy] = unit(J.hip, J.sho);
      const n = [-vy * (o.off || -10), vx * (o.off || -10)];
      const a = [J.hip[0] - vx * (o.e0 || 0) + n[0], J.hip[1] - vy * (o.e0 || 0) + n[1]];
      const b = [J.sho[0] + vx * (o.e1 || 0) + n[0], J.sho[1] + vy * (o.e1 || 0) + n[1]];
      return ln(a, b, o.w || 8, PAD) + (o.post ? ln([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], [o.post, G], 3, STEEL) : '');
    },
    steel: (J, o) => pl(o.pts, o.w || 3, STEEL),
    db: (J, o) => {
      const one = (hand, elb) => (o.style === 'perp' ? dumbbell(hand, ang(elb, hand) + 90) : o.style === 'vert' ? dumbbell(hand, 0) : o.style === 'flat' ? dumbbell(hand, 90) : endOn(hand, 6.5));
      if (o.who === 'mid') return one([(J.hand[0] + J.handF[0]) / 2, (J.hand[1] + J.handF[1]) / 2 + (o.dy || 0)], J.elb);
      if (J.view === 'front') return one(J.handR, J.elbR) + one(J.handL, J.elbL);
      return (o.who === 'near' ? '' : one(J.handF, J.elbF)) + one(J.hand, J.elb);
    },
    bar: (J, o) => {
      const base = o.at === 'sho' ? J.sho : o.at === 'hip' ? J.hip : J.hand;
      const p = add(base, o.off || [0, 0]);
      const r = o.r || 15;
      return ci(p, r, 'var(--load-wash)', ` stroke="${LOAD}" stroke-width="3"`) + ci(p, 2.6, STEEL);
    },
    stack: (J, o) => stackTower(o.x, o.top || 30, J.ld),
    cable: (J, o) => {
      const end = o.to === 'mid' ? [(J.hand[0] + J.handF[0]) / 2, (J.hand[1] + J.handF[1]) / 2] : o.to === 'L' ? J.handL : J.hand;
      return pl(o.pts.concat([end]), 1.6, CAB) + o.pts.filter((_, i) => !o.skip || !o.skip.includes(i)).map(pulley).join('');
    },
    rope: (J) => ln(J.hand, add(J.hand, [-2, 7]), 3, CAB) + ln(J.handF, add(J.handF, [-1, 7]), 3, CAB),
    handle: (J, o) => ln(add(J.hand, [0, -5]), add(J.hand, [0, 5]), 4, STEEL) + (o && o.both ? ln(add(J.handF, [0, -5]), add(J.handF, [0, 5]), 4, STEEL) : ''),
    lever: (J, o) => {
      const end = o.to === 'roller' ? roller(J, o) : o.to === 'L' ? J.handL : o.to === 'knee' ? J.knee : J.hand;
      return ln(o.pivot, end, o.w || 4, STEEL) + ci(o.pivot, 3.2, STEEL) + (o.to2 ? ln(o.pivot2 || o.pivot, J.handL, o.w || 4, STEEL) : '');
    },
    roller: (J, o) => ci(roller(J, o), 5.5, PAD),
    kneePad: (J, o) => rc(J.knee[0] - 16, J.knee[1] + 5, 30, 6, 2, PAD) + ln([J.knee[0] + 10, J.knee[1] + 11], [o.post || J.knee[0] + 10, G], 3, STEEL),
    rack: (J, o) => ln([o.x, o.top || 40], [o.x, G], 3.5, STEEL) + ln([o.x, o.hook], [o.x + (o.dir || 6), o.hook - 4], 3, STEEL),
    pbar: (J, o) => pl([[o.at[0], o.at[1]], [o.at[0] + 46, o.at[1]], [o.at[0] + 46, G]], 3, STEEL) + ci(o.at, 4, STEEL),
    dipbar: (J, o) => ci(o.at, 4, STEEL) + ln([o.at[0] + 2, o.at[1]], [o.at[0] + 14, G], 3, STEEL),
    wheel: (J) => {
      const c = add(J.hand, [0, 5]);
      const a = -c[0] / 11;
      const sp = [0, 1, 2].map((i) => ln(c, [c[0] + 9 * Math.cos(a + i * 2.094), c[1] + 9 * Math.sin(a + i * 2.094)], 1.6, STEEL)).join('');
      return ci(c, 11, STAGE, ` stroke="${STEEL}" stroke-width="3.5"`) + sp + ci(c, 2.5, STEEL);
    },
    shoulderPad: (J, o) => rc(J.sho[0] - 10, J.sho[1] - 13, 24, 7, 3, PAD) + ln([J.sho[0] - 10, J.sho[1] - 10], [o.x, J.sho[1] - 10 + (o.dy || 0)], 3.5, STEEL),
    sled: (J) => {
      const p = at(J.ank, 135, 5);
      return ln(at(p, 225, 24), at(p, 45, 14), 6, STEEL) + ci(at(p, 135, 12), 11, LOAD) + ci(at(p, 135, 12), 3, STAGE);
    },
    hackRig: (J) => {
      const [vx, vy] = unit(J.hip, J.sho);
      const back = [vy * 13, -vx * 13];
      const top = add(J.sho, back);
      return ci(add(top, [-6, 6]), 11, LOAD) + ci(add(top, [-6, 6]), 3, STAGE) + ci(add(J.sho, [2, -6]), 5, PAD);
    },
    treadmill: (J, o) => {
      const tilt = o.tilt || 0;
      return `<path d="M54,${G - 2 + tilt}L176,${G - 2 - tilt}L178,${G + 5 - tilt}L54,${G + 5 + tilt}Z" fill="${STEEL}" opacity="0.55"/>` + ln([172, G - 3 - tilt], [182, 104], 4, STEEL) + rc(170, 92, 26, 13, 3, STEEL) + ln([148, 118], [180, 114], 3, STEEL);
    },
    bikeRig: (J, o) => {
      const c = o.crank;
      const sad = add(J.hip, [-2, 7]);
      let s = ln([46, G - 1], [196, G - 1], 4, STEEL) + ci([178, 150], 22, 'none', ` stroke="${STEEL}" stroke-width="5"`) + ci([178, 150], 3, STEEL);
      s += ln([sad[0] + 4, sad[1] + 2], c, 4, STEEL) + ln(c, [178, 150], 4, STEEL) + ln([160, 136], [166, 84], 4, STEEL) + ln([160, 84], [172, 84], 4, STEEL);
      s += rc(sad[0] - 10, sad[1] - 2, 22, 6, 3, PAD) + ln([90, G - 1], [104, c[1] - 6], 4, STEEL);
      s += ci(c, 4, STEEL) + ln(c, J.ank, 3, STEEL) + ln(c, J.ankF, 3, FAR);
      return s;
    },
    rowerRig: (J) => {
      const sad = add(J.hip, [0, 6]);
      let s = ln([40, 168], [202, 168], 4, STEEL) + ln([48, 168], [48, G], 4, STEEL) + ln([196, 168], [196, G], 4, STEEL);
      s += ci([204, 150], 16, 'none', ` stroke="${STEEL}" stroke-width="5"`) + ln([170, 166], [176, 146], 5, STEEL);
      s += rc(sad[0] - 11, sad[1] - 2, 24, 6, 3, PAD) + ln([200, 136], [214, 104], 3, STEEL) + rc(208, 92, 16, 12, 2, STEEL);
      s += pl([[194, 142], J.hand], 1.6, CAB);
      return s;
    },
    ellipRig: (J) => {
      let s = ln([40, G - 1], [190, G - 1], 4, STEEL) + ci([52, 172], 13, 'none', ` stroke="${STEEL}" stroke-width="4"`);
      s += ln([52, 172], J.ank, 3, STEEL) + ln([52, 172], J.ankF, 3, FAR);
      s += ln([168, G - 1], [160, 96], 4, STEEL) + ln([160, 150], J.hand, 3.5, STEEL) + ln([160, 150], J.handF, 3.5, FAR) + rc(150, 84, 22, 12, 3, STEEL);
      return s;
    },
    stairsRig: (J, o) => {
      const sh = o.phase || 0;
      let s = '';
      for (let i = 0; i < 4; i++) { const y = 160 - i * 18 + sh; s += rc(118 + i * 14, y, 50, G - y, 2, 'var(--box)'); }
      return s + ln([186, G], [196, 70], 4, STEEL) + ln([150, 96], [196, 92], 3, STEEL);
    },
    chair: () => rc(88, 52, 8, 64, 3, PAD) + rc(100, 88, 36, 6, 3, PAD) + pl([[92, 116], [92, G]], 3.5, STEEL) + pl([[132, 94], [132, G]], 3.5, STEEL) + pl([[92, 160], [132, 160]], 3, STEEL),
    footplate: (J, o) => ln(o.a, o.b, 5, STEEL),
    armPads: (J) => ln(J.elbR, J.handR, 13, PAD) + ln(J.elbL, J.handL, 13, PAD),
    // hip abduction machine: two pads outside the knees, on arms that swing out from under the seat
    kneeWings: (J, o) => [[J.kneeR, 1], [J.kneeL, -1]].map(([k, dx]) => pl([[o.x, o.y], [o.x + dx * 10, o.y + 6], [k[0] + dx * 9.5, k[1] + 9]], 3, STEEL) + ln([k[0] + dx * 9.5, k[1] - 7], [k[0] + dx * 9.5, k[1] + 9], 7, PAD)).join(''),
    roll: (J, o) => ci(o.at, o.r || 5, PAD), // a rolled towel
    plumb: (J) => `<line x1="${f1(J.ank[0])}" y1="${f1(J.head[1] - 14)}" x2="${f1(J.ank[0])}" y2="${G}" stroke="${LOAD}" stroke-width="2" stroke-dasharray="5 5" stroke-linecap="round"/>`, // a straight line up from the ankle
  };
  function roller(J, o) {
    // a pad on the shin: o.at along the shin, o.side +1 behind the leg, -1 in front
    const vx = J.ank[0] - J.knee[0];
    const vy = J.ank[1] - J.knee[1];
    const L = Math.hypot(vx, vy) || 1;
    const p = [J.knee[0] + vx * (o.at || 0.86), J.knee[1] + vy * (o.at || 0.86)];
    const s = o.side || -1;
    return [p[0] + (-vy / L) * 8 * s, p[1] + (vx / L) * 8 * s];
  }
  const FRONT_PROPS = new Set(['db', 'bar', 'rope', 'handle', 'wheel', 'lever', 'roller', 'shoulderPad', 'sled', 'hackRig', 'kneePad', 'kneeWings', 'cable']);

  /* ---------- the library ---------- */
  const STAND = { hip: [112, 108], t: 180, f: [112, 183], kh: [1, 0] };
  const HANG = { ua: 3, fa: 3 };
  const pose = (...xs) => Object.assign({}, ...xs);
  // A straight body from the ankle at a given angle (push-ups, planks)
  function plank(ankle, shoulder) {
    const a = ang(ankle, shoulder);
    return { hip: at(ankle, a, TH + SH), t: a, th: a - 180, sn: a - 180 };
  }
  const circle = (c, r, n, ph) => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2 + (ph || 0); return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]; });

  const pu = { a: [65.8, 181], top: [176, 131], bot: [186, 168] };
  const ipu = { a: [82, 181], top: [170, 98], bot: [192, 132] };
  const pk = plank([32, 181], [150, 153]);
  const bike = circle([120, 158], 16, 8);
  const ell = Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2; return [[118 + 20 * Math.cos(a), 170 + 6 * Math.sin(a)], [118 - 20 * Math.cos(a), 170 - 6 * Math.sin(a)], Math.cos(a)]; });

  const RAW = [
    /* ---------------- knee-friendly: small bends, slow, easy to stop ---------------- */
    { id: 'gobletsit', name: 'Goblet sit to stand', g: 'Legs', re: /goblet.*(sit|high (box|bench))/i,
      frames: [pose(STAND, { t: 178, h: [123, 76], eh: [0, 1] }), pose(STAND, { hip: [95, 121], t: 152, h: [130, 96], eh: [0, 1] }), pose(STAND, { hip: [86, 130], t: 168, h: [110, 100], eh: [0, 1] }), pose(STAND, { hip: [95, 121], t: 150, h: [131, 97], eh: [0, 1] })],
      beats: [['Push your hips back', 1], ['Sit down slowly', 1.2], ['Lean your chest forward', 0.6], ['Stand up through your heels', 1]],
      props: [['box', { x1: 50, x2: 96, y: 139 }, 'b'], ['db', { who: 'mid', style: 'vert', dy: 2 }]], mus: ['quads', 'glutes'], thumb: 2,
      kit: 'A bench or box a little above knee height, and one dumbbell', setup: 'Stand just in front of the box, feet hip-width. Hold the dumbbell upright against your chest.',
      cues: ['Push your hips back and sit down slowly, over 3 seconds', 'Knees stay in line with your toes and never past 90°', 'Stand up through your heels, and stop just short of locking your knees'], feel: 'Thighs and glutes' },
    { id: 'sitstand', name: 'Sit to stand', g: 'Legs', re: /sit[- ]to[- ]stand|chair stand|box squat to a high/i,
      frames: [pose(STAND, { t: 178, ua: 84, fa: 92 }), pose(STAND, { hip: [95, 121], t: 152, ua: 92, fa: 98 }), pose(STAND, { hip: [86, 130], t: 168, ua: 86, fa: 94 }), pose(STAND, { hip: [95, 121], t: 150, ua: 92, fa: 98 })],
      beats: [['Push your hips back', 1], ['Sit down slowly', 1.2], ['Lean your chest forward', 0.6], ['Stand up through your heels', 1]],
      props: [['box', { x1: 50, x2: 96, y: 139 }, 'b']], mus: ['quads', 'glutes'], thumb: 2,
      kit: 'A bench, box or firm chair a little above knee height', setup: 'Stand just in front of the box, feet hip-width, arms reaching forward for balance.',
      cues: ['Push your hips back and sit down slowly, over 3 seconds', 'Knees stay in line with your toes', 'Stand up through your heels, and stop just short of locking your knees'], feel: 'Thighs and glutes' },
    { id: 'wallsit', name: 'Wall sit', g: 'Legs', re: /wall sit/i, hold: true,
      frames: [{ hip: [97, 111], t: 180, f: [112, 183], kh: [1, 0], ua: 4, fa: 10 }, { hip: [97, 122], t: 180, f: [120, 183], kh: [1, 0], ua: 6, fa: 34 }, { hip: [97, 122], t: 180, f: [120, 183], kh: [1, 0], ua: 6, fa: 34 }],
      beats: [['Slide down a little', 1.4], ['Hold, weight in your heels', 4], ['Slide back up', 1.4]],
      props: [['wall', { x1: 52, x2: 89 }, 'b']], mus: ['quads', 'glutes'],
      kit: 'A smooth wall', setup: 'Lean your back flat on the wall with your feet about one step in front of it, hip-width.',
      cues: ['Slide down only until your knees bend a little', 'Keep your knees over your ankles, not past your toes', 'Breathe, and slide back up before it shakes'], feel: 'Front of your thighs' },
    { id: 'slr', name: 'Straight-leg raise', g: 'Legs', re: /straight[- ]leg raise/i,
      frames: [{ hip: [92, 180], t: -90, th: 90, sn: 90, ft: 178, ff: [126, 182], khF: [0, -1], ua: 90, fa: 90 }, { hip: [92, 180], t: -90, th: 124, sn: 124, ft: 210, ff: [126, 182], khF: [0, -1], ua: 90, fa: 90 }],
      beats: [['Tighten your thigh, lift the straight leg', 1.2], ['Lower in 2 seconds', 2]],
      props: [['mat', { x1: 20, x2: 186 }, 'b']], mus: ['quads', 'hipflex'],
      kit: 'Floor mat (later, a light ankle weight)', setup: 'Lie on your back. Bend one knee with that foot flat. Keep the other leg straight.',
      cues: ['Tighten the thigh first, so the knee stays straight', 'Lift only as high as the other knee', 'Lower slowly, then change legs after the set'], feel: 'Front of your thigh' },
    { id: 'quadset', name: 'Thigh squeeze', g: 'Legs', re: /thigh squeeze|quad set/i,
      frames: [{ hip: [84, 178], t: -166, th: 104, sn: 74, ft: 168, ff: [120, 182], khF: [0, -1], h: [58, 180], eh: [-1, 0] }, { hip: [84, 178], t: -166, th: 98, sn: 82, ft: 184, ff: [120, 182], khF: [0, -1], h: [58, 180], eh: [-1, 0] }, { hip: [84, 178], t: -166, th: 98, sn: 82, ft: 184, ff: [120, 182], khF: [0, -1], h: [58, 180], eh: [-1, 0] }],
      beats: [['Press the back of your knee down', 1], ['Hold for 5 seconds', 2.6], ['Let go', 0.9]],
      props: [['mat', { x1: 40, x2: 180 }, 'b'], ['roll', { at: [122, 181], r: 6 }, 'b']], mus: ['quads'], thumb: 1,
      kit: 'Floor mat and a small rolled towel', setup: 'Sit with one leg straight and a small rolled towel under that knee. Lean back on your hands.',
      cues: ['Press the back of your knee down into the towel', 'Feel the front of your thigh go hard, and hold for 5 seconds', 'Let go fully before the next one'], feel: 'Front of your thigh' },
    { id: 'sideleg', name: 'Side-lying leg raise', g: 'Legs', re: /side[- ]lying (leg|hip)|side leg raise/i, view: 'front',
      frames: [{ lie: 1, hip: [100, 169], t: 180, th: 1, sn: 1, th2: -1, sn2: -1, ua: 10, fa: -20, ua2: -177, fa2: -180 }, { lie: 1, hip: [100, 169], t: 180, th: 27, sn: 27, th2: -1, sn2: -1, ua: 10, fa: -20, ua2: -177, fa2: -180 }],
      beats: [['Lift the top leg', 1.2], ['Lower slowly', 2]],
      props: [['mat', { x1: 22, x2: 196 }, 'b']], mus: ['hipside'],
      kit: 'Floor mat (later, a light ankle weight)', setup: 'Lie on your side in one straight line, head on your arm. Bend the bottom knee a little if you wobble.',
      cues: ['Keep the top leg straight, toes pointing forward', 'Lift about 30 cm without rolling back', 'Lower slowly. Do both sides'], feel: 'Side of your hip' },
    { id: 'clamshell', name: 'Clamshell', g: 'Legs', re: /clam/i, view: 'front',
      frames: [{ lie: 1, hip: [112, 165], t: 180, th: -14, thL: 29, sn: 16, shL: 29, th2: -14, thL2: 29, sn2: 16, shL2: 29, ua: 10, fa: -20, ua2: -177, fa2: -180 }, { lie: 1, hip: [112, 165], t: 180, th: 43, thL: 36, sn: -40, shL: 36, th2: -14, thL2: 29, sn2: 16, shL2: 29, ua: 10, fa: -20, ua2: -177, fa2: -180 }],
      beats: [['Open the top knee, feet together', 1.2], ['Close slowly', 1.8]],
      props: [['mat', { x1: 30, x2: 186 }, 'b']], mus: ['hipside'],
      kit: 'Floor mat (and a loop band above your knees to make it harder)', setup: 'Lie on your side with your knees bent and your feet together, in line with your back.',
      cues: ['Keep your feet touching and open the top knee', 'Don’t roll your hips back', 'Close slowly. Do both sides'], feel: 'Side of your hip and glutes' },
    { id: 'abduction', name: 'Hip abduction machine', g: 'Legs', re: /abduct/i, view: 'front',
      frames: [{ hip: [120, 142], t: 180, thL: 15, th: 6, sn: 0, shL: 31, h: [146, 134], eh: [1, 0.2], ld: 0 }, { hip: [120, 142], t: 180, thL: 27, th: 64, sn: 6, shL: 32, h: [146, 134], eh: [1, 0.2], ld: 1 }],
      beats: [['Press your knees out', 1], ['Bring them in slowly', 2]],
      props: [['stack', { x: 190, top: 70 }, 'b'], ['padline', { a: [120, 68], b: [120, 138], w: 40 }, 'b'], ['seat', { x1: 96, x2: 144, y: 148 }, 'b'], ['kneeWings', { x: 120, y: 160 }]], mus: ['hipside'],
      kit: 'Hip abduction machine', setup: 'Sit with your back on the pad and your knees inside the pads. Start with the pads close together.',
      cues: ['Press your knees out as far as is comfortable', 'Keep your back on the pad', 'Come back slowly, without letting the plates touch'], feel: 'Side of your hips. These muscles stop your knee from falling inward' },
    { id: 'legpress-part', name: 'Leg press, partial range', g: 'Legs', re: /leg press.*(partial|part|half|short)|(partial|half)[- ](range )?leg press/i,
      frames: [{ hip: [92, 150], t: 225, f: [154.4, 117.4], kh: [0.3, -1], ft: 225, h: [96, 152], eh: [0, -1] }, { hip: [92, 150], t: 225, f: [144.8, 127], kh: [0.3, -1], ft: 225, h: [96, 152], eh: [0, -1] }],
      beats: [['Lower a short way', 2], ['Press through your heels', 1]],
      props: [['steel', { pts: [[118, 166], [186, 98], [186, G]], w: 4 }, 'b'], ['padTor', { off: -9, e0: 4, e1: 12, post: 70 }, 'b'], ['padline', { a: [80, 159], b: [104, 159] }, 'b'], ['sled', {}]], mus: ['quads', 'glutes'],
      kit: '45° leg press machine', setup: 'Back and hips flat on the pads, feet hip-width and high on the platform. Set the safety stop so it can’t come lower than you want.',
      cues: ['Lower only a short way: your knees never pass 90°', 'Knees follow the line of your toes, never falling in', 'Press through your heels and stop before your knees lock'], feel: 'Thighs and glutes' },
    { id: 'lowstep', name: 'Low step-up', g: 'Legs', re: /low step|step-?ups?.*\blow\b/i,
      frames: [{ hip: [114, 111], t: 172, f: [140, 164], ff: [108, 183], kh: [1, 0], ...HANG }, { hip: [130, 95], t: 175, f: [140, 164], ff: [126, 164], khF: [1, -0.3], ...HANG }, { hip: [139, 90], t: 180, f: [140, 164], ff: [136, 163], ...HANG }, { hip: [130, 95], t: 175, f: [140, 164], ff: [126, 164], khF: [1, -0.3], ...HANG }],
      beats: [['Press through the top foot', 0.8], ['Stand tall', 0.5], ['Step down slowly', 0.9], ['Back foot to the floor', 0.6]],
      props: [['box', { x1: 126, x2: 180, y: 170 }, 'b']], mus: ['quads', 'glutes'], thumb: 0,
      kit: 'A step 15-20 cm high, about one stair', setup: 'Stand close to the step with one whole foot on it. Hold a rail if you want to.',
      cues: ['Press through the whole top foot', 'Knee points the same way as your toes', 'Step down slowly and quietly'], feel: 'Thigh and glutes of the top leg' },
    { id: 'balance', name: 'Single-leg balance', g: 'Legs', re: /(single|one)[- ]leg (balance|stand)/i, hold: true,
      frames: [{ hip: [112, 109], t: 180, th: 9, sn: -9, thF: 9, snF: -9, h: [143, 103], eh: [0, 1], hf: null, uaF: 2, faF: 6 }, { hip: [112, 109], t: 180, th: 9, sn: -9, thF: 34, snF: -42, ftF: 60, h: [143, 103], eh: [0, 1], hf: null, uaF: 2, faF: 6 }, { hip: [112, 109], t: 180, th: 9, sn: -9, thF: 34, snF: -42, ftF: 60, h: [143, 103], eh: [0, 1], hf: null, uaF: 2, faF: 6 }],
      beats: [['Lift one foot', 1.2], ['Stand still, knee soft', 4], ['Put it down', 1.2]],
      props: [['steel', { pts: [[132, 106], [172, 106]], w: 5 }, 'b'], ['steel', { pts: [[152, 106], [152, G]], w: 4 }, 'b'], ['steel', { pts: [[138, G - 1], [166, G - 1]], w: 4 }, 'b']], mus: ['quads', 'glutes'],
      kit: 'A rail, a machine or the back of a chair to hold', setup: 'Stand on one leg with that knee slightly bent. Rest a hand on the rail.',
      cues: ['Keep your knee soft, over your middle toes', 'Hips level, eyes on one spot', 'Hold on as much as you need. Do both legs'], feel: 'Around your knee, hip and ankle' },

    /* ---------------- legs ---------------- */
    { id: 'goblet', name: 'Goblet squat', g: 'Legs', re: /goblet/i,
      frames: [pose(STAND, { t: 178, h: [123, 76], eh: [0, 1] }), pose(STAND, { hip: [90, 150], t: 152, h: [122, 124], kh: [1, -0.2] })],
      beats: [['Sit down between your heels', 2], ['Drive up through the whole foot', 1]],
      props: [['db', { who: 'mid', style: 'vert', dy: 2 }]], mus: ['quads', 'glutes'],
      kit: 'One dumbbell or kettlebell', setup: 'Hold the dumbbell upright against your chest, feet a little wider than your hips, toes turned out slightly. For the box version, put a box or bench behind you at the depth you want.',
      cues: ['Sit down between your heels with your chest tall', 'Knees travel in line with your toes', 'Drive up through the whole foot'], feel: 'Thighs (quads) and glutes' },
    { id: 'squat', name: 'Back squat', g: 'Legs', re: /back squat|barbell squat|^squat$/i,
      frames: [pose(STAND, { t: 176, h: [113, 66], eh: [-1, 0.6] }), pose(STAND, { hip: [88, 150], t: 138, h: [117, 120], kh: [1, -0.2] })],
      beats: [['Brace, then sit down to parallel', 2], ['Stand up, chest and hips together', 1]],
      props: [['rack', { x: 160, hook: 74, dir: -6 }, 'b'], ['bar', { at: 'sho', off: [-4, -4], r: 16 }]], mus: ['quads', 'glutes', 'lowback'],
      kit: 'Squat rack and barbell', setup: 'Set the hooks at mid-chest height and the safety arms just below your lowest point. The bar sits on your upper back, not your neck.',
      cues: ['Take a big breath and brace before each rep', 'Sit down and slightly back to at least thighs parallel', 'Stand up with chest and hips rising together'], feel: 'Quads, glutes and lower back' },
    { id: 'hack', name: 'Hack squat', g: 'Legs', re: /hack squat/i,
      frames: [{ hip: [104, 112], t: 215, f: [138, 176], kh: [1, -0.4], ft: 110, h: [86, 78], eh: [0.5, 1] }, { hip: [123.4, 139.9], t: 215, f: [138, 176], kh: [1, -0.4], ft: 110, h: [105, 106], eh: [0.5, 1] }],
      beats: [['Lower until your thighs are parallel', 2], ['Press up without locking your knees', 1]],
      props: [['steel', { pts: [[46, 54], [122, 162]], w: 4 }, 'b'], ['padTor', { off: -9, e0: 6, e1: 8 }, 'b'], ['footplate', { a: [126, 183], b: [168, 168] }, 'b'], ['hackRig', {}]], mus: ['quads', 'glutes'],
      kit: 'Hack squat machine', setup: 'Back flat on the pad, shoulders under the pads, feet shoulder-width in the middle of the platform. Push up and release the safety handles.',
      cues: ['Lower until your thighs are at least parallel to the platform', 'Keep your lower back on the pad', 'Press up through the whole foot'], feel: 'Quads and glutes' },
    { id: 'legpress', name: 'Leg press', g: 'Legs', re: /leg press/i,
      frames: [{ hip: [92, 150], t: 225, f: [155.6, 116.2], kh: [0.3, -1], ft: 225, h: [96, 152], eh: [0, -1] }, { hip: [92, 150], t: 225, f: [131.6, 140.2], kh: [0.3, -1], ft: 225, h: [96, 152], eh: [0, -1] }],
      beats: [['Lower the sled toward your chest', 2], ['Press through your whole foot', 1]],
      props: [['steel', { pts: [[118, 166], [186, 98], [186, G]], w: 4 }, 'b'], ['padTor', { off: -9, e0: 4, e1: 12, post: 70 }, 'b'], ['padline', { a: [80, 159], b: [104, 159] }, 'b'], ['sled', {}]], mus: ['quads', 'glutes'],
      kit: '45° leg press machine', setup: 'Sit with your back and hips flat against the pads, feet hip-width in the middle of the platform. Press the sled up, then release the safety handles.',
      cues: ['Lower until your knees come toward your chest, hips stay down', 'Knees follow the line of your toes', 'Press through the whole foot, stop just short of locking'], feel: 'Quads and glutes' },
    { id: 'rdl', name: 'Dumbbell Romanian deadlift', g: 'Legs', re: /(dumbbell|db).*(romanian|rdl)|romanian deadlift \(db\)/i,
      frames: [pose(STAND, { h: [113, 113], eh: [1, 0] }), pose(STAND, { hip: [92, 112], t: 105, h: [136, 151], eh: [1, 0] })],
      beats: [['Push your hips back, weights slide down your thighs', 2], ['Squeeze your glutes to stand tall', 1]],
      props: [['db', {}]], mus: ['hams', 'glutes'],
      kit: 'A pair of dumbbells', setup: 'Stand tall with the dumbbells in front of your thighs, feet hip-width, knees slightly soft.',
      cues: ['Push your hips back and let the weights slide down your thighs', 'Keep your back flat; stop at a strong hamstring stretch, about mid-shin', 'Squeeze your glutes to stand tall'], feel: 'Hamstrings and glutes' },
    { id: 'rdlbb', name: 'Romanian deadlift', g: 'Legs', re: /romanian|rdl/i,
      frames: [pose(STAND, { h: [113, 113], eh: [1, 0] }), pose(STAND, { hip: [92, 112], t: 105, h: [136, 151], eh: [1, 0] })],
      beats: [['Push your hips back, bar close to your legs', 2], ['Squeeze your glutes to stand tall', 1]],
      props: [['bar', { r: 15 }]], mus: ['hams', 'glutes'],
      kit: 'Barbell', setup: 'Lift the bar from a rack or the floor and stand tall, hands just outside your thighs.',
      cues: ['Push your hips back and keep the bar touching your legs', 'Back flat; stop around mid-shin or at a strong stretch', 'Squeeze your glutes to stand tall'], feel: 'Hamstrings and glutes' },
    { id: 'trapbar', name: 'Trap-bar deadlift', g: 'Legs', re: /trap|hex bar/i,
      frames: [pose(STAND, { hip: [96, 146], t: 132, h: [130, 167], eh: [1, 0], kh: [1, -0.2] }), pose(STAND, { h: [113, 113], eh: [1, 0] })],
      beats: [['Push the floor away and stand tall', 1.2], ['Hips back, lower it to the floor', 2]],
      props: [['bar', { r: 17 }]], mus: ['glutes', 'quads', 'hams'], thumb: 0,
      kit: 'Trap (hex) bar and plates', setup: 'Step inside the bar, feet hip-width, handles in line with the middle of your feet.',
      cues: ['Hips down, chest up, arms long; pull the slack out of the bar', 'Push the floor away and stand tall', 'Hips back first to lower it to the floor'], feel: 'Glutes, quads, hamstrings and back' },
    { id: 'deadlift', name: 'Deadlift', g: 'Legs', re: /deadlift/i,
      frames: [pose(STAND, { hip: [94, 144], t: 126, h: [131, 168], eh: [1, 0], kh: [1, -0.2] }), pose(STAND, { h: [113, 113], eh: [1, 0] })],
      beats: [['Push the floor away, bar close to your legs', 1.2], ['Hips back, lower it to the floor', 2]],
      props: [['bar', { r: 17 }]], mus: ['glutes', 'hams', 'lowback'], thumb: 0,
      kit: 'Barbell on the floor', setup: 'Bar over the middle of your feet, shins about 3 cm away, hands just outside your legs.',
      cues: ['Chest up, back flat, pull the slack out of the bar', 'Push the floor away; the bar stays against your legs', 'Hips back first on the way down'], feel: 'Glutes, hamstrings and back' },
    { id: 'pullthrough', name: 'Cable pull-through', g: 'Legs', re: /pull-through|pull through/i,
      frames: [pose(STAND, { hip: [94, 110], t: 110, h: [118, 140], eh: [1, 0] }), pose(STAND, { t: 182, h: [114, 114], eh: [1, 0] })],
      beats: [['Stand up and squeeze your glutes', 1], ['Hips back, let the rope pull through', 2]],
      props: [['stack', { x: 10, top: 120 }, 'b'], ['cable', { pts: [[36, 176]] }, 'b'], ['rope', {}]], mus: ['glutes', 'hams'],
      kit: 'Cable station, rope on the low pulley', setup: 'Face away from the machine with the rope between your legs, and walk out two steps.',
      cues: ['Hips back, arms long, rope between your legs', 'Stand up by driving your hips forward', 'Squeeze your glutes at the top'], feel: 'Glutes and hamstrings' },
    { id: 'hipthrust', name: 'Hip thrust', g: 'Legs', re: /hip thrust/i,
      frames: [{ hip: [103.7, 162.4], t: -125, hd: -15, f: [148, 183], kh: [0, -1], h: [106, 150], eh: [-0.4, -1] }, { hip: [112, 136], t: -90, hd: -15, f: [148, 183], kh: [0, -1], h: [114, 123], eh: [-0.4, -1] }],
      beats: [['Drive your hips up and squeeze', 1], ['Lower until your hips nearly touch the floor', 1.6]],
      props: [['bench', { x1: 10, x2: 68, y: 140 }, 'b'], ['bar', { at: 'hip', off: [2, -15], r: 14 }]], mus: ['glutes', 'hams'],
      kit: 'Flat bench and a barbell with a pad (or the hip thrust machine)', setup: 'Upper back against the edge of the bench, bar padded over your hip crease, feet flat about shoulder-width.',
      cues: ['Chin tucked, ribs down', 'Drive through your heels until hips line up with knees and shoulders', 'Pause and squeeze, then lower under control'], feel: 'Glutes' },
    { id: 'bridge', name: 'Glute bridge', g: 'Legs', re: /glute bridge/i,
      frames: [{ hip: [106.7, 180], t: -90, f: [140, 183], kh: [0, -1], ua: 90, fa: 90 }, { hip: [102, 160], t: -64, f: [140, 183], kh: [0, -1], ua: 90, fa: 90 }],
      beats: [['Press your heels down, lift your hips', 1], ['Lower slowly', 1.6]],
      props: [['mat', { x1: 40, x2: 170 }, 'b']], mus: ['glutes'],
      kit: 'Floor mat (rest a dumbbell on your hips to progress)', setup: 'Lie on your back, knees bent, feet flat and close to your glutes, arms on the floor.',
      cues: ['Press through your heels and lift your hips', 'Stop when knees, hips and shoulders make a line', 'Squeeze for a second, then lower'], feel: 'Glutes' },
    { id: 'bulgarian', name: 'Bulgarian split squat', g: 'Legs', re: /bulgarian/i,
      frames: [{ hip: [110, 114], t: 176, f: [134, 183], kh: [1, 0], ff: [64, 146], khF: [0, 1], ftF: -100, ...HANG }, { hip: [104, 146], t: 172, f: [134, 183], kh: [1, 0], ff: [64, 146], khF: [0, 1], ftF: -100, ...HANG }],
      beats: [['Drop straight down on the front leg', 2], ['Drive up through the front foot', 1]],
      props: [['bench', { x1: 24, x2: 78, y: 152 }, 'b'], ['db', {}]], mus: ['quads', 'glutes'],
      kit: 'Bench and dumbbells', setup: 'Rear foot laces-down on a bench behind you, front foot about one long stride ahead.',
      cues: ['Drop straight down until the back knee nearly touches the floor', 'Front knee follows the toes', 'Drive up through the front foot'], feel: 'Quads and glutes of the front leg' },
    { id: 'split', name: 'Split squat', g: 'Legs', re: /split squat/i,
      frames: [{ hip: [110, 112], t: 176, f: [138, 183], kh: [1, 0], ff: [80, 176], khF: [0.2, 1], ftF: 50, ...HANG }, { hip: [108, 146], t: 174, f: [138, 183], kh: [1, 0], ff: [80, 176], khF: [0.2, 1], ftF: 50, ...HANG }],
      beats: [['Drop the back knee toward the floor', 1.8], ['Push through the front foot', 1]],
      props: [['db', {}]], mus: ['quads', 'glutes'],
      kit: 'Bodyweight or a pair of dumbbells', setup: 'Long stride stance: front foot flat, back heel up, torso tall.',
      cues: ['Drop the back knee straight down toward the floor', 'Front knee tracks over the toes', 'Push through the front foot to rise'], feel: 'Quads and glutes of the front leg' },
    { id: 'lunge', name: 'Walking lunge', g: 'Legs', re: /walking lunge|^lunge/i,
      frames: [{ hip: [110, 112], t: 176, f: [138, 183], kh: [1, 0], ff: [80, 176], khF: [0.2, 1], ftF: 50, ...HANG }, { hip: [108, 146], t: 174, f: [138, 183], kh: [1, 0], ff: [80, 176], khF: [0.2, 1], ftF: 50, ...HANG }],
      beats: [['Step forward and drop the back knee', 1.6], ['Push off and step through', 1]],
      props: [['db', {}]], mus: ['quads', 'glutes'],
      kit: 'Bodyweight or dumbbells, and about 10 m of clear floor', setup: 'Stand tall, dumbbells at your sides if you use them.',
      cues: ['Step forward and drop the back knee toward the floor', 'Keep the front knee over the foot', 'Push through the front heel and step into the next lunge'], feel: 'Quads and glutes' },
    { id: 'revlunge', name: 'Reverse lunge', g: 'Legs', re: /reverse lunge/i,
      frames: [{ hip: [110, 112], t: 176, f: [138, 183], kh: [1, 0], ff: [80, 176], khF: [0.2, 1], ftF: 50, ...HANG }, { hip: [108, 146], t: 174, f: [138, 183], kh: [1, 0], ff: [80, 176], khF: [0.2, 1], ftF: 50, ...HANG }],
      beats: [['Step back and lower the back knee', 1.6], ['Drive through the front foot to stand', 1]],
      props: [['db', {}]], mus: ['quads', 'glutes'],
      kit: 'Bodyweight or dumbbells', setup: 'Stand tall, feet hip-width.',
      cues: ['Step one foot back into a long stride', 'Lower the back knee toward the floor', 'Drive through the front foot to come back'], feel: 'Quads and glutes' },
    { id: 'stepup', name: 'Step-up', g: 'Legs', re: /step-up|step up/i,
      frames: [{ hip: [112, 114], t: 168, f: [142, 145], ff: [104, 183], kh: [1, 0], ...HANG }, { hip: [128, 86], t: 174, f: [142, 145], ff: [126, 140], khF: [1, -0.5], ...HANG }, { hip: [140, 70], t: 180, f: [142, 145], ff: [138, 144], ...HANG }, { hip: [128, 86], t: 174, f: [142, 145], ff: [126, 140], khF: [1, -0.5], ...HANG }],
      beats: [['Drive through the top foot', 0.7], ['Stand tall on the box', 0.5], ['Step down slowly', 0.7], ['Back foot to the floor', 0.6]],
      props: [['box', { x1: 128, x2: 178, y: 151 }, 'b']], mus: ['quads', 'glutes'], thumb: 2,
      kit: 'A box or sturdy bench at knee height or lower', setup: 'Stand facing the box, one whole foot on top.',
      cues: ['Push through the top foot, not the one on the floor', 'Stand all the way up', 'Lower yourself slowly'], feel: 'Quads and glutes' },
    { id: 'legext', name: 'Leg extension', g: 'Legs', re: /leg extension/i,
      frames: [{ hip: [90, 138], t: 192, th: 90, sn: -8, ft: 82, h: [96, 142], eh: [0, 1], ld: 0 }, { hip: [90, 138], t: 192, th: 90, sn: 82, ft: 172, h: [96, 142], eh: [0, 1], ld: 1 }],
      beats: [['Straighten your legs and squeeze', 1], ['Lower slowly', 2]],
      props: [['stack', { x: 22, top: 70 }, 'b'], ['seat', { x1: 66, x2: 130, y: 144 }, 'b'], ['padTor', { off: -9, e0: -2, e1: 4 }, 'b'], ['lever', { pivot: [130, 136], to: 'roller', side: -1, w: 3 }], ['roller', { side: -1 }]], mus: ['quads'],
      kit: 'Leg extension machine', setup: 'Line your knee up with the machine’s pivot. The ankle pad sits just above your feet. Hold the side handles.',
      cues: ['Straighten your legs fully and squeeze', 'Lower slowly, don’t let the stack touch down', 'Keep your hips on the seat'], feel: 'Quads' },
    { id: 'lyingcurl', name: 'Lying leg curl', g: 'Legs', re: /lying leg curl|leg curl \(lying\)|hamstring curl/i,
      frames: [{ hip: [100, 140], t: 90, hd: 12, th: -90, sn: -90, ft: 0, h: [166, 158], eh: [0, 1] }, { hip: [100, 140], t: 90, hd: 12, th: -90, sn: -165, ft: -75, h: [166, 158], eh: [0, 1] }],
      beats: [['Curl your heels toward your glutes', 1], ['Lower slowly', 2]],
      props: [['bench', { x1: 66, x2: 176, y: 146 }, 'b'], ['lever', { pivot: [62, 147], to: 'roller', side: 1, w: 3 }], ['roller', { side: 1 }]], mus: ['hams'],
      kit: 'Lying leg curl machine', setup: 'Lie face down with your knees just off the end of the pad, lined up with the pivot. The roller sits just above your heels.',
      cues: ['Curl your heels toward your glutes', 'Keep your hips pressed into the pad', 'Lower slowly to almost straight'], feel: 'Hamstrings' },
    { id: 'seatedcurl', name: 'Seated leg curl', g: 'Legs', re: /seated leg curl|leg curl/i,
      frames: [{ hip: [88, 140], t: 188, th: 90, sn: 84, ft: 174, h: [100, 140], eh: [0, 1] }, { hip: [88, 140], t: 188, th: 90, sn: -25, ft: 65, h: [100, 140], eh: [0, 1] }],
      beats: [['Pull your heels down and under', 1], ['Let them rise slowly', 2]],
      props: [['seat', { x1: 64, x2: 128, y: 146 }, 'b'], ['padTor', { off: -9, e0: -2, e1: 4 }, 'b'], ['padline', { a: [104, 128], b: [126, 128] }], ['lever', { pivot: [128, 146], to: 'roller', side: 1, w: 3 }], ['roller', { side: 1 }]], mus: ['hams'],
      kit: 'Seated leg curl machine', setup: 'Knees in line with the pivot, the thigh pad snug on top, the roller under your lower calves.',
      cues: ['Pull your heels down and under the seat', 'Keep the thigh pad tight', 'Let the pad rise slowly'], feel: 'Hamstrings' },
    { id: 'calf', name: 'Standing calf raise', g: 'Legs', re: /calf/i,
      frames: [{ hip: [112, 95], t: 180, f: [112, 170], ft: 110, kh: [1, 0], h: [121, 66], eh: [0, 1], ld: 0 }, { hip: [113.5, 84], t: 180, f: [113.5, 159], ft: 55, kh: [1, 0], h: [122.5, 55], eh: [0, 1], ld: 1 }],
      beats: [['Rise high onto your toes', 1], ['Lower into a deep stretch', 2]],
      props: [['stack', { x: 30, top: 20 }, 'b'], ['box', { x1: 117, x2: 152, y: 170 }, 'b'], ['shoulderPad', { x: 52, dy: 0 }]], mus: ['calves'],
      kit: 'Standing calf raise machine (or a step and a dumbbell)', setup: 'Balls of your feet on the edge of the step, heels hanging free, shoulders under the pads.',
      cues: ['Lower your heels for a deep stretch', 'Rise as high as you can onto your toes', 'Pause at the top; knees straight but not locked'], feel: 'Calves' },

    /* ---------------- push ---------------- */
    { id: 'wallpush', name: 'Wall push-up', g: 'Push', re: /wall push/i,
      frames: [pose(plank([92, 183], [124, 66.5]), { h: [170, 74], eh: [-0.3, 1], ft: 88 }), pose(plank([92, 183], [146, 74.6]), { h: [170, 74], eh: [-0.3, 1], ft: 78 })],
      beats: [['Bring your chest to the wall', 1.6], ['Push away', 1]],
      props: [['wall', { x1: 173, x2: 214 }, 'b']], mus: ['chest', 'triceps'],
      kit: 'A wall', setup: 'Stand an arm’s length from the wall, hands on it at shoulder height, body in one straight line.',
      cues: ['Bend your elbows and bring your chest toward the wall', 'Stay straight from head to heels', 'Push away. Step your feet back to make it harder'], feel: 'Chest and the back of your arms' },
    { id: 'inclinepush', name: 'Incline push-up', g: 'Push', re: /incline push/i,
      frames: [pose(plank(ipu.a, ipu.top), { h: [170, 150], eh: [-0.6, -1], ft: 20 }), pose(plank(ipu.a, ipu.bot), { h: [170, 150], eh: [-0.6, -1], ft: 20 })],
      beats: [['Lower your chest to the bench', 1.6], ['Push the bench away', 1]],
      props: [['bench', { x1: 150, x2: 210, y: 152 }, 'b']], mus: ['chest', 'triceps'],
      kit: 'A bench, box or the bar of a Smith machine', setup: 'Hands on the edge, a little wider than your shoulders, body straight from head to heels.',
      cues: ['Brace your belly and squeeze your glutes', 'Lower your chest to the edge, elbows at about 45°', 'Push away to straight arms'], feel: 'Chest, triceps and core' },
    { id: 'pushup', name: 'Push-up', g: 'Push', re: /push-?up/i,
      frames: [pose(plank(pu.a, pu.top), { h: [176, 183], eh: [-0.6, -1], ft: 20 }), pose(plank(pu.a, pu.bot), { h: [176, 183], eh: [-0.6, -1], ft: 20 })],
      beats: [['Lower your chest toward the floor', 1.6], ['Push the floor away', 1]],
      props: [['mat', { x1: 40, x2: 200 }, 'b']], mus: ['chest', 'triceps', 'abs'],
      kit: 'Floor', setup: 'Hands a little wider than your shoulders, body straight from head to heels.',
      cues: ['Brace your belly and squeeze your glutes', 'Lower until your chest is a fist from the floor, elbows at about 45°', 'Push the floor away'], feel: 'Chest, triceps and core' },
    { id: 'dbbench', name: 'Dumbbell bench press', g: 'Push', re: /(dumbbell|db) bench|bench.*dumbbell/i,
      frames: [{ hip: [124, 134], t: -90, f: [150, 183], kh: [0.3, -1], h: [80, 84], eh: [0, 1] }, { hip: [124, 134], t: -90, f: [150, 183], kh: [0.3, -1], h: [88, 120], eh: [0.2, 1] }],
      beats: [['Lower to the sides of your chest', 2], ['Press up', 1]],
      props: [['bench', { x1: 30, x2: 142, y: 141 }, 'b'], ['db', {}]], mus: ['chest', 'triceps'],
      kit: 'Flat bench and dumbbells', setup: 'Sit with the dumbbells on your thighs, lie back and bring them to your chest. Feet flat on the floor.',
      cues: ['Press the dumbbells up over your shoulders', 'Lower to the sides of your chest, elbows at about 45°', 'Press up and slightly together'], feel: 'Chest, front shoulders and triceps' },
    { id: 'incline', name: 'Incline dumbbell press', g: 'Push', re: /incline.*(press|dumbbell|\bdb\b)/i,
      frames: [{ hip: [118, 140], t: -120, f: [146, 183], kh: [1, -0.6], h: [82, 66], eh: [0, 1] }, { hip: [118, 140], t: -120, f: [146, 183], kh: [1, -0.6], h: [90, 106], eh: [-0.3, 1] }],
      beats: [['Lower to your upper chest', 2], ['Press up', 1]],
      props: [['seat', { x1: 106, x2: 136, y: 147 }, 'b'], ['padTor', { off: -9, e0: 2, e1: 16, post: 96 }, 'b'], ['db', {}]], mus: ['chest', 'delts', 'triceps'],
      kit: 'Adjustable bench set to about 30°, and dumbbells', setup: 'Set the backrest to the first or second notch (about 30°). Sit back with the dumbbells at your shoulders.',
      cues: ['Press up over your upper chest', 'Lower until the dumbbells are beside your upper chest', 'Keep your shoulder blades pinned to the bench'], feel: 'Upper chest, front shoulders and triceps' },
    { id: 'bench', name: 'Bench press', g: 'Push', re: /bench press|close-grip bench/i,
      frames: [{ hip: [124, 134], t: -90, f: [150, 183], kh: [0.3, -1], h: [80, 84], eh: [0, 1] }, { hip: [124, 134], t: -90, f: [150, 183], kh: [0.3, -1], h: [88, 121], eh: [0.2, 1] }],
      beats: [['Lower to your lower chest', 2], ['Press up and slightly back', 1]],
      props: [['rack', { x: 62, hook: 86 }, 'b'], ['bench', { x1: 30, x2: 142, y: 141 }, 'b'], ['bar', { r: 15 }]], mus: ['chest', 'triceps'],
      kit: 'Flat bench with a rack, and a barbell', setup: 'Eyes under the bar, feet flat, hands a little wider than shoulders. Squeeze your shoulder blades back and down.',
      cues: ['Unrack and hold the bar over your shoulders', 'Lower to your lower chest, elbows at about 45°', 'Press up and slightly back toward your face'], feel: 'Chest, front shoulders and triceps' },
    { id: 'chestpress', name: 'Machine chest press', g: 'Push', re: /chest press/i,
      frames: [{ hip: [94, 146], t: 190, f: [128, 183], kh: [1, -0.3], h: [104, 108], eh: [-1, 0.3], ld: 0 }, { hip: [94, 146], t: 190, f: [128, 183], kh: [1, -0.3], h: [136, 104], eh: [-0.2, 1], ld: 1 }],
      beats: [['Press the handles straight out', 1], ['Return slowly to a chest stretch', 2]],
      props: [['stack', { x: 20, top: 30 }, 'b'], ['seat', { x1: 76, x2: 112, y: 152 }, 'b'], ['padTor', { off: -9, e0: -4, e1: 6 }, 'b'], ['lever', { pivot: [104, 30], w: 3 }], ['handle', {}]], mus: ['chest', 'triceps'],
      kit: 'Seated chest press machine', setup: 'Set the seat so the handles line up with the middle of your chest. Back flat on the pad.',
      cues: ['Press the handles straight out', 'Stop just short of locking your elbows', 'Return slowly until you feel a chest stretch'], feel: 'Chest and triceps' },
    { id: 'ohp', name: 'Standing overhead press', g: 'Push', re: /standing overhead|overhead press|military|ohp/i,
      frames: [pose(STAND, { h: [120, 66], eh: [1, 1] }), pose(STAND, { h: [114, 18], eh: [1, 0] })],
      beats: [['Press straight up', 1], ['Lower to your collarbone', 1.6]],
      props: [['bar', { r: 15 }]], mus: ['delts', 'triceps'],
      kit: 'Barbell, unracked from a squat rack', setup: 'Bar on your front shoulders, hands just outside your shoulders, glutes squeezed.',
      cues: ['Press straight up, moving your head back out of the way', 'Push your head through once the bar passes your forehead', 'Lower to your collarbone'], feel: 'Shoulders and triceps' },
    { id: 'machinepress', name: 'Machine shoulder press', g: 'Push', re: /machine shoulder press|shoulder press machine/i,
      frames: [{ hip: [98, 146], t: 182, f: [134, 183], kh: [1, -0.3], h: [104, 92], eh: [0.3, 1], ld: 0 }, { hip: [98, 146], t: 182, f: [134, 183], kh: [1, -0.3], h: [102, 50], eh: [0.3, 1], ld: 1 }],
      beats: [['Press up to straight arms', 1], ['Lower to ear height', 2]],
      props: [['stack', { x: 22, top: 26 }, 'b'], ['seat', { x1: 80, x2: 114, y: 152 }, 'b'], ['padTor', { off: -9, e0: -4, e1: 12 }, 'b'], ['lever', { pivot: [64, 40], w: 3 }], ['handle', {}]], mus: ['delts', 'triceps'],
      kit: 'Shoulder press machine', setup: 'Set the seat so the handles start at about ear height. Back flat on the pad.',
      cues: ['Press up until your arms are straight', 'Keep your ribs down and your back on the pad', 'Lower to ear height'], feel: 'Shoulders and triceps' },
    { id: 'dbpress', name: 'Seated dumbbell shoulder press', g: 'Push', re: /shoulder press/i,
      frames: [{ hip: [98, 146], t: 182, f: [134, 183], kh: [1, -0.3], h: [102, 92], eh: [0.3, 1] }, { hip: [98, 146], t: 182, f: [134, 183], kh: [1, -0.3], h: [100, 50], eh: [0.3, 1] }],
      beats: [['Press up to straight arms', 1], ['Lower to ear height', 2]],
      props: [['seat', { x1: 80, x2: 114, y: 152 }, 'b'], ['padTor', { off: -9, e0: -4, e1: 12 }, 'b'], ['db', {}]], mus: ['delts', 'triceps'],
      kit: 'Upright bench and dumbbells', setup: 'Set the backrest upright. Start with the dumbbells at shoulder height, palms facing forward.',
      cues: ['Press up until your arms are straight overhead', 'Ribs down; don’t arch your lower back', 'Lower to ear height'], feel: 'Shoulders and triceps' },
    { id: 'lateral', name: 'Lateral raise', g: 'Push', re: /lateral raise|side raise/i, view: 'front',
      frames: [{ hip: [120, 108], t: 180, ua: 10, fa: 14, th: 4, sn: 2 }, { hip: [120, 108], t: 180, ua: 86, fa: 94, th: 4, sn: 2 }],
      beats: [['Raise out to shoulder height', 1], ['Lower slowly', 2]],
      props: [['db', {}]], mus: ['delts'],
      kit: 'Light dumbbells (or a cable on the low pulley)', setup: 'Stand tall, dumbbells at your sides, a slight bend in your elbows.',
      cues: ['Raise the dumbbells out to the sides, up to shoulder height', 'Lead with your elbows', 'Lower slowly over about 2 seconds'], feel: 'Side of your shoulders' },
    { id: 'pecdeck', name: 'Pec deck', g: 'Push', re: /pec deck|machine fly|butterfly/i, view: 'front',
      frames: [{ hip: [120, 140], t: 180, thL: 12, th: 10, sn: 2, ua: 90, uaL: 27, fa: 180 }, { hip: [120, 140], t: 180, thL: 12, th: 10, sn: 2, ua: 90, uaL: 2, fa: 180 }],
      beats: [['Squeeze the pads together', 1], ['Open slowly to a chest stretch', 2]],
      props: [['padline', { a: [120, 66], b: [120, 140], w: 40 }, 'b'], ['seat', { x1: 98, x2: 142, y: 146 }, 'b'], ['armPads', {}, 'b']], mus: ['chest'],
      kit: 'Pec deck (fly machine)', setup: 'Set the seat so your elbows are level with your chest when your forearms rest on the pads. Back flat against the pad.',
      cues: ['Squeeze the pads together in front of your chest', 'Keep your elbows level with your chest', 'Open slowly until you feel a stretch across your chest'], feel: 'Chest' },
    { id: 'fly', name: 'Cable fly', g: 'Push', re: /cable fly|pec deck|chest fly|crossover/i, view: 'front',
      frames: [{ hip: [120, 110], t: 180, h: [180, 74], eh: [0.4, 1], th: 6, sn: 3, ld: 0 }, { hip: [120, 110], t: 180, h: [127, 98], eh: [1, 0.4], th: 6, sn: 3, ld: 1 }],
      beats: [['Hug your hands together', 1], ['Open slowly to a chest stretch', 2]],
      props: [['stack', { x: 212, top: 18 }, 'b'], ['stack', { x: 6, top: 18 }, 'b'], ['cable', { pts: [[223, 22]] }], ['cable', { pts: [[17, 22]], to: 'L' }]], mus: ['chest'],
      kit: 'Cable crossover station (both pulleys high) or a pec deck', setup: 'Handles on both high pulleys, one foot forward, a slight bend in your elbows.',
      cues: ['Bring your hands together in a wide hug in front of your chest', 'Keep the bend in your elbows fixed', 'Open slowly until you feel a chest stretch'], feel: 'Chest' },
    { id: 'pushdown', name: 'Triceps pushdown', g: 'Push', re: /pushdown|push-down/i,
      frames: [{ hip: [104, 108], t: 172, f: [106, 183], ua: 8, fa: 128, ld: 0 }, { hip: [104, 108], t: 172, f: [106, 183], ua: 8, fa: 6, ld: 1 }],
      beats: [['Push down to straight arms', 1], ['Let it rise to chest height', 1.6]],
      props: [['stack', { x: 182, top: 14 }, 'b'], ['cable', { pts: [[176, 18]] }], ['rope', {}]], mus: ['triceps'],
      kit: 'Cable station, rope or straight bar on the high pulley', setup: 'Stand close to the machine, elbows pinned to your sides, a slight forward lean.',
      cues: ['Push down until your arms are straight', 'Only your forearms move', 'Let it back up to chest height under control'], feel: 'Triceps' },
    { id: 'ohext', name: 'Overhead triceps extension', g: 'Push', re: /overhead (triceps |dumbbell )?extension|skull|triceps extension/i,
      frames: [pose(STAND, { ua: 178, fa: -28 }), pose(STAND, { ua: 178, fa: -180 })],
      beats: [['Straighten your arms overhead', 1], ['Lower behind your head', 2]],
      props: [['db', { who: 'mid', style: 'vert' }]], mus: ['triceps'],
      kit: 'One dumbbell', setup: 'Hold one dumbbell overhead with both hands under the top plate.',
      cues: ['Lower it behind your head, elbows pointing up', 'Keep your upper arms still', 'Straighten your arms to bring it back up'], feel: 'Triceps' },
    { id: 'dip', name: 'Assisted dip', g: 'Push', re: /dip/i,
      frames: [{ hip: [114.4, 90], t: 178, h: [118, 96], eh: [-1, 0.2], th: 10, sn: -80, ft: -85, ld: 0 }, { hip: [105.6, 121.6], t: 172, h: [118, 96], eh: [-1, 0.2], th: 10, sn: -80, ft: -85, ld: 1 }],
      beats: [['Lower until your upper arms are level', 2], ['Press up to straight arms', 1]],
      props: [['stack', { x: 16, top: 30 }, 'b'], ['dipbar', { at: [118, 96] }, 'b'], ['kneePad', { post: 140 }]], mus: ['triceps', 'chest'],
      kit: 'Assisted dip/pull-up machine', setup: 'Pick the counterweight: more weight means more help. Kneel on the pad, hands on the dip handles, arms straight.',
      cues: ['Lower until your upper arms are about level with the floor', 'Lean forward slightly; elbows go back', 'Press up to straight arms'], feel: 'Triceps and chest' },

    /* ---------------- pull ---------------- */
    { id: 'pulldown', name: 'Lat pulldown', g: 'Pull', re: /pulldown|pull-down/i,
      frames: [{ hip: [104, 146], t: 186, f: [138, 183], kh: [1, -0.3], h: [104, 52], eh: [1, 0.2], ld: 0 }, { hip: [104, 146], t: 186, f: [138, 183], kh: [1, -0.3], h: [110, 98], eh: [-0.5, 1], ld: 1 }],
      beats: [['Pull the bar to your upper chest', 1], ['Let it rise to straight arms', 2]],
      props: [['stack', { x: 24, top: 18 }, 'b'], ['seat', { x1: 86, x2: 120, y: 152 }, 'b'], ['padline', { a: [124, 135], b: [146, 135] }, 'b'], ['cable', { pts: [[35, 18], [104, 14]], skip: [0] }], ['handle', { both: true }]], mus: ['lats', 'biceps'],
      kit: 'Lat pulldown machine', setup: 'Thighs snug under the pads. Grip the bar a little wider than your shoulders.',
      cues: ['Pull the bar to your upper chest, elbows down and back', 'Lean back only slightly', 'Let the bar rise until your arms are straight'], feel: 'Lats, upper back and biceps' },
    { id: 'assisted', name: 'Assisted pull-up', g: 'Pull', re: /assisted pull|pull-up machine|chin-up machine/i,
      frames: [{ hip: [114.4, 122], t: 178, h: [118, 26], eh: [0.3, 1], th: 12, sn: -78, ft: -85, ld: 0 }, { hip: [110.6, 82], t: 178, h: [118, 26], eh: [0.3, 1], th: 12, sn: -78, ft: -85, ld: 1 }],
      beats: [['Pull your chest up to the handles', 1], ['Lower to straight arms', 2]],
      props: [['stack', { x: 16, top: 30 }, 'b'], ['pbar', { at: [118, 26] }, 'b'], ['kneePad', { post: 140 }]], mus: ['lats', 'biceps'],
      kit: 'Assisted pull-up machine', setup: 'Pick the counterweight: more weight means more help. Kneel on the pad and grip the top handles.',
      cues: ['Pull your shoulder blades down first', 'Pull until your chin is over the handles', 'Lower all the way to straight arms'], feel: 'Lats, upper back and biceps' },
    { id: 'pullup', name: 'Pull-up', g: 'Pull', re: /pull-?up|chin-?up/i,
      frames: [{ hip: [114.4, 122], t: 178, h: [118, 26], eh: [0.3, 1], th: 4, sn: -18, ft: 60 }, { hip: [110.6, 82], t: 178, h: [118, 26], eh: [0.3, 1], th: 4, sn: -18, ft: 60 }],
      beats: [['Pull your chest to the bar', 1], ['Lower to straight arms', 2]],
      props: [['pbar', { at: [118, 26] }, 'b']], mus: ['lats', 'biceps'],
      kit: 'Pull-up bar', setup: 'Hang with your hands just wider than your shoulders, palms facing away.',
      cues: ['Pull your shoulder blades down, then pull your chest to the bar', 'Chin over the bar, no kicking', 'Lower all the way to straight arms'], feel: 'Lats, upper back and biceps' },
    { id: 'cablerow', name: 'Seated cable row', g: 'Pull', re: /cable row|machine row|seated row/i,
      frames: [{ hip: [92, 162], t: 165, f: [150, 168], kh: [0, -1], ft: 180, h: [152, 124], eh: [0, 1], ld: 0 }, { hip: [92, 162], t: 184, f: [150, 168], kh: [0, -1], ft: 180, h: [112, 140], eh: [-1, 0.2], ld: 1 }],
      beats: [['Pull to your belly button', 1], ['Reach forward slowly', 2]],
      props: [['stack', { x: 192, top: 30 }, 'b'], ['seat', { x1: 60, x2: 112, y: 168 }, 'b'], ['footplate', { a: [158, 150], b: [158, 182] }, 'b'], ['cable', { pts: [[186, 158]] }], ['handle', {}]], mus: ['lats', 'upperback', 'biceps'],
      kit: 'Seated cable row station with a V-handle', setup: 'Feet on the footplate, knees soft, sit tall.',
      cues: ['Pull the handle to your belly button, elbows close', 'Squeeze your shoulder blades together', 'Reach forward slowly without rounding your back'], feel: 'Mid back, lats and biceps' },
    { id: 'csrow', name: 'Chest-supported row', g: 'Pull', re: /chest[- ]supported/i,
      frames: [{ hip: [100, 120], t: 135, f: [86, 183], kh: [1, 0], h: [134, 139], eh: [1, 0] }, { hip: [100, 120], t: 135, f: [86, 183], kh: [1, 0], h: [118, 112], eh: [-1, -0.6] }],
      beats: [['Row to your lower ribs', 1], ['Lower to straight arms', 2]],
      props: [['padTor', { off: 11, e0: 8, e1: 2, post: 104 }, 'b'], ['db', {}]], mus: ['upperback', 'lats', 'reardelt'],
      kit: 'Incline bench at 30–45° and dumbbells', setup: 'Lie face down on the incline bench with your chest on the pad and the dumbbells hanging.',
      cues: ['Row the dumbbells to your lower ribs', 'Keep your chest on the pad', 'Lower until your arms are straight'], feel: 'Upper back and lats' },
    { id: 'onearm', name: 'One-arm dumbbell row', g: 'Pull', re: /one-arm|single-arm|1-arm/i,
      frames: [{ hip: [94, 124], t: 100, f: [112, 183], kh: [1, 0], ff: [52, 154], khF: [0, 1], ftF: -95, hf: [142, 156], ehF: [-1, 0], h: [140, 166], eh: [1, 0] }, { hip: [94, 124], t: 100, f: [112, 183], kh: [1, 0], ff: [52, 154], khF: [0, 1], ftF: -95, hf: [142, 156], ehF: [-1, 0], h: [118, 128], eh: [-0.6, -1] }],
      beats: [['Pull the dumbbell to your hip', 1], ['Lower to a full stretch', 2]],
      props: [['bench', { x1: 38, x2: 154, y: 159 }, 'b'], ['db', { who: 'near' }]], mus: ['lats', 'biceps'],
      kit: 'Flat bench and one dumbbell', setup: 'One knee and the same-side hand on the bench, the other foot on the floor, back flat.',
      cues: ['Pull the dumbbell up to your hip', 'Keep your shoulders square to the floor', 'Lower to a full stretch'], feel: 'Lats and upper back' },
    { id: 'bbrow', name: 'Barbell row', g: 'Pull', re: /barbell row|bent-over row|bent over row|pendlay/i,
      frames: [pose(STAND, { hip: [92, 112], t: 115, h: [134, 144], eh: [1, 0] }), pose(STAND, { hip: [92, 112], t: 115, h: [116, 112], eh: [-0.6, -1] })],
      beats: [['Row the bar to your lower ribs', 1], ['Lower to straight arms', 2]],
      props: [['bar', { r: 15 }]], mus: ['lats', 'upperback'],
      kit: 'Barbell', setup: 'Hinge forward to about 45° with soft knees, hands just outside your legs.',
      cues: ['Pull the bar to your lower ribs', 'Your torso stays still; no swinging', 'Lower to straight arms'], feel: 'Lats and upper back' },
    { id: 'facepull', name: 'Face pull', g: 'Pull', re: /face pull/i,
      frames: [{ hip: [100, 108], t: 184, f: [104, 183], h: [146, 60], eh: [0, 1], ld: 0 }, { hip: [100, 108], t: 184, f: [104, 183], h: [106, 46], eh: [-0.3, -1], ld: 1 }],
      beats: [['Pull toward your eyes, elbows high', 1], ['Return slowly', 1.6]],
      props: [['stack', { x: 200, top: 30 }, 'b'], ['cable', { pts: [[194, 58]] }], ['rope', {}]], mus: ['reardelt', 'upperback'],
      kit: 'Cable station, rope on a pulley at face height', setup: 'Set the pulley at face height and step back until the stack lifts.',
      cues: ['Pull the rope toward your eyes, hands splitting apart', 'Keep your elbows high and wide', 'Return slowly'], feel: 'Rear shoulders and upper back' },
    { id: 'reardelt', name: 'Rear-delt fly', g: 'Pull', re: /rear[- ]delt|reverse fly|reverse pec/i, view: 'front', away: true,
      frames: [{ hip: [120, 140], t: 180, thL: 12, th: 10, sn: 2, h: [128, 98], eh: [1, 0.2] }, { hip: [120, 140], t: 180, thL: 12, th: 10, sn: 2, h: [182, 100], eh: [0.2, 1] }],
      beats: [['Open your arms wide', 1], ['Return slowly', 2]],
      props: [['seat', { x1: 100, x2: 140, y: 146 }, 'b'], ['handle', { both: true }]], mus: ['reardelt'],
      kit: 'Reverse pec deck (or light dumbbells, bent over)', setup: 'Sit facing the pad with your chest against it, handles at shoulder height.',
      cues: ['Open your arms out wide in an arc', 'Squeeze your shoulder blades at the end', 'Return slowly'], feel: 'Rear shoulders' },
    { id: 'hammer', name: 'Hammer curl', g: 'Pull', re: /hammer curl/i,
      frames: [pose(STAND, { ua: 2, fa: 4 }), pose(STAND, { ua: 10, fa: 150 })],
      beats: [['Curl up, palms facing in', 1], ['Lower all the way', 2]],
      props: [['db', { style: 'perp' }]], mus: ['biceps'],
      kit: 'Dumbbells', setup: 'Stand tall, dumbbells at your sides, palms facing your legs.',
      cues: ['Curl up keeping your palms facing in', 'Elbows stay by your sides', 'Lower all the way down'], feel: 'Biceps and forearms' },
    { id: 'cablecurl', name: 'Cable curl', g: 'Pull', re: /cable curl/i,
      frames: [pose(STAND, { ua: 2, fa: 6, ld: 0 }), pose(STAND, { ua: 10, fa: 150, ld: 1 })],
      beats: [['Curl the bar up', 1], ['Lower all the way', 2]],
      props: [['stack', { x: 186, top: 60 }, 'b'], ['cable', { pts: [[180, 178]] }], ['handle', { both: true }]], mus: ['biceps'],
      kit: 'Cable station, straight bar on the low pulley', setup: 'Stand close to the machine, elbows by your sides.',
      cues: ['Curl the bar up without leaning back', 'Elbows stay pinned', 'Lower until your arms are straight'], feel: 'Biceps' },
    { id: 'curl', name: 'Dumbbell curl', g: 'Pull', re: /curl/i,
      frames: [pose(STAND, { ua: 2, fa: 4 }), pose(STAND, { ua: 10, fa: 150 })],
      beats: [['Curl up without swinging', 1], ['Lower all the way', 2]],
      props: [['db', {}]], mus: ['biceps'],
      kit: 'Dumbbells', setup: 'Stand tall, elbows by your sides, palms facing forward.',
      cues: ['Curl the weights up without swinging', 'Elbows stay by your sides', 'Lower all the way down over 2 seconds'], feel: 'Biceps' },

    /* ---------------- core ---------------- */
    { id: 'sideplank', name: 'Side plank', g: 'Core', re: /side plank/i, hold: true,
      frames: [pose(plank([32, 181], [150, 153]), { ua: 0, fa: 90, ft: 90, uaF: 180, faF: 180 })],
      beats: [['Hold, hips high', 4]],
      props: [['mat', { x1: 24, x2: 190 }, 'b']], mus: ['obliques', 'abs'],
      kit: 'Floor mat', setup: 'Lie on your side, elbow under your shoulder, feet stacked.',
      cues: ['Lift your hips so your body is one straight line', 'Push the floor away with your forearm', 'Breathe slowly; switch sides'], feel: 'Obliques and deep core' },
    { id: 'plank', name: 'Plank', g: 'Core', re: /plank/i, hold: true,
      frames: [pose(pk, { ua: 0, fa: 90, ft: 20 })],
      beats: [['Hold, one straight line', 4]],
      props: [['mat', { x1: 24, x2: 190 }, 'b']], mus: ['abs'],
      kit: 'Floor mat', setup: 'Forearms on the floor, elbows under your shoulders, legs straight, up on your toes.',
      cues: ['Make a straight line from head to heels', 'Squeeze your glutes and brace your belly', 'Breathe slowly; stop when your hips start to sag'], feel: 'Abs and deep core' },
    { id: 'deadbug', name: 'Dead bug', g: 'Core', re: /dead bug/i,
      frames: [
        { hip: [118, 176], t: -90, ua: 180, fa: 180, uaF: 180, faF: 180, th: 180, sn: 90, thF: 180, snF: 90, ft: 180, ftF: 180 },
        { hip: [118, 176], t: -90, ua: 275, fa: 275, uaF: 180, faF: 180, th: 180, sn: 90, thF: 95, snF: 95, ft: 180, ftF: 185 },
        { hip: [118, 176], t: -90, ua: 180, fa: 180, uaF: 180, faF: 180, th: 180, sn: 90, thF: 180, snF: 90, ft: 180, ftF: 180 },
        { hip: [118, 176], t: -90, ua: 180, fa: 180, uaF: 275, faF: 275, th: 95, sn: 95, thF: 180, snF: 90, ft: 185, ftF: 180 },
      ],
      beats: [['Reach one arm back and the other leg out', 1.6], ['Return', 1.2], ['Switch sides', 1.6], ['Return', 1.2]],
      props: [['mat', { x1: 30, x2: 196 }, 'b']], mus: ['abs'], thumb: 1,
      kit: 'Floor mat', setup: 'Lie on your back, arms straight up, hips and knees bent to 90°. Press your lower back into the floor.',
      cues: ['Slowly reach one arm overhead and the opposite leg out', 'Keep your lower back flat on the floor', 'Return and switch sides'], feel: 'Deep abs' },
    { id: 'birddog', name: 'Bird dog', g: 'Core', re: /bird dog/i,
      frames: [
        { hip: [90, 141], t: 98.7, hd: 20, ua: 0, fa: 0, uaF: 0, faF: 0, th: 0, sn: -90, thF: 0, snF: -90, ft: -90, ftF: -90 },
        { hip: [90, 141], t: 98.7, hd: 20, ua: 95, fa: 95, uaF: 0, faF: 0, th: 0, sn: -90, thF: -88, snF: -88, ft: -90, ftF: 0 },
        { hip: [90, 141], t: 98.7, hd: 20, ua: 0, fa: 0, uaF: 0, faF: 0, th: 0, sn: -90, thF: 0, snF: -90, ft: -90, ftF: -90 },
        { hip: [90, 141], t: 98.7, hd: 20, ua: 0, fa: 0, uaF: 95, faF: 95, th: -88, sn: -88, thF: 0, snF: -90, ft: 0, ftF: -90 },
      ],
      beats: [['Reach one arm forward, the other leg back', 1.4], ['Return', 1], ['Switch sides', 1.4], ['Return', 1]],
      props: [['mat', { x1: 30, x2: 196 }, 'b']], mus: ['glutes', 'lowback'], thumb: 3,
      kit: 'Floor mat', setup: 'Hands under your shoulders, knees under your hips, back flat.',
      cues: ['Reach one arm forward and the opposite leg back', 'Keep your hips level; no twisting', 'Pause, return, switch sides'], feel: 'Lower back, glutes and abs' },
    { id: 'pallof', name: 'Pallof press', g: 'Core', re: /pallof/i,
      frames: [{ hip: [112, 110], t: 180, f: [116, 183], ff: [104, 181], h: [124, 90], eh: [0, 1] }, { hip: [112, 110], t: 180, f: [116, 183], ff: [104, 181], h: [158, 88], eh: [0, 1] }],
      beats: [['Press straight out', 1], ['Hold, then bring it back', 2]],
      props: [['stack', { x: 26, top: 40 }, 'b'], ['cable', { pts: [[50, 88]] }, 'b'], ['handle', {}]], mus: ['abs', 'obliques'],
      kit: 'Cable station, handle at chest height', setup: 'Stand side-on to the machine with the handle at your chest. Step away until the stack lifts.',
      cues: ['Press the handle straight out from your chest', 'Don’t let the cable twist you toward the machine', 'Bring it back to your chest slowly'], feel: 'Abs and obliques' },
    { id: 'cablecrunch', name: 'Cable crunch', g: 'Core', re: /cable crunch|crunch/i,
      frames: [{ hip: [104, 142], t: 162, th: 0, sn: -90, ft: -90, h: [128, 92], eh: [-0.3, 1], ld: 0 }, { hip: [104, 142], t: 110, th: 0, sn: -90, ft: -90, h: [161, 130], eh: [0, 1], ld: 1 }],
      beats: [['Curl your ribs toward your hips', 1], ['Uncurl slowly', 2]],
      props: [['stack', { x: 184, top: 10 }, 'b'], ['cable', { pts: [[178, 14]] }], ['rope', {}], ['mat', { x1: 40, x2: 140 }, 'b']], mus: ['abs'],
      kit: 'Cable station, rope on the high pulley', setup: 'Kneel facing the machine and hold the rope beside your head.',
      cues: ['Curl your ribs down toward your hips', 'Hips stay still; your spine does the work', 'Uncurl slowly'], feel: 'Abs' },
    { id: 'kneeraise', name: 'Hanging knee raise', g: 'Core', re: /knee raise|leg raise|captain/i,
      frames: [{ hip: [104, 104], t: 180, ua: 0, fa: 90, th: 2, sn: -4, ft: 30 }, { hip: [104, 104], t: 180, ua: 0, fa: 90, th: 100, sn: 8, ft: 60 }],
      beats: [['Lift your knees to hip height', 1], ['Lower slowly, no swinging', 2]],
      props: [['chair', {}, 'b']], mus: ['abs', 'hipflex'],
      kit: 'Captain’s chair (or a pull-up bar)', setup: 'Back against the pad, forearms on the arm pads, legs hanging.',
      cues: ['Lift your knees to hip height or higher', 'Curl your pelvis up at the top', 'Lower slowly without swinging'], feel: 'Abs and hip flexors' },
    { id: 'abwheel', name: 'Ab wheel', g: 'Core', re: /ab wheel|rollout|roll-out/i,
      frames: [{ hip: [86, 142], t: 122, th: 0, sn: -90, ft: -90, h: [126, 170], eh: [0, 1] }, { hip: [119, 161], t: 100, th: -60, sn: -90, ft: -90, h: [208, 172], eh: [0, -1] }],
      beats: [['Roll out slowly, back flat', 2], ['Pull back with your abs', 1.4]],
      props: [['mat', { x1: 30, x2: 220 }, 'b'], ['wheel', {}]], mus: ['abs'],
      kit: 'Ab wheel and a mat', setup: 'Kneel on a mat with your hands on the wheel under your shoulders.',
      cues: ['Roll forward slowly, keeping your back flat', 'Only go as far as you can without your hips sagging', 'Pull back with your abs'], feel: 'Abs' },
    { id: 'carry', name: 'Farmer’s carry', g: 'Core', re: /farmer|suitcase|carry/i, loop: true,
      frames: [
        { hip: [112, 108], t: 180, f: [134, 183], ft: 100, ff: [90, 180], ftF: 50, ua: 2, fa: 2 },
        { hip: [112, 104], t: 180, f: [112, 183], ft: 90, ff: [110, 168], ftF: 70, ua: 2, fa: 2 },
        { hip: [112, 108], t: 180, f: [90, 180], ft: 50, ff: [134, 183], ftF: 100, ua: 2, fa: 2 },
        { hip: [112, 104], t: 180, f: [110, 168], ft: 70, ff: [112, 183], ftF: 90, ua: 2, fa: 2 },
      ],
      beats: [['Short, quick steps', 0.34], ['Stand tall', 0.34], ['Short, quick steps', 0.34], ['Stand tall', 0.34]],
      props: [['db', { style: 'flat' }]], mus: ['upperback', 'abs'],
      kit: 'Two heavy dumbbells or kettlebells', setup: 'Deadlift the weights up and stand tall.',
      cues: ['Walk with short, quick steps', 'Shoulders down and back, ribs down', 'Don’t lean to either side'], feel: 'Grip, upper back and core' },

    /* ---------------- posture ---------------- */
    { id: 'chintuck', name: 'Chin tuck', g: 'Posture', re: /chin tuck|neck retraction/i, vb: [70, 24, 86, 71.7],
      frames: [pose(STAND, { hd: -40, ua: 2, fa: 6, level: 1 }), pose(STAND, { hd: 0, ua: 2, fa: 6, level: 1 }), pose(STAND, { hd: 0, ua: 2, fa: 6, level: 1 })],
      beats: [['Slide your chin straight back', 1.2], ['Hold for 5 seconds', 2.4], ['Ease off', 1]],
      props: [['wall', { x1: 60, x2: 101 }, 'b']], mus: ['neck'],
      kit: 'A wall', setup: 'Stand with your back and shoulders against a wall, eyes level, arms relaxed.',
      cues: ['Slide your chin straight back, as if making a double chin', 'Let the back of your head touch the wall without tipping it up', 'Hold for 5 seconds, then ease off'], feel: 'The front of your neck, and a light stretch at the base of your skull' },
    { id: 'squeeze', name: 'Shoulder blade squeeze', g: 'Posture', re: /shoulder[- ]blade squeeze|scap(ular)? (squeeze|retraction)/i, view: 'front', away: true, vb: [66, 24, 108, 90],
      frames: [{ hip: [120, 108], t: 180, ua: 14, fa: 8, th: 4, sn: 2, sq: 0 }, { hip: [120, 108], t: 180, ua: 30, uaL: 25, fa: -4, th: 4, sn: 2, sq: 1 }, { hip: [120, 108], t: 180, ua: 30, uaL: 25, fa: -4, th: 4, sn: 2, sq: 1 }],
      beats: [['Pull your shoulder blades together', 1], ['Hold for 5 seconds', 2.6], ['Let go', 0.9]],
      props: [], mus: ['upperback'], thumb: 1,
      kit: 'Nothing', setup: 'Sit or stand tall with your arms by your sides.',
      cues: ['Pull your shoulder blades back and together', 'Keep your shoulders down, away from your ears', 'Hold for 5 seconds, then let go'], feel: 'Between your shoulder blades' },
    { id: 'softknees', name: 'Soft knees', g: 'Posture', re: /soft knees?/i,
      frames: [{ hip: [118, 109], t: 185, th: -10, sn: 2, ...HANG }, { hip: [111, 111], t: 180, th: 15, sn: -14, ...HANG }, { hip: [111, 111], t: 180, th: 15, sn: -14, ...HANG }],
      beats: [['Bend your knees a tiny bit', 1.3], ['Hips stay over your ankles', 3], ['This is what locked looks like', 1.6]],
      props: [['plumb', {}, 'f']], mus: ['quads', 'abs'],
      kit: 'Nothing', setup: 'Stand side-on to a mirror. Check whether your knees push backwards past straight.',
      cues: ['Unlock your knees: a tiny bend is enough', 'Bring your hips back, over your ankles', 'Do it every time you wait in a line'], feel: 'Lightly in your thighs and lower belly' },
    { id: 'doorstretch', name: 'Doorway chest stretch', g: 'Posture', re: /door.*stretch|(chest|pec) stretch/i,
      frames: [
        { hip: [104, 112], t: 178, f: [128, 183], ff: [90, 180], ftF: 60, ua: -90, uaL: -5.4, fa: 180 },
        { hip: [120, 113], t: 175, f: [128, 183], ff: [90, 180], ftF: 60, ua: -90, uaL: 13, fa: 180 },
        { hip: [120, 113], t: 175, f: [128, 183], ff: [90, 180], ftF: 60, ua: -90, uaL: 13, fa: 180 },
      ],
      beats: [['Lean through until your chest opens', 1.4], ['Hold and breathe slowly', 3], ['Step back', 1.2]],
      props: [['wall', { x1: 104, x2: 118, top: 14 }, 'b']], mus: ['chest'],
      kit: 'A door frame, or the post of a rack', setup: 'Rest your forearms on the frame, elbows level with your shoulders, one foot in front.',
      cues: ['Lean through until you feel a stretch across your chest', 'Keep your ribs down; don’t arch your lower back', 'Breathe slowly the whole time'], feel: 'Chest and the front of your shoulders' },
    { id: 'backext', name: 'Back extension', g: 'Posture', re: /back extension|hyperextension|roman chair/i,
      frames: [{ hip: [106, 118], t: 135, th: -45, sn: -45, ft: 45, ua: -22, fa: 122 }, { hip: [106, 118], t: 52, th: -45, sn: -45, ft: 45, ua: -105, fa: 39 }],
      beats: [['Fold forward at your hips, back flat', 2], ['Come up to one straight line', 1.2]],
      props: [['steel', { pts: [[36, 186], [140, 186]], w: 4 }, 'b'], ['steel', { pts: [[108, 134], [122, 186]], w: 4 }, 'b'], ['steel', { pts: [[108, 134], [46, 186]], w: 4 }, 'b'], ['padline', { a: [116, 125], b: [97, 144], w: 10 }, 'b'], ['roller', { side: 1 }]], mus: ['lowback', 'glutes', 'hams'], thumb: 0,
      kit: '45° back extension bench', setup: 'Set the pad just below your hip bones so you can fold forward freely. Heels under the rollers, arms crossed on your chest.',
      cues: ['Fold forward at your hips with your back flat', 'Come up until your body is one straight line', 'Stop there; don’t bend backwards'], feel: 'Lower back, glutes and hamstrings' },

    /* ---------------- cardio ---------------- */
    { id: 'incline-walk', name: 'Incline treadmill walk', g: 'Cardio', re: /incline (treadmill )?walk|treadmill/i, loop: true,
      frames: [
        { hip: [112, 108], t: 176, f: [134, 183], ft: 100, ff: [90, 180], ftF: 50, ua: -18, fa: -8, uaF: 18, faF: 32 },
        { hip: [112, 104], t: 176, f: [112, 183], ft: 90, ff: [110, 168], ftF: 70, ua: 0, fa: 6, uaF: 0, faF: 6 },
        { hip: [112, 108], t: 176, f: [90, 180], ft: 50, ff: [134, 183], ftF: 100, ua: 18, fa: 32, uaF: -18, faF: -8 },
        { hip: [112, 104], t: 176, f: [110, 168], ft: 70, ff: [112, 183], ftF: 90, ua: 0, fa: 6, uaF: 0, faF: 6 },
      ],
      beats: [['Walk tall, don’t hold the rails', 0.4], ['', 0.4], ['', 0.4], ['', 0.4]],
      props: [['treadmill', { tilt: 3 }, 'b']], mus: ['calves', 'glutes'],
      kit: 'Treadmill', setup: 'Speed 4.5–5.5 km/h, incline 6–10%.',
      cues: ['Walk tall without holding the rails', 'Push off through the back foot', 'Breathe through your nose if you can: that’s Zone 2'], feel: 'Calves, glutes, heart and lungs' },
    { id: 'run', name: 'Run or walk-jog', g: 'Cardio', re: /\brun\b|jog|running/i, loop: true,
      frames: [
        { hip: [112, 104], t: 172, f: [138, 176], ft: 100, ff: [84, 160], ftF: 30, ua: -32, fa: 58, uaF: 34, faF: 124 },
        { hip: [112, 108], t: 172, f: [114, 183], ft: 90, ff: [118, 152], khF: [1, -0.4], ftF: 60, ua: 0, fa: 90, uaF: 0, faF: 90 },
        { hip: [112, 104], t: 172, f: [84, 160], ft: 30, ff: [138, 176], ftF: 100, ua: 34, fa: 124, uaF: -32, faF: 58 },
        { hip: [112, 108], t: 172, f: [118, 152], kh: [1, -0.4], ft: 60, ff: [114, 183], ftF: 90, ua: 0, fa: 90, uaF: 0, faF: 90 },
      ],
      beats: [['Short, light steps under your hips', 0.22], ['', 0.22], ['', 0.22], ['', 0.22]],
      props: [['treadmill', {}, 'b']], mus: ['calves', 'quads', 'glutes'],
      kit: 'Treadmill or a flat path', setup: 'Start with intervals, for example 1 minute jog, 2 minutes walk.',
      cues: ['Short, light steps under your hips', 'Relaxed shoulders and hands', 'Easy enough to speak in short sentences'], feel: 'Legs, heart and lungs' },
    { id: 'bike', name: 'Exercise bike', g: 'Cardio', re: /bike|cycl/i, loop: true,
      frames: bike.map((p, i) => ({ hip: [96, 108], t: 140, h: [158, 86], eh: [0, 1], f: p, ff: bike[(i + 4) % 8], kh: [1, -0.4], ft: 88 })),
      beats: bike.map(() => ['Smooth circles, steady breathing', 0.12]),
      props: [['bikeRig', { crank: [120, 158] }, 'b']], mus: ['quads', 'glutes'],
      kit: 'Exercise bike', setup: 'Saddle at hip height: your knee stays slightly bent at the bottom of each pedal stroke.',
      cues: ['Smooth circles; push and pull through the pedals', 'Relaxed grip on the bars', 'Pick a resistance you can hold for the whole block'], feel: 'Quads, glutes, heart and lungs' },
    { id: 'rower', name: 'Rowing machine', g: 'Cardio', re: /rower|rowing|erg\b/i, loop: true,
      frames: [
        { hip: [134, 158], t: 155, f: [168, 160], kh: [0, -1], ft: 150, h: [196, 130], eh: [0, 1] },
        { hip: [112, 158], t: 165, f: [168, 160], kh: [0, -1], ft: 150, h: [170, 130], eh: [0, 1] },
        { hip: [96, 158], t: 200, f: [168, 160], kh: [0, -1], ft: 150, h: [102, 134], eh: [-1, 0.2] },
        { hip: [104, 158], t: 175, f: [168, 160], kh: [0, -1], ft: 150, h: [156, 130], eh: [0, 1] },
      ],
      beats: [['Legs drive', 0.45], ['Lean back, pull to your ribs', 0.45], ['Arms out first', 0.6], ['Then slide forward', 0.7]],
      props: [['rowerRig', {}, 'b']], mus: ['quads', 'lats', 'upperback'], thumb: 2,
      kit: 'Rowing machine', setup: 'Strap your feet across the widest part. Damper 3–5.',
      cues: ['Drive with your legs, then lean back, then pull with your arms', 'Return in reverse: arms, lean forward, then knees', 'Take about twice as long coming back as driving'], feel: 'Legs, back, heart and lungs' },
    { id: 'elliptical', name: 'Cross trainer', g: 'Cardio', re: /elliptical|cross trainer|cross-trainer/i, loop: true,
      frames: ell.map(([a, b, c]) => ({ hip: [112, 104 + Math.abs(c) * 2], t: 178, f: a, ff: b, kh: [1, 0], ft: 90, h: [146 - c * 12, 96], hf: [146 + c * 12, 94], eh: [0, 1] })),
      beats: ell.map(() => ['Steady push and pull', 0.18]),
      props: [['ellipRig', {}, 'b']], mus: ['quads', 'glutes'],
      kit: 'Cross trainer', setup: 'Step on with the pedals level, hold the moving handles.',
      cues: ['Stand tall, weight through your heels', 'Push and pull the handles with the stride', 'Keep a pace you can hold for the whole block'], feel: 'Legs, heart and lungs' },
    { id: 'stairs', name: 'Stair climber', g: 'Cardio', re: /stair|step mill|stepmill/i, loop: true,
      frames: [
        { hip: [116, 98], t: 172, f: [140, 160], ff: [114, 183], kh: [1, 0], h: [150, 94], eh: [0, 1] },
        { hip: [118, 92], t: 172, f: [138, 166], ff: [128, 172], kh: [1, 0], h: [150, 94], eh: [0, 1] },
        { hip: [116, 98], t: 172, f: [114, 183], ff: [140, 160], kh: [1, 0], h: [150, 94], eh: [0, 1] },
        { hip: [118, 92], t: 172, f: [128, 172], ff: [138, 166], kh: [1, 0], h: [150, 94], eh: [0, 1] },
      ],
      beats: [['Whole foot on each step', 0.4], ['', 0.4], ['', 0.4], ['', 0.4]],
      props: [['stairsRig', {}, 'b']], mus: ['glutes', 'quads'],
      kit: 'Stair climber', setup: 'Start slow; hold the rails only lightly for balance.',
      cues: ['Put your whole foot on each step', 'Stand tall; don’t lean on the rails', 'Pick a speed you can hold'], feel: 'Glutes, quads, heart and lungs' },
    { id: 'walk', name: 'Brisk walk', g: 'Cardio', re: /walk/i, loop: true,
      frames: [
        { hip: [112, 108], t: 178, f: [134, 183], ft: 100, ff: [90, 180], ftF: 50, ua: -18, fa: -8, uaF: 18, faF: 32 },
        { hip: [112, 104], t: 178, f: [112, 183], ft: 90, ff: [110, 168], ftF: 70, ua: 0, fa: 6, uaF: 0, faF: 6 },
        { hip: [112, 108], t: 178, f: [90, 180], ft: 50, ff: [134, 183], ftF: 100, ua: 18, fa: 32, uaF: -18, faF: -8 },
        { hip: [112, 104], t: 178, f: [110, 168], ft: 70, ff: [112, 183], ftF: 90, ua: 0, fa: 6, uaF: 0, faF: 6 },
      ],
      beats: [['Brisk pace, arms swinging', 0.42], ['', 0.42], ['', 0.42], ['', 0.42]],
      props: [], mus: ['calves', 'glutes'],
      kit: 'Good walking shoes', setup: 'Zone 2: you can talk in full sentences but you’d rather not sing.',
      cues: ['Walk tall with a quick, steady pace', 'Swing your arms', 'Aim for the minutes in your plan'], feel: 'Legs, heart and lungs' },
  ];
  const LOAD_PROPS = new Set(['db', 'bar', 'stack', 'sled', 'hackRig']);
  const MOVES = RAW.map((m) => Object.assign({ view: 'side', thumb: m.frames.length > 1 ? 1 : 0 }, m, { load: m.props.some(([k]) => LOAD_PROPS.has(k)) }));
  const BY_ID = Object.fromEntries(MOVES.map((m) => [m.id, m]));

  function find(name) {
    const n = String(name || '').trim();
    if (!n) return null;
    // "Goblet squat to a box" gets the box
    const hit = MOVES.find((m) => m.re.test(n));
    if (hit) return /box/i.test(n) && hit.id === 'goblet' ? BOX_GOBLET : hit;
    if (/squat/i.test(n)) return BY_ID.goblet;
    if (/bench|chest/i.test(n)) return BY_ID.dbbench;
    if (/row/i.test(n)) return BY_ID.cablerow;
    if (/press/i.test(n)) return BY_ID.dbpress;
    if (/lunge/i.test(n)) return BY_ID.lunge;
    if (/raise/i.test(n)) return BY_ID.lateral;
    if (/pull/i.test(n)) return BY_ID.pulldown;
    return null;
  }
  const BOX_GOBLET = Object.assign({}, BY_ID.goblet, { id: 'goblet-box', name: 'Goblet squat to a box', props: [['box', { x1: 54, x2: 92, y: 157 }, 'b']].concat(BY_ID.goblet.props) });
  BY_ID['goblet-box'] = BOX_GOBLET;
  const CARDIO_MOVE = { walk: 'walk', incline: 'incline-walk', bike: 'bike', elliptical: 'elliptical', row: 'rower', stairs: 'stairs', run: 'run' };
  function forCardio(kind, notes) {
    if (kind === 'swim' || kind === 'studio') return null;
    if (CARDIO_MOVE[kind]) return BY_ID[CARDIO_MOVE[kind]];
    const n = String(notes || '');
    const m = n && MOVES.find((x) => x.g === 'Cardio' && x.re.test(n));
    return m || BY_ID['incline-walk'];
  }

  /* ---------- timeline ---------- */
  const ease = (k) => 0.5 - 0.5 * Math.cos(Math.PI * k);
  function cycle(m) {
    const hold = m.loop ? 0 : m.hold ? 0 : 0.35;
    return m.beats.reduce((a, b) => a + b[1] + hold, 0);
  }
  function stateAt(m, sec) {
    const n = m.frames.length;
    if (n === 1) {
      const T = m.beats[0][1];
      return { f: m.frames[0], beat: 0, k: (sec % T) / T, label: m.beats[0][0] };
    }
    const hold = m.loop ? 0 : 0.35;
    let t = sec % cycle(m);
    for (let i = 0; i < m.beats.length; i++) {
      const d = m.beats[i][1];
      const a = m.frames[i % n];
      const b = m.frames[(i + 1) % n];
      if (t < d) { const k = t / d; return { f: mix(a, b, m.loop ? k : ease(k)), beat: i, k, label: m.beats[i][0] }; }
      t -= d;
      if (t < hold) return { f: b, beat: i, k: 1, label: m.beats[i][0] };
      t -= hold;
    }
    return { f: m.frames[0], beat: 0, k: 0, label: m.beats[0][0] };
  }

  /* ---------- svg ---------- */
  function solve(m, fr) {
    const f = Object.assign({}, fr);
    if (f.hf === null) delete f.hf;
    return m.view === 'front' ? front(f) : side(f);
  }
  function drawProps(m, J, layer) {
    return m.props.map(([k, o, l]) => {
      const lay = l || (FRONT_PROPS.has(k) ? 'f' : 'b');
      return lay === layer && P[k] ? P[k](J, o || {}) : '';
    }).join('');
  }
  function scene(m, fr, opts) {
    const o = opts || {};
    const J = solve(m, fr);
    const lay = (K, svg) => (K.lie ? `<g transform="rotate(-90 ${f1(K.c[0])} ${f1(K.c[1])})">${svg}</g>` : svg);
    const body = m.view === 'front' ? lay(J, figFront(J, m.mus, o.mono, m.away)) : figSide(J, m.mus, o.mono);
    let s = '';
    if (!o.mono) s += `<rect x="-40" y="${G}" width="320" height="40" fill="var(--floor)"/>` + ln([-40, G], [280, G], 1.5, 'var(--floor-line)') + groundShadow(J);
    if (o.ghost) {
      const Jg = solve(m, o.ghost);
      s += `<g opacity="0.28">${m.view === 'front' ? lay(Jg, figFront(Jg, [], true, m.away)) : figSide(Jg, [], true)}</g>`;
    }
    s += drawProps(m, J, 'b') + body + drawProps(m, J, 'f');
    return s;
  }
  function bounds(m, fr) {
    const J = solve(m, fr);
    const pts = Object.values(J).filter((v) => Array.isArray(v) && v.length === 2 && typeof v[0] === 'number').map((p) => (J.lie ? turn(J.c, p) : p));
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    return [x0 - 14, y0 - 14, x1 + 14, y1 + 12];
  }
  const THUMBS = new Map();
  function thumb(m, who) {
    if (!m) return '';
    const key = m.id + (who === 'woman' ? '|w' : '');
    if (THUMBS.has(key)) return THUMBS.get(key);
    const was = WOMAN;
    WOMAN = who === 'woman';
    const fr = m.frames[Math.min(m.thumb, m.frames.length - 1)];
    const [x0, y0, x1, y1] = m.vb ? [m.vb[0], m.vb[1], m.vb[0] + m.vb[2], m.vb[1] + m.vb[3]] : bounds(m, fr);
    const w = x1 - x0;
    const h = y1 - y0;
    const s = Math.max(w, h);
    const vx = x0 - (s - w) / 2;
    const vy = y0 - (s - h) / 2;
    const svg = `<svg viewBox="${f1(vx)} ${f1(vy)} ${f1(s)} ${f1(s)}" aria-hidden="true">${scene(m, fr, { mono: true })}</svg>`;
    WOMAN = was;
    THUMBS.set(key, svg);
    return svg;
  }

  /* ---------- live stages ---------- */
  const reduce = (() => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } })();
  const live = new Set();
  let raf = 0;
  const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>';
  const PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.5 5.5h3v13h-3zM13.5 5.5h3v13h-3z" fill="currentColor"/></svg>';
  function paint(st) {
    const m = st.m;
    const s = st.paused && st.still ? { f: m.frames[Math.min(m.thumb, m.frames.length - 1)], label: m.beats[0][0], k: 0, beat: 0 } : stateAt(m, st.sec);
    const ghost = st.paused && st.still && m.frames.length > 1 ? m.frames[0] : null;
    st.svg.innerHTML = scene(m, s.f, { ghost });
    const label = s.label || st.lastLabel || m.beats[0][0];
    st.lastLabel = label;
    if (st.cap.textContent !== label) st.cap.textContent = label;
    const pct = m.loop ? 100 : Math.round(s.k * 100);
    st.bar.style.transform = `scaleX(${pct / 100})`;
    st.btn.innerHTML = st.paused ? PLAY : PAUSE;
    st.btn.setAttribute('aria-label', st.paused ? 'Play the demo' : 'Pause the demo');
  }
  function tick(now) {
    raf = 0;
    let running = false;
    for (const st of live) {
      if (!st.el.isConnected) { live.delete(st); continue; }
      if (!st.paused) { st.sec += Math.min(0.1, (now - st.last) / 1000) * st.speed; paint(st); running = true; }
      st.last = now;
    }
    if (running) raf = requestAnimationFrame(tick); // a paused demo costs nothing; toggle() starts the loop again
  }
  function mount(root) {
    (root || document).querySelectorAll('.stage[data-move]').forEach((el) => {
      if (el._demo) return;
      const m = BY_ID[el.dataset.move];
      if (!m) return;
      el.innerHTML = `<svg class="stage-svg" viewBox="${m.vb ? m.vb.join(' ') : '0 0 240 200'}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Animation of ${String(m.name).replace(/"/g, '&quot;')}"></svg>
        <button type="button" class="stage-btn" data-act="demoToggle"></button>
        <button type="button" class="stage-speed" data-act="demoSpeed" aria-label="Playing at normal speed. Switch to slow motion">1×</button>
        <div class="stage-foot"><span class="stage-cap"></span><span class="stage-bar"><i></i></span></div>`;
      const st = { el, m, sec: 0, last: performance.now(), paused: reduce, still: reduce, speed: 1, svg: el.querySelector('svg'), cap: el.querySelector('.stage-cap'), bar: el.querySelector('.stage-bar i'), btn: el.querySelector('.stage-btn'), speedBtn: el.querySelector('.stage-speed') };
      el._demo = st;
      live.add(st);
      paint(st);
      if (!raf) raf = requestAnimationFrame(tick);
    });
  }
  function toggle(el) {
    const st = el && el._demo;
    if (!st) return;
    st.paused = !st.paused;
    st.still = false;
    st.last = performance.now();
    paint(st);
    if (!raf && live.size) raf = requestAnimationFrame(tick);
  }
  function speed(el) {
    const st = el && el._demo;
    if (!st) return;
    st.speed = st.speed === 1 ? 0.5 : 1;
    st.speedBtn.textContent = st.speed === 1 ? '1×' : '0.5×';
    st.speedBtn.setAttribute('aria-label', st.speed === 1 ? 'Playing at normal speed. Switch to slow motion' : 'Playing in slow motion. Switch to normal speed');
  }
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') for (const st of live) st.last = performance.now();
  });

  const figure = (kind) => { WOMAN = kind === 'woman'; }; // which person the big demo shows; the plan says

  return {
    figure, find, forCardio, thumb, mount, toggle, speed, byId: (id) => BY_ID[id] || null,
    list: () => MOVES.concat([BOX_GOBLET]).filter((m) => m.id !== 'goblet-box'),
    groups: ['Legs', 'Push', 'Pull', 'Core', 'Posture', 'Cardio'],
    _scene: scene, _stateAt: stateAt, _all: () => MOVES.concat([BOX_GOBLET]),
  };
})();
