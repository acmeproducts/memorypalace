/* Memory Palace · portals and the spaces behind them.
   A portal is any object (a vase, an opening with red lasers). Walk into it, or tap it, and you are in another space: a world of its own, with its own sky or
   ceiling, ground, weather, size and objects. A space is not in any room menu; it is reached through a portal (Config → Inventory lists them) and has its own way back.
   Say "portal" to make, change or remove one. A space cannot be left without a way in: removing its last portal asks you to delete the space first. */
(function () {
  'use strict';
  const YX = window.YX, MP = window.MP; if (!YX || !MP || !MP.api) return;
  const { el, uid, slug, CK, ld, A, touch, setStatus, closeAll, exitLock } = MP.api, W = YX.world, I = YX.input;
  const $ = (s, r) => (r || document).querySelector(s);

  /* ================= data ================= */
  const normIdx = (d) => { d = d && typeof d === 'object' ? d : {}; d.spaces = d.spaces && typeof d.spaces === 'object' ? d.spaces : {}; d.portals = Array.isArray(d.portals) ? d.portals.filter((p) => p && p.id && p.in && p.to) : []; return d; };
  let idx = normIdx(ld('spaces', null)), cur = 'root', busy = false, cooldown = 0, userRemove = false, forceRemove = false; let docs = {};
  const saveIdx = () => { try { localStorage.setItem(CK('spaces'), JSON.stringify(idx)); } catch (e) {} touch('spaces'); paintPortals(); paintSpaces(); };
  const nameOf = (id) => (id === 'root' ? 'The world' : (idx.spaces[id] && idx.spaces[id].name) || id);
  const entrances = (id) => idx.portals.filter((p) => p.to === id);
  const key = (id) => (id === 'root' ? 'world' : 'space-' + id);
  const liveDoc = () => { const d = YX.serialize(); delete d.player; return d; };
  const getDoc = (id) => (id === cur ? liveDoc() : docs[id] || ld(key(id), null));
  const setLocal = (id, d) => { try { localStorage.setItem(CK(key(id)), JSON.stringify(d)); } catch (e) {} };
  const toast = (m) => { try { if (YX.ui && YX.ui.toast) YX.ui.toast(m); } catch (e) {} setStatus('ok', m); };
  const handlerFor = (id) => ({ get: () => getDoc(id), set: (d) => { setLocal(id, d); if (id === cur) { busy = true; try { MP.api.applyDoc(d); } finally { busy = false; } flagPortals(); } else docs[id] = d; } });
  const rootOrig = { get: A.world.get, set: A.world.set };
  A.world.get = () => (cur === 'root' ? rootOrig.get() : docs.root || ld('world', null));
  A.world.set = (d) => { if (cur === 'root') { busy = true; try { rootOrig.set(d); } finally { busy = false; } flagPortals(); } else { docs.root = d; setLocal('root', d); } };
  function ensureAreas() { for (const id of Object.keys(idx.spaces)) if (!A['space-' + id]) MP.api.registerArea('space-' + id, handlerFor(id)); }
  const flagPortals = () => { for (const p of idx.portals) if (p.in === cur) { const o = W.objs.get(p.obj); if (o) o.keep = true; } };
  ensureAreas();

  /* ================= being in a space, and going between them ================= */
  const fade = (on) => { let f = $('#mpFade'); if (!f) { f = el('div', { id: 'mpFade' }); document.body.append(f); } f.style.opacity = on ? 1 : 0; };
  const radiusOf = (o) => Math.max(2.2, (o.fr || 1) * 1.3), armed = new Set(); // a walk-through portal only fires once you have been clear of it
  function arrive(id, from) {
    const back = idx.portals.find((p) => p.in === id && p.to === from), any = idx.portals.find((p) => p.in === id), q = back || any, ob = q && W.objs.get(q.obj);
    const P = W.player; Object.assign(P, { fly: false, spd: 0, vx: 0, vz: 0 }); YX.setPose({ x: ob ? ob.x : 0, y: 1.7, z: ob ? ob.z - (radiusOf(ob) + 2.5) : 0, yaw: 0, pitch: 0 }); // always stand in front of the way back, facing away from it
  }
  async function enterSpace(id, o) {
    o = o || {}; if (busy || (id === cur && !o.force)) return; if (id !== 'root' && !idx.spaces[id]) return;
    const from = cur; busy = true; fade(true); await new Promise((r) => setTimeout(r, 180));
    try {
      const out = liveDoc(); docs[from] = out; setLocal(from, out);
      cur = id; YX.noAutosave = cur !== 'root'; touch(key(from));
      W.bound = id === 'root' ? 0 : Math.max(20, (idx.spaces[id].size || 200) / 2);
      MP.api.applyDoc(o.fresh ? null : docs[id] || ld(key(id), null));
      if (id === 'root') { try { localStorage.setItem('yanchu.world.v1', JSON.stringify(YX.serialize())); } catch (e) {} }
      flagPortals(); if (!o.fresh) arrive(id, from);
    } finally { busy = false; setTimeout(() => fade(false), 200); }
    armed.clear(); cooldown = performance.now() + 2500; paintPortals(); paintSpaces(); if (MP.refreshMarkers) MP.refreshMarkers();
    if (!o.quiet) setStatus('ok', 'In ' + nameOf(id));
  }
  MP.enterSpace = enterSpace; MP.curSpace = () => cur;

  /* ================= portals: what you walk into ================= */
  const chip = el('button', { id: 'mpPortalChip', type: 'button' }); document.body.append(chip); chip.style.display = 'none';
  for (const ev of ['pointerdown', 'click']) chip.addEventListener(ev, (e) => e.stopPropagation());
  let chipPortal = null; chip.onclick = () => { if (chipPortal) enterSpace(chipPortal.to); };
  setInterval(() => {
    flagPortals(); if (busy) return; const P = W.player; let near = null, nd = 1e9;
    for (const p of idx.portals) { if (p.in !== cur) continue; const o = W.objs.get(p.obj); if (!o) continue; const d = Math.hypot(o.x - P.x, o.z - P.z), r = radiusOf(o); if (d > r + 1.2) armed.add(p.id); if (d < nd) { nd = d; near = { p, r }; } }
    if (near && nd < Math.max(7, near.r * 2.5)) { if (chipPortal !== near.p) { chipPortal = near.p; chip.textContent = 'Enter · ' + (near.p.name || nameOf(near.p.to)); } chip.style.display = 'block'; } else { chipPortal = null; chip.style.display = 'none'; }
    if (near && near.p.how !== 'tap' && nd < near.r && armed.has(near.p.id) && performance.now() > cooldown) enterSpace(near.p.to);
  }, 150);
  // taking a portal's object away on purpose: not the last way into a space
  const rm0 = YX.removeObj;
  YX.removeObj = function (o, opt) {
    if (o && !o.dead && userRemove && !forceRemove) { const p = idx.portals.find((q) => q.in === cur && q.obj === o.id); if (p) { if (p.to !== 'root' && entrances(p.to).length <= 1) { toast('“' + (p.name || 'That portal') + '” is the last way into ' + nameOf(p.to) + '. Delete that space first (menu → Config → Spaces).'); return; } idx.portals = idx.portals.filter((q) => q !== p); saveIdx(); } }
    return rm0.apply(this, arguments);
  };
  for (const k of ['remove', 'delete']) { const f = YX.OPS && YX.OPS[k]; if (f) YX.OPS[k] = function () { userRemove = true; try { return f.apply(this, arguments); } finally { userRemove = false; } }; }
  function dropObjectIn(space, objId) { // remove a portal's object from whichever space it stands in
    if (space === cur) { const o = W.objs.get(objId); if (o) { o.keep = false; forceRemove = true; try { rm0.call(YX, o, { animate: true }); } finally { forceRemove = false; } } }
    else { const d = docs[space] || ld(key(space), null); if (d && Array.isArray(d.objs)) { d.objs = d.objs.filter((x) => x.id !== objId); docs[space] = d; setLocal(space, d); touch(key(space)); } }
  }
  function removePortal(p, done) {
    if (p.to !== 'root' && entrances(p.to).length <= 1) {
      sheet('This is the last way in', (body, h) => { body.append(el('p', { text: '“' + (p.name || 'This portal') + '” is the last way into “' + nameOf(p.to) + '”. Delete that space first. Deleting it removes everything built inside it, and every portal that leads in or out.' }), el('div', { class: 'row' }, el('button', { class: 'pri', type: 'button', text: 'Delete the space…', onclick: () => { h.close(); deleteSpace(p.to, done); } }), el('button', { type: 'button', text: 'Cancel', onclick: h.close }))); });
      return;
    }
    idx.portals = idx.portals.filter((q) => q !== p); dropObjectIn(p.in, p.obj); saveIdx(); if (done) done();
  }
  async function deleteSpace(id, done) {
    const objs = (getDoc(id) || { objs: [] }).objs || [];
    sheet('Delete “' + nameOf(id) + '”?', (body, h) => {
      body.append(el('p', { text: 'This removes the space, its ' + objs.length + ' objects, and every portal into or out of it. It cannot be undone, though the repo keeps its earlier versions.' }),
        el('div', { class: 'row' }, el('button', { class: 'pri', type: 'button', text: 'Delete the space', onclick: async () => {
          h.close(); if (cur === id) { const e = idx.portals.find((p) => p.to === id); await enterSpace(e ? e.in : 'root'); }
          for (const p of idx.portals.filter((q) => q.to === id || q.in === id)) if (p.in !== id) dropObjectIn(p.in, p.obj);
          idx.portals = idx.portals.filter((p) => p.to !== id && p.in !== id); delete idx.spaces[id]; delete docs[id];
          await MP.api.ghDeleteArea(key(id)); MP.api.unregisterArea(key(id)); saveIdx(); setStatus('ok', 'Space deleted.'); if (done) done();
        } }), el('button', { type: 'button', text: 'Cancel', onclick: h.close })));
    });
  }

  /* ================= sheets ================= */
  function sheet(title, render) {
    const old = document.getElementById('mpPS'); if (old) old.remove();
    const sh = el('div', { id: 'mpPS', class: 'mpd open', style: 'transform:none;top:auto;left:0;right:0;bottom:0;width:100%;max-height:88vh;border-radius:16px 16px 0 0;z-index:76' }), body = el('div', { class: 'body' }), h = { close: () => sh.remove(), title: (t) => { sh.querySelector('h2').textContent = t; } };
    sh.append(el('header', {}, el('h2', { text: title }), el('button', { class: 'x', type: 'button', text: '×', onclick: h.close })), body); document.body.append(sh);
    sh.addEventListener('click', (e) => e.stopPropagation()); sh.addEventListener('pointerdown', (e) => e.stopPropagation()); render(body, h); return h;
  }
  function portalRow(p, repaint) {
    return el('div', { class: 'ver' }, el('span', { style: 'flex:1;min-width:0' }, el('b', { text: p.name || nameOf(p.to) }), el('div', { class: 'muted', text: 'in ' + nameOf(p.in) + ' → ' + nameOf(p.to) + (p.how === 'tap' ? ' · tap' : ' · walk through') })),
      el('button', { type: 'button', class: 'jchip', text: 'Enter', onclick: () => { closeAll(); const s = $('#mpPS'); if (s) s.remove(); enterSpace(p.to); } }),
      el('button', { type: 'button', text: 'Edit', onclick: () => editPortal(p, repaint) }), el('button', { type: 'button', text: '×', title: 'Remove', onclick: () => removePortal(p, repaint) }));
  }
  function openHub() {
    closeAll(); exitLock();
    sheet('Portals', (body, h) => {
      const paint = () => { body.textContent = ''; body.append(el('div', { class: 'row' }, el('button', { class: 'pri', type: 'button', text: '＋ New portal', onclick: () => { h.close(); newPortal(); } }), el('button', { type: 'button', text: 'Sky & atmosphere…', onclick: () => { h.close(); openAtmosphere(); } })), el('h3', { text: 'Portals in ' + nameOf(cur) }));
        const here = idx.portals.filter((p) => p.in === cur); if (!here.length) body.append(el('div', { class: 'muted', text: 'None yet. A portal can be any object.' })); for (const p of here) body.append(portalRow(p, paint)); };
      paint();
    });
  }
  function editPortal(p, repaint) {
    sheet('Change portal', (body, h) => {
      const nm = el('input', { value: p.name || '' }), dest = el('select', {}); let how = p.how === 'tap' ? 'tap' : 'walk';
      [['root', 'The world']].concat(Object.keys(idx.spaces).map((id) => [id, idx.spaces[id].name])).filter((x) => x[0] !== p.in).forEach((x) => dest.append(el('option', Object.assign({ value: x[0], text: x[1] }, x[0] === p.to ? { selected: '' } : {}))));
      const hw = el('button', { type: 'button', text: 'Walk through', onclick: () => { how = 'walk'; sync(); } }), ht = el('button', { type: 'button', text: 'Tap it', onclick: () => { how = 'tap'; sync(); } }); const sync = () => { hw.className = how === 'walk' ? 'pri' : ''; ht.className = how === 'tap' ? 'pri' : ''; }; sync();
      body.append(el('label', { text: 'Name' }), nm, el('label', { text: 'How you go through' }), el('div', { class: 'row' }, hw, ht), el('label', { text: 'Where it leads' }), dest,
        el('div', { class: 'row', style: 'margin-top:12px' }, el('button', { class: 'pri', type: 'button', text: 'Save', onclick: () => {
          const to = dest.value; if (to !== p.to && p.to !== 'root' && entrances(p.to).length <= 1) { h.close(); removePortal(p, repaint); return; }
          p.name = nm.value.trim() || p.name; p.how = how; p.to = to; saveIdx(); h.close(); if (repaint) repaint(); } }), el('button', { type: 'button', text: 'Cancel', onclick: h.close })));
    });
  }

  /* ================= making a portal: the object, where it leads, and (for a new space) the questions ================= */
  const SIZES = [['Small', 60], ['Medium', 200], ['Large', 600], ['Vast', 2000]];
  const FALLBACK_QS = ['Is it underground or enclosed?', 'Is it dark?', 'Is there water?', 'Are there mountains or cliffs?', 'Is it futuristic or high-tech?', 'Is there life (people or creatures)?', 'Is it dangerous or eerie?'];
  const aiOK = () => !!(MP.sample && MP.hasAI && MP.hasAI());
  async function genQuestions(st) {
    if (!aiOK()) return FALLBACK_QS;
    try {
      const r = await MP.sample('You help design a space in a 3D world. The user wants: "' + st.seed + '". It is reached through "' + (st.desc || st.aimLabel || 'a portal') + '" and is about ' + st.size + ' metres across. Ask 5 to 7 questions that would most change how this space looks and feels. Each must be answerable with yes or no. Return ONLY a JSON array of strings, no other text.', { modelTier: 'default' });
      const m = /\[[\s\S]*\]/.exec(r.text), a = JSON.parse(m[0]).map((x) => (typeof x === 'string' ? x : (x && (x.q || x.question)) || '')).filter(Boolean).slice(0, 7);
      return a.length >= 3 ? a : FALLBACK_QS;
    } catch (e) { return FALLBACK_QS; }
  }
  async function composeBrief(st) {
    const ans = st.qs.map((q, i) => { const a = st.ans[i] || {}; return q + ' → ' + (a.yn === 'yes' ? 'yes' : a.yn === 'no' ? 'no' : 'no preference') + (a.text ? ' (' + a.text + ')' : ''); }).join('\n');
    const plain = st.seed + (st.atmoDesc ? '. Sky and atmosphere: ' + st.atmoDesc : '') + '. About ' + st.size + ' metres across. ' + st.qs.map((q, i) => ((st.ans[i] || {}).yn === 'yes' ? q.replace(/\?$/, '') : '')).filter(Boolean).join('; ') + '. ' + st.qs.map((q, i) => ((st.ans[i] || {}).text || '')).filter(Boolean).join(' ');
    if (!aiOK()) return plain.slice(0, 1500);
    try {
      const r = await MP.sample('Write ONE scene brief, at most 1100 characters, for a 3D scene designer who will build it. Include: the setting; whether the sky is open, a cavern with a rock ceiling, or outer space; the ground; time of day and weather; the large features (mountains, water, beaches, cliffs); the main objects and roughly where they are; the mood; and that the space is about ' + st.size + ' metres across. Use the answers; where an answer is "no preference" decide something interesting. Do not mention portals. Plain text only.\nThe user wants: ' + st.seed + (st.atmoDesc ? '\nThe sky and atmosphere they want: ' + st.atmoDesc : '') + '\nAnswers:\n' + ans, { modelTier: 'default' });
      return (r.text || plain).trim().slice(0, 1500);
    } catch (e) { return plain.slice(0, 1500); }
  }
  function newPortal() {
    closeAll(); exitLock();
    const aim = W.aim && !W.aim.dead ? W.aim : null, st = { desc: '', useAim: false, aimLabel: aim ? (aim.name || YX.labelOf(YX.defOf(aim)) || aim.type) : '', name: '', how: 'walk', dest: 'new', existing: 'root', size: 200, seed: '', atmoDesc: '', atmoPreset: null, qs: [], ans: [] };
    sheet('New portal', (body, h) => {
      const step1 = () => {
        body.textContent = ''; h.title('New portal · the portal');
        const desc = el('textarea', { rows: '3', placeholder: 'e.g. a hexagonal futuristic opening with red laser lights crossing horizontally' }); desc.value = st.desc; desc.oninput = () => { st.desc = desc.value; st.useAim = false; paintAim(); };
        const aimB = el('button', { type: 'button', text: aim ? 'Use what I’m pointing at: ' + st.aimLabel : 'Point the crosshair at something to use it', onclick: () => { if (!aim) return; st.useAim = !st.useAim; if (st.useAim) { st.desc = ''; desc.value = ''; } paintAim(); } }); if (!aim) aimB.disabled = true;
        const paintAim = () => { aimB.className = st.useAim ? 'pri' : ''; };
        const nm = el('input', { value: st.name, placeholder: 'e.g. Control center', oninput: (e) => { st.name = e.target.value; } });
        const hw = el('button', { type: 'button', text: 'Walk through', onclick: () => { st.how = 'walk'; ph(); } }), ht = el('button', { type: 'button', text: 'Tap it', onclick: () => { st.how = 'tap'; ph(); } }); const ph = () => { hw.className = st.how === 'walk' ? 'pri' : ''; ht.className = st.how === 'tap' ? 'pri' : ''; }; ph(); paintAim();
        body.append(el('label', { text: 'What is the portal? Describe it, and I build it at the crosshair' }), desc, el('div', { class: 'muted', text: 'or' }), aimB, el('label', { text: 'Name' }), nm, el('label', { text: 'How you go through' }), el('div', { class: 'row' }, hw, ht),
          el('div', { class: 'row', style: 'margin-top:14px' }, el('button', { class: 'pri', type: 'button', text: 'Next ›', onclick: () => { if (!st.useAim && !st.desc.trim()) { nm.focus(); desc.focus(); return; } st.name = st.name.trim() || (st.useAim ? st.aimLabel : st.desc.slice(0, 30)); step2(); } })));
      };
      const step2 = () => {
        body.textContent = ''; h.title('New portal · where it leads');
        const exist = el('select', {}); [['root', 'The world']].concat(Object.keys(idx.spaces).map((id) => [id, idx.spaces[id].name])).filter((x) => x[0] !== cur).forEach((x) => exist.append(el('option', Object.assign({ value: x[0], text: x[1] }, x[0] === st.existing ? { selected: '' } : {})))); exist.onchange = () => { st.existing = exist.value; };
        const bn = el('button', { type: 'button', text: 'A new space', onclick: () => { st.dest = 'new'; paint(); } }), be = el('button', { type: 'button', text: 'An existing space', onclick: () => { st.dest = 'existing'; paint(); } });
        const seed = el('textarea', { rows: '3', placeholder: 'Describe it in your own words, e.g. a massive cavern underground, a futuristic control center' }); seed.value = st.seed; seed.oninput = () => { st.seed = seed.value; };
        const size = el('input', { type: 'number', min: '20', max: '20000', value: String(st.size) }); size.oninput = () => { st.size = Math.max(20, Math.min(20000, +size.value || 200)); };
        const sizes = el('div', { class: 'row', style: 'flex-wrap:wrap' }); for (const [n, v] of SIZES) sizes.append(el('button', { type: 'button', text: n + ' · ' + v + ' m', onclick: () => { st.size = v; size.value = String(v); } }));
        const atmoDesc = el('textarea', { rows: '2', placeholder: 'Optional: the sky and light in your words. Empty = the AI decides from your description.' }); atmoDesc.value = st.atmoDesc || ''; atmoDesc.oninput = () => { st.atmoDesc = atmoDesc.value; };
        const apChips = el('div', { class: 'row', style: 'flex-wrap:wrap;gap:6px' }); for (const pr of PRESETS) apChips.append(el('button', { type: 'button', text: pr.name, onclick: () => { st.atmoDesc = pr.desc; st.atmoPreset = pr; atmoDesc.value = pr.desc; } }));
        const area = el('div', {});
        const paint = () => { bn.className = st.dest === 'new' ? 'pri' : ''; be.className = st.dest === 'existing' ? 'pri' : ''; area.textContent = '';
          if (st.dest === 'existing') area.append(el('label', { text: 'Which space' }), exist, el('div', { class: 'row', style: 'margin-top:14px' }, el('button', { type: 'button', text: '‹ Back', onclick: step1 }), el('button', { class: 'pri', type: 'button', text: 'Make the portal', onclick: () => finishExisting() })));
          else area.append(el('label', { text: 'What is it?' }), seed, el('label', { text: 'How big (metres across)' }), sizes, size, el('label', { text: 'Sky & atmosphere: start from one, then change the words' }), apChips, atmoDesc, el('div', { class: 'row', style: 'margin-top:14px' }, el('button', { type: 'button', text: '‹ Back', onclick: step1 }), el('button', { class: 'pri', type: 'button', text: 'Next: a few questions ›', onclick: () => { if (!st.seed.trim()) { seed.focus(); return; } step3(); } }))); };
        body.append(el('div', { class: 'row' }, bn, be), area); paint();
      };
      const step3 = async () => {
        body.textContent = ''; h.title('New portal · a few questions'); body.append(el('div', { class: 'muted', text: 'Thinking of questions…' }));
        if (!st.qs.length) { st.qs = await genQuestions(st); st.ans = st.qs.map(() => ({})); }
        body.textContent = ''; body.append(el('div', { class: 'muted', text: 'Tap Yes or No, or type your own answer. Skip any.' }));
        st.qs.forEach((q, i) => { const a = st.ans[i], row = el('div', { style: 'border-bottom:1px solid #eceef1;padding:8px 0' }), y = el('button', { type: 'button', text: 'Yes' }), n = el('button', { type: 'button', text: 'No' }), t = el('input', { placeholder: 'or say more…', value: a.text || '' }); const p = () => { y.className = a.yn === 'yes' ? 'pri' : ''; n.className = a.yn === 'no' ? 'pri' : ''; };
          y.onclick = () => { a.yn = a.yn === 'yes' ? '' : 'yes'; p(); }; n.onclick = () => { a.yn = a.yn === 'no' ? '' : 'no'; p(); }; t.oninput = () => { a.text = t.value; }; p(); row.append(el('div', { text: q }), el('div', { class: 'row', style: 'margin-top:6px' }, y, n, t)); body.append(row); });
        body.append(el('div', { class: 'row', style: 'margin-top:14px' }, el('button', { type: 'button', text: '‹ Back', onclick: step2 }), el('button', { class: 'pri', type: 'button', text: 'Build it', onclick: () => { h.close(); finishNew(st); } })));
      };
      async function finishExisting() { h.close(); const portalObj = await makePortalObject(st); if (!portalObj) return; idx.portals.push({ id: uid(), in: cur, obj: portalObj, to: st.existing, how: st.how, name: st.name }); saveIdx(); toast('Portal made: ' + st.name); }
      step1();
    });
  }
  async function makePortalObject(st) { // the object: what is pointed at, or a new one built from the description
    if (st.useAim && W.aim && !W.aim.dead) return W.aim.id;
    const before = new Set(W.objs.keys()); let got = null; setStatus('busy', 'Building the portal…');
    if (aiOK() && YX.mind && YX.mind.commit) {
      YX.mind.commit('add ' + st.desc.trim() + ' here');
      for (let t = 0; t < 180 && !got; t++) { await new Promise((r) => setTimeout(r, 500)); for (const o of W.objs.values()) if (!before.has(o.id) && !o.dead && o.type !== '__pending') { got = o; break; } }
    }
    if (!got) { const P = W.player, x = P.x - Math.sin(P.yaw) * 7, z = P.z - Math.cos(P.yaw) * 7; got = YX.spawn({ type: 'well', params: {}, x, y: 0, z, rot: 0 }, { animate: true }); toast('Made a simple stand-in for the portal (the AI was not available).'); }
    return got ? got.id : null;
  }
  async function finishNew(st) {
    const portalObj = await makePortalObject(st); if (!portalObj) { setStatus('bad', 'Could not make the portal.'); return; }
    const id = 'sp' + uid(), parent = cur;
    setStatus('busy', 'Writing the brief…'); const brief = await composeBrief(st);
    idx.spaces[id] = { id, name: st.name, size: st.size, seed: st.seed, brief, parent, created: Date.now() }; idx.portals.push({ id: uid(), in: parent, obj: portalObj, to: id, how: st.how, name: st.name }); ensureAreas(); saveIdx();
    await enterSpace(id, { fresh: true, quiet: true });
    // the way back, then the scene around it
    const bound = W.bound || 100, back = Math.min(28, bound * 0.8);
    busy = true; let ret = null; try { MP.api.quiet(4000); ret = YX.spawn({ type: 'gazebo', params: {}, x: 0, y: 0, z: back, rot: 0, name: 'Way back to ' + nameOf(parent) }, {}); } finally { busy = false; }
    if (ret) { idx.portals.push({ id: uid(), in: id, obj: ret.id, to: parent, how: 'walk', name: 'Back to ' + nameOf(parent) }); saveIdx(); flagPortals(); }
    const standZ = back - (ret ? radiusOf(ret) + 2.5 : 3.5); Object.assign(W.player, { fly: false, spd: 0 }); YX.setPose({ x: 0, y: 1.7, z: standZ, yaw: 0, pitch: 0 });
    { const pr = st.atmoPreset, ad = (st.atmoDesc || '').trim(); let a; // the sky: the preset as it is, or the words made into a sky, or decided from the brief
      if (pr && pr.desc === ad) a = pr.atmo ? clone(pr.atmo) : null; else a = await genAtmo(ad || brief); if (a !== undefined) applyAtmo(a, ad || 'from the description'); }
    if (aiOK() && YX.hooks && YX.hooks.plan) { try { MP.api.quiet(120000); YX.hooks.plan({ brief: brief + ' (The sky and atmosphere are already set. Do not change them; build the land and the objects.)', clear: false }, {}); toast('Building “' + st.name + '”…'); } catch (e) { setStatus('bad', 'Could not start the build: ' + (e.message || e)); } }
    else toast('“' + st.name + '” is empty: the AI was not available to build it.');
  }

  /* ================= Config: portals in the inventory, and the list of spaces ================= */
  function paintPortals() {
    const box = $('#mpPortals'); if (!box) return; box.textContent = ''; box.append(el('div', { class: 'row', style: 'margin:8px 0 2px' }, el('b', { text: 'Portals' }), el('span', { style: 'flex:1' }), el('button', { type: 'button', text: '＋ New portal', onclick: () => { const d = $('#mpCfg'); if (d) d.classList.remove('open'); newPortal(); } })));
    if (!idx.portals.length) { box.append(el('div', { class: 'muted', text: 'No portals yet. Say “portal” to make one.' })); return; }
    for (const p of idx.portals) box.append(portalRow(p, paintPortals));
  }
  function paintSpaces() {
    const box = $('#mpSpaces'); if (!box) return; box.textContent = ''; box.append(el('h3', { text: 'Spaces' }), el('div', { class: 'muted', text: 'Each space is a world of its own, reached through a portal.' }), el('button', { type: 'button', text: 'Sky & atmosphere of ' + nameOf(cur) + '…', style: 'margin:6px 0', onclick: () => { const d = $('#mpCfg'); if (d) d.classList.remove('open'); openAtmosphere(); } }));
    const row = (id) => el('div', { class: 'ver' }, el('span', { style: 'flex:1;min-width:0' }, el('b', { text: nameOf(id) + (id === cur ? ' · you are here' : '') }), el('div', { class: 'muted', text: id === 'root' ? 'the main world' : (idx.spaces[id].size || 0) + ' m · ' + entrances(id).length + ' way' + (entrances(id).length === 1 ? '' : 's') + ' in' })),
      id === cur ? null : el('button', { type: 'button', class: 'jchip', text: 'Enter', onclick: () => { const d = $('#mpCfg'); if (d) d.classList.remove('open'); enterSpace(id); } }), id === 'root' ? null : el('button', { type: 'button', text: 'Delete', onclick: () => deleteSpace(id) }));
    box.append(row('root')); for (const id of Object.keys(idx.spaces)) box.append(row(id));
  }

  /* ================= sky and atmosphere: described in words (or seeded from a preset and edited), never picked from a closed list ================= */
  const PRESETS = YX.ATMO.presets, clone = (o) => JSON.parse(JSON.stringify(o));
  const SCHEMA = 'Fields, all optional: "zenith" and "horizon" (hex colours of the sky overhead and at the horizon); "sun" {"color","intensity" 0-2.5,"elevation" -1..1,"azimuth" 0-360} or null for no sun; "moons" up to 4 of {"color","size" 0.3-3,"azimuth","elevation" 5-85}; "stars" 0-1; "starColor"; "fog" {"color","density" 0-0.03}; "ambient" {"sky","ground","intensity" 0-1.2} (the fill light); "ceiling" {"height" 8-400,"color","glow" 0-1} (a roof such as cavern rock, glowing crystals or a dome; leave it out for open sky); "ground" {"color","visible"} (visible false for no ground, e.g. space); "light" {"color","intensity" 0-3,"radius" 10-300} (a lamp that goes with the viewer); "hills" true or false.';
  async function genAtmo(text, current) {
    if (!aiOK()) return undefined;
    try {
      const r = await MP.sample('Turn a description of a sky and atmosphere into ONE JSON object for a 3D engine. Return ONLY the JSON, no other text. ' + SCHEMA + '\n' + (current ? 'Current atmosphere: ' + JSON.stringify(current) + '\nChange request: ' : 'Description: ') + text, { modelTier: 'default' });
      const m = /\{[\s\S]*\}/.exec(r.text); return YX.ATMO.clean(JSON.parse(m[0]));
    } catch (e) { return undefined; }
  }
  function applyAtmo(obj, desc) { YX.setEnv({ atmosphere: obj, atmoDesc: desc || '' }, { instant: true }); try { YX.markDirty(); } catch (e) {} }
  function openAtmosphere() {
    closeAll(); exitLock();
    sheet('Sky & atmosphere · ' + nameOf(cur), (body, h) => {
      const desc = el('textarea', { rows: '4', placeholder: 'Describe the sky and the light, e.g. a green sky with three moons and drifting ash' }); desc.value = W.env.atmoDesc || ''; const msg = el('div', { class: 'muted', style: 'min-height:1.4em' });
      const chips = el('div', { class: 'row', style: 'flex-wrap:wrap;gap:6px' }); for (const pr of PRESETS) chips.append(el('button', { type: 'button', text: pr.name, onclick: () => { desc.value = pr.desc; applyAtmo(pr.atmo ? clone(pr.atmo) : null, pr.desc); msg.textContent = pr.name + ' applied. Edit the words and tap Apply to change it.'; } }));
      const instr = el('input', { placeholder: 'Change it: darker, add a third moon, make the haze red…' });
      const run = async (text, current, label) => { if (!aiOK()) { msg.textContent = 'Describing a sky needs an AI key (Config). The presets above work without one.'; return; } msg.textContent = 'Working on the sky…'; const a = await genAtmo(text, current); if (a === undefined) { msg.textContent = 'The AI could not make that into a sky. Try other words.'; return; } applyAtmo(a, label); msg.textContent = 'Done.'; };
      body.append(el('label', { text: 'Start from one of these, then change the words' }), chips, el('label', { text: 'The sky, in your words' }), desc, el('div', { class: 'row', style: 'margin-top:8px' }, el('button', { class: 'pri', type: 'button', text: 'Apply', onclick: () => run(desc.value, null, desc.value) })),
        el('label', { text: 'Adjust what is there' }), el('div', { class: 'row' }, instr, el('button', { type: 'button', text: 'Change', onclick: () => { if (instr.value.trim()) run(instr.value, W.env.atmo || {}, (W.env.atmoDesc ? W.env.atmoDesc + '; ' : '') + instr.value); } })), msg,
        el('div', { class: 'row', style: 'margin-top:12px' }, el('button', { type: 'button', text: 'Back to the ordinary sky', onclick: () => { applyAtmo(null, ''); desc.value = ''; msg.textContent = 'Ordinary sky.'; } }), el('button', { type: 'button', text: 'Close', onclick: h.close })));
    });
  }
  async function atmoCommand(text) { // "make the sky green with three moons"
    if (!aiOK()) { if (YX.needAI) YX.needAI('say', text); return; }
    setStatus('busy', 'Changing the sky…'); const a = await genAtmo(text, W.env.atmo || { note: 'ordinary Earth sky, no overrides' });
    if (a === undefined) { toast('Could not change the sky from that.'); return; } applyAtmo(a, (W.env.atmoDesc ? W.env.atmoDesc + '; ' : '') + text); toast('Sky changed.');
  }

  /* ================= the keyword ================= */
  const M = YX.mind, c0 = M && M.commit;
  if (M && c0) M.commit = function (text) {
    const t = String(text || '');
    if (/^\s*portals?\b[\s.!]*$/i.test(t)) { openHub(); return; }
    if (/^\s*(sky|atmosphere)\b[\s.!]*$/i.test(t)) { openAtmosphere(); return; }
    if (/^\s*(make|change|set|give|turn|paint|add|remove|put|let)\b[\s\S]*\b(sky|atmosphere|ceiling|moons?|stars?|horizon)\b/i.test(t) && !/\b(tree|house|building|bench|lamp|statue|sign|painting)\b/i.test(t)) { atmoCommand(t); return; }
    return c0.apply(this, arguments); };
  const chips = document.getElementById('chips'), addChip = () => { if (!chips || chips.querySelector('.mpPortalChipBtn')) return; const b = el('button', { type: 'button', class: 'chip mpPortalChipBtn', text: 'Portal' }); b.append(' ', el('em', { text: 'doorway to another space' })); b.addEventListener('click', (e) => { e.stopPropagation(); document.body.classList.remove('mpHelp'); openHub(); }); chips.insertBefore(b, chips.querySelector('.chip:not(.mpPortalChipBtn)')); };
  const addSky = () => { if (!chips || chips.querySelector('.mpSkyChipBtn')) return; const b = el('button', { type: 'button', class: 'chip mpSkyChipBtn', text: 'Sky' }); b.append(' ', el('em', { text: 'change the atmosphere' })); b.addEventListener('click', (e) => { e.stopPropagation(); document.body.classList.remove('mpHelp'); openAtmosphere(); }); chips.insertBefore(b, chips.querySelector('.chip:not(.mpSkyChipBtn)')); };
  if (chips) { addChip(); addSky(); new MutationObserver(() => { addChip(); addSky(); }).observe(chips, { childList: true }); }

  /* ================= saving, and a new world ================= */
  const o0 = YX.onChange; YX.onChange = function () { const r = o0 && o0.apply(this, arguments); if (cur !== 'root' && !busy) { try { setLocal(cur, liveDoc()); touch(key(cur)); } catch (e) {} } return r; };
  MP.spaces = {
    idxGet: () => idx, idxSet: (d) => { idx = normIdx(d); try { localStorage.setItem(CK('spaces'), JSON.stringify(idx)); } catch (e) {} ensureAreas(); flagPortals(); paintPortals(); paintSpaces(); }, count: () => Object.keys(idx.spaces).length,
    paintPortals, paintSpaces, toRoot: async () => { if (cur !== 'root') await enterSpace('root', { quiet: true }); },
    onWorldChanged: () => { idx = normIdx(ld('spaces', null)); cur = 'root'; docs = {}; YX.noAutosave = false; W.bound = 0; for (const a of MP.api.AREAS.slice()) if (a.startsWith('space-')) MP.api.AREAS.splice(MP.api.AREAS.indexOf(a), 1); ensureAreas(); },
    armAll: () => { for (const p of idx.portals) armed.add(p.id); },
    afterSync: () => { ensureAreas(); flagPortals(); paintPortals(); paintSpaces(); }, open: openHub,
  };
  document.head.append(el('style', { text: '#mpPortalChip{position:fixed;left:50%;bottom:calc(var(--bar-h,90px) + 64px);transform:translateX(-50%);z-index:29;padding:10px 18px;border-radius:999px;border:1px solid rgba(120,220,255,.8);background:rgba(8,16,24,.92);color:#dff6ff;font:600 13px/1 system-ui;max-width:80vw;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#mpFade{position:fixed;inset:0;background:#000;opacity:0;pointer-events:none;transition:opacity .22s;z-index:95}' }));
  setTimeout(() => { if (MP.spaces) MP.spaces.afterSync(); }, 1500);
})();
