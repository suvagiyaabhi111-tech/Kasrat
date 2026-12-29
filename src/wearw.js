/* ================= outfits, for a woman =================
   The same idea as WEAR: one figure seen from the front, dressed from parts, each part in one colour with its own shade side
   and folds. The left arm hangs down, the right hand rests on the hip. Skin, hair, lips and jewellery colours come with the
   person's own looks plan. Units: the figure stands on y 380, the head is drawn at double size and scaled down. */
const WEARW = (() => {
  'use strict';
  const { mix, lum } = WEAR;
  const MARK = '#FFC21A'; const INK = '#161A30'; const NAVY = '#22335A';
  const f1 = (v) => v.toFixed(1);
  // The shade side, a fold line and a lit seam for a cloth colour. Near-black cloth gets lighter folds.
  const dark = (c) => (lum(c) < 0.05 ? mix(c, '#FFFFFF', 0.08) : lum(c) > 0.7 ? mix(c, '#5C5148', 0.16) : mix(c, '#05070F', 0.24));
  const fold = (c) => (lum(c) < 0.05 ? mix(c, '#FFFFFF', 0.2) : lum(c) > 0.7 ? mix(c, '#5C5148', 0.32) : mix(c, '#05070F', 0.42));
  const lite = (c) => mix(c, '#FFFFFF', 0.2);
  const P = (d, f) => `<path d="${d}" fill="${f}"/>`;
  const L = (d, c, w = 1.4) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const hexOr = (c, d) => (/^#[0-9a-f]{6}$/i.test(c || '') ? c : d);
  const PERSON = { skin: '#C9A27E', skinShade: '#A47C5B', hair: '#3A302B', lips: '#A5605A', gold: '#E0A83A', top: '#22335A' };
  const who = (p) => { const o = {}; for (const k of Object.keys(PERSON)) o[k] = hexOr(p && p[k], PERSON[k]); return o; };

  /* ---------- the face, 120 units wide. A zone in `on` turns yellow, to show where a product goes ---------- */
  function face(o, on) {
    const has = (z) => on.includes(z); const y = (z, c) => (has(z) ? MARK : c); const D = o.hair; const N = o.skinShade;
    return P('M29 57c0-17 13-27 31-27s31 10 31 27v14c0 13-1.500 22-6 30.500-5 10-14 17-25 17s-20-7-25-17c-4.500-8.500-6-17.500-6-30.500z', y('face', o.skin))
      + (has('treat') ? P('M31 56c1-14 12-23 29-23s28 9 29 23c-4-3-9-5-15-5-6 0-10 2-14 2s-8-2-14-2-11 2-15 5zM31 78c4 3 9 4 14 3 3 0 5 3 5 7-1 5-4 8-5 12-1 3 0 6 2 8 3 4 8 5 13 5s10-1 13-5c2-2 3-5 2-8-1-4-4-7-5-12 0-4 2-7 5-7 5 1 10 0 14-3-1 10-3 18-8 25-5 9-12 14-21 14s-16-5-21-14c-5-7-7-15-8-25z', MARK) : '')
      + (has('trim') ? P('M31 74c3 5 6 9 9 16 2 6 4 9 8 11l-4 8c-8-8-12-20-13-35zM89 74c-3 5-6 9-9 16-2 6-4 9-8 11l4 8c8-8 12-20 13-35zM50 97q10-6 20 0l2-4q-12-6-24 0zM49 109q11 7 22 0-3 8-11 8t-11-8z', MARK) : '')
      + (has('cheeks') ? P('M30.500 87c5-7 12-10 17-8 2 5-1 12-7 15-4 2-7 1-8-1zM89.500 87c-5-7-12-10-17-8-2 5 1 12 7 15 4 2 7 1 8-1z', MARK) : '')
      + P('M53.500 58.900c-5-1.800-10-2.400-14.200-1.500-3.500.7-5.600 2.900-7 5.800 2.600-1.600 4.900-2.300 7.700-2.400 4-.2 8.400.5 12.500 1.900 2.300.8 3.300-3 1-3.800zM66.500 58.900c5-1.800 10-2.400 14.200-1.500 3.500.7 5.600 2.900 7 5.800-2.600-1.600-4.900-2.300-7.700-2.400-4-.2-8.400.5-12.500 1.900-2.300.8-3.300-3-1-3.800z', y('brows', D))
      + P('M37 73c2-3.600 5-5 8-5s6 1.500 7.500 5c-2 2-4.500 2.800-7.500 2.800S39 75 37 73zM83 73c-2-3.600-5-5-8-5s-6 1.500-7.500 5c2 2 4.500 2.800 7.500 2.800S81 75 83 73z', '#FBF6F0')
      + `<g fill="#2A1A14"><circle cx="45.200" cy="71.800" r="3.500"/><circle cx="74.800" cy="71.800" r="3.500"/></g>` + L('M34.500 71.500c3-4 6.500-5 10.500-5s7 2 8.500 6M85.500 71.500c-3-4-6.500-5-10.500-5s-7 2-8.500 6', D, 2.200)
      + (has('eyes') ? L('M33 72c3-5 7-6.500 12-6.500s8 2 9.500 7M87 72c-3-5-7-6.500-12-6.500s-8 2-9.500 7M36.500 76.500q8.500 4.500 16.500 0M83.500 76.500q-8.500 4.500-16.500 0', MARK, 3) : '')
      + (has('under') ? P('M37 79q8 5 16 0l0 4q-8 4-16-1zM83 79q-8 5-16 0l0 4q8 4 16-1z', MARK) : '')
      + L('M54 88c-1.500 3 0 5.500 2.500 5M66 88c1.500 3 0 5.500-2.500 5M57.500 93.500q2.500 1.500 5 0', N, 1.700)
      + P('M47.500 100c4.500.4 7.500-2.200 9.800-2.200 1.100 0 1.800.8 2.700.8s1.600-.8 2.700-.8c2.300 0 5.300 2.600 9.800 2.200-2.300 6.600-7.300 9.900-12.500 9.900s-10.200-3.300-12.500-9.900z', y('lips', o.lips)) + L('M48.200 100.300q5.600 3.900 11.800 3.300 6.200.6 11.800-3.300', has('lips') ? '#E0A20D' : mix(o.lips, '#1A0A0C', 0.45), 1.100)
      + `<g fill="${o.gold}"><circle cx="28.500" cy="88" r="2.200"/><path d="M28.500 90.500l2.800 5.500a2.900 2.900 0 1 1-5.600 0z"/><circle cx="91.500" cy="88" r="2.200"/><path d="M91.500 90.500l2.800 5.500a2.900 2.900 0 1 1-5.600 0z"/></g>`;
  }
  /* ---------- hair: [behind the head, in front of the face], one pair for each style ---------- */
  const STYLES = ['open', 'layers', 'half', 'bun', 'plait', 'pony', 'bob'];
  function hair(o, kind) {
    const D = o.hair; const S = mix(D, '#FFFFFF', 0.17);
    const H = (d, s) => P(d, D) + (s ? L(s, S, 1.400) : '');
    const open = H('M60 11C36 11 21 27 20 50c-1 28-5 58-9 92h98c-4-34-8-64-9-92-1-23-16-39-40-39z', 'M24 50q-2 24-6 44M96 50q2 24 6 44');
    const pulled = H('M28 62C26 36 40 21 60 21s34 15 32 41c-2-10-5-17-10-22-9-6-35-6-44 0-5 5-8 12-10 22z', 'M35 35q9-9 20-11M65 24q12 2 20 11');
    const cap = H('M27 62C26 34 40 16 60 16s34 18 33 46l-4 38H31z');
    switch (kind) {
      case 'layers': return [H('M60 11C36 11 21 27 20 50c-1 20-2 32-9 45 4 0 7-1 9-3-1 14-6 26-13 35 5 0 9-1 13-4-1 7-3 13-6 19h92c-3-6-5-12-6-19 4 3 8 4 13 4-7-9-12-21-13-35 2 2 5 3 9 3-7-13-8-25-9-45-1-23-16-39-40-39z', 'M23 54q-1 20-4 33M97 54q1 20 4 33M20 104q-2 12-7 20M100 104q2 12 7 20'), H('M52 16c-17 2-26 16-26 35 0 17 1 31-4 45 7-6 10-17 10-28 2-22 9-39 22-51zM50 16c26-4 43 9 44 35 0 17-1 31 4 45-7-6-10-17-10-29-2-22-14-38-38-50z', 'M34 30q7-9 15-12M66 17q14 4 21 17')];
      case 'half': return [H('M60 7c-7 0-12 4-12 9h24c0-5-5-9-12-9z') + open, pulled + H('M29 58c-3 14-2 28-6 42 7-7 10-20 9-34zM91 58c3 14 2 28 6 42-7-7-10-20-9-34z')];
      case 'bun': return [cap + H('M36 116a24 12 0 0 0 48 0a24 12 0 0 0-48 0z'), pulled + H('M29.500 58c-3 12-2 24-5 34 6-5 8-16 7-28zM90.500 58c3 12 2 24 5 34-6-5-8-16-7-28z')];
      case 'plait': return [cap, pulled + H('M29.500 58c-3 12-2 24-5 34 6-5 8-16 7-28z')];
      case 'pony': return [H('M54 14C50 2 60-4 70 0c22 6 34 32 37 72-9-22-20-34-37-46z') + cap, H('M28.500 60C27 37 41 23 60 23s33 14 31.500 37c-2-11-7-19-14-23-9-5-26-5-35 0-7 4-12 12-14 23z', 'M39 35L55 21M49 31L59 20M71 31L63 20M81 35L67 21') + '<rect x="51" y="11" width="18" height="8" rx="4" fill="#D8493E"/>'];
      case 'bob': return [H('M60 12C36 12 20 28 19 54l-3 54h30V60h28v48h30l-3-54c-1-26-17-42-41-42z'), H('M27 66C24 32 40 17 60 17s36 15 33 49c-1-6-2-11-4-15-12 4-46 4-58 0-2 4-3 9-4 15z', 'M40 28v21M50 23v27M60 22v29M70 23v27M80 28v21')];
      default: return [open, H('M58 18c-17 2-28 12-29 34-1 13 0 25-1 38-3-14-3-28-2-41 1-20 14-31 37-33zM56 16c20-2 34 8 36 32 1 14 0 28-2 42-2-11-1-24-3-36-3-18-14-28-31-32z', 'M35 27q9-8 20-9M66 17q12 3 19 12')];
    }
  }
  const svg = (box, s, q) => `<svg viewBox="${box}"${q && q.slice ? ' preserveAspectRatio="xMidYMid slice"' : ''} aria-hidden="true">${s}${(q && q.over) || ''}</svg>`;
  // Head and shoulders: for hairstyles, and for a step that goes on the face, scalp, ends or neck.
  function head(person, opts) {
    const q = opts || {}; const o = who(person); const on = q.mark || []; const kind = STYLES.includes(q.style) ? q.style : 'layers'; const [b, f] = hair(o, kind);
    const y = (z, c) => (on.includes(z) ? MARK : c); const T = o.top; const D = o.hair;
    let s = b + (on.includes('ends') ? P('M13 112c-1 10-2 20-3 30h28c2-10 2-20 1-30zM107 112c1 10 2 20 3 30H82c-2-10-2-20-1-30z', MARK) : '');
    s += P('M47 104h26v28H47z', y('neck', o.skinShade)) + P('M46 122h28L60 142z', y('neck', o.skinShade));
    s += P('M8 142c2-10 12-14 28-17l12-3 12 14 12-14 12 3c16 3 26 7 28 17z', T) + P('M48 122l12 14 12-14 3 1-15 19-15-19z', dark(T)) + face(o, on) + f;
    if (kind === 'plait') s += [96, 107, 118, 129, 140].map((v, i) => P(`M${84 - (i % 2)} ${v}c-1-7 4-9 8-9s9 2 8 9c-1 6-5 8-8 8s-7-2-8-8z`, D) + L(`M${86 - (i % 2)} ${v + 5}q6 4 12-1`, mix(D, '#FFFFFF', 0.17), 1.500)).join('');
    if (on.includes('scalp')) s += P('M60 11C41 11 28 20 23 35c8 3 10 4 12 1 5-9 13-14 23-16 12 2 21 7 26 16 2 3 5 2 13-1C92 20 79 11 60 11z', MARK) + L('M58 12l-1 9', D, 1.600);
    const low = q.slice && on.some((z) => ['lips', 'neck', 'trim', 'ends'].includes(z));
    return svg(`10 ${low ? 34 : kind === 'pony' ? -3 : 6} 100 ${q.slice ? 100 : 133.3}`, s, q);
  }
  // Head to feet, from the front or the back: for a step that goes on the body.
  function body(person, opts) {
    const q = opts || {}; const o = who(person); const on = q.mark || []; const B = on.includes('back'); const D = o.hair; const T = o.top;
    const c = (z) => (on.includes(z) || (on.includes('body') && z !== 'face') ? MARK : o.skin); const S = (d, z, w) => `<path d="${d}" fill="none" stroke="${c(z)}" stroke-width="${w}" stroke-linecap="round"/>`;
    const ring = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#E0A20D" stroke="${D}" stroke-width="1.500"/>`;
    let s = B ? '' : P('M60 5c-13 0-18 9-18 20 0 13-3 22-5 34h46c-2-12-5-21-5-34 0-11-5-20-18-20z', D);
    s += S('M51 106L50 129L49 147M69 106L70 129L71 147', 'legs', 13) + S('M46 152h-3M74 152h3', 'legs', 7) + P('M54.500 34h11v13h-11z', c('neck'));
    s += P('M43 48Q60 42 77 48Q82 50 81 58Q79 72 78 78Q80 88 82 96H38Q40 88 42 78Q41 72 39 58Q38 50 43 48Z', B ? c('back') : c('chest'));
    s += S('M40.500 54L32 77L29 96M79.500 54L88 77L91 96', 'arms', 9.500) + S('M29 101v3M91 101v3', 'hands', 9);
    s += B ? L('M48.500 45l1 28M71.500 45l-1 28', T, 3.500) + P('M41.500 72q18.500 7 37 0-1 5-.5 9 1.500 8 3.500 15H38.500q2-7 3.500-15 .5-4-.5-9z', T) : P('M47 45l3 1q2 9 10 12 8-3 10-12l3-1 2 13q1 5 5 8-1 7-2 12 2 9 4 18H38q2-9 4-18-1-5-2-12 4-3 5-8z', T);
    s += P('M38 93h44l2 24H62l-2-9-2 9H36z', NAVY) + (on.includes('elbows') ? ring(31, 78, 5.500) + ring(89, 78, 5.500) : '') + (on.includes('knees') ? ring(50.500, 127, 6) + ring(69.500, 127, 6) : '');
    s += B ? P('M48 25c0-10 5-14 12-14s12 4 12 14-4 14-7 15h-10c-3-1-7-5-7-15z', D) + `<circle cx="60" cy="10" r="8" fill="${D}"/>` + L('M54 13q6 4 12 0', T, 2.500)
      : P('M48 24c0-9 5-14 12-14s12 5 12 14c0 9-5 16-12 16s-12-7-12-16z', c('face')) + P('M59 8c-9 1-13 7-13 18 5-4 9-9 11-14 3 6 8 10 17 14 0-11-5-18-15-18z', D) + `<g fill="${D}"><circle cx="55" cy="25" r="1.400"/><circle cx="65" cy="25" r="1.400"/></g>` + L('M56.500 33q3.500 2.500 7 0', o.lips, 1.800);
    // `near` cuts the picture to the part that matters, always 3 by 4: down to the hips, the hands, or the feet
    const low = on.some((z) => ['legs', 'knees'].includes(z)) ? '10 3 100 133.3' : on.includes('hands') ? '16.500 2 87 116' : '21 2 78 104';
    return svg(q.near ? low : '0 0 120 160', s, q);
  }

  /* ---------- clothes ---------- */
  // A sleeve through shoulder, elbow and wrist.
  function limb(p, w0, w1, f) {
    const o = []; const q = []; const W = [w0, (w0 + w1) / 2, w1];
    p.forEach((a, i) => { const b = p[Math.min(i + 1, 2)]; const c = p[Math.max(i - 1, 0)]; const h = Math.atan2(b[1] - c[1], b[0] - c[0]) + Math.PI / 2; const r = W[i] / 2; o.push([a[0] + Math.cos(h) * r, a[1] + Math.sin(h) * r]); q.unshift([a[0] - Math.cos(h) * r, a[1] - Math.sin(h) * r]); });
    const [a, b, c] = o; const [d, e, g] = q;
    return `<path d="M${a.map(f1)}Q${b.map(f1)} ${c.map(f1)}L${d.map(f1)}Q${e.map(f1)} ${g.map(f1)}Z" fill="${f}" stroke="${f}" stroke-width="3" stroke-linejoin="round"/><circle cx="${p[0][0]}" cy="${p[0][1]}" r="${w0 / 2 + 1.5}" fill="${f}"/>`;
  }
  const AL = [[67, 98], [50, 146], [52, 196]]; const AR = [[133, 98], [160, 146], [133, 172]];
  const hand = (o, x, y) => `<ellipse cx="${x}" cy="${y}" rx="5" ry="7.500" fill="${o.skin}"/>`;
  const armL = (o, a, b, c) => hand(o, 52, 203) + limb(AL, a, b, c); const armR = (o, a, b, c) => hand(o, 130, 172) + limb(AR, a, b, c);
  const SHOES = {
    heels: ['M56 370h38v5q-1 5-8 5H64q-9 0-8-10zM106 370h38q1 10-8 10h-22q-7 0-8-5z'], flats: ['M62 370h32v5q-1 5-7 5H70q-9 0-8-10zM106 370h32q1 10-8 10h-17q-6 0-7-5z'],
    sandals: ['M80 364h15v8q0 6-6 7l-14 1q-4-6 5-16zM105 364h15q9 10 5 16l-14-1q-6-1-6-7z'], juti: ['M72 364h22v6q0 10-10 10-14 0-12-16zM106 364h22q2 16-12 16-10 0-10-10z'],
    sneaker: ['M58 364h34v10q0 6-6 6H62q-8 0-7-7zM108 364h34l3 9q1 7-7 7h-24q-6 0-6-6z', 'M56 377h36M108 377h37'],
  };
  const LEGS = {
    wide: (c) => P('M72 158h56q9 20 11 48l8 164h-43l-4-132-4 132H53l8-164q2-28 11-48z', c) + P('M100 160h28q9 20 11 48l8 164h-21l-10-164z', dark(c)) + L('M80 172L74 366M120 172L128 366', lite(c), 1.200) + P('M71 156h58v8H71z', fold(c)),
    straight: (c) => P('M74 160h52q7 20 8 44l4 166h-30l-8-134-8 134H62l4-166q1-24 8-44z', c) + P('M100 160h26q7 20 8 44l4 166h-14l-8-166z', dark(c)) + P('M73 157h54v7H73z', fold(c)),
    slim: (c) => P('M73 160h54q6 22 5 48l-7 158h-18l-7-128-7 128H76l-8-158q-1-26 5-48z', c) + P('M100 160h27q6 22 5 48l-7 158h-9l-6-158z', dark(c)),
  };
  const V_TOP = 'M86 81L64 88Q58 104 63 122Q67 142 71 160H129Q133 142 137 122Q142 104 136 88L114 81L100 ';
  const PARTS = {
    legs: (p, o) => P('M82 330h12l-1 36H84zM106 330h12l-2 36h-9z', o.skin),
    shoes: (p) => { const [a, sole] = SHOES[p.kind] || SHOES.flats; const pale = lum(p.c) > 0.7; return P(a, p.c) + (pale ? L(a, fold(p.c), 1.300) : '') + (sole ? L(sole, pale ? '#B9B2A6' : fold(p.c), 3) : ''); },
    trousers: (p) => (LEGS[p.kind] || LEGS.straight)(p.c),
    jeans: ({ c }) => P('M72 166h56q8 18 9 42l3 158h-30l-9-128-9 128H60l3-158q1-24 9-42z', c) + P('M100 166h28q8 18 9 42l3 158h-14l-7-158z', dark(c)) + L('M82 180L77 356M118 180L124 356', lite(c), 1.200),
    blouse: ({ c }, o) => armL(o, 21, 15, c) + P(V_TOP + '112Z', c) + P('M114 81L136 88Q142 104 137 122Q133 142 129 160H112Q122 130 114 81Z', dark(c)) + armR(o, 21, 15, dark(c)) + L('M100 112V156M76 150q6-8 6-18M124 150q-6-8-6-18', dark(c)) + L('M86 81L100 112L114 81', dark(c), 2.400),
    inner: ({ c }) => P('M84 84L72 160H128L116 84L100 106Z', c),
    blazer: ({ c }, o) => armL(o, 22, 17, c) + P('M88 80L63 88Q57 106 62 126Q65 176 60 222L86 226Q93 176 89 134Z', c) + P('M112 80L137 88Q143 106 138 126Q135 176 140 222L114 226Q107 176 111 134Z', dark(c)) + P('M88 80L78 96L84 104L80 110L89 134L93 104Z', dark(c)) + P('M112 80L122 96L116 104L120 110L111 134L107 104Z', fold(c)) + armR(o, 22, 17, dark(c)) + L('M66 176h14M120 176h14', fold(c), 1.800),
    tee: ({ c }, o) => armL(o, 20, 13, c) + P('M86 81L64 88Q58 104 63 122Q67 144 68 176Q100 184 116 170L132 176Q133 142 137 122Q142 104 136 88L114 81Q111 100 100 108Q89 100 86 81Z', c) + P('M114 81L136 88Q142 104 137 122Q133 142 132 176L116 170Q122 130 114 81Z', dark(c)) + armR(o, 20, 13, dark(c)) + L('M76 150q8-6 9-18M124 146q-7-6-8-16M84 176q6-8 14-10', dark(c)) + L('M86 81Q89 100 100 108Q111 100 114 81', dark(c), 2.400),
    dress: ({ c }, o) => P('M72 158h56q8 40 24 172q-52 16-104 0q16-132 24-172z', c) + P('M108 158h20q8 40 24 172-14 5-30 7 4-100-14-179z', dark(c)) + P('M112 158Q96 240 104 337Q90 338 78 336Q84 230 104 158Z', dark(c)) + L('M66 200q-6 60-10 126M134 200q8 60 10 124', fold(c)) + armL(o, 22, 14, c) + P(V_TOP + '116Z', c) + P('M114 81L136 88Q142 104 137 122Q133 142 129 160H71Q88 134 100 116Z', dark(c)) + P('M70 154h60v10H70z', fold(c)) + P('M84 162l-12 34 8 1 9-34zM84 162l-3 42 8-1 4-40z', fold(c)) + `<circle cx="87" cy="159" r="5" fill="${dark(c)}"/>` + armR(o, 22, 14, dark(c)) + L('M86 81L103 121', fold(c), 1.800),
    kurta: (p, o) => { const c = p.c; const t = p.trim || o.gold; return armL(o, 21, 15, c) + P('M88 80L64 88Q58 104 63 122Q68 144 71 160Q64 200 60 292H140Q136 200 129 160Q132 144 137 122Q142 104 136 88L112 80L100 112Z', c) + P('M112 80L136 88Q142 104 137 122Q132 144 129 160Q136 200 140 292H118Q124 180 112 80Z', dark(c)) + L('M62 286H138', t, 5) + L('M88 80L100 112L112 80M100 112V146', t, 3) + [122, 132, 142].map((y) => `<circle cx="100" cy="${y}" r="2" fill="#FFFFFF"/>`).join('') + L('M70 214L66 288M130 214L134 288', fold(c), 1.600) + L('M45 190l14 2', t, 4) + armR(o, 21, 15, dark(c)) + L('M128 165l10 12', t, 4); },
    scarf: (p, o) => P('M88 79Q70 84 64 92L58 250h18Q78 150 92 92Z', p.c) + P('M80 84Q70 86 64 92L58 250h7Q70 150 82 92Z', dark(p.c)) + L('M60 244h14', p.trim || o.gold, 4),
    // a sari is three layers: the pleated skirt, the blouse, and the drape over the shoulder
    sari: (p, o) => P('M69 138h62q9 40 11 118l6 120q-48 10-96 0l6-120q2-78 11-118z', p.c) + P('M118 138h13q9 40 11 118l6 120-24 5q2-120-6-243z', dark(p.c)) + [84, 91, 98, 105].map((x, i) => L(`M${x + 4} 168Q${x} 260 ${x - 6 + i * 3} 378`, fold(p.c), 1.600)).join('') + L('M54 368q46 10 92 0', p.trim || o.gold, 7),
    choli: (p, o) => armL(o, 20, 14, p.c) + L('M46 188l14 1', p.trim || o.gold, 4) + P('M87 81L64 88Q58 104 63 122Q66 132 68 140H132Q134 132 137 122Q142 104 136 88L113 81L100 108Z', p.c) + armR(o, 20, 14, dark(p.c)) + L('M126 166l9 12', p.trim || o.gold, 4),
    drape: (p, o) => P('M92 80L64 88Q58 112 62 146Q90 186 124 206Q134 204 138 196Q134 170 130 150Q112 122 92 80Z', p.c) + L('M92 80Q112 122 131 152', p.trim || o.gold, 5) + L('M80 90Q100 134 130 172M72 98Q92 142 128 188', dark(p.c), 1.600) + P('M92 80L64 88Q54 100 47 140Q42 200 44 262h24Q66 190 70 130Q76 100 92 80Z', p.c) + P('M72 90Q58 104 53 150Q50 200 52 262h-8Q42 200 47 140Q54 100 64 88Z', dark(p.c)) + L('M46 256h20', p.trim || o.gold, 6),
    bag: ({ c }) => L('M72 90L126 176', c, 3) + P('M112 172h30q4 0 4 4v18q0 6-6 6h-24q-6 0-6-6v-18z', c) + P('M110 176h36v8h-36z', dark(c)),
    chain: (p, o) => L('M89 82Q95 96 100 100Q105 96 111 82', p.c || o.gold, 1.300) + `<circle cx="100" cy="101" r="1.800" fill="${p.c || o.gold}"/>`,
    hair: () => '', // which hairstyle goes with the outfit; read by draw()
  };
  /* The whole figure in one outfit, layers from the feet up. view: 'full', 'top', 'legs' or a viewBox of your own. */
  const VIEW = { full: [16, 4, 168, 384], top: [36, 4, 128, 190], legs: [30, 140, 140, 248] };
  function draw(person, layers, opts) {
    const q = opts || {}; const o = who(person); const v = Array.isArray(q.view) ? q.view : VIEW[q.view] || VIEW.full;
    const h = layers.find((l) => l.p === 'hair'); const kind = h && STYLES.includes(h.kind) ? h.kind : 'open'; const [back, front] = hair(o, kind);
    const long = P('M100 10C80 10 74 24 74 40c0 30-4 54-9 80 22 6 48 6 70 0-5-26-9-50-9-80 0-16-6-30-26-30z', o.hair);
    const tied = ['bun', 'plait', 'pony', 'bob'].includes(kind); const headAt = 'translate(70 4.500) scale(.5)';
    const bare = !layers.some((l) => l.p === 'blazer');
    let s = q.shadow === false ? '' : `<ellipse cx="100" cy="381" rx="62" ry="6" fill="${INK}" opacity=".16"/>`;
    s += tied ? `<g transform="${headAt}">${back}</g>` : long;
    s += `<g transform="translate(-10 0) scale(1.1 1)">${P('M92 60h16v22l10 4-18 38-18-38 10-4z', o.skinShade)}${bare ? P('M86 80L100 122L114 80Z', o.skinShade) : ''}${layers.map((l) => (PARTS[l.p] ? PARTS[l.p](l, o) : '')).join('')}</g>`;
    s += `<g transform="${headAt}">${face(o, [])}${front}</g>`;
    return svg(v.join(' '), s, q);
  }
  /* ---------- necklines, close up ---------- */
  const TOP = 'M34 22L10 32Q2 44 0 78L0 100H120V78Q118 44 110 32L86 22';
  const NECKS = {
    v: (c) => P(TOP + 'L60 68Z', c) + L('M34 22L60 68L86 22', dark(c), 3),
    wrap: (c) => P(TOP + 'L54 74L40 92L34 22Z', c) + P('M86 22L110 32Q118 44 120 78V100H30Q44 84 58 66Q76 44 86 22Z', dark(c)) + P('M34 22Q42 48 62 66L36 100H0V78Q2 44 10 32Z', c) + L('M34 22Q42 48 62 66M86 22Q76 48 34 96', fold(c), 2.400),
    collar: (c) => P(TOP + 'L60 74Z', c) + P('M36 16L26 28L46 46L58 70Z', dark(c)) + P('M84 16L94 28L74 46L62 70Z', dark(c)) + L('M60 72V92', fold(c), 2) + [80, 90].map((y) => `<circle cx="60" cy="${y}" r="1.800" fill="#FFFFFF"/>`).join(''),
    high: (c) => P('M44 4Q60 12 76 4L78 20L110 32Q118 44 120 78V100H0V78Q2 44 10 32L42 20Z', c) + L('M43 16Q60 24 77 16', dark(c), 2.400),
    frill: (c) => P(TOP + 'Q60 48 34 22Z', c) + [34, 48, 62].map((y, i) => P(`M${34 - i * 4} ${y}H${86 + i * 4}v11${`q${-(52 + i * 8) / 16} 9 ${-(52 + i * 8) / 8} 0`.repeat(8)}Z`, i % 2 ? fold(c) : dark(c))).reverse().join(''),
    boxy: (c) => P('M26 82h68v14H26z', NAVY) + P('M36 20L-6 30V66H16V84H104V66H126V30L84 20Q60 44 36 20Z', c) + L('M16 38V84M104 38V84', dark(c), 2.400) + L('M16 80H104', fold(c), 3),
  };
  function neck(person, kind, colour) {
    const o = who(person); const c = hexOr(colour, o.top);
    return svg('0 0 120 92', P('M36-8C34 24 30 60 26 92h68C90 60 86 24 84-8z', o.hair) + P('M46-8h28v26l14 6-28 56L32 24l14-6z', o.skinShade) + (NECKS[kind] || NECKS.v)(c), { slice: true });
  }
  return { draw, head, body, neck, parts: Object.keys(PARTS), styles: STYLES };
})();
