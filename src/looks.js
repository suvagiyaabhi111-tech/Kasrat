/* ================= looks =================
   Clothes, skin care, hair, make-up and posture, in one tab. A plan may leave any part out, and then nothing of it shows. Everything personal (the texts, photos, colours and products) comes from
   the person's own looks plan: a private document in the synced app, an imported file on the phone. This file only knows how
   to show such a plan, so it says nothing about anyone. Texts are escaped like everywhere else, and every picture, also a
   drawing that came with the plan, is shown through <img>, so a plan can never run code. */
const LOOKS = (() => {
  const data = () => (S.looks && typeof S.looks === 'object' && S.looks.v ? S.looks : null);
  const list = (a) => (Array.isArray(a) ? a : []);
  const okHex = (c, d) => (/^#[0-9a-f]{6}$/i.test(String(c || '')) ? String(c) : d || '#8E96C6');
  const mine = () => (S.profile && S.profile.looks) || {};
  const saveMine = (patch) => saveProfile({ looks: Object.assign({}, mine(), patch) });

  /* ---------- pictures ---------- */
  const urls = new Map();
  function toBlobUrl(src) {
    const m = /^data:(image\/[a-z0-9.+-]+);base64,(.*)$/i.exec(src);
    if (!m) return '';
    const bin = atob(m[2]); const a = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i);
    return URL.createObjectURL(new Blob([a], { type: m[1] }));
  }
  // A picture by its name: a drawing kept inside the plan, a photo kept next to it (synced app), or a photo inside the imported file (phone).
  function picUrl(name) {
    const d = data();
    if (!d || !name) return '';
    const key = `${d.generated}|${name}`;
    const a = d.art && d.art[name];
    if (typeof a === 'string') { if (!urls.has(key)) urls.set(key, 'data:image/svg+xml,' + encodeURIComponent(a)); return urls.get(key); }
    const p = d.photos && d.photos[name];
    if (!p) return '';
    if (typeof p.src === 'string') { if (!urls.has(key)) { try { urls.set(key, toBlobUrl(p.src)); } catch (e) { urls.set(key, ''); } } return urls.get(key); }
    if (/^[\w-]+(\/[\w-]+)*\.(webp|png|jpg)$/.test(p.file || '')) return p.file; // a file published next to the page
    return /^[\w.-]+$/.test(p.id || '') ? '/_blob/' + p.id : '';
  }
  const posOf = (s) => (/^[\d.]+% [\d.]+%$/.test(s || '') ? s : '50% 50%');
  // A picture that was cut out (`cut`: a product, a bowl) keeps its whole shape; a photo fills its frame.
  function pic(name, cls, alt, pos) {
    const u = picUrl(name); const p = ((data() || {}).photos || {})[name];
    return u ? html`<img class="${cls || ''}${p && p.cut ? ' cutout' : ''}" src="${u}" alt="${alt || ''}" decoding="async"${pos ? raw(` style="object-position:${posOf(pos)}"`) : ''}>` : html`<span class="${cls || ''} nopic"></span>`;
  }
  // A photo at its own shape, with lines drawn over it, a label, and numbered marks.
  function photo(name, o) {
    const q = o || {}; const p = (data().photos || {})[name] || {};
    const ratio = p.w && p.h ? `${+p.w} / ${+p.h}` : '4 / 5';
    return html`<div class="ph" style="aspect-ratio:${ratio}">${pic(name, '', q.alt)}${q.over ? pic(q.over, 'over') : ''}${q.tag ? html`<span class="ph-tag" style="left:${+q.tag[1]}%;top:${+q.tag[2]}%">${q.tag[0]}</span>` : ''}${list(q.marks).map(mark)}</div>`;
  }
  const mark = ([n, x, y]) => html`<b class="ph-n" style="left:${+x}%;top:${+y}%">${n}</b>`;
  // A drawing is filled in after the render pass (fillArt), so a re-render never parses it again.
  const art = (key, cls) => html`<span class="art${cls ? ' ' + cls : ''}" data-art="${key}|${data().generated}" aria-hidden="true"></span>`;

  // Where a step goes: the plan's own picture of that place when it has one (care.places), else the drawing.
  const placeName = (z) => { const n = ((care() || {}).places || {})[z]; return n && picUrl(n) ? n : ''; };
  const place = (key, z, cls) => (placeName(z) ? pic(placeName(z), cls) : art(`${key}|${z}`, cls));

  /* ---------- the drawn person and the clothes ---------- */
  const her = () => (data().person || {}).figure === 'woman';
  const man = (extra) => { const p = data().person || {}; return Object.assign({ skin: okHex(p.skin, '#C9A27E'), skinShade: okHex(p.skinShade, '#A47C5B'), hair: okHex(p.hair, '#3A302B'), moustache: !!p.moustache, glasses: !!p.glasses, beard: clamp(+p.beard || 0, 0, 1) }, extra); };
  const WORDS = ['kind', 'neck', 'fit', 'sleeve']; const COLOURS = ['c', 'square', 'trim', 'stripe', 'sole']; const FLAGS = ['tucked', 'open', 'rolled']; const NUMS = ['hem', 'top', 'leg'];
  function layers(ls, colours) {
    return list(ls).filter((l) => l && (her() ? WEARW : WEAR).parts.includes(l.p)).map((l, i) => {
      const o = { p: l.p };
      for (const k of WORDS) if (/^[a-z]{1,12}$/.test(l[k] || '')) o[k] = l[k];
      for (const k of COLOURS) if (l[k]) o[k] = okHex(l[k]);
      for (const k of FLAGS) if (l[k] === true) o[k] = true;
      for (const k of NUMS) if (Number.isFinite(l[k])) o[k] = l[k];
      if (colours && colours[i]) o.c = okHex(colours[i]);
      if (!o.c) o.c = '#8E96C6';
      return o;
    });
  }
  const viewOf = (v) => (Array.isArray(v) && v.length === 4 && v.every(Number.isFinite) ? v : /^[a-z]+$/.test(v || '') ? v : 'full');
  const outfit = (id) => list(data() && data().clothes && data().clothes.outfits).find((o) => o.id === id);
  const garment = (id) => list(data().clothes.garments).find((g) => g.id === id);
  const firstCut = () => (list(data().clothes.garments)[0] || {}).id || 'tee';
  const altOf = (o) => clamp((U.looks.alt[o.id] || 0), 0, Math.max(0, list(o.alts).length - 1));
  const dressed = (o, n) => layers(o.layers, (list(o.alts)[n] || {}).c);
  // Yellow measuring lines over a drawing, each [x1, y1, x2, y2], with a small bar at both ends.
  const measure = (ls) => { const d = list(ls).filter((l) => Array.isArray(l) && l.length === 4 && l.every(Number.isFinite)).map(([a, b, c, e]) => { const w = Math.hypot(c - a, e - b) || 1; const x = -(e - b) / w * 4; const y = (c - a) / w * 4; return `M${a} ${b}L${c} ${e}M${a - x} ${b - y}l${2 * x} ${2 * y}M${c - x} ${e - y}l${2 * x} ${2 * y}`; }).join(''); return d ? `<g fill="none" stroke-linecap="round"><path d="${d}" stroke="#161A30" stroke-opacity=".5" stroke-width="3.600"/><path d="${d}" stroke="#FFC21A" stroke-width="2"/></g>` : ''; };
  const BODY = ['body', 'back', 'arms', 'elbows', 'knees', 'hands', 'legs', 'chest'];
  function drawHer(k, id, n) {
    const p = Object.assign({}, data().person);
    if (k === 'fit') { const o = outfit(id); return o ? WEARW.draw(p, dressed(o, +n || 0)) : ''; }
    if (k === 'cut') { const g = garment(id); const c = g && list(g.pics)[+n]; return !c ? '' : c.neck ? WEARW.neck(p, c.neck, c.c) : WEARW.draw(p, layers(c.layers), { view: viewOf(c.view), shadow: false }); }
    if (k === 'waist') { const w = data().clothes.build.waist; return WEARW.draw(p, layers(w.layers), { view: viewOf(w.view), shadow: false, slice: true, over: measure(w.lines) }); }
    if (k === 'style') return WEARW.head(p, { style: id });
    if (k === 'row') { const z = String(id).split('-'); return z.some((x) => BODY.includes(x)) ? WEARW.body(p, { mark: z, near: true }) : WEARW.head(p, { mark: z, slice: !z.some((x) => ['ends', 'neck', 'scalp', 'plait'].includes(x)), style: z.includes('plait') ? 'plait' : '' }); }
    if (k === 'zone' || k === 'face') { const z = String(id).split('-'); return z.some((x) => BODY.includes(x)) ? WEARW.body(p, { mark: z }) : WEARW.head(p, { mark: z, slice: k === 'face', style: z.includes('plait') ? 'plait' : '' }); }
    return '';
  }
  function draw(key) {
    if (!data()) return '';
    const [k, id, n] = String(key).split('|');
    if (her()) return drawHer(k, id, n);
    if (k === 'fit') { const o = outfit(id); return o ? WEAR.draw(man(), dressed(o, +n || 0)) : ''; }
    if (k === 'cut') { const g = garment(id); const p = g && list(g.pics)[+n]; return p ? WEAR.draw(man(), layers(p.layers), { view: viewOf(p.view), shadow: false }) : ''; }
    if (k === 'waist') { const w = data().clothes.build.waist; return WEAR.draw(man(), layers(w.layers), { view: viewOf(w.view), shadow: false, slice: true, over: '<path d="M62 206H178M62 197v18M178 197v18" fill="none" stroke="#161A30" stroke-opacity=".5" stroke-width="5" stroke-linecap="round"/><path d="M62 206H178M62 197v18M178 197v18" fill="none" stroke="#FFC21A" stroke-width="2.600" stroke-linecap="round"/>' }); }
    if (k === 'zone' || k === 'row') {
      const z = String(id).split('-'); const face = z.length === 1 && !['hands', 'elbows'].includes(z[0]);
      if (k === 'row' && !face) return WEAR.draw(man({ glasses: false }), [{ p: 'bare', c: '#22335A' }, { p: 'shorts', c: '#22335A' }], { view: z.includes('legs') ? [2, 4, 236, 314] : [40, 6, 160, 213], mark: z, shadow: false });
      return face ? WEAR.draw(man({ glasses: false }), [{ p: 'tee', c: '#22335A' }], { view: 'face', mark: z, shadow: false, slice: true }) : WEAR.draw(man({ glasses: false }), [{ p: 'bare', c: '#22335A' }, { p: 'shorts', c: '#22335A' }], { mark: z });
    }
    return '';
  }

  /* ================= clothes ================= */
  const GROUNDS = ['haldi', 'cotton', 'sky', 'rose'];
  function viewClothes(d) {
    const c = d.clothes; const b = c.build; const fc = firstCut(); const m = c.metal; const line = (k, t) => (c.lines && c.lines[k]) || t;
    return html`<div class="lookbook" role="group" aria-label="Outfits">${list(c.outfits).map((o) => {
      const n = altOf(o);
      return html`<button type="button" class="look" data-ground="${GROUNDS.includes(o.bg) ? o.bg : 'haldi'}" data-act="openOutfit" data-id="${o.id}" data-key="look-${o.id}"><span class="look-h"><b>${o.name}</b><span>${o.line}</span></span>${art(`fit|${o.id}|${n}`)}</button>`;
    })}</div>
    <h2 class="sec-h"><span>${b.heading || 'What suits your build'}</span></h2>
    <section class="group build">
      <div class="build-pics">${tryOn(okHex(b.tee), html`${pic(b.over, 'over')}${list(b.marks).map(mark)}`)}<div class="build-w">${art('waist')}${b.waist && b.waist.mark ? mark(b.waist.mark) : ''}${b.waist ? list(b.waist.marks).map(mark) : ''}</div></div>
      <div class="pad stack"><p class="lead">${b.title}</p><p class="small muted">${b.text}</p>
      <ol class="rules">${list(b.rules).map(([h, t], i) => html`<li><b class="n">${i + 1}</b><span><b>${h}</b><span class="small muted">${t}</span></span></li>`)}</ol></div>
    </section>
    <h2 class="sec-h"><span>Your colours</span><button type="button" class="btn-link" data-act="openColour" data-i="0">Try them on</button></h2>
    <div class="group pad">${swatches(c.colours.wear, 0, 'openColour', -1)}</div>
    <div class="tiles mt12">
      <button type="button" class="tile${her() ? ' wide' : ''}" data-act="openGarment" data-id="${fc}">${her() ? duel(list(garment(fc) && garment(fc).pics), (x, i) => art(`cut|${fc}|${i}`)) : html`<span class="tile-p trio">${[0, 1, 2].map((n) => art(`cut|${fc}|${n}`))}</span>`}<span class="tile-t"><b>How each piece fits</b><span>${line('garments', 'Tees, shirts, trousers, suits')}</span></span></button>
      ${m ? html`<button type="button" class="tile" data-act="openGarment" data-id="${m.id}">${duel(list(m.pics), (x) => pic(x.photo, 'fill', '', x.pos), ' hi')}<span class="tile-t"><b>${m.title}</b><span>${m.text}</span></span></button>` : ''}
      <button type="button" class="tile" data-act="openSizes"><span class="tile-p">${tape()}</span><span class="tile-t"><b>Sizes and shopping</b><span>${line('sizes', 'What to buy now, and later')}</span></span></button>
    </div>`;
  }
  // One card, two pictures: the first that suits you next to the first that does not.
  const duel = (pics, show, cls) => html`<span class="tile-p pair${cls || ''}">${[pics.findIndex((x) => x.ok), pics.findIndex((x) => !x.ok)].filter((i) => i >= 0).map((i) => html`<span class="${pics[i].ok ? 'ok' : ''}">${show(pics[i], i)}<b>${icon(pics[i].ok ? 'check' : 'close')}${pics[i].label}</b></span>`)}</span>`;
  // A tape measure, drawn: the picture for the sizes card.
  const tape = () => raw('<svg class="tape" viewBox="0 0 160 110" aria-hidden="true"><path d="M58 88H150V62H96" fill="none" stroke="#C98F00" stroke-width="0"/><path d="M56 62h96v26H56z" fill="#F4BE45"/><path d="M56 62h96v5H56z" fill="#FFD77A"/><path d="M68 88V77M80 88V73M92 88V77M104 88V73M116 88V77M128 88V73M140 88V77" stroke="#161A30" stroke-width="2.500" stroke-linecap="round"/><path d="M150 58h5v34h-5z" fill="#6B7190"/><circle cx="50" cy="55" r="37" fill="#2D3E9A"/><path d="M50 18a37 37 0 0 1 0 74c12-6 20-20 20-37s-8-31-20-37z" fill="#22307C"/><circle cx="50" cy="55" r="22" fill="#F6F1E7"/><circle cx="50" cy="55" r="8" fill="#B4412E"/></svg>');
  const swatches = (cols, from, act, on) => html`<div class="sws">${list(cols).map(([name, c], i) => html`<button type="button" class="sw" data-act="${act}" data-i="${from + i}"${on === -1 ? '' : raw(` aria-pressed="${on === from + i ? 'true' : 'false'}"`)}><i style="background:${okHex(c)}"></i>${name}</button>`)}</div>`;
  /* Trying a colour needs no pixel work: the colour lies at the back, the folds of the cloth are multiplied over it, and the
     photo with the shirt cut out goes on top. Light cloth gets softer folds, or it looks grey. */
  function tryOn(colour, on, crop) {
    const l = WEAR.lum(colour); const folds = l > 0.6 ? 0.62 : l > 0.35 ? 0.85 : 1;
    const p = (data().photos || {}).tryHole || {}; const mk = more().makeup;
    // `crop` shows a part of the photo, [x, y, width, height] in percent of it
    const c = crop && list(crop).every(Number.isFinite) && crop.length === 4 ? crop : [0, 0, 100, 100];
    return html`<div class="try${crop ? ' crop' : ''}" style="--c:${colour};--f:${folds};--ar:${((+p.w || 800) * c[2] / ((+p.h || 916) * c[3])).toFixed(4)};--par:${((+p.w || 800) / (+p.h || 916)).toFixed(4)};--w:${(1e4 / c[2]).toFixed(2)}%;--h:${(1e4 / c[3]).toFixed(2)}%;--x:${(-1e2 * c[0] / c[2]).toFixed(2)}%;--y:${(-1e2 * c[1] / c[3]).toFixed(2)}%"><div class="try-in">${pic('tryFolds', 'folds')}${pic('tryHole', 'hole', 'Your photo in this colour')}${mk ? [tint('cheeks', mk), tint('lips', mk)] : ''}</div>${on || ''}</div>`;
  }
  // Lip and cheek colour on the photo: one soft patch each. Its grey is the light on the skin, its alpha is the shape.
  const PAINT = { lips: ['tryLips', 0.7], cheeks: ['tryCheeks', 0.3] };
  const paintAt = (k, mk) => { const all = list(mk[k]); return all[clamp(U.looks[k] || 0, 0, Math.max(0, all.length - 1))] || []; };
  function tint(k, mk) {
    const c = paintAt(k, mk)[1]; const u = picUrl(PAINT[k][0]); const z = (mk.zones || {})[k];
    return c && u && Array.isArray(z) && z.length === 4 && z.every(Number.isFinite) ? html`<i class="tint" style="left:${z[0]}%;top:${z[1]}%;width:${z[2]}%;height:${z[3]}%;opacity:${PAINT[k][1]};--t:${okHex(c)};--m:url('${u}')"></i>` : '';
  }
  const colourAt = (i) => { const c = data().clothes.colours; const all = list(c.wear).concat(list(c.skip)); const hit = all[i]; return hit ? { name: hit[0], c: okHex(hit[1]), why: hit[2], ok: i < list(c.wear).length } : { name: 'Your own pick', c: okHex(U.looks.any, '#7A3B8F'), why: c.any, own: true }; };
  function colourSheet() {
    const c = data().clothes.colours; const i = U.looks.colour; const now = colourAt(i);
    return html`<div class="try-top">${tryOn(now.c)}</div>
    <div class="try-say" aria-live="polite"><div class="spread"><p class="lead">${now.name}</p>${now.own ? '' : html`<span class="tag ${now.ok ? 'good' : 'warn'}">${now.ok ? 'Wear it' : 'Skip it'}</span>`}</div><p class="small muted">${now.why}</p></div>
    <h4 class="sub-h">Wear these</h4>
    <div class="group pad">${swatches(c.wear, 0, 'colour', i)}</div>
    <h4 class="sub-h">Skip these</h4>
    <div class="group pad stack">${swatches(c.skip, list(c.wear).length, 'colour', i)}</div>
    <div class="group"><label class="row"><input type="color" class="anyc" value="${okHex(U.looks.any, '#7A3B8F')}" data-input="anyColour" aria-label="Any other colour"><span class="grow"><span class="title">Try any other colour</span><span class="meta">Pick the colour of a shirt you are looking at</span></span></label></div>
    ${c.note ? html`<p class="small muted px4">${c.note}</p>` : ''}`;
  }
  function outfitSheet(sh) {
    const o = outfit(sh.id);
    if (!o) return html`<div class="group empty">This outfit isn't in your plan any more.</div>`;
    const n = altOf(o); const alts = list(o.alts); const a = alts[n] || {}; const ls = dressed(o, n);
    return html`<div class="fit-stage" data-ground="${GROUNDS.includes(o.bg) ? o.bg : 'haldi'}">${art(`fit|${o.id}|${n}`, her() ? 'w' : '')}
      ${a.tag ? html`<span class="tag fit-tag">${a.tag}</span>` : ''}</div>
    ${alts.length > 1 ? html`<div class="chips fit-alts" role="group" aria-label="Colours">${alts.map((x, i) => html`<button type="button" class="chip" data-act="outfitAlt" data-id="${o.id}" data-i="${i}" aria-pressed="${i === n ? 'true' : 'false'}"><span class="duo">${Object.entries(x.c || {}).sort((p, q) => q[0] - p[0]).map(([, c]) => okHex(c)).filter((c, k, all) => all.indexOf(c) === k).slice(0, 2).map((c) => html`<i style="background:${c}"></i>`)}</span>${x.name}</button>`)}</div>` : ''}
    <p class="px4">${o.why}</p>
    <h4 class="sub-h">What to wear</h4>
    <div class="group">${list(o.pieces).map((p) => html`<div class="row"><i class="cdot" style="background:${okHex((ls[p.layer] || {}).c)}"></i><span class="grow"><span class="title">${p.name}${p.own ? html` <span class="tag good">You have it</span>` : ''}</span><span class="meta">${p.text}</span></span></div>`)}</div>
    <div class="group"><button type="button" class="row" data-act="openGarment" data-id="${firstCut()}"><span class="grow"><span class="title">How each piece should fit</span></span>${icon('right')}</button><button type="button" class="row" data-act="openSizes"><span class="grow"><span class="title">Sizes and shopping</span></span>${icon('right')}</button></div>`;
  }
  function garmentSheet() {
    const all = list(data().clothes.garments); const g = garment(U.looks.garment) || all[0];
    if (!g) return '';
    const pics = list(g.pics);
    return html`<div class="chips" role="group" aria-label="Clothes">${all.map((x) => html`<button type="button" class="chip" data-act="garment" data-id="${x.id}" aria-pressed="${x === g ? 'true' : 'false'}">${x.name}</button>`)}</div>
    <div class="cuts n${pics.length}" data-key="cuts-${g.id}">${pics.map((p, i) => html`<figure class="cut${p.ok ? ' ok' : ''}${p.neck ? ' neck' : ''}">${p.photo ? pic(p.photo, 'cut-ph', p.label, p.pos) : art(`cut|${g.id}|${i}`)}<figcaption>${p.ok ? icon('check') : icon('close')}${p.label}</figcaption></figure>`)}</div>
    <h4 class="sub-h">Look for</h4>
    <div class="group pad"><ul class="yn yes">${list(g.yes).map((t) => html`<li>${icon('check')}<span>${t}</span></li>`)}</ul></div>
    <h4 class="sub-h">Skip</h4>
    <div class="group pad"><ul class="yn no">${list(g.no).map((t) => html`<li>${icon('close')}<span>${t}</span></li>`)}</ul></div>`;
  }
  function sizesSheet() {
    const z = data().clothes.sizes; const m = mine().sizes || {};
    const waist = num(m.waist); const chest = num(m.chest);
    const out = [waist ? ['Trousers and jeans', `${Math.round(waist)} cm, or ${Math.round(waist / 2.54)} inch`, 'Go by the tape, not by the size you used to buy.'] : null, chest ? ['Tees and shirts', `About ${Math.round(chest + (z.ease || 12))} cm around the chest`, 'That is the size of the shirt itself. Shops list it as garment chest.'] : null, num(m.leg) ? ['Leg length', `${Math.round(num(m.leg))} cm, or ${Math.round(num(m.leg) / 2.54)} inch`, 'The L number on jeans.'] : null, num(m.neck) ? ['Shirt collar', `${Math.round(num(m.neck))} cm`, ''] : null].filter(Boolean);
    return html`<div class="group">${list(z.fields).map(([k, name, how]) => html`<label class="row size"><span class="grow"><span class="title">${name}</span><span class="meta">${how}</span></span><span class="size-in"><input type="text" inputmode="decimal" autocomplete="off" id="size-${k}" value="${m[k] || ''}" placeholder="–" data-change="size" data-k="${k}" aria-label="${name} in centimetres"><small>cm</small></span></label>`)}</div>
    <p class="small muted px4">${z.scan}</p>
    ${out.length ? html`<h4 class="sub-h">In the shop, ask for</h4><div class="group">${out.map(([a, b, t]) => html`<div class="row"><span class="grow"><span class="title">${a}</span>${t ? html`<span class="meta">${t}</span>` : ''}</span><b class="right num">${b}</b></div>`)}</div>` : ''}
    <h4 class="sub-h">Buy now</h4>
    <div class="group">${list(z.now).map(([a, t]) => html`<div class="row"><span class="grow"><span class="title">${a}</span><span class="meta">${t}</span></span></div>`)}</div>
    <p class="small muted px4">${z.nowNote}</p>
    ${!list(z.later).length ? '' : html`<h4 class="sub-h">Buy later</h4>
    <div class="group">${list(z.later).map(([a, t]) => html`<div class="row"><span class="grow"><span class="title">${a}</span><span class="meta">${t}</span></span></div>`)}</div>
    <p class="small muted px4">${z.laterNote}</p>`}
    ${list(z.tips).length ? html`<h4 class="sub-h">In the shop</h4>${facts(z.tips)}` : ''}
    ${list(z.shops).length ? html`<h4 class="sub-h">Where</h4><div class="group">${z.shops.map(([a, t, u]) => html`<a class="row" href="${webUrl(u)}" target="_blank" rel="noopener"><span class="grow"><span class="title">${a}</span><span class="meta">${t}</span></span>${icon('out')}</a>`)}</div>` : ''}`;
  }
  const webUrl = (u) => (/^https:\/\//.test(u || '') ? u : '#');

  /* ================= skin care =================
     A care day starts in the afternoon and ends the next afternoon, so a late night still counts as the same day. Each tick is saved
     in the log under that day: care['part.step'] = when. Everything else (what is due, the first week, twice a week) is
     worked out from those ticks. */
  const care = () => (data() && data().care) || null;
  const startHour = () => clamp(num((care() || {}).start) || 0, 0, 23);
  const careDate = () => { const n = new Date(); const t = ymd(n); return n.getHours() < startHour() ? addDays(t, -1) : t; };
  let CX = null; let CX_FOR = null;
  // For every step, the days it was ticked, in order. Rebuilt only when the log changes.
  function careIx() {
    if (CX && CX_FOR === S.days) return CX;
    CX = new Map(); CX_FOR = S.days;
    for (const d of Object.keys(S.days).sort()) for (const k of Object.keys((S.days[d] && S.days[d].care) || {})) { if (!CX.has(k)) CX.set(k, []); CX.get(k).push(d); }
    return CX;
  }
  const cap = (t) => String(t || '').charAt(0).toUpperCase() + String(t || '').slice(1);
  const findStep = (part, id) => { const p = list(care().parts).find((x) => x.id === part); return [p, p && list(p.steps).find((x) => x.id === id)]; };
  // A step can count the day's workout as done: a gym session or a walk in the log ticks it by itself.
  const byLog = (st, date) => st.auto === 'workout' && !!dayMark(date);
  const did = (date, part, st) => ticked(date, keyFor(part, st)) || byLog(st, date);
  const says = (st, date) => (st.says && st.says[dowKey(date)]) || st.how;
  const ticked = (date, key) => !!(S.days[date] && S.days[date].care && S.days[date].care[key]);
  const keyFor = (part, st) => `${part.id}.${st.id}`;

  /* ---------- which day a step is for ----------
     Most steps are for every day. A step can name its weekdays (`on`), come in kinds that each have their own days, picture and
     words (which shampoo, the gym or a walk), go along with another step (`follow`: hair serum on wash days) or stay off its
     days (`apart`). Days you move in "Your week" are saved with the ticks, in profile.looks.days, never in the plan. */
  const kindsOf = (st) => list(st.kinds).filter((k) => k && k.id);
  const daysFor = (part, st, k) => { const own = ((mine().days || {})[keyFor(part, st)] || {})[k ? k.id : 'on']; return Array.isArray(own) ? own : list(k ? k.days : st.on); };
  function weekOf(part, st, deep) { // the weekdays of a step, or null for every day
    const to = !deep && (st.follow || st.apart) ? findStep(...String(st.follow || st.apart).split('.')) : [];
    if (to[1]) { const w = weekOf(to[0], to[1], true); return st.follow ? w : DOW_ORDER.filter((d) => !list(w).includes(d)); }
    if (kindsOf(st).length) return [].concat(...kindsOf(st).map((k) => daysFor(part, st, k)));
    return list(st.on).length ? daysFor(part, st) : null;
  }
  const kindOn = (part, st, date) => kindsOf(st).find((k) => daysFor(part, st, k).includes(dowKey(date)));
  // The step as it is on that day. What the log says comes first; on a day with none of its kinds it is the next one coming up.
  function as(part, st, date) {
    const all = kindsOf(st);
    if (!all.length) return st;
    let k = st.auto === 'workout' && all.find((x) => x.id === dayMark(date));
    for (let i = 0; i < 7 && !k; i++) k = kindOn(part, st, addDays(date, i));
    k = k || all[0];
    return Object.assign({}, st, k, { id: st.id, kind: k.id, says: null });
  }
  const gapOf = (st, first, date) => { const slow = st.every.slow; return (slow && first && daysBetween(first, date) >= +slow.days ? +slow.gap : +st.every.gap) || 3; };
  const waitsFor = (st, date) => { const since = st.once && (mine().todo || {})[st.once.todo]; return !!st.once && (!since || (isYmd(since) && date < addDays(since, -1))); };
  // Is this step for today? { due } or { wait: why it is not }.
  function stepState(part, st, date) {
    const key = keyFor(part, st);
    if (did(date, part, st)) return { due: true };
    if (waitsFor(st, date)) return { wait: st.once.wait, once: st.once };
    if (st.needs && !ticked(date, st.needs)) return { wait: st.needsWait || 'only when you need it' };
    const on = weekOf(part, st);
    if (on && !(st.follow && ticked(date, st.follow)) && (!on.includes(dowKey(date)) || (st.apart && ticked(date, st.apart)))) {
      let next = addDays(date, 1);
      for (let i = 0; i < 6 && !on.includes(dowKey(next)); i++) next = addDays(next, 1);
      return { wait: on.length ? `next ${fmtDate(next)}` : 'no day chosen' };
    }
    if (st.after) {
      const first = (careIx().get(st.after.step) || [])[0];
      const from = first ? addDays(first, +st.after.days || 7) : '';
      if (!first || date < from) return { wait: from ? `from ${fmtDate(from)}` : st.after.wait || 'from a week after your first night of it' };
    }
    if (st.unless && ticked(date, st.unless)) return { wait: 'not right after a trim' };
    if (st.every) {
      const past = (careIx().get(key) || []).filter((d) => d < date);
      if (past.length) {
        const next = addDays(past[past.length - 1], gapOf(st, past[0], date));
        if (date < next) return { wait: `next ${fmtDate(next)}` };
      }
    }
    return { due: true };
  }
  // The same for any day of the week on screen. In the days to come, "every second night" is counted on from the last time.
  function onDay(part, st, date) {
    const t = careDate();
    if (date <= t || !st.every) return stepState(part, st, date).due === true;
    if (waitsFor(st, t)) return false;
    const on = weekOf(part, st); const past = careIx().get(keyFor(part, st)) || [];
    let first = past[0] || ''; let last = past[past.length - 1] || ''; let due = false;
    for (let d = t; d <= date; d = addDays(d, 1)) {
      due = (!on || on.includes(dowKey(d))) && (!last || d === last || d >= addDays(last, gapOf(st, first, d)));
      if (due) { last = d; first = first || d; }
    }
    return due;
  }
  const dueSteps = (part, date) => list(part.steps).filter((s) => stepState(part, s, date).due);
  // A part is done once every step is, apart from the ones you only need now and then.
  const partDone = (part, date) => { const s = dueSteps(part, date); const must = s.filter((x) => !x.optional); return s.length > 0 && (must.length ? must : s).every((x) => did(date, part, x)); };
  const partIndex = (p) => list(care().parts).indexOf(p);
  const nextPart = (p) => { const ps = list(care().parts); return ps[(partIndex(p) + 1) % ps.length]; };
  // The part of the day you are up to. Two parts can start at the same hour (shower, dry off): then it is the first one not finished.
  function partNow() {
    const n = new Date(); const rel = (h) => (h - startHour() + 24) % 24; const t = rel(n.getHours() + n.getMinutes() / 60);
    const ps = list(care().parts); const from = Math.max(...ps.map((p) => rel(+p.from)).filter((h) => h <= t), 0);
    const same = ps.filter((p) => rel(+p.from) === from); const date = careDate();
    return same.find((p) => !partDone(p, date)) || same[same.length - 1] || ps[0];
  }
  const partShown = () => list(care().parts).find((p) => p.id === U.looks.part) || partNow();
  // How much of a day's routine was done, from 0 to 1. Steps that only count when you go out are left aside.
  function dayShare(date) {
    let due = 0; let done = 0;
    for (const p of list(care().parts)) for (const s of dueSteps(p, date)) if (!s.optional) { due++; if (did(date, p, s)) done++; }
    return due ? done / due : 0;
  }
  // What you have: ticked here, or already ticked when the plan was made.
  const isBought = (k) => { const b = mine().bought || {}; return k in b ? !!b[k] : list(care().have).includes(k); };
  const toBuy = () => list(care().buy).filter(([k]) => !isBought(k));

  const shortAt = (x) => String(x.at || '').split(' to ')[0];
  const stops = () => { const p = partShown(); const date = careDate(); return html`<div class="stops" role="group" aria-label="Parts of your day">${list(care().parts).map((x) => html`<button type="button" class="stop" data-act="carePart" data-id="${x.id}" aria-pressed="${x === p ? 'true' : 'false'}" data-done="${partDone(x, date) ? 1 : 0}"><span class="stop-p">${pic(x.pic)}<i>${icon('check')}</i></span><span>${x.short || x.name}</span><small>${shortAt(x)}</small></button>`)}</div>`; };
  const startBtn = (p, date) => { const due = dueSteps(p, date); const open = due.filter((s) => !did(date, p, s)); return open.some((s) => !s.optional) ? html`<div class="actions"><button type="button" class="btn primary" data-act="openStep" data-part="${p.id}" data-id="${open[0].id}">${open.length < due.length ? 'Carry on' : 'Start'}, step by step</button></div>` : ''; };
  const backToNow = (p) => (p === partNow() ? '' : html` · <button type="button" class="btn-link on-hero" data-act="carePart" data-id="">Back to now</button>`);
  const doneLine = () => html`<span class="ok-line">${icon('check')}Done</span> · `;
  // The steps of one part, what is not for today, and the way to the next part.
  function careBody(p, date) {
    const due = dueSteps(p, date); const nx = nextPart(p);
    const waits = list(p.steps).map((s) => [s, stepState(p, s, date)]).filter(([, x]) => !x.due);
    const gate = (waits.find(([, x]) => x.once && x.once.ask) || [])[1];
    return html`<div class="session-body care-body">
        ${due.map((s, i) => stepRow(p, s, date, i + 1))}
        ${list(p.tips).map(([pn, t, w]) => html`<div class="care-tip">${pic(pn, 'care-pic sm')}<span><b>${t}</b><span class="small muted">${w}</span></span></div>`)}
        ${waits.length ? html`<h4 class="sub-h care-h">Not ${lowFirst(p.when || 'today')}</h4>${waits.map(([s, x]) => offRow(p, s, x, date))}` : ''}
        ${gate ? html`<div class="care-gate"><span class="grow">${gate.once.ask}</span><button type="button" class="btn sm soft" data-act="todoTick" data-id="${gate.once.todo}">${gate.once.yes}</button></div>` : ''}
        <button type="button" class="btn block care-next" data-act="carePart" data-id="${nx.id}" data-top="1">Next: ${nx.name.toLowerCase()}, ${shortAt(nx)}${icon('right')}</button>
      </div>`;
  }
  /* A plan can say which part matters most (`care.main`, the night for example). That part stays on top all day as the one dark
     card: small, with tonight's steps as pictures, until its time comes or you tap it. Then it is the whole list. */
  const mainPart = () => list(care().parts).find((p) => p.id === care().main) || null;
  // One moon a day for this week: full when every step of that night was done.
  function nights(m, date) {
    const mon = mondayOf(date); const days = DOW_ORDER.map((k, i) => [k, addDays(mon, i)]); const full = days.map(([, d]) => d <= date && partDone(m, d)); const n = full.filter(Boolean).length;
    return html`<div class="nights" role="img" aria-label="${plural(n, 'night')} done this week"><div class="nights-r">${days.map(([k, d], i) => html`<span class="${full[i] ? 'on' : ''}" data-today="${d === date ? 1 : 0}">${icon('moon')}<b>${DOW_SHORT[k].slice(0, 1)}</b></span>`)}</div><span class="nights-n">${n ? `${plural(n, 'night')} this week` : 'Your nights this week'}</span></div>`;
  }
  const extras = (m, date) => dueSteps(m, date).filter((s) => (s.row || s.every || s.needs) && !did(date, m, s)).map((s) => s.label || s.short || s.name);
  function mainLine(m, date) {
    const n = dueSteps(m, date).length; const x = extras(m, date).map((t) => (/^[A-Z][a-z]+$/.test(t) ? t : lowFirst(t)));
    return `${plural(n, 'step')}${m.minutes ? `, about ${m.minutes} minutes` : ''}${x.length ? `. ${m.when || 'Now'}: ${x.join(' and ')}` : ''}`;
  }
  function mainCard(m, date) {
    const due = dueSteps(m, date); const done = partDone(m, date);
    return html`<section class="session care night" aria-labelledby="main-h" data-key="main-card">
      <span class="night-p" aria-hidden="true">${pic(m.pic)}</span>
      <h2 id="main-h">${m.name}</h2>
      <p class="focus">${m.when ? `${m.when}, about ${m.at}` : `About ${m.at}`}</p>
      <p class="meta">${done ? doneLine() : ''}${mainLine(m, date)}</p>
      <div class="nsteps" role="group" aria-label="${m.name}, the steps">${due.map((st, i) => { const s = as(m, st, date); const on = did(date, m, st); return html`<button type="button" class="nstep" data-act="openStep" data-part="${m.id}" data-id="${st.id}" data-key="ns-${st.id}" data-done="${on ? 1 : 0}" aria-label="${i + 1}. ${s.name}${on ? ', done' : ''}">${spot(s, on ? icon('check') : i + 1)}<span>${s.short || s.name}</span></button>`; })}</div>
      ${due.length ? html`<button type="button" class="btn block night-go" data-act="carePart" data-id="${m.id}" data-top="1">${done ? 'See the steps' : `See ${m.when ? 'tonight’s' : 'the'} steps`}</button>` : ''}
      ${nights(m, date)}
    </section>`;
  }
  function viewCare(d) {
    const c = d.care; const date = careDate(); const p = partShown(); const m = mainPart(); const done = partDone(p, date);
    const left = toBuy(); const cost = left.reduce((a, b) => a + (+b[4] || 0), 0);
    const day = !!m && p !== m; // another part is on: it gets the light card, below the main one
    return html`${day ? mainCard(m, date) : ''}<section class="session care${day ? ' day' : m ? ' night' : ''}" aria-labelledby="care-h" data-key="${day ? 'day-card' : 'care-main'}">
      ${m && !day ? html`<span class="night-p" aria-hidden="true">${pic(p.pic)}</span>` : ''}
      <h2 id="care-h">${p.name}</h2>
      <p class="focus">About ${p.at}${backToNow(p)}</p>
      <p class="meta">${done ? doneLine() : ''}${m && !day ? mainLine(m, date) : p.line}</p>
      ${m && !day ? nights(m, date) : ''}
      ${stops()}
      ${startBtn(p, date)}
      ${careBody(p, date)}
    </section>
    ${m ? alsoToday(date) : ''}
    ${weekCard(date)}
    <div class="tiles mt16">
      <button type="button" class="tile" data-act="openFace" data-i="0"><span class="tile-p">${pic(c.map.views.front.photo, 'fill', '', '50% 60%')}${faceDots('front', true)}</span><span class="tile-t"><b>${c.map.title || 'Your skin, up close'}</b><span>${plural(list(c.map.spots).length, 'spot')}, and what to do</span></span></button>
      ${c.body ? html`<button type="button" class="tile" data-act="openBody"><span class="tile-p">${pic(c.body.tile, 'fill', '', c.body.tilePos)}</span><span class="tile-t"><b>${c.body.title}</b><span>${c.body.line}</span></span></button>` : ''}
      <button type="button" class="tile${c.body ? ' wide' : ''}" data-act="openProducts"><span class="tile-p shelf">${(left.length ? left : list(c.buy)).slice(0, c.body ? 7 : 4).map((b) => pic(b[1]))}</span><span class="tile-t"><b>Your products</b><span>${left.length ? `${left.length} to buy, $${cost.toFixed(2)}` : 'You have everything'}</span></span></button>
    </div>
    <div class="group mt12">
      <button type="button" class="row" data-act="openCareInfo" data-k="time"><span class="grow"><span class="title">What changes, and when</span></span>${icon('right')}</button>
      <button type="button" class="row" data-act="openCareInfo" data-k="stop"><span class="grow"><span class="title">${c.stop.title}</span></span>${icon('right')}</button>
      ${list(d.sources).length ? html`<button type="button" class="row" data-act="openCareInfo" data-k="src"><span class="grow"><span class="title">Where the facts come from</span></span>${icon('right')}</button>` : ''}
    </div>
    ${c.note ? html`<p class="foot-note">${c.note}</p>` : ''}`;
  }
  // The rest of the day in two lines: what to eat next, and the gym or a walk. Each opens its own tab.
  function alsoToday(date) {
    const t = today(); const w = (S.days[t] || {}).workout; const pd = dayPlan(t); const gym = trainWeek(); const nx = pd && pd.off && pd.next && suggestedDay(t);
    const name = (w && w.title) || (pd && pd.title); const mark = dayMark(t);
    const line = mark ? 'Done' : nx && nx.title ? `Next gym day: ${fmtDate(pd.next, { weekday: 'long' })}, ${nx.title}` : pd && pd.kind === 'gym' ? [pd.durationMin ? `About ${pd.durationMin} min` : '', partnerOf() ? `with ${partnerOf().name}` : ''].filter(Boolean).join(', ') : '';
    const tp = gym && ((kindsOf(allSteps().find((s) => s.auto === 'workout') || {}).find((k) => k.id === (mark || (pd && pd.kind === 'gym' ? 'gym' : 'walk')))) || {}).pic;
    return html`<h2 class="sec-h"><span>Also today</span></h2><div class="group also">${FOOD.nextRow()}${name ? html`<button type="button" class="row" data-act="goTraining">${tp ? pic(tp, 'care-pic') : ''}<span class="grow"><span class="title">${name}</span><span class="meta">${mark ? html`<span class="ok-line">${icon('check')}Done</span>` : line}</span></span>${icon('right')}</button>` : ''}</div>`;
  }
  const allSteps = () => [].concat(...list(care().parts).map((p) => list(p.steps)));
  const placeOf = (s) => (/^[a-z-]+$/.test(s.zone || '') && s.zone !== 'none' ? s.zone : '');
  // Where it goes, in yellow, with the product on its corner. A step without a place shows its own drawing.
  function spot(s, n) {
    const z = placeOf(s);
    return html`<span class="spot">${z ? html`${placeName(z) ? pic(placeName(z), 'spot-s') : art(`row|${z}`)}${s.pic ? pic(s.pic, 'spot-p') : ''}` : s.scene ? pic(s.scene, 'spot-s', '', s.scenePos) : pic(s.pic, 'spot-i')}<i>${n}</i></span>`;
  }
  function stepRow(p, st, date, n) {
    const on = did(date, p, st); const s = as(p, st, date);
    return html`<div class="care-row${on ? ' on' : ''}" data-key="cr-${p.id}-${st.id}"><button type="button" class="care-main" data-act="openStep" data-part="${p.id}" data-id="${st.id}">${spot(s, n)}<span class="grow"><b>${s.name}</b><span class="small muted">${says(s, date)}</span></span></button><button type="button" class="check" data-act="careTick" data-part="${p.id}" data-id="${st.id}" aria-pressed="${on ? 'true' : 'false'}" aria-label="${s.name}, done">${icon('check')}</button></div>`;
  }
  // A step that is not for today: small, with the reason. Tap it to read it, or to do it today all the same.
  function offRow(p, st, x, date) {
    const s = as(p, st, date);
    return html`<button type="button" class="care-off" data-act="openStep" data-part="${p.id}" data-id="${st.id}" data-key="co-${p.id}-${st.id}">${pic(s.pic, 'care-pic sm')}<span class="grow"><b>${cap(st.label || s.name)}</b><span class="small muted">${cap(x.wait)}</span></span>${icon('right')}</button>`;
  }

  /* ---------- your week ----------
     One line for everything that is not daily, one column a day. Under each day's name a ring shows how much of the routine was done. */
  function weekRows() {
    const rows = [];
    for (const p of list(care().parts)) for (const s of list(p.steps)) {
      if (kindsOf(s).length) for (const k of kindsOf(s)) rows.push([p, s, k]);
      else if (s.row || s.every) rows.push([p, s, null]);
    }
    return rows;
  }
  const canMove = ([, s, k]) => (k ? Array.isArray(k.days) : !!s.row && !s.every && list(s.on).length > 0);
  const nameOf = ([, s, k]) => (k && k.row) || s.row || cap(s.label || s.name);
  const sideBySide = (days) => DOW_ORDER.some((d, i) => days.includes(d) && days.includes(DOW_ORDER[(i + 1) % 7]));
  function weekCard(date) {
    const w = care().week || {}; const rows = weekRows(); const move = rows.some(canMove); const edit = move && !!U.looks.edit;
    const waits = (row) => waitsFor(row[1], date); const live = rows.filter(edit ? canMove : (r) => !waits(r)); const later = edit ? [] : rows.filter(waits); // while you change days, only what can move
    const known = (p, s, x) => x >= date || !s.every || ((careIx().get(keyFor(p, s)) || [])[0] || '~') <= x; // "every second night" has no days before the first one
    const mon = mondayOf(date); const days = DOW_ORDER.map((k, i) => [k, addDays(mon, i)]);
    const head = html`<div class="wk-r wk-h"><span></span>${days.map(([k, x]) => { const f = x > date ? 0 : dayShare(x); return html`<span class="wk-c" data-today="${x === date ? 1 : 0}"><b>${DOW_SHORT[k]}</b><span class="k ring${f >= 1 ? ' full' : ''}" style="--f:${f.toFixed(2)}" role="img" aria-label="${DOW_SHORT[k]}: ${Math.round(f * 100)}% of the routine done">${f >= 1 ? icon('check') : ''}</span></span>`; })}</div>`;
    const cell = (row, [dow, x]) => {
      const [p, s, k] = row; const pn = (k && k.pic) || s.pic; const tdy = x === date ? 1 : 0;
      if (edit) { const on = daysFor(p, s, k).includes(dow); return html`<button type="button" class="wk-c" data-act="weekDay" data-part="${p.id}" data-id="${s.id}" data-k="${k ? k.id : ''}" data-d="${dow}" data-today="${tdy}" aria-pressed="${on ? 'true' : 'false'}" aria-label="${nameOf(row)} on ${DOW_SHORT[dow]}">${on ? pic(pn) : ''}</button>`; }
      const was = did(x, p, s); const done = was && (!k || as(p, s, x).kind === k.id);
      const on = done || (!was && known(p, s, x) && (k ? kindOn(p, s, x) === k : onDay(p, s, x)));
      return html`<span class="wk-c${done ? ' done' : on && x < date ? ' past' : ''}" data-today="${tdy}">${on ? pic(pn) : ''}${done ? html`<i>${icon('check')}</i>` : ''}</span>`;
    };
    const close = edit ? rows.find((r) => r[2] && r[2].gap && sideBySide(daysFor(...r))) : null;
    const line = (row, i) => html`<div class="wk-r${i === live.length - 1 ? ' end' : ''}" data-key="wk-${row[0].id}-${row[1].id}-${row[2] ? row[2].id : ''}"><span class="wk-l">${nameOf(row)}</span>${days.map((x) => cell(row, x))}${row === close ? html`<div class="note warn wk-gap">${icon('info')}<div class="grow">${row[2].gap}</div></div>` : ''}</div>`;
    const wait = (row) => html`<div class="wk-r" data-key="wk-${row[0].id}-${row[1].id}-"><span class="wk-l">${nameOf(row)}</span><span class="wk-w">${cap(row[1].once.wait)}</span></div>`;
    return html`<h2 class="sec-h"><span>${rows.length ? w.title || 'Your week' : 'This week'}</span>${move ? html`<button type="button" class="btn-link" data-act="weekEdit" aria-pressed="${edit ? 'true' : 'false'}">${edit ? 'Done' : 'Change days'}</button>` : ''}</h2>
    ${edit ? html`<p class="small muted px4 wk-note">${w.note || 'Tap a day to move something.'}</p>` : ''}
    <section class="group wk${edit ? ' edit' : ''}" aria-label="Your week">${head}${live.map(line)}${later.map(wait)}</section>
    ${edit && Object.keys(mine().days || {}).length ? html`<button type="button" class="btn-link mt8" data-act="weekReset">Use the plan’s days</button>` : ''}`;
  }
  // The gym days of a plan that names them: { gym: [weekdays], walk: [weekdays] }, or null when the plan leaves the days open.
  function trainWeek() {
    if (!care()) return null;
    for (const p of list(care().parts)) for (const s of list(p.steps)) if (s.auto === 'workout' && kindsOf(s).length) { const o = { gym: [], walk: [] }; for (const k of kindsOf(s)) o[k.id] = daysFor(p, s, k); return o; }
    return null;
  }

  // Today's card: only the part you are up to, as pictures you tap when done.
  function todayCard() {
    const c = care();
    if (!c || !list(c.parts).length) return '';
    const date = careDate(); const p = partNow(); const steps = dueSteps(p, date); const done = partDone(p, date); const nx = nextPart(p);
    return html`<section class="group care-card mt12" data-key="care-card" aria-label="${c.label || 'Skin care'}">
      <button type="button" class="row" data-act="goCare"><span class="grow"><span class="title">${c.label || 'Skin care'}: ${p.name.toLowerCase()}</span><span class="meta">${done ? html`<span class="ok-line">${icon('check')}Done</span> · next: ${nx.name.toLowerCase()}, ${nx.at}` : `About ${p.at} · ${p.line.toLowerCase()}`}</span></span>${icon('right')}</button>
      <div class="care-dots${[3, 5, 6, 9].includes(steps.length) ? ' by3' : ''}">${steps.map((st) => { const on = did(date, p, st); const s = as(p, st, date); return html`<button type="button" class="care-dot" data-act="careTick" data-part="${p.id}" data-id="${s.id}" data-key="cd-${p.id}-${s.id}" aria-pressed="${on ? 'true' : 'false'}" aria-label="${s.name}">${pic(s.pic)}<i>${icon('check')}</i><span>${s.short || s.name}</span></button>`; })}</div>
    </section>`;
  }
  // On Progress: how much of the routine was done, one ring a day for four weeks.
  function progressCard() {
    const c = care();
    const m = c && mainPart();
    if (!c || (!careIx().size && !m)) return '';
    const t = careDate(); const days = Array.from({ length: 28 }, (_, i) => addDays(t, i - 27));
    return html`${m ? nightsCard(m, days) : ''}${careIx().size ? ringsCard(c, days) : ''}`;
  }
  // The part that matters most, night by night: a full moon for every night it was finished.
  function nightsCard(m, days) {
    const full = days.map((d) => partDone(m, d)); const n = full.filter(Boolean).length; let run = 0;
    for (let i = days.length - (full[days.length - 1] ? 1 : 2); i >= 0 && full[i]; i--) run++;
    return html`<h2 class="sec-h"><span>${m.name}</span><span class="meta-r">Last 4 weeks</span></h2>
    <div class="group"><div class="pad stack"><div class="rings moons" role="img" aria-label="${plural(n, 'night')} finished out of 28">${days.map((d, i) => html`<span class="${full[i] ? 'on' : ''}" data-today="${i === days.length - 1 ? 1 : 0}">${icon('moon')}</span>`)}</div>
    <div class="spread tiny faint"><span>${fmtShort(days[0])}</span><span>${n ? `${plural(n, 'night')} finished${run > 1 ? `, ${run} in a row` : ''}` : 'Finish a night and its moon fills in'}</span><span>${m.when || 'Today'}</span></div></div>
    <button type="button" class="row" data-act="goCare"><span class="grow"><span class="title">Open your routine</span></span>${icon('right')}</button></div>`;
  }
  function ringsCard(c, days) {
    const share = days.map(dayShare);
    const n = share.filter((f) => f > 0).length; const full = share.filter((f) => f >= 1).length;
    return html`<h2 class="sec-h"><span>${c.label || 'Skin care'}</span><span class="meta-r">Last 4 weeks</span></h2>
    <div class="group"><div class="pad stack"><div class="rings" role="img" aria-label="${plural(full, 'full day')}, ${plural(n - full, 'day')} in part, out of 28">${share.map((f) => html`<span class="ring${f >= 1 ? ' full' : ''}" style="--f:${f.toFixed(2)}"></span>`)}</div>
    <div class="spread tiny faint"><span>${fmtShort(days[0])}</span><span>${plural(full, 'full day')} · ${n - full} in part</span><span>Today</span></div></div>
    ${mainPart() ? '' : html`<button type="button" class="row" data-act="goCare"><span class="grow"><span class="title">Open your routine</span></span>${icon('right')}</button>`}</div>`;
  }

  /* ---------- one step ----------
     Opened from the list it explains itself. "Done" ticks it and moves on, so the same screen walks you through the whole part. */
  const nextStep = (p, st, date) => { const all = dueSteps(p, date); return all.slice(all.indexOf(st) + 1).find((x) => !did(date, p, x)) || null; };
  function stepLine(p, st, date) { const all = dueSteps(p, date); const i = all.indexOf(st); return i < 0 ? p.name : `Step ${i + 1} of ${all.length}, ${p.name.toLowerCase()}`; }
  function goStep(p, st) { open('careStep', { part: p.id, id: st.id, sub: stepLine(p, st, careDate()) }); }
  function stepSheet(sh) {
    const [p, st] = findStep(sh.part, sh.id);
    if (!st) return '';
    const date = careDate(); const s = as(p, st, date); const z = placeOf(s); const x = stepState(p, st, date);
    const item = s.buy && list(care().buy).find((b) => b[0] === s.buy); const need = item && !isBought(s.buy);
    return html`<div data-key="st-${p.id}-${st.id}" class="stack">${z ? html`<div class="where${placeName(z) ? ' tall' : ''}">${pic(s.pic, 'where-p')}<span class="where-a">${icon('right')}</span>${place('zone', z, 'where-z')}</div>` : html`<div class="where one">${s.scene ? pic(s.scene, 'where-p scene') : pic(s.pic, 'where-p')}</div>`}
    ${x.due ? '' : html`<div class="note">${icon('info')}<div class="grow">Not ${lowFirst(p.when || 'today')}: ${x.wait}.${x.once ? ` ${x.once.ask}` : ''}</div></div>`}
    <div class="group pad stack"><p><b>${says(s, date)}</b></p>${s.more ? html`<p class="muted">${s.more}</p>` : ''}</div>
    ${list(s.moves).length ? html`<div class="group">${s.moves.map(([n, w]) => moveRow(n, w))}</div>` : ''}
    ${s.auto === 'workout' ? html`<div class="group"><button type="button" class="row" data-act="goToday">${icon('dumbbell')}<span class="grow"><span class="title">Open ${hasTab('today') ? 'Today' : 'Train'}</span><span class="meta">This step ticks itself when you finish a session or log a walk</span></span>${icon('right')}</button></div>` : ''}
    ${need ? html`<div class="group"><a class="row" href="${webUrl(item[5])}" target="_blank" rel="noopener">${pic(item[1], 'care-pic sm')}<span class="grow"><span class="title">Still to buy: ${item[2]}</span><span class="meta">$${(+item[4]).toFixed(2)}</span></span>${icon('out')}</a></div>` : ''}</div>`;
  }
  function stepFoot(sh) {
    const [p, st] = findStep(sh.part, sh.id);
    if (!st) return '';
    const date = careDate(); const on = did(date, p, st); const x = stepState(p, st, date); const nx = nextStep(p, st, date);
    const btn = (label, act, cls, go) => html`<button type="button" class="btn${cls}" data-act="${act}" data-part="${p.id}" data-id="${act === 'openStep' ? nx.id : st.id}"${go ? raw(' data-go="1"') : ''}>${label}</button>`;
    const on2 = nx ? btn(`Next: ${(as(p, nx, date).short || nx.name).toLowerCase()}`, 'openStep', ' primary') : html`<button type="button" class="btn primary" data-act="closeSheet">Close</button>`;
    if (x.once) return html`<button type="button" class="btn primary block" data-act="todoTick" data-id="${x.once.todo}">${x.once.yes}</button>`;
    if (!x.due) return btn(`Do it ${lowFirst(p.when || 'today')}`, 'careTick', ' primary block', true);
    if (on) return byLog(st, date) && !ticked(date, keyFor(p, st)) ? html`<div class="actions one">${on2}</div>` : html`<div class="actions two">${btn('Not done yet', 'careTick', '')}${on2}</div>`;
    return html`<div class="actions two">${nx ? btn('Skip', 'openStep', '') : html`<button type="button" class="btn" data-act="closeSheet">Not now</button>`}${btn('Done', 'careTick', ' primary', true)}</div>`;
  }
  // The numbered dots on a photo of the face. Small and still on the card, tappable in the sheet.
  function faceDots(view, still) {
    const v = care().map.views[view]; const [x, y, w, h] = v.box; const cur = U.looks.spot;
    return list(care().map.spots).map((q, i) => list((q.at || {})[view]).map(([a, b]) => { const st = `left:${((a - x) / w * 100).toFixed(1)}%;top:${((b - y) / h * 100).toFixed(1)}%`; return still ? '' : html`<button type="button" class="fdot" style="${st}" data-act="faceSpot" data-i="${i}" aria-pressed="${i === cur ? 'true' : 'false'}" aria-label="${i + 1}. ${q.n}"><b>${i + 1}</b></button>`; }));
  }
  function faceSheet() {
    const m = care().map; const spots = list(m.spots); const i = clamp(U.looks.spot, 0, spots.length - 1); const s = spots[i]; const view = m.views[U.looks.view] ? U.looks.view : s.view; const v = m.views[view];
    return html`<div class="seg" role="group" aria-label="Side">${Object.entries(m.views).map(([k, x]) => html`<button type="button" data-act="faceView" data-v="${k}" aria-pressed="${k === view ? 'true' : 'false'}">${x.name}</button>`)}</div>
    <div class="ph face" style="aspect-ratio:${+v.box[2]} / ${+v.box[3]};width:min(100%,${(45 * v.box[2] / v.box[3]).toFixed(1)}vh)" data-key="face-${view}">${pic(v.photo, '', `Your face, ${v.name.toLowerCase()}`)}${faceDots(view)}</div>
    <div class="group" aria-live="polite" data-key="face-info">
      <div class="pad stack"><div class="spread"><p class="lead">${i + 1}. ${s.n}</p><span class="tag ${s.tone === 'good' ? 'good' : s.tone === 'bad' ? 'warn' : ''}">${s.flag}</span></div>
      <dl class="kv"><dt>I see</dt><dd>${s.see}</dd><dt>Do</dt><dd>${s.fix}</dd></dl></div>
      ${s.zoom ? html`<div class="zoom">${pic(s.zoom, '', 'Close-up: ' + s.n)}${s.rings ? pic(s.rings, 'over') : ''}</div>` : ''}</div>`;
  }
  function faceFoot() {
    const spots = list(care().map.spots); const i = clamp(U.looks.spot, 0, spots.length - 1);
    return html`<div class="actions two"><button type="button" class="btn" data-act="faceSpot" data-i="${(i + spots.length - 1) % spots.length}" data-go="1">Back</button><button type="button" class="btn primary" data-act="faceSpot" data-i="${(i + 1) % spots.length}" data-go="1">Next: ${spots[(i + 1) % spots.length].n}</button></div>`;
  }
  function productsSheet() {
    const c = care(); const left = toBuy(); const got = list(c.buy).filter(([k]) => isBought(k)); const cost = left.reduce((a, x) => a + (+x[4] || 0), 0);
    return html`${left.length ? html`<h4 class="sub-h spread"><span>To buy</span><b class="num">$${cost.toFixed(2)} left</b></h4>
    <div class="group">${left.map(([k, pn, n, w, pr, u]) => html`<div class="row" data-key="buy-${k}"><button type="button" class="plain pick-main" data-act="buyTick" data-k="${k}" aria-pressed="false"><span class="tick">${icon('check')}</span>${pic(pn, 'care-pic sm prod')}<span class="grow"><span class="title">${n}</span><span class="meta">${w}</span></span></button><a class="price num" href="${webUrl(u)}" target="_blank" rel="noopener" aria-label="${n}, $${(+pr).toFixed(2)}. See it in the shop">$${(+pr).toFixed(2)}</a></div>`)}</div>
    <p class="tiny faint px4">${c.priced} Tap a price to see it in the shop.</p>` : ''}
    ${got.length ? html`<h4 class="sub-h">New in your routine</h4>
    <div class="group">${got.map(([k, pn, n, w]) => html`<div class="row" data-key="got-${k}">${pic(pn, 'care-pic sm prod')}<span class="grow"><span class="title">${n}</span><span class="meta">${w}</span></span><button type="button" class="btn-link again" data-act="buyTick" data-k="${k}" aria-label="${n}: put it back on the list">Buy again</button></div>`)}</div>
    <p class="tiny faint px4">Something finished? “Buy again” puts it back on the list.</p>` : ''}
    <h4 class="sub-h">${got.length ? 'What you had already' : 'What you have'}</h4>
    <div class="group">${list(c.own).map(([pn, n, v, tone, w]) => html`<div class="row">${pic(pn, 'care-pic sm prod')}<span class="grow"><span class="title">${n} <span class="tag ${tone === 'good' ? 'good' : tone === 'bad' ? 'warn' : ''}">${v}</span></span><span class="meta">${w}</span></span></div>`)}</div>
    <h4 class="sub-h">Only if you need it</h4>
    <div class="group">${list(c.maybe).map(([n, w, pr, u]) => html`<a class="row" href="${webUrl(u)}" target="_blank" rel="noopener"><span class="grow"><span class="title">${n}</span><span class="meta">${w}</span></span><span class="right num">$${(+pr).toFixed(2)}</span></a>`)}</div>
    ${c.check ? html`<h4 class="sub-h">${c.check.title}</h4>${facts(c.check.items)}` : ''}`;
  }
  // Skin that is not on the face: photos, what they show, what to do, and how long it takes.
  function bodySheet() {
    const b = care().body;
    return html`${list(b.areas).map((a) => html`<section class="group find" data-key="body-${a.name}">
      <div class="duo-ph">${list(a.photos).slice(0, 2).map((n) => pic(n, '', a.name))}</div>
      <div class="pad stack"><p class="lead">${a.name}</p><dl class="kv"><dt>I see</dt><dd>${a.see}</dd><dt>Do</dt><dd>${a.fix}</dd><dt>When</dt><dd>${a.when}</dd></dl></div></section>`)}
    ${b.ask ? html`<div class="note warn">${icon('info')}<div class="grow"><b>${b.ask[0]}</b> ${b.ask[1]}</div></div>` : ''}
    ${b.avoid ? html`<h4 class="sub-h">${b.avoid.title}</h4><div class="group pad"><ul class="yn no">${list(b.avoid.items).map((t) => html`<li>${icon('close')}<span>${t}</span></li>`)}</ul></div>` : ''}`;
  }
  function careInfoSheet(sh) {
    const c = care();
    if (sh.id === 'stop') return html`<div class="group pad"><ul class="tips-list">${list(c.stop.items).map((t) => html`<li>${t}</li>`)}</ul></div>`;
    if (sh.id === 'src') return html`${data().sourcesNote ? html`<p class="small muted">${data().sourcesNote}</p>` : ''}${list(data().sources).reduce((g, [n, u]) => { if (!u || !g.length) g.push([u ? '' : n, []]); if (u) g[g.length - 1][1].push([n, u]); return g; }, []).map(([h, rows]) => html`${h ? html`<h4 class="sub-h">${h}</h4>` : ''}<div class="group">${rows.map(([n, u]) => html`<a class="row src" href="${webUrl(u)}" target="_blank" rel="noopener"><span class="grow">${n}</span>${icon('out')}</a>`)}</div>`)}`;
    return html`<div class="group pad"><ol class="line">${list(c.timeline).map(([w, t]) => html`<li><b>${w}</b><span>${t}</span></li>`)}</ol></div><p class="small muted px4">${c.timelineNote}</p>`;
  }

  /* ================= hair, beard, posture ================= */
  const more = () => (data() && data().more) || {};
  const TILES = [['makeup', 'openMakeup'], ['hair', 'openHair'], ['beard', 'openBeard'], ['posture', 'openPosture'], ['barber', 'openBarber']];
  const GO = ['openBarber', 'openFace', 'openGp', 'openProducts', 'openBody', 'openPosture', 'goCare', 'openJoint'];
  // One exercise from the app's own list: its small picture, and the animated demo when you tap it.
  const moveRow = (n, w) => { const m = moveOf(n); return m ? html`<button type="button" class="row" data-act="openDemo" data-name="${n}">${thumbOf(m, 'sm')}<span class="grow"><span class="title">${n}</span><span class="meta">${w}</span></span>${icon('right')}</button>` : html`<div class="row"><span class="grow"><span class="title">${n}</span><span class="meta">${w}</span></span></div>`; };
  function viewMore(d) {
    const m = d.more; const done = Object.assign({}, mine().todo); const t = today();
    if (d.care && !toBuy().length) for (const x of list(m.todo)) if (x.when === 'bought') done[x.id] = t;
    const todo = list(m.todo).filter((x) => !x.from || x.from <= t || done[x.id]);
    const later = list(m.todo).filter((x) => x.from && x.from > t && !done[x.id]);
    return html`${m.look ? html`<section class="group look-now">${compare('look', m.look.before, m.look.after)}<div class="pad"><p class="lead">${m.look.title}</p><p class="small muted">${m.look.note}</p></div></section>` : ''}<div class="tiles mt12">${TILES.filter(([k]) => m[k]).map(([k, act]) => html`<button type="button" class="tile tall" data-act="${act}"><span class="tile-p">${pic(m[k].tile, 'fill', '', m[k].tilePos)}</span><span class="tile-t"><b>${m[k].name}</b><span>${m[k].line}</span></span></button>`)}</div>
    ${m.gp ? html`<div class="group mt12"><button type="button" class="row" data-act="openGp">${icon('doc')}<span class="grow"><span class="title">${m.gp.name}</span><span class="meta">${m.gp.line}</span></span>${icon('right')}</button></div>` : ''}
    ${todo.length || later.length ? html`<h2 class="sec-h"><span>To do once</span></h2><div class="group">${todo.map((x) => { const on = !!done[x.id]; return html`<div class="row" data-key="todo-${x.id}"><button type="button" class="plain pick-main" data-act="todoTick" data-id="${x.id}" aria-pressed="${on ? 'true' : 'false'}"><span class="tick${on ? ' on' : ''}">${icon('check')}</span><span class="grow"><span class="title${on ? ' struck' : ''}">${x.name}</span><span class="meta">${x.text}</span></span></button>${x.act && GO.includes(x.act) && !on ? html`<button type="button" class="btn sm" data-act="${x.act}" data-i="${+x.arg || 0}">${x.label}</button>` : ''}</div>`; })}
      ${later.map((x) => html`<div class="row"><span class="grow"><span class="title">${x.name}</span><span class="meta">${x.text}</span></span></div>`)}</div>` : ''}
    ${d.made ? html`<p class="foot-note">${d.made}</p>` : ''}`;
  }
  // Two photos in one frame, with a line you drag between them.
  function compare(id, a, b) {
    const p = (data().photos || {})[a] || {}; const v = U.looks.cmp[id] == null ? 50 : U.looks.cmp[id];
    return html`<div class="ph cmp" data-cmp="${id}" data-key="cmp-${id}" style="aspect-ratio:${+p.w || 4} / ${+p.h || 5};--p:${v}%">${pic(b, '', 'After')}${pic(a, 'top', 'Now')}<span class="cmp-l">Now</span><span class="cmp-l r">After</span><i></i><input type="range" min="0" max="100" value="${v}" data-input="cmp" data-id="${id}" aria-label="Slide between now and after"></div>`;
  }
  const facts = (rows) => html`<div class="group">${list(rows).map(([h, t]) => html`<div class="row fact"><span class="grow"><span class="title">${h}</span><span class="meta">${t}</span></span></div>`)}</div>`;
  function hairSheet() {
    const h = more().hair;
    return html`${h.photo ? photo(h.photo, { over: h.over, tag: h.tag, alt: 'Your hair now' }) : html`${compare('hair', h.before, h.after)}<p class="tiny faint px4">${h.note}</p>`}
    <div class="px4 stack"><p class="lead">${h.title}</p><p>${h.text}</p></div>
    <button type="button" class="btn primary block" data-act="openBarber">${h.show || 'Show my barber'}</button>
    ${list(h.styles).length ? html`<h4 class="sub-h">How to wear it</h4><div class="styles">${h.styles.map(([k, t, w, ok]) => html`<figure class="cut${ok ? ' ok' : ''}">${art(`style|${/^[a-z]+$/.test(k) ? k : 'open'}`)}<figcaption>${icon(ok ? 'check' : 'close')}<span><b>${t}</b><span>${w}</span></span></figcaption></figure>`)}</div>` : ''}
    <h4 class="sub-h">Up close</h4>
    <div class="strip">${list(h.close).map(([pn, ov, t, w]) => html`<figure>${photo(pn, { over: ov, alt: t })}<figcaption><b>${t}</b><span class="small muted">${w}</span></figcaption></figure>`)}</div>
    <h4 class="sub-h">Good to know</h4>${facts(h.facts)}`;
  }
  // Make-up: the photo with the two colours you choose, then the short routine with a drawing of where each product goes.
  function makeupSheet() {
    const k = more().makeup; const top = okHex(k.top, '#22335A');
    const row = (part, title) => { const [n, c, why, ok] = paintAt(part, k); const on = clamp(U.looks[part] || 0, 0, list(k[part]).length - 1);
      return html`<h4 class="sub-h">${title}</h4><div class="group pad stack"><div class="sws paint">${list(k[part]).map(([name, hex], i) => html`<button type="button" class="sw" data-act="paint" data-k="${part}" data-i="${i}" aria-pressed="${i === on ? 'true' : 'false'}"><i${hex ? raw(` style="background:${okHex(hex)}"`) : raw(' class="none"')}></i>${name}</button>`)}</div>
      <p class="small" aria-live="polite"><b>${n}</b>${c ? html` <span class="tag ${ok ? 'good' : 'warn'}">${ok ? 'Wear it' : 'Skip it'}</span>` : ''} <span class="muted">${why}</span></p></div>`; };
    return html`<div class="try-top">${tryOn(top, '', k.crop)}</div>
    ${row('lips', 'Lips')}${row('cheeks', 'Cheeks')}
    <h4 class="sub-h">${k.stepsTitle}</h4>
    <div class="group">${list(k.steps).map(([n, z, w]) => html`<div class="row">${place('face', /^[a-z-]+$/.test(z) ? z : 'face', 'face-pic')}<span class="grow"><span class="title">${n}</span><span class="meta">${w}</span></span></div>`)}</div>
    <div class="group"><button type="button" class="row" data-act="openProducts"><span class="grow"><span class="title">What you have, and what to keep</span></span>${icon('right')}</button></div>
    <h4 class="sub-h">Good to know</h4>${facts(k.facts)}`;
  }
  function beardSheet() {
    const b = more().beard; const all = list(b.views); const v = all.find((x) => x[0] === U.looks.beard) || all[0];
    return html`<div class="seg" role="group" aria-label="Beard">${all.map(([k, l]) => html`<button type="button" data-act="beardView" data-v="${k}" aria-pressed="${k === v[0] ? 'true' : 'false'}">${l}</button>`)}</div>
    <div data-key="beard-${v[0]}">${photo(v[2], { over: v[3], alt: v[1] })}</div>
    ${v[3] ? html`<p class="legend">${list(b.key).map(([c, l]) => html`<span><i class="sq" style="background:${okHex(c)}"></i>${l}</span>`)}</p>` : ''}
    <p class="px4" aria-live="polite">${v[4]}</p>
    <h4 class="sub-h">How to keep it neat</h4>${facts(b.facts)}`;
  }
  function postureSheet() {
    const p = more().posture; const plan = planExercises(); const inPlan = (n) => plan.has(normName(n));
    return html`<div class="px4 stack"><p class="lead">${p.title}</p><p>${p.text}</p></div>
    ${list(p.finds).some((f) => list(f.gym).some(inPlan)) ? html`<div class="note">${icon('train')}<div class="grow">${p.gym}</div></div>` : ''}
    ${list(p.finds).map((f) => html`<section class="group find" data-key="find-${f.name}">${photo(f.photo, { over: f.over, tag: f.tag, alt: f.name })}
      <div class="pad stack"><p class="lead">${f.name}</p><p class="small muted">${f.text}</p></div>
      ${list(f.moves).map(([pn, n, w]) => pn === 'demo' ? moveRow(n, w) : html`<div class="row">${pic(pn, 'move-pic')}<span class="grow"><span class="title">${n}</span><span class="meta">${w}</span></span></div>`)}
      ${list(f.gym).filter(inPlan).length ? html`<div class="gym-box"><p class="sub-h">In your gym plan</p>${list(f.gym).filter(inPlan).map((n) => html`<button type="button" class="row" data-act="openDemo" data-name="${n}">${thumbOf(moveOf(n), 'sm')}<span class="grow"><span class="title">${n}</span><span class="meta">${fmtTarget(plan.get(normName(n)))}</span></span>${icon('right')}</button>`)}</div>` : ''}
    </section>`)}
    <h4 class="sub-h">Good to know</h4>${facts(p.facts)}`;
  }
  function gpSheet() {
    const g = more().gp;
    return html`<p class="small muted">${g.text}</p><ol class="asks">${list(g.asks).map(([h, t], i) => html`<li><b class="n">${i + 1}</b><span><b>${h}</b><span>${t}</span></span></li>`)}</ol>`;
  }
  function barberSheet() {
    const b = more().barber;
    return html`${list(b.shots).map((s) => photo(s.photo, { over: s.over, marks: s.marks }))}
    <ol class="asks">${list(b.asks).map(([h, t], i) => html`<li>${i < (b.marked == null ? 4 : +b.marked) ? html`<b class="n">${i + 1}</b>` : html`<b class="n none"></b>`}<span><b>${h}</b><span>${t}</span></span></li>`)}</ol>`;
  }

  /* ================= the tab ================= */
  const SEGS = [['clothes', 'Clothes'], ['care', 'Skin care'], ['more', 'Hair & posture']];
  const SUBS = { clothes: 'What suits you, and why', care: 'Your day in five parts', more: 'Your cut, your beard, how you stand' };
  function view() {
    const d = data();
    if (!d) {
      return html`<main data-key="looks">${topbar('Looks', 'Clothes, skin care, hair and posture')}
        <div class="session"><h2>Not here yet</h2><p class="meta">${S.mode === 'boot' ? 'Loading your looks plan…' : 'Your looks plan is a private file. Import it in the You tab and it shows here.'}</p><div class="actions"><button type="button" class="btn primary" data-act="goYou">Open You</button></div></div></main>`;
    }
    const segs = SEGS.filter(([k]) => k !== 'care' || !hasTab('care')); const seg = segs.some(([k]) => k === U.looks.seg) ? U.looks.seg : 'clothes'; const own = d.names || {}; const sub = own.sub || {};
    return html`<main data-key="looks">${topbar('Looks', sub[seg] || SUBS[seg])}
    <div class="seg" role="group" aria-label="Looks view">${segs.map(([k, l]) => html`<button type="button" data-act="looksSeg" data-v="${k}" aria-pressed="${seg === k ? 'true' : 'false'}">${own[k] || l}</button>`)}</div>
    <div class="pv lk" data-key="lk-${seg}">${seg === 'care' ? viewCare(d) : seg === 'more' ? viewMore(d) : viewClothes(d)}</div></main>`;
  }
  // The routine as a tab of its own, for a plan that asks for it.
  function careTab() {
    const t = careDate(); const wk = weekNumber(t);
    return html`<main data-key="care">${topbar('Routine', fmtLong(t) + (wk ? ` · Week ${wk}` : ''))}${banners()}
    ${care() ? html`<div class="pv lk" data-key="lk-routine">${viewCare(data())}</div>` : notYet('Your routine')}</main>`;
  }
  const notYet = (what) => (S.mode === 'boot' || S.looksWait ? html`<div class="group empty">Loading…</div>` : html`<div class="session"><h2>Not here yet</h2><p class="meta">${what} is in a private file. Import it in the You tab and it shows here.</p><div class="actions"><button type="button" class="btn primary" data-act="goYou">Open You</button></div></div>`);
  const sheets = (sh) => {
    if (!data()) return {};
    const o = sh.kind === 'outfit' && outfit(sh.id); const st = sh.kind === 'careStep' && findStep(sh.part, sh.id)[1];
    return {
      outfit: [o ? o.name : 'Outfit', outfitSheet], garment: ['How each piece fits', garmentSheet], colour: ['Try a colour', colourSheet], sizes: ['Sizes and shopping', sizesSheet],
      careStep: [st ? as(findStep(sh.part, sh.id)[0], st, careDate()).name : 'Skin care', stepSheet, stepFoot], face: [((care() || {}).map || {}).title || 'Your skin, up close', faceSheet, faceFoot], products: ['Your products', productsSheet], careInfo: [sh.id === 'stop' ? care().stop.title : sh.id === 'src' ? 'Where the facts come from' : 'What changes, and when', careInfoSheet],
      body: [((care() || {}).body || {}).title || 'Your skin', bodySheet], makeup: ['Make-up', makeupSheet], gp: [(more().gp || {}).name || 'For my GP', gpSheet],
      hair: ['Hair', hairSheet], beard: ['Beard', beardSheet], posture: ['Posture', postureSheet], barber: [(more().barber || {}).name || 'For my barber', barberSheet],
    };
  };

  /* ================= actions ================= */
  const tick = (date, key, on) => mutateDay(date, (d) => { const c = Object.assign({}, d.care); if (on) c[key] = new Date().toISOString(); else delete c[key]; if (Object.keys(c).length) d.care = c; else delete d.care; });
  const from = (...kinds) => (U.sheet && kinds.includes(U.sheet.kind) ? U.sheet : null);
  const open = (kind, more) => { openSheet(Object.assign({ kind }, more)); const b = document.querySelector('.sheet-body'); if (b) b.scrollTop = 0; };
  const ACTS = {
    looksSeg: (el) => { U.looks.seg = el.dataset.v; U.looks.part = null; saveUi(); render(); window.scrollTo(0, 0); },
    goCare: () => { U.looks.part = null; if (hasTab('care')) { closeSheet(); setTab('care'); return; } U.looks.seg = 'care'; saveUi(); setTab('looks'); },
    goYou: () => setTab('you'),
    goToday: () => { closeSheet(); if (hasTab('today')) setTab('today'); else ACT.goTraining(); },
    goTraining: () => { U.trainView = 'today'; U.date = today(); setTab('train'); },
    openOutfit: (el) => { const o = outfit(el.dataset.id); if (o) open('outfit', { id: o.id, sub: o.line }); },
    outfitAlt: (el) => { U.looks.alt = Object.assign({}, U.looks.alt, { [el.dataset.id]: +el.dataset.i }); render(); },
    openGarment: (el) => { U.looks.garment = el.dataset.id || firstCut(); open('garment', { from: from('outfit') }); },
    garment: (el) => { U.looks.garment = el.dataset.id; render(); },
    openColour: (el) => { U.looks.colour = +el.dataset.i || 0; open('colour'); },
    colour: (el) => { U.looks.colour = +el.dataset.i; render(); },
    openSizes: () => open('sizes', { from: from('outfit') }),
    carePart: (el) => { U.looks.part = el.dataset.id || null; render(); if (el.dataset.top) window.scrollTo(0, 0); },
    openStep: (el) => { const [p, s] = findStep(el.dataset.part, el.dataset.id); if (s) goStep(p, s); },
    weekEdit: () => { U.looks.edit = !U.looks.edit; render(); },
    // Tapping a day adds or takes off one thing. A step has one kind a day, so the other kinds leave that day.
    weekDay: (el) => {
      const [p, s] = findStep(el.dataset.part, el.dataset.id); const dow = el.dataset.d;
      if (!s || !DOW_ORDER.includes(dow)) return;
      const all = kindsOf(s).length ? kindsOf(s) : [null]; const k = all.find((x) => (x ? x.id : '') === el.dataset.k); const next = {};
      if (k === undefined) return;
      const was = daysFor(p, s, k); for (const q of all) next[q ? q.id : 'on'] = daysFor(p, s, q).filter((d) => d !== dow);
      if (!was.includes(dow)) next[k ? k.id : 'on'] = DOW_ORDER.filter((d) => d === dow || was.includes(d));
      saveMine({ days: Object.assign({}, mine().days, { [keyFor(p, s)]: next }) });
    },
    weekReset: () => { saveMine({ days: {} }); toast('Back to the plan’s days'); },
    careTick: (el) => {
      const [p, s] = findStep(el.dataset.part, el.dataset.id);
      if (!s) return;
      if (byLog(s, careDate()) && !ticked(careDate(), keyFor(p, s))) { toast('Ticked by your workout today'); return; }
      const date = careDate(); const key = keyFor(p, s); const on = !ticked(date, key); const was = partDone(p, date);
      tick(date, key, on);
      if (el.dataset.go && on) { const nx = nextStep(p, s, date); if (nx) goStep(p, nx); else closeSheet(); }
      if (on && !was && partDone(p, date)) { const nx = nextPart(p); toast(`${p.name} done. Next: ${nx.name.toLowerCase()}, ${nx.at}`); }
    },
    openFace: (el) => { const i = +el.dataset.i || 0; const s = list(care().map.spots)[i]; U.looks.spot = i; U.looks.view = s ? s.view : 'front'; open('face'); },
    faceSpot: (el) => { const i = +el.dataset.i; const s = list(care().map.spots)[i]; if (!s) return; U.looks.spot = i; if (el.dataset.go || !(s.at || {})[U.looks.view]) U.looks.view = s.view; render(); },
    faceView: (el) => { const v = el.dataset.v; const spots = list(care().map.spots); U.looks.view = v; if (!(spots[U.looks.spot].at || {})[v]) U.looks.spot = Math.max(0, spots.findIndex((s) => s.view === v)); render(); },
    openProducts: () => open('products', { from: from('makeup') }),
    buyTick: (el) => { const k = el.dataset.k; saveMine({ bought: Object.assign({}, mine().bought, { [k]: isBought(k) ? '' : today() }) }); },
    openCareInfo: (el) => open('careInfo', { id: el.dataset.k }),
    todoTick: (el) => { const t = Object.assign({}, mine().todo); const k = el.dataset.id; if (t[k]) delete t[k]; else t[k] = today(); saveMine({ todo: t }); },
    openHair: () => open('hair'), openBeard: () => open('beard'), openPosture: () => open('posture'),
    openBarber: () => open('barber', { from: from('hair') }),
    openMakeup: () => open('makeup'), openBody: () => open('body'), openGp: () => open('gp'),
    paint: (el) => { U.looks[el.dataset.k === 'cheeks' ? 'cheeks' : 'lips'] = +el.dataset.i || 0; render(); },
    beardView: (el) => { U.looks.beard = el.dataset.v; render(); },
  };
  const setCmp = (box, v) => { const n = clamp(Math.round(v), 0, 100); U.looks.cmp[box.dataset.cmp] = n; box.style.setProperty('--p', n + '%'); const r = box.querySelector('input'); if (r) r.value = n; };
  const INPUTS = {
    anyColour: (el) => { U.looks.any = okHex(el.value, '#7A3B8F'); U.looks.colour = -1; render(); },
    cmp: (el) => setCmp(el.closest('.cmp'), +el.value),
  };
  const CHANGES = {
    size: (el) => { const v = cleanNum(el.value); const z = Object.assign({}, mine().sizes); if (num(v) > 0) z[el.dataset.k] = v; else delete z[el.dataset.k]; saveMine({ sizes: z }); },
  };
  // Dragging anywhere on the photo moves the line. A range input alone only follows its own thumb on an iPhone.
  let drag = null;
  document.addEventListener('pointerdown', (e) => { const box = e.target.closest && e.target.closest('.cmp'); if (!box) return; drag = box; try { box.setPointerCapture(e.pointerId); } catch (x) { /* already released */ } const r = box.getBoundingClientRect(); setCmp(box, (e.clientX - r.left) / r.width * 100); });
  document.addEventListener('pointermove', (e) => { if (!drag) return; const r = drag.getBoundingClientRect(); setCmp(drag, (e.clientX - r.left) / r.width * 100); }, { passive: true });
  for (const n of ['pointerup', 'pointercancel']) document.addEventListener(n, () => { drag = null; });
  // A picture that can't load leaves a plain tile instead of a broken-image mark.
  document.addEventListener('error', (e) => { if (e.target && e.target.tagName === 'IMG') e.target.classList.add('gone'); }, true);

  return { view, careTab, notYet, pic, data, list, careDate, ticked, tick, mine, saveMine, todayCard, progressCard, trainWeek, sheets, draw, act: ACTS, inp: INPUTS, chg: CHANGES, has: () => !!data() };
})();
