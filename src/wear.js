/* ================= outfits =================
   One man, seen from the front, dressed from parts: shoes, trousers, tops, layers, tie. Every part is a few paths in one
   colour, with its own shade side and folds. Colours, build, hair, moustache and glasses are settings that come with the
   person's own looks plan, so nothing here describes anyone. Units: 1 = about 4 mm on a tall man; the floor is at y 512. */
const WEAR = (() => {
  'use strict';
  const CX = 120;
  const f1 = (v) => Math.round(v * 10) / 10;
  const hex = (h) => { const s = String(h).replace('#', ''); return [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16)); };
  const mixc = (a, b, k) => { const x = hex(a), y = hex(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
  const lum = (h) => { const [r, g, b] = hex(h); return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255; };
  // The shade side, a fold line and a lit edge for a cloth colour. Black cloth gets lighter folds, white cloth grey ones.
  const dark = (c) => (lum(c) > 0.7 ? mixc(c, '#5C6472', 0.2) : mixc(c, '#05070F', lum(c) < 0.06 ? 0.45 : 0.3));
  const fold = (c) => (lum(c) < 0.12 ? mixc(c, '#FFFFFF', 0.16) : lum(c) > 0.7 ? mixc(c, '#5C6472', 0.34) : mixc(c, '#05070F', 0.38));
  const lite = (c) => mixc(c, '#FFFFFF', lum(c) < 0.12 ? 0.1 : 0.14);

  // A shape that is the same on both sides. The right edge is given from top to bottom as offsets from the centre line:
  // [x, y] is a corner, [c1x, c1y, c2x, c2y, x, y] a curve. The left edge is its mirror image.
  function sym(pts) {
    const P = (x, y) => `${f1(CX + x)} ${f1(y)}`;
    let d = `M${P(pts[0][0], pts[0][1])}`;
    const end = (p) => p.slice(-2);
    for (const p of pts.slice(1)) d += p.length === 2 ? `L${P(p[0], p[1])}` : `C${P(p[0], p[1])} ${P(p[2], p[3])} ${P(p[4], p[5])}`;
    const last = end(pts[pts.length - 1]);
    d += `L${P(-last[0], last[1])}`;
    for (let i = pts.length - 1; i > 0; i--) {
      const p = pts[i]; const to = end(pts[i - 1]);
      d += p.length === 2 ? `L${P(-to[0], to[1])}` : `C${P(-p[2], p[3])} ${P(-p[0], p[1])} ${P(-to[0], to[1])}`;
    }
    return d + 'Z';
  }
  // One side only (s = 1 right, -1 left), as an open or closed path with the same point format.
  function one(s, pts, close) {
    const P = (x, y) => `${f1(CX + s * x)} ${f1(y)}`;
    let d = `M${P(pts[0][0], pts[0][1])}`;
    for (const p of pts.slice(1)) d += p.length === 2 ? `L${P(p[0], p[1])}` : p.length === 4 ? `Q${P(p[0], p[1])} ${P(p[2], p[3])}` : `C${P(p[0], p[1])} ${P(p[2], p[3])} ${P(p[4], p[5])}`;
    return d + (close ? 'Z' : '');
  }
  // Edges of the arm, from the shoulder to the wrist. A sleeve is the same edge, pushed out a little and cut at its hem.
  const OUT = [[55, 102], [66, 103.5, 75, 110, 77, 128], [79, 150, 81, 176, 82, 204], [83, 228, 81, 250, 78, 270]];
  const INN = [[52, 148], [56, 168, 61, 186, 65, 210], [67, 230, 67, 250, 65, 270]];
  const endOf = (p) => p.slice(-2);
  const push = (pts, k) => pts.map((p, i) => p.map((v, j) => (j % 2 ? v : v + (i === 0 ? k * 0.15 : i === 1 && j < 2 ? k * 0.5 : k))));
  function cutAt(pts, y) {
    const out = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      const a0 = endOf(pts[i - 1]); const p = pts[i]; const e = endOf(p);
      if (e[1] <= y || p.length === 2) { out.push(p); if (e[1] >= y) break; continue; }
      const b1 = [p[0], p[1]]; const b2 = [p[2], p[3]];
      const at = (t) => (1 - t) ** 3 * a0[1] + 3 * (1 - t) ** 2 * t * b1[1] + 3 * (1 - t) * t * t * b2[1] + t ** 3 * e[1];
      let lo = 0; let hi = 1;
      for (let k = 0; k < 24; k++) { const m = (lo + hi) / 2; if (at(m) < y) lo = m; else hi = m; }
      const t = (lo + hi) / 2; const L = (u, v) => [u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t];
      const q0 = L(a0, b1), q1 = L(b1, b2), q2 = L(b2, e), r0 = L(q0, q1), r1 = L(q1, q2);
      out.push([...q0, ...r0, ...L(r0, r1)]);
      break;
    }
    return out;
  }
  const rev = (pts) => pts.map((_, i) => { const k = pts.length - 1 - i; if (!i) return endOf(pts[k]); const p = pts[k + 1]; const to = endOf(pts[k]); return p.length === 2 ? to : [p[2], p[3], p[0], p[1], ...to]; });
  const path = (d, fill, extra) => `<path d="${d}" fill="${fill}"${extra || ''}/>`;
  const line = (d, c, w, o) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w || 1.4}" stroke-linecap="round" stroke-linejoin="round"${o ? ` opacity="${o}"` : ''}/>`;
  const both = (fn) => fn(1) + fn(-1);

  /* ---------- the body ---------- */
  // Half-widths of the torso and the points sleeves and trousers hang from. `wide` moves the belly out a little.
  const B = { sho: 66, shoY: 108, pit: 53, pitY: 148, chest: 53, waist: 55, waistY: 214, hip: 57, hipY: 258, crotch: 276 };
  function hand(s, c, sh) {
    return path(one(s, [[65, 266], [62.5, 276, 61.5, 288, 64, 298], [66, 306, 72, 308, 76, 303], [81, 296, 80, 280, 78, 266]], true), c) + path(one(s, [[65, 270], [59, 275, 57, 284, 59, 292], [62, 293, 64, 287, 66, 282]], true), c)
      + line(one(s, [[69, 304], [69, 298, 69, 294, 69, 290]]), sh, 1.1, 0.6) + line(one(s, [[73.5, 303], [73.5, 298, 73.5, 294, 73, 290]]), sh, 1.1, 0.6);
  }
  // The shade down the outside of the right arm or sleeve: nothing at the shoulder, a few units wide at the hem.
  function armShade(pts, col, w, o) {
    const top = endOf(pts[1]); const e = endOf(pts[pts.length - 1]); const h = e[1] - top[1];
    return path(one(1, [top, ...pts.slice(2), [e[0] - w, e[1]], [e[0] - w + 1, e[1] - h * 0.4, top[0] - w * 0.7, top[1] + h * 0.35, top[0], top[1]]], true), col, ` opacity="${o || 0.6}"`);
  }
  // Zones that can be painted yellow, to show where a product goes.
  const MARK = '#FFC21A';
  const inkOf = (o) => (z, c) => ((o.mark || []).includes(z) ? MARK : c);
  function head(o) {
    const S = o.skin, N = o.skinShade, H = o.hair, M = inkOf(o);
    const k = 0.65;
    let s = `<g transform="translate(${CX - 60 * k} ${f1(17 - 20 * k)}) scale(${k})">`;
    s += path('M28.500 67c-5-2-7.500 2-6.500 8.500s4 10.500 8 9.500zM91.500 67c5-2 7.500 2 6.500 8.500s-4 10.500-8 9.500z', N); // ears
    s += path('M28 54c0-15 14-24 32-24s32 9 32 24v22c0 12-1.800 21-6.500 30-5 10.500-14 20-25.500 20s-20.500-9.500-25.500-20c-4.700-9-6.500-18-6.500-30z', M('face', S)); // face
    s += path('M92 54v22c0 12-1.800 21-6.500 30-5 10.500-14 20-25.500 20 9-6 15.500-14 19-23.500 4-11 5-20 5-30 0-8 1-13 8-18.500z', N, ' opacity=".28"');
    if (o.beard && M('face', '') !== MARK) s += path('M28 80c.6 10 2.200 18 6.500 26 5 10.500 14 20 25.500 20s20.500-9.500 25.500-20c4.300-8 5.900-16 6.500-26-3 8-7 14.500-12 19.500-4 4.500-8 8.500-12.500 11-4 2-11 2-15 0-4.500-2.500-8.500-6.500-12.500-11-5-5-9-11.500-12-19.500z', M('beard', H), M('beard', '') ? '' : ` opacity="${o.beard}"`);
    if (M('cheeks', '')) s += path('M33 83c4-3.500 10-2.500 12.500 1s2 9.500-1.500 12.500-6.500 1-9-2.500-5.500-8-2-11zM87 83c-4-3.500-10-2.500-12.500 1s-2 9.500 1.500 12.500 6.500 1 9-2.500 5.500-8 2-11zM60 68c3 0 3.600 4 4.500 8.500 1 5 6 7.500 6 12.500 0 4.500-4 6.500-10.500 6.500s-10.500-2-10.500-6.500c0-5 5-7.500 6-12.500.900-4.500 1.500-8.500 4.500-8.500z', MARK);
    // hair: faded at the ears, full on top, falling a little forward and to the side
    s += path('M27.500 72c-2.500-6-4-12-4.300-19l9.500-3c-2.500 6-4.200 13-4.700 22zM92.500 72c2.500-6 4-12 4.300-19l-9.500-3c2.500 6 4.200 13 4.700 22z', mixc(N, H, 0.62));
    s += path('M25 57c-3-9-3-18 1.500-25 3-5 7.500-8.500 12.500-10 5-3.500 11-5.500 18-6 9-.6 17.500 1.800 24 6.500 8 4 13 10.500 14.500 18.500 1 6 .5 11.500-1.500 16.500-1.300-4.500-3.500-8.500-6.500-11.500-4.500.8-8.500-.3-12.500-2-5-2.200-9-2.500-14.500-1.500-8.500 1.500-16 5-26.500 3.500-4 2.500-7 6-9 11z', M('hair', H));
    s += line('M35 34c5-7 12-11 22-12M44 41c7-5 14-7.500 24-7M66 20c8 2 15 6.500 19 14M73 29c6 2 11 5.500 14 11', M('hair', '') ? '#C98F00' : mixc(H, '#FFFFFF', 0.2), 1.400);
    s += line('M33.500 63.500c5-3.600 11-4.400 17-3.200M86.500 63.500c-5-3.600-11-4.400-17-3.200', H, 3.400); // brows
    s += `<g fill="#F8F3EE"><ellipse cx="44.500" cy="74" rx="6.600" ry="4.300"/><ellipse cx="75.500" cy="74" rx="6.600" ry="4.300"/></g><g fill="${H}"><circle cx="45" cy="73.800" r="3.500"/><circle cx="75" cy="73.800" r="3.500"/></g><g fill="#FFFFFF"><circle cx="46.300" cy="72.500" r="1.100"/><circle cx="76.300" cy="72.500" r="1.100"/></g>`;
    s += line('M37 72.500c2.500-3.500 11.500-4.200 15 .3M83 72.500c-2.500-3.500-11.500-4.200-15 .3', H, 1.700);
    s += line('M53.500 90.500c-2 2.800-.2 5.400 2.500 5M66.500 90.500c2 2.800.2 5.400-2.500 5M57 96.500q3 1.500 6 0', N, 1.900);
    s += path('M50.500 107.500q9.500 2 19 0c-2 4.200-5.500 6.300-9.500 6.300s-7.500-2.100-9.500-6.300z', M('lips', mixc(S, '#8A3730', 0.42))) + line('M49 107c3 1.700 7 2.300 11 2.300s8-.6 11-2.300', mixc(N, '#3A1512', 0.5), 1.500);
    if (o.moustache) s += path('M60 100.300c2.600-1.500 6.800-1.400 10 .3 2.700 1.400 4.500 3.400 5.300 5.900-2.200-1-4.600-1.500-7.300-1.600-2.700-.1-5.300-.3-8-.3s-5.300.2-8 .3c-2.700.1-5.100.6-7.300 1.600.8-2.500 2.600-4.500 5.300-5.900 3.200-1.700 7.400-1.800 10-.3z', H);
    if (o.glasses) {
      const g = o.glasses === true ? '#20242F' : o.glasses;
      s += `<g fill="#FFFFFF" fill-opacity=".14" stroke="${g}" stroke-width="2.300" stroke-linejoin="round"><path d="M33.500 65.500h20c2 0 3 1.100 2.800 3l-1 10.500c-.3 3.200-2.100 4.800-5.300 4.800H38.500c-3.100 0-4.800-1.500-5.200-4.600l-1.500-10.500c-.3-2.100.3-3.200 1.700-3.200zM86.500 65.500h-20c-2 0-3 1.100-2.800 3l1 10.500c.3 3.200 2.100 4.800 5.300 4.800h11.500c3.100 0 4.800-1.500 5.200-4.600l1.500-10.500c.3-2.100-.3-3.200-1.700-3.200z"/></g>`;
      s += line('M56 69.500q4-2.500 8 0M31.800 68l-5.500 1.300M88.200 68l5.500 1.300', g, 2.300);
    }
    return s + '</g>';
  }
  function body(o, wear) {
    const S = o.skin, N = o.skinShade, M = inkOf(o);
    let s = '';
    // neck and shoulders: covered by whatever is worn on top
    s += path(sym([[0, 66], [12, 66], [13, 80, 14, 88, 20, 94], [32, 100, 46, 100, 57, 103], [60, 150], [0, 150]]), M('chest', S));
    if (M('neck', '')) s += path(sym([[0, 66], [12, 66], [13, 80, 14, 88, 20, 94], [12, 102, 6, 104, 0, 104]]), MARK);
    s += path(`M${CX - 13} 72q13 13 26 0v8c-6 9-20 9-26 0z`, N, ' opacity=".7"'); // shadow under the chin
    s += both((d) => hand(d, M('hands', S), N) + path(one(d, [...OUT, ...rev(INN)], true), M('arms', S))) + armShade(OUT, N, 6, 0.35);
    if (M('elbows', '')) s += both((d) => `<ellipse cx="${CX + d * 73.5}" cy="196" rx="12" ry="13" fill="${MARK}" stroke="#161A30" stroke-width="2.500"/>`);
    if (wear.legs) {
      if (wear.feet) s += both((d) => path(one(d, [[18, 486], [16, 498, 13, 506, 17, 511], [24, 515, 38, 515, 45, 511], [47, 504, 40, 496, 38, 486]], true), M('legs', S)) + line(one(d, [[24, 511], [24, 506]]) + one(d, [[31, 512], [31, 506]]) + one(d, [[38, 511], [38, 505]]), N, 1.200, 0.6));
      s += both((d) => path(one(d, [[5, 280], [7, 320, 11, 350, 13, 380], [13, 410, 17, 440, 19, 492], [37, 492], [41, 460, 48, 430, 46, 392], [48, 350, 56, 320, 57, 280]], true), M('legs', S)) + line(one(d, [[20, 386], [28, 393, 37, 386]]), N, 1.600, 0.55));
      s += path(one(1, [[57, 300], [56, 330, 48, 356, 46, 392], [48, 430, 41, 460, 37, 492], [31, 492], [36, 460, 41, 430, 39, 392], [41, 350, 47, 330, 48, 300]], true), N, ' opacity=".35"');
    }
    return s;
  }

  /* ---------- feet ---------- */
  const SHOES = {
    derby: (c) => both((d) => path(one(d, [[15, 488], [13, 498, 12, 506, 16, 511], [24, 515, 40, 515, 47, 511], [50, 505, 45, 496, 40, 488]], true), c) + path(one(d, [[13.500, 508], [22, 512, 40, 512, 48.500, 508], [48.500, 513], [40, 517, 22, 517, 13.500, 513]], true), dark(c)) + line(one(d, [[20, 501], [27, 505, 36, 505, 42, 501]]), fold(c), 1.200, 0.8) + line(one(d, [[24, 493], [36, 493]]), fold(c), 1.300, 0.9)),
    sneaker: (c, o) => both((d) => path(one(d, [[15, 486], [12, 496, 11, 504, 14, 509], [24, 512, 40, 512, 48, 509], [51, 503, 46, 494, 41, 486]], true), c) + path(one(d, [[12, 506], [22, 509, 40, 509, 50, 506], [50, 513], [40, 516.500, 22, 516.500, 12, 513]], true), (o && o.sole) || '#FFFFFF') + line(one(d, [[12, 507], [22, 510, 40, 510, 50, 507]]), dark(c), 1, 0.8) + line(one(d, [[22, 492], [36, 492]]), dark(c), 1.500) + line(one(d, [[21, 497], [38, 497]]), dark(c), 1.500)),
    juti: (c) => both((d) => path(one(d, [[15, 494], [12, 502, 13, 510, 20, 513], [28, 516, 40, 514, 47, 509], [50, 506, 46, 499, 41, 494], [34, 502, 22, 502, 15, 494]], true), c) + line(one(d, [[19, 505], [28, 511, 38, 509, 44, 504]]), lite(c), 1.600)),
  };
  /* ---------- trousers and shorts ---------- */
  function trousers(c, o) {
    const q = o || {};
    const w = q.leg || 0; // extra width at the hem: straight is 0, a relaxed leg 3
    const top = q.top || B.waistY - 4;
    const hem = q.hem || 494;
    let s = both((d) => path(one(d, [[0, top], [B.waist, top], [B.waist + 3, top + 24, 58, 256, 58, 276], [57, 330, 50 + w, 384, 48 + w, 420], [46 + w, 450, 45 + w, 470, 44 + w, hem], [14 - w, hem + 2], [13 - w, 440, 12, 400, 9, 356], [6, 320, 3, 300, 0, 282]], true), c));
    s += path(one(1, [[58, 276], [57, 330, 50 + w, 384, 48 + w, 420], [46 + w, 450, 45 + w, 470, 44 + w, hem], [36 + w, hem + 0.500], [38 + w, 450, 41 + w, 400, 45, 340], [47, 310, 50, 270, 47, top], [B.waist, top], [B.waist + 3, top + 24, 58, 256, 58, 276]], true), dark(c), ' opacity=".75"');
    s += path(one(-1, [[0, 282], [3, 300, 6, 320, 9, 356], [12, 400, 13 - w, 440, 14 - w, hem + 2], [20 - w, hem + 1.500], [19 - w, 440, 18, 400, 15, 356], [12, 320, 8, 296, 0, 282]], true), dark(c), ' opacity=".55"');
    s += line(one(1, [[0, 246], [0, 282]]), fold(c), 1.500, 0.9);
    if (q.kind === 'jeans') {
      const st = mixc(c, '#E9B65A', 0.55);
      s += both((d) => line(one(d, [[44, top + 2], [42, top + 20, 52, top + 28, 57, top + 28]]), st, 1.200, 0.9)) + line(`M${CX + 5} ${top + 4}v24q-1 8-5 12`, st, 1.100, 0.9);
      s += both((d) => line(one(d, [[8, 292], [18, 288, 26, 284, 34, 276]]), lite(c), 1.600, 0.7) + line(one(d, [[10, 302], [20, 299, 28, 295, 36, 288]]), lite(c), 1.400, 0.5) + line(one(d, [[18, 392], [26, 397, 34, 396, 40, 390]]), lite(c), 1.400, 0.45) + line(one(d, [[14 - w, hem - 6], [44 + w, hem - 7.500]]), st, 1.100, 0.8));
    } else if (q.kind === 'pyjama') {
      s += both((d) => line(one(d, [[24, 380], [26, 420, 27, 460, 27, 488]]), fold(c), 1.200, 0.6) + line(one(d, [[36, 400], [36, 430, 35, 460, 35, 486]]), fold(c), 1.200, 0.5));
    } else {
      s += both((d) => line(one(d, [[27, top + 14], [29, 300, 29, 400, 29, hem]]), fold(c), 1.500, 0.7) + line(one(d, [[44, top + 3], [53, top + 26]]), fold(c), 1.300, 0.75));
    }
    return s;
  }
  function shorts(c, o) {
    const q = o || {};
    const top = q.top || B.waistY - 4; const hem = q.hem || 366;
    let s = both((d) => path(one(d, [[0, top], [B.waist, top], [B.waist + 3, top + 24, 58, 256, 59, 276], [59, 310, 57, 340, 56, hem], [8, hem + 3], [7, 330, 4, 306, 0, 284]], true), c));
    s += path(one(1, [[59, 276], [59, 310, 57, 340, 56, hem], [45, hem + 0.800], [48, 330, 50, 270, 47, top], [B.waist, top], [B.waist + 3, top + 24, 58, 256, 59, 276]], true), dark(c), ' opacity=".75"');
    s += line(one(1, [[0, 246], [0, 284]]), fold(c), 1.500, 0.9);
    if (q.kind === 'gym') s += both((d) => line(one(d, [[51, 262], [52, 300, 50, 340, 49, hem - 2]]), q.trim || lite(c), 2.500, 0.9)); else s += both((d) => line(one(d, [[44, top + 3], [53, top + 26]]), fold(c), 1.300, 0.75) + line(one(d, [[8, hem - 5], [56, hem - 8]]), fold(c), 1.100, 0.6));
    return s;
  }
  const belt = (c) => path(sym([[0, B.waistY - 9], [B.waist, B.waistY - 10], [B.waist + 1, B.waistY], [0, B.waistY + 1]]), c) + `<rect x="${CX - 7}" y="${B.waistY - 10}" width="14" height="11" rx="2" fill="none" stroke="#C9CDD6" stroke-width="2"/>`;

  /* ---------- tops ---------- */
  // How a top sits. off: how far it stands off the body. seam: where the sleeve is sewn on, from the shoulder edge to under
  // the arm. y: where a short sleeve ends. arm: how loose the sleeve is.
  const FIT = {
    right: { off: 4, hem: 266, arm: 5, y: 176, seam: [[59, 103], [65, 118, 62, 136, 57, 150]] },
    tight: { off: -1, hem: 248, arm: 0.5, y: 158, seam: [[47, 101], [56, 116, 55, 134, 52, 148]] },
    big: { off: 17, hem: 296, arm: 12, y: 206, seam: [[60, 103], [70, 105, 80, 112, 83, 124], [82, 140, 76, 152, 71, 164]] },
  };
  const sideOf = (F) => { const w = B.waist + F.off; const h = B.hip + F.off - 1; const y0 = endOf(F.seam[F.seam.length - 1])[1]; return [[B.chest + 4 + F.off * 0.8, y0 + 22, w, 194, w, B.waistY], [w + 1, 232, h, 246, h, F.hem]]; };
  function torso(F, neck) {
    const h = B.hip + F.off - 1;
    return [neck, ...F.seam, ...sideOf(F), [h - 20, F.hem + 4, 20, F.hem + 5, 0, F.hem + 5]];
  }
  // The shade side of the body, from under the right arm to the hem.
  function shadeSide(F) {
    const w = B.waist + F.off; const h = B.hip + F.off - 1; const p = endOf(F.seam[F.seam.length - 1]);
    return one(1, [p, ...sideOf(F), [h - 14, F.hem + 2.5], [h - 13, F.hem - 40, w - 9, 212, w - 13, 192], [w - 17, 178, p[0] - 9, p[1] + 14, p[0], p[1]]], true);
  }
  function sleeve(c, y, k, F) {
    const o = cutAt(push(OUT, k), y); const n = cutAt(push(INN, -Math.min(k, 7) * 0.7), y - 1);
    const e = endOf(o[o.length - 1]); const g = endOf(n[n.length - 1]);
    return { e, g, svg: both((d) => path(one(d, [...o, [e[0] - 8, y + 2.6, g[0] + 7, y + 2.4], g, ...rev(n).slice(1), [40, 99]], true), c)) + armShade(o, dark(c), 8, 0.6)
      + both((d) => line(one(d, F.seam), fold(c), 1.300, 0.75)) };
  }
  const cuffLine = (r, c, up) => both((d) => line(one(d, [[r.e[0] - 0.300, r.e[1] - up], [r.e[0] - 8, r.e[1] + 3.5 - up, r.g[0] + 8, r.g[1] + 4 - up, r.g[0] + 0.300, r.g[1] - up]]), fold(c), 1, 0.6));
  function creases(c, F, kind) {
    if (kind === 'tight') return both((d) => line(one(d, [[50, 178], [36, 186, 20, 188, 8, 186]]), fold(c), 1.800, 0.8) + line(one(d, [[53, 206], [38, 214, 22, 216, 6, 213]]), fold(c), 1.800, 0.85) + line(one(d, [[54, 234], [40, 236, 26, 234, 14, 228]]), fold(c), 1.600, 0.7) + line(one(d, [[46, 144], [36, 152, 28, 152, 20, 148]]), fold(c), 1.600, 0.6));
    if (kind === 'big') return both((d) => line(one(d, [[50, 160], [44, 200, 48, 240, 44, 288]]), fold(c), 1.800, 0.7) + line(one(d, [[30, 150], [28, 200, 32, 240, 26, 290]]), fold(c), 1.600, 0.55) + line(one(d, [[61, 180], [64, 216, 61, 250, 64, 288]]), fold(c), 1.600, 0.5));
    return both((d) => line(one(d, [[49, 152], [42, 160, 36, 162, 30, 162]]), fold(c), 1.500, 0.55) + line(one(d, [[50, 232], [44, 242, 42, 252, 42, 262]]), fold(c), 1.300, 0.4));
  }
  // The hem stitch: a line just above the bottom edge.
  const hemLine = (F, c, up) => { const h = B.hip + F.off - 1.5; return line(`M${f1(CX - h)} ${F.hem - up}C${f1(CX - h + 20)} ${F.hem + 4 - up} ${CX - 20} ${F.hem + 5 - up} ${CX} ${F.hem + 5 - up}S${f1(CX + h - 20)} ${F.hem + 4 - up} ${f1(CX + h)} ${F.hem - up}`, fold(c), 1, 0.5); };
  function tee(c, o) {
    const q = o || {}; const F = FIT[q.fit || 'right'];
    const r = sleeve(c, F.y, F.arm, F);
    return r.svg + cuffLine(r, c, 6) + path(sym(torso(F, [21, 95])), c) + path(shadeSide(F), dark(c), ' opacity=".6"') + both((d) => line(one(d, F.seam), fold(c), 1.300, 0.75)) + creases(c, F, q.fit) + hemLine(F, c, 6) + neckline(c, q.neck || 'crew');
  }
  // The hole for the neck is drawn in skin over the cloth, then the rib around it.
  function neckline(c, kind, skin) {
    const deep = kind === 'v' ? 122 : 108;
    const d = kind === 'v' ? `M${CX - 21} 94Q${CX - 12} 106 ${CX} ${deep}Q${CX + 12} 106 ${CX + 21} 94` : `M${CX - 21} 94C${CX - 17} ${deep - 2} ${CX - 8} ${deep} ${CX} ${deep}S${CX + 17} ${deep - 2} ${CX + 21} 94`;
    return `<path data-skin="1" d="${d}Q${CX + 14} 88 ${CX + 13} 78H${CX - 13}Q${CX - 14} 88 ${CX - 21} 94Z" fill="${skin || 'var(--w-skin)'}"/>` + path(`M${CX - 13} 78q13 11 26 0v5c-6 8-20 8-26 0z`, 'var(--w-shade)', ' opacity=".6"') + line(d, dark(c), 4.500) + line(d, fold(c), 1, 0.5);
  }
  const collar = (c, open) => both((d) => path(one(d, open ? [[15, 80], [23, 90], [26, 100], [15, 118], [2, 104], [10, 94]] : [[14, 80], [21, 88], [24, 97], [14, 112], [1, 98], [9, 92]], true), c) + line(one(d, open ? [[23, 90], [26, 100], [15, 118], [2, 104]] : [[21, 88], [24, 97], [14, 112], [1, 98]]), fold(c), 1.200, 0.8));
  function shirt(c, o) {
    const q = o || {}; const F = Object.assign({}, FIT.right, { off: 3, hem: q.tucked ? B.waistY - 2 : 266 });
    const short = q.sleeve === 'short'; const rolled = q.sleeve === 'rolled';
    const r = short ? sleeve(c, 180, 6, F) : sleeve(c, rolled ? 222 : 268, 4, F);
    let s = r.svg + cuffLine(r, c, short ? 6 : rolled ? 14 : 11);
    s += path(sym(torso(F, [20, 94])), c) + path(shadeSide(F), dark(c), ' opacity=".55"') + both((d) => line(one(d, F.seam), fold(c), 1.300, 0.75)) + creases(c, F);
    if (q.stripe) { let l = ''; for (let x = -52; x <= 52; x += 8) if (x) l += `M${CX + x} ${Math.abs(x) < 24 ? 118 : 108}V${F.hem + 2}`; s += line(l, q.stripe, 1.100, 0.5); }
    if (q.open) s += path(`M${CX - 14} 92L${CX} 124L${CX + 14} 92Q${CX} 100 ${CX - 14} 92Z`, 'var(--w-skin)') + path(`M${CX - 13} 86q13 13 26 0l-3 11q-10 8-20 0z`, 'var(--w-shade)', ' opacity=".55"');
    s += line(`M${CX} ${q.open ? 122 : 104}V${F.hem + 3}`, fold(c), 1.300, 0.75);
    for (let y = q.open ? 134 : 124; y < F.hem - 6; y += 24) s += `<circle cx="${CX + 0.1}" cy="${y}" r="1.900" fill="${fold(c)}"/>`;
    if (!q.tucked) { const h = B.hip + F.off - 1; s += path(sym([[h, F.hem - 1], [h - 8, F.hem + 10, 22, F.hem + 13, 0, F.hem + 13], [0, F.hem - 2]]), c) + path(one(1, [[h, F.hem - 1], [h - 3, F.hem + 4, h - 9, F.hem + 7, h - 14, F.hem + 8.5], [h - 14, F.hem - 1]], true), dark(c), ' opacity=".55"') + line(`M${CX - h} ${F.hem}C${CX - h + 8} ${F.hem + 10} ${CX - 22} ${F.hem + 13} ${CX} ${F.hem + 13}S${CX + h - 8} ${F.hem + 10} ${CX + h} ${F.hem}`, fold(c), 1.100, 0.5); }
    return s + collar(c, q.open);
  }
  function polo(c, o) {
    let s = tee(c, o);
    s += path(`M${CX - 14} 90L${CX} 122L${CX + 14} 90Q${CX} 100 ${CX - 14} 90Z`, 'var(--w-skin)') + path(`M${CX - 13} 84q13 13 26 0l-3 12q-10 8-20 0z`, 'var(--w-shade)', ' opacity=".55"');
    s += line(`M${CX - 5} 118V146H${CX + 5}V118`, fold(c), 1.200, 0.7) + `<circle cx="${CX}" cy="130" r="1.800" fill="${fold(c)}"/><circle cx="${CX}" cy="140" r="1.800" fill="${fold(c)}"/>`;
    return s + collar(c, true);
  }
  const tie = (c) => path(`M${CX - 6} 100h12l-2.500 12 7.500 74-11 15-11-15 7.500-74z`, c) + path(`M${CX - 6} 100h12l-2.500 12h-7z`, dark(c)) + line(`M${CX - 5} 128l10-7M${CX - 7} 146l13-9M${CX - 8} 164l15-10M${CX - 9} 182l16-11`, lite(c), 1.500, 0.55);

  /* ---------- layers ---------- */
  function jacket(c, o) {
    const q = o || {}; const hem = 284; const v = 212; // the V closes at the top button, just above the belly's widest point
    const SEAM = { seam: [[60, 101.5], [66, 116, 63, 136, 58, 150]] };
    let s = sleeve(c, 262, 4.5, SEAM).svg + both((d) => line(one(d, [[62, 178], [68, 184, 74, 184, 80, 180]]), fold(c), 1.300, 0.45));
    const side = [[18, 88], [30, 95, 46, 97, 60, 101.5], [66, 116, 63, 136, 58, 150], [B.chest + 4, 172, B.waist + 4, 194, B.waist + 4, 214], [B.waist + 6, 236, B.hip + 8, 258, B.hip + 8, hem], [44, hem + 5, 20, hem + 4, 9, hem - 6], [5, 262, 2, 240, 0, v], [9, 172, 14, 128, 18, 88]];
    s += both((d) => path(one(d, side, true), c));
    s += path(one(1, [[B.pit + 4, B.pitY + 2], [B.chest + 4, 172, B.waist + 4, 194, B.waist + 4, 214], [B.waist + 6, 236, B.hip + 8, 258, B.hip + 8, hem], [50, hem + 3], [50, 244, 44, 200, B.pit - 6, 172], [B.pit - 4, 162, B.pit, 156, B.pit + 4, B.pitY + 2]], true), dark(c), ' opacity=".7"');
    s += line(`M${CX} ${v}C${CX + 1} 240 ${CX + 4} 262 ${CX + 9} ${hem - 6}`, dark(c), 2);
    const L = mixc(c, lum(c) < 0.12 ? '#FFFFFF' : '#05070F', 0.1); // lapels, medium wide with a notch
    s += both((d) => path(one(d, [[15, 82], [23, 88], [35, 112], [27, 116], [33, 126], [20, 164, 10, 192, 0, v], [7, 176, 11, 140, 15, 82]], true), L) + line(one(d, [[23, 88], [35, 112], [27, 116], [33, 126], [20, 164, 10, 192, 0, v]]), dark(c), 1.500, 0.95));
    s += both((d) => line(one(d, [[25, 238], [48, 240]]), dark(c), 2.200, 0.95)) + line(one(-1, [[-30, 146], [-46, 144]]), dark(c), 2, 0.9);
    s += `<circle cx="${CX + 4}" cy="${v + 5}" r="2.700" fill="${fold(c)}"/><circle cx="${CX + 6}" cy="${v + 30}" r="2.700" fill="${fold(c)}"/>`;
    if (q.square) s += path(`M${CX + 31} 145l3-8 4 5 4-6 4 9z`, q.square);
    return s;
  }
  // Worn open: two straight fronts that leave a column down the middle.
  function overshirt(c, o) {
    const q = o || {}; const hem = 278;
    const SEAM = { seam: [[59, 102.5], [65, 117, 62, 136, 57, 150]] };
    const r = sleeve(c, q.rolled ? 224 : 268, 6, SEAM);
    let s = r.svg + cuffLine(r, c, q.rolled ? 13 : 11);
    s += both((d) => path(one(d, [[18, 90], [30, 97, 46, 99, 59, 102.5], [65, 117, 62, 136, 57, 150], [B.chest + 4, 172, B.waist + 5, 194, B.waist + 5, 214], [B.waist + 7, 236, B.hip + 6, 256, B.hip + 6, hem], [44, hem + 4, 30, hem + 4, 22, hem + 2], [20, 220, 17, 160, 18, 90]], true), c));
    s += path(one(1, [[B.pit + 4, B.pitY + 2], [B.chest + 4, 172, B.waist + 5, 194, B.waist + 5, 214], [B.waist + 7, 236, B.hip + 6, 256, B.hip + 6, hem], [50, hem + 3], [50, 244, 46, 200, B.pit - 5, 170], [B.pit - 3, 160, B.pit, 156, B.pit + 4, B.pitY + 2]], true), dark(c), ' opacity=".7"');
    s += both((d) => line(one(d, [[22, hem + 1], [20, 220, 17, 160, 19, 100]]), fold(c), 1.400, 0.85) + line(one(d, [[26, hem + 1], [24, 220, 22, 160, 24, 112]]), fold(c), 1, 0.5));
    s += both((d) => path(one(d, [[30, 148], [50, 148], [50, 170], [40, 175], [30, 170]], true), lite(c)) + line(one(d, [[30, 156], [50, 156]]), fold(c), 1.200, 0.8));
    return s + both((d) => path(one(d, [[14, 80], [22, 86], [36, 108], [18, 122], [16, 104]], true), lite(c)) + line(one(d, [[22, 86], [36, 108], [18, 122]]), fold(c), 1.300, 0.85));
  }
  function kurta(c, o) {
    const q = o || {}; const hem = q.hem || 376;
    const SEAM = { seam: [[59, 103], [65, 118, 62, 136, 57, 150]] };
    const r = sleeve(c, 262, 4.5, SEAM);
    let s = r.svg;
    if (q.trim) s += both((d) => line(one(d, [[r.e[0] - 1.200, r.e[1] - 5], [r.e[0] - 8, r.e[1] - 1.5, r.g[0] + 8, r.g[1] - 1, r.g[0] + 1.200, r.g[1] - 5]]), q.trim, 2.600));
    s += path(sym([[17, 92], [30, 98, 46, 100, 59, 103], [65, 118, 62, 136, 57, 150], [B.chest + 3, 172, B.waist + 5, 196, B.waist + 5, 216], [B.waist + 6, 260, B.hip + 5, 320, B.hip + 6, hem], [44, hem + 5, 20, hem + 6, 0, hem + 6]]), c);
    s += path(one(1, [[B.pit + 3, B.pitY + 2], [B.chest + 3, 172, B.waist + 5, 196, B.waist + 5, 216], [B.waist + 6, 260, B.hip + 5, 320, B.hip + 6, hem], [48, hem + 3], [48, 320, 50, 240, 46, 190], [47, 174, 50, 160, B.pit + 3, B.pitY + 2]], true), dark(c), ' opacity=".65"');
    s += both((d) => line(one(d, [[B.hip + 5, 290], [B.hip + 3, 320, B.hip + 1, 350, B.hip, hem + 1]]), dark(c), 1.800, 0.9) + line(one(d, [[34, 250], [36, 300, 34, 340, 36, hem]]), fold(c), 1.400, 0.45) + line(one(d, [[14, 262], [15, 310, 13, 340, 14, hem + 2]]), fold(c), 1.300, 0.35));
    s += path(`M${CX - 8} 98h16v82q-8 6-16 0z`, lite(c)) + line(`M${CX - 8} 98v82q8 6 16 0V98`, q.trim || fold(c), 1.500, 0.9);
    for (let y = 116; y < 178; y += 15) s += `<circle cx="${CX}" cy="${y}" r="2" fill="${q.trim || fold(c)}"/>`;
    s += path(sym([[0, 101], [9, 100, 15, 94, 17, 84], [21, 88], [20, 98, 12, 109, 0, 110]]), lite(c)) + line(one(1, [[0, 110], [12, 109, 20, 98, 21, 88]]) + one(-1, [[0, 110], [12, 109, 20, 98, 21, 88]]), q.trim || fold(c), 1.400, 0.9);
    return s;
  }
  function nehru(c, o) {
    const q = o || {}; const hem = 280;
    let s = both((d) => path(one(d, [[15, 90], [28, 97, 42, 99, 54, 101.5], [56, 118, 53, 136, 57, 152], [B.chest + 5, 172, B.waist + 7, 194, B.waist + 7, 214], [B.waist + 8, 236, B.hip + 8, 258, B.hip + 8, hem], [44, hem + 4, 28, hem + 4, 15, hem + 2], [13, 220, 12, 150, 15, 90]], true), c));
    s += path(one(1, [[B.pit + 4, B.pitY + 4], [B.chest + 5, 172, B.waist + 7, 194, B.waist + 7, 214], [B.waist + 8, 236, B.hip + 8, 258, B.hip + 8, hem], [50, hem + 3], [50, 244, 46, 200, B.pit - 5, 172], [B.pit - 3, 162, B.pit, 156, B.pit + 4, B.pitY + 4]], true), dark(c), ' opacity=".7"');
    s += both((d) => line(one(d, [[15, hem + 1], [13, 220, 12, 150, 15, 96]]), fold(c), 1.500, 0.9) + line(one(d, [[30, 236], [50, 238]]), dark(c), 2, 0.9) + line(one(d, [[54, 101.5], [56, 118, 53, 136, 57, 152]]), fold(c), 1.500, 0.9));
    s += both((d) => path(one(d, [[13, 82], [20, 84], [24, 98], [16, 108], [13, 98]], true), lite(c)) + line(one(d, [[20, 84], [24, 98], [16, 108]]), fold(c), 1.200, 0.8));
    if (q.square) s += path(`M${CX + 30} 146l3-9 4 5 4-6 4 10z`, q.square);
    return s;
  }
  // Bare chest, for the drawings that show where a lotion or a wash goes.
  function bare(o) {
    const F = { off: -1, hem: B.hipY, seam: [[52, 102], [58, 116, 57, 134, 54, 148]] }; const N = o.skinShade;
    return path(sym(torso(F, [20, 94])), inkOf(o)('chest', o.skin)) + path(shadeSide(F), N, ' opacity=".35"') + both((d) => line(one(d, [[48, 150], [40, 162, 26, 164, 10, 158]]), N, 1.600, 0.6)) + line(`M${CX} 228v7`, N, 2, 0.7);
  }
  const PARTS = {
    bare: (p, o) => bare(o), shoes: (p) => (SHOES[p.kind] || SHOES.sneaker)(p.c, p), trousers: (p) => trousers(p.c, p), jeans: (p) => trousers(p.c, Object.assign({ kind: 'jeans' }, p)), pyjama: (p) => trousers(p.c, Object.assign({ kind: 'pyjama', leg: -1 }, p)),
    shorts: (p) => shorts(p.c, p), belt: (p) => belt(p.c), tee: (p) => tee(p.c, p), polo: (p) => polo(p.c, p), shirt: (p) => shirt(p.c, p), tie: (p) => tie(p.c),
    jacket: (p) => jacket(p.c, p), overshirt: (p) => overshirt(p.c, p), kurta: (p) => kurta(p.c, p), nehru: (p) => nehru(p.c, p),
  };
  const PERSON = { skin: '#C9A27E', skinShade: '#A47C5B', hair: '#3A302B', moustache: false, glasses: false, beard: 0 };
  /* The whole man in one outfit. person: how he looks. layers: [{ p: 'tee', c: '#1C5439', … }] from the feet up.
     view: 'full' (default), 'top' (head to hips), 'legs' (waist to floor), or a viewBox of your own. */
  const VIEW = { full: [20, 4, 200, 520], face: [70, 6, 100, 100], top: [22, 6, 196, 300], legs: [40, 196, 160, 330], tee: [24, 70, 192, 240] };
  function draw(person, layers, opts) {
    const q = opts || {}; const o = Object.assign({}, PERSON, person, { mark: q.mark });
    const has = (k) => layers.some((l) => l.p === k);
    const v = Array.isArray(q.view) ? q.view : VIEW[q.view || 'full'];
    let s = q.shadow === false ? '' : `<ellipse cx="${CX}" cy="514" rx="74" ry="7" fill="#161A30" opacity=".16"/>`;
    s += body(o, { legs: !has('trousers') && !has('jeans') && !has('pyjama'), feet: !has('shoes') });
    s += layers.map((l) => (PARTS[l.p] ? PARTS[l.p](l, o) : '')).join('');
    if (q.head !== false) s += head(o);
    return `<svg viewBox="${v.join(' ')}"${q.slice ? ' preserveAspectRatio="xMidYMid slice"' : ''} style="--w-skin:${o.skin};--w-shade:${o.skinShade}" aria-hidden="true">${s}${q.over || ''}</svg>`;
  }
  return { draw, parts: Object.keys(PARTS), mix: mixc, lum, _b: B };
})();
