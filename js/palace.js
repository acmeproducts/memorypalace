/* Memory Palace · config drawer, GitHub sync (last update wins, last three versions kept per area) and cards pinned in the world.
   Loads after the page. Nothing here blocks the world: it opens first, this is all in drawers. */
(function () {
  'use strict';
  const YX = window.YX, MP = window.MP; if (!YX || !MP) return;
  const W = YX.world, cfg = MP.cfg, PROV = MP.PROV;
  const $ = (s, r) => (r || document).querySelector(s);
  const el = (tag, attrs, ...kids) => { const e = document.createElement(tag); for (const k in attrs || {}) { if (k === 'class') e.className = attrs[k]; else if (k.startsWith('on')) e[k] = attrs[k]; else if (k === 'text') e.textContent = attrs[k]; else e.setAttribute(k, attrs[k]); } for (const c of kids.flat()) if (c != null) e.append(c.nodeType ? c : document.createTextNode(c)); return e; };
  const uid = () => Math.random().toString(36).slice(2, 10);
  const slug = (s) => String(s || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
  const device = (() => { try { let d = localStorage.getItem('mp.device'); if (!d) { d = 'dev-' + uid(); localStorage.setItem('mp.device', d); } return d; } catch (e) { return 'dev-' + uid(); } })();
  const AREAS = ['world', 'spaces', 'inventory', 'placements'];

  /* ================= styles and icons ================= */
  document.head.append(el('style', { text: `
#mpIcons{position:fixed;left:12px;top:78px;z-index:30;display:flex;flex-direction:column;gap:8px}
#mpIcons button{width:42px;height:42px;border-radius:50%;border:1px solid rgba(255,255,255,.3);background:rgba(14,16,22,.62);color:#f4efe6;display:grid;place-items:center;cursor:pointer;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);padding:0}
#mpIcons button:hover{background:rgba(14,16,22,.85)}#mpIcons svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
#mpIcons .dot{position:absolute;margin:-26px 0 0 28px;width:10px;height:10px;border-radius:50%;background:#9ca3af;border:1px solid #111}
#mpIcons .dot.ok{background:#22c55e}#mpIcons .dot.busy{background:#eab308}#mpIcons .dot.bad{background:#ef4444}
.mpd{position:fixed;top:0;bottom:0;right:0;width:min(440px,100vw);z-index:60;background:#f6f7f9;color:#0a0d12;font:400 14px/1.45 system-ui,sans-serif;box-shadow:-10px 0 40px rgba(0,0,0,.35);transform:translateX(105%);transition:transform .22s;display:flex;flex-direction:column;color-scheme:light}
.mpd.open{transform:none}.mpd header{display:flex;align-items:center;justify-content:space-between;padding:12px 16px;border-bottom:1px solid #dfe2e7;position:static;background:none;pointer-events:auto}
.mpd h2{margin:0;font:600 17px/1.2 system-ui}.mpd .body{overflow:auto;padding:12px 16px 40px;flex:1}
.mpd h3{margin:18px 0 6px;font:600 12px/1 system-ui;letter-spacing:.08em;text-transform:uppercase;color:#4a505a}
.mpd label{display:block;font-size:12px;color:#5b6270;margin:8px 0 3px}.mpd input,.mpd select,.mpd textarea{width:100%;box-sizing:border-box;padding:8px 10px;border:1px solid #cfd3d9;border-radius:8px;background:#fff;color:#0a0d12;font:inherit}
.mpd button{font:inherit;padding:7px 12px;border-radius:8px;border:1px solid #0a0d12;background:#fff;color:#0a0d12;cursor:pointer}.mpd button.pri{background:#ffd84a}.mpd button.x{border:0;background:none;font-size:22px;line-height:1;padding:2px 8px}
.mpd .row{display:flex;gap:8px;align-items:center}.mpd .row>*{min-width:0}.mpd .muted{color:#5b6270;font-size:12.5px}.mpd .prov{border:1px solid #dfe2e7;border-radius:10px;padding:8px 10px 10px;margin:8px 0;background:#fff}
.mpd .prov b{font-size:13px}.mpd .st{font-size:12.5px;margin:6px 0;padding:6px 8px;border-radius:8px;background:#eceef1}.mpd .st.bad{background:#fde7e5;color:#8a1c14}.mpd .st.ok{background:#e3f5e8;color:#14532d}
.mpd .ver{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:5px 0;border-bottom:1px solid #eceef1;font-size:12.5px}
.mpb{display:flex;gap:10px;overflow:auto;align-items:flex-start;padding:10px 12px 40px}.mpcol{flex:0 0 250px;background:#eceef1;border-radius:10px;padding:8px;min-height:80px}.mpcol.over{outline:2px solid #3b82f6}.mpcol h4{margin:0 0 6px;font:600 13px/1 system-ui;display:flex;justify-content:space-between;gap:4px;align-items:center}.mpd .mpcol h4 input.lane{border:1px solid transparent;background:transparent;font:600 14px system-ui;padding:4px 6px;flex:1;min-width:0}.mpd .mpcol h4 input.lane:focus{background:#fff;border-color:#cfd3d9}
.mpcard{background:#fff;border:1px solid #dfe2e7;border-radius:9px;padding:8px 9px;margin-bottom:7px;cursor:grab}.mpcard.dragging{opacity:.4}.mpcard .line{display:flex;align-items:center;gap:7px}.mpcard .ttl{flex:1;font-weight:700;color:#1f6feb;cursor:pointer;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;background:none;border:0;padding:0;text-align:left}
.mpcard .sd{width:12px;height:12px;border-radius:50%;border:1px solid #6b7280;cursor:pointer;flex:none;padding:0}.mpcard .chip{font-size:11.5px;color:#5b6270;border:1px solid #dfe2e7;border-radius:999px;padding:1px 7px}
.mpcard .det{margin-top:8px}.mpcard .md{padding:7px 9px;background:#f8fafc;border:1px solid #dfe2e7;border-radius:8px;min-height:44px;white-space:pre-wrap;word-break:break-word;cursor:text}.mpcard .md a{color:#1d4ed8}
#mpNear{position:fixed;left:50%;bottom:calc(var(--bar-h,150px) + 16px);transform:translateX(-50%);z-index:29;display:none;padding:9px 16px;border-radius:999px;border:1px solid rgba(255,216,74,.7);background:rgba(20,18,12,.9);color:#f4efe6;font:600 13px/1 system-ui;cursor:pointer;max-width:80vw;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
@media(max-width:640px){#mpIcons{top:auto;bottom:calc(var(--bar-h,150px) + 70px)}}

.mpcol{flex:0 0 min(88vw,330px)}
.mpcard{position:relative;cursor:default;padding:9px 10px;touch-action:pan-y}.mpcard.hit{border-color:#3b82f6}.mpcard.dragging{opacity:.55;box-shadow:0 8px 24px rgba(0,0,0,.25)}
.mpcard .line{display:flex;align-items:center;gap:8px;padding-right:56px}.mpcard .ttl{flex:0 1 auto;max-width:100%}
.mpcard .lk{display:inline-flex;align-items:center;gap:8px;flex:none}.mpcard .lk a,.mpcard .lk span.empty{font-size:12px;text-decoration:none;color:#1f6feb}.mpcard .lk .empty{color:#9ca3af}
.mpcard .sd{width:14px;height:14px;padding:0}.mpcard .pal{gap:6px;flex-wrap:wrap;margin:6px 0 0}.mpcard .pal button{width:20px;height:20px;border-radius:50%;border:1px solid #6b7280;padding:0}
.mpcard .ic{position:absolute;top:8px;border:0!important;background:transparent!important;padding:2px!important;color:#1f6feb;display:inline-flex}.mpcard .ic svg{width:15px;height:15px;fill:currentColor}.mpcard .ic.cp{right:30px}.mpcard .ic.ar{right:8px}
.mpcard .ctags{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px}.mpcard .chip{font-size:12px;color:#5b6270;border:1px solid #dfe2e7;border-radius:999px;padding:2px 8px;background:#fff;display:inline-flex;align-items:center;gap:2px}.mpcard .chip.plat,.mpcard .chip.lin,.mpcard button.tsb{color:#1f6feb}
.mpcard .chip button{border:0;background:none;padding:0 2px;font-size:14px;line-height:1}.mpcard .chip .sx{cursor:pointer;font-weight:800;color:#999}
.mpcard .det.collapsed{display:none}.mpcard .grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}.mpcard .f{display:flex;flex-direction:column;gap:3px;min-width:0}.mpcard .f.full{grid-column:1/-1}.mpcard .f.pull{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
.mpcard .f label{font-size:11px;color:#5b6270;font-weight:600;margin:0}.mpcard select{max-width:100%;text-overflow:ellipsis}
.mpcard .ite{display:flex;flex-direction:column;gap:5px}.mpcard .ite-a{display:flex;flex-wrap:wrap;gap:4px;min-height:22px}.mpcard .ite-r{display:flex;gap:5px}.mpcard .ite-w{position:relative;flex:1;display:flex}.mpcard .ite-w input{flex:1;padding-right:26px}.mpcard .ite-x{position:absolute;right:4px;top:50%;transform:translateY(-50%);border:0!important;background:none!important;padding:0 4px!important;font-size:16px;color:#5b6270}
.mpcard .ite-l{font-size:10px;color:#5b6270;font-weight:600;text-transform:uppercase;letter-spacing:.04em}.mpcard .ite-s{display:flex;flex-wrap:wrap;gap:4px}
.mpcard .md{padding:8px 10px;background:#f8fafc;border:1px solid #dfe2e7;border-radius:10px;min-height:72px;white-space:normal;word-break:break-word;line-height:1.45;cursor:text}.mpcard .md p{margin:0 0 8px}.mpcard .md p:last-child{margin-bottom:0}.mpcard .md ul{margin:0 0 8px 18px;padding:0}.mpcard .md a{color:#1d4ed8;text-decoration:underline}.mpcard .md code{background:#e2e8f0;padding:1px 4px;border-radius:4px;font-size:12px}.mpcard .md pre{background:#0f172a;color:#e2e8f0;padding:8px;border-radius:8px;overflow:auto}.mpcard .md .ph{color:#94a3b8}.mpcard .md img{max-width:100%;border-radius:8px}
.mpcard .att{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:4px;font-size:12.5px}.mpcard .att li{display:flex;justify-content:space-between;gap:8px;align-items:center}.mpcard .att button{border:0;background:none;padding:0 4px;font-size:16px;color:#777}.mpcard .ae{display:flex;flex-direction:column;gap:6px}.mpcard .att-add{display:inline-flex;align-self:flex-start;cursor:pointer;font-size:12px;color:#1f6feb;border:1px dashed #cfd3d9;border-radius:8px;padding:5px 10px}
.mpcol h4 .tw{border:0;background:none;padding:0 4px;font-size:14px}

.jchip{background:#ffd84a!important;border:1px solid #0a0d12!important;border-radius:999px!important;padding:4px 12px!important;font-weight:600!important}
.mpcard .rel{display:flex;flex-wrap:wrap;gap:4px}.mpcard .rel .chip{padding:2px 6px}.mpcard .rel .chip button.tsb{border:0;background:none;padding:0 2px;color:#1f6feb;font-size:12px}
` }));
  const ic = (d) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.innerHTML = d; return s; };
  const ICO = {
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    cards: '<rect x="3" y="4" width="6" height="16" rx="1.5"/><rect x="11" y="4" width="6" height="10" rx="1.5"/><path d="M19.5 6.5v6"/>',
  };
  const icons = el('div', { id: 'mpIcons' });
  const bCfg = el('button', { type: 'button', title: 'Config', 'aria-label': 'Config' }, ic(ICO.gear)), syncDot = el('i', { class: 'dot' });
  icons.append(bCfg, syncDot); // the gear lives in the menu (Config); this stays off the screen
  function exitLock() { try { if (document.pointerLockElement) document.exitPointerLock(); } catch (e) {} }
  // while a drawer is open, nothing behind it takes keys
  const inDrawer = (e) => e.target && e.target.closest && e.target.closest('.mpd');
  for (const t of ['keydown', 'keyup', 'keypress']) window.addEventListener(t, (e) => { if (document.querySelector('.mpd.open') && inDrawer(e)) e.stopImmediatePropagation(); }, true);

  /* ================= base64 / GitHub contents ================= */
  const enc = (s) => { const u = new TextEncoder().encode(s); let b = ''; for (let i = 0; i < u.length; i += 0x8000) b += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(b); };
  const dec = (b) => { const bin = atob(String(b).replace(/\n/g, '')), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return new TextDecoder().decode(u); };
  const ghOK = () => cfg.gh.owner && cfg.gh.repo && slug(cfg.world);
  const ghURL = (path) => 'https://api.github.com/repos/' + encodeURIComponent(cfg.gh.owner) + '/' + encodeURIComponent(cfg.gh.repo) + '/contents/' + path.split('/').map(encodeURIComponent).join('/');
  const ghHdr = (accept) => Object.assign({ Accept: accept || 'application/vnd.github+json' }, cfg.gh.token ? { Authorization: 'Bearer ' + cfg.gh.token } : {});
  const pathOf = (area) => 'palace/' + slug(cfg.world) + '/' + area + '.json';
  const etags = {};
  async function ghGet(area, fresh) { // -> { sha, doc } | null (no file) | 'same' (not changed)
    const p = pathOf(area), h = ghHdr(); if (etags[p] && !fresh) h['If-None-Match'] = etags[p].tag;
    const r = await fetch(ghURL(p) + '?ref=' + encodeURIComponent(cfg.gh.branch || 'main') + '&_=' + (etags[p] && !fresh ? '' : Date.now()), { headers: h, cache: 'no-store' });
    if (r.status === 304) return 'same'; if (r.status === 404) { delete etags[p]; return null; }
    if (!r.ok) throw new Error('GitHub ' + r.status + ': ' + ((await r.json().catch(() => ({}))).message || ''));
    const j = await r.json(); let txt;
    if (j.content) txt = dec(j.content); else { const rr = await fetch(ghURL(p) + '?ref=' + encodeURIComponent(cfg.gh.branch || 'main'), { headers: ghHdr('application/vnd.github.raw+json'), cache: 'no-store' }); if (!rr.ok) throw new Error('GitHub ' + rr.status); txt = await rr.text(); }
    const t = r.headers.get('ETag'); if (t) etags[p] = { tag: t };
    return { sha: j.sha, doc: JSON.parse(txt) };
  }
  async function ghPut(area, doc, sha, msg) {
    const body = { message: msg, content: enc(JSON.stringify(doc)), branch: cfg.gh.branch || 'main' }; if (sha) body.sha = sha;
    const r = await fetch(ghURL(pathOf(area)), { method: 'PUT', headers: Object.assign({ 'Content-Type': 'application/json' }, ghHdr()), body: JSON.stringify(body) });
    if (r.status === 409 || r.status === 422) return 'conflict';
    if (r.status === 404) throw new Error('repo not found, or the token cannot write to it. Check the owner and repo spelling (' + cfg.gh.owner + '/' + cfg.gh.repo + ') and the token.');
    if (!r.ok) throw new Error('GitHub ' + r.status + ': ' + ((await r.json().catch(() => ({}))).message || ''));
    delete etags[pathOf(area)]; return 'ok';
  }

  /* ================= areas: where each kind of data lives locally and how it is applied ================= */
  const CK = (a) => 'mp.local.' + (slug(cfg.world) || '_') + '.' + a;
  const ld = (a, d) => { try { const c = JSON.parse(localStorage.getItem(CK(a)) || 'null'); if (c) return c; } catch (e) {} return d; };
  let inv = ld('inventory', []); if (!Array.isArray(inv)) inv = [];
  let plc = normPlc(ld('placements', null)), applying = false;
  const A = {
    world: { get: () => { const d = YX.serialize(); delete d.player; return d; }, set: (d) => { applying = true; try { YX.restore(d, { instant: true, player: false }); known = null; try { localStorage.setItem('yanchu.world.v1', JSON.stringify(YX.serialize())); } catch (e) {} } finally { applying = false; } } },
    spaces: { get: () => (MP.spaces ? MP.spaces.idxGet() : { spaces: {}, portals: [] }), set: (d) => { if (MP.spaces) MP.spaces.idxSet(d); } },
    inventory: { get: () => inv, set: (d) => { inv = Array.isArray(d) ? d : []; try { localStorage.setItem(CK('inventory'), JSON.stringify(inv)); } catch (e) {} paintInv(); } },
    placements: { get: () => plc, set: (d) => { plc = normPlc(d); try { localStorage.setItem(CK('placements'), JSON.stringify(plc)); } catch (e) {} texCache.clear(); syncMarkers(true); loadPlaced(); paintLib(); } },
  };

  /* ================= sync: last update wins; the file keeps the last three earlier versions ================= */
  const SK = () => 'mp.sync.' + slug(cfg.world);
  let ss = {}; const loadSS = () => { try { ss = JSON.parse(localStorage.getItem(SK()) || '{}'); } catch (e) { ss = {}; } for (const a of AREAS) ss[a] = ss[a] || { seen: 0, localAt: 0, hash: '' }; };
  const saveSS = () => { try { localStorage.setItem(SK(), JSON.stringify(ss)); } catch (e) {} };
  let status = { kind: '', text: '' };
  const setStatus = (kind, text) => { status = { kind, text }; syncDot.className = 'dot ' + (kind || ''); syncDot.title = text; const s = $('#mpSync'); if (s) { s.className = 'st ' + kind; s.textContent = text; } };
  const hashOf = (o) => { const s = JSON.stringify(o); let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return String(h); };
  function touch(area) { // a local change
    if (applying || !ghOK()) return; if (area === 'world') { const i = document.getElementById('intro'); if (i && !i.classList.contains('off')) return; } // the title card borrows the sky: that is not an edit
    const d = A[area].get(), h = hashOf(d); if (h === ss[area].hash) return;
    ss[area].hash = h; ss[area].localAt = Date.now(); saveSS(); schedule();
  }
  let pushT = 0, busy = false;
  const schedule = () => { clearTimeout(pushT); pushT = setTimeout(() => sync(), 8000); };
  async function sync() {
    if (!ghOK()) { setStatus('', 'Saved on this device only. Add a world name and a GitHub repo in Config to share it.'); return; }
    if (busy) { schedule(); return; } busy = true; loadSSIfNeeded();
    try {
      setStatus('busy', 'Syncing…'); let wrote = 0, took = 0;
      for (const area of AREAS) {
        const st = ss[area], remote = await ghGet(area);
        if (remote === 'same') { if (st.localAt > st.seen && cfg.gh.token) wrote += (await push(area, undefined)) ? 1 : 0; continue; }
        const ru = remote && remote.doc ? remote.doc.updatedAt || 0 : 0;
        if (remote && ru > st.seen && ru >= st.localAt) { A[area].set(remote.doc.data); st.seen = st.localAt = ru; st.hash = hashOf(A[area].get()); took++; }
        else if (A[area].get() != null && (st.localAt > (remote ? ru : 0) || (!remote && A[area].get && hasContent(area)))) { if (cfg.gh.token) wrote += (await push(area, remote)) ? 1 : 0; else { setStatus('bad', 'Read-only: add a GitHub token to save changes to the repo.'); busy = false; return; } }
        else st.seen = ru;
      }
      saveSS(); const t = new Date().toLocaleTimeString(); setStatus('ok', 'Synced ' + t + (took ? ' · pulled ' + took : '') + (wrote ? ' · saved ' + wrote : ''));
      if ($('#mpVers')) paintVersions();
    } catch (e) { setStatus('bad', 'Sync failed: ' + (e.message || e)); }
    busy = false;
  }
  const hasContent = (area) => area === 'spaces' ? !!(MP.spaces && MP.spaces.count()) : area.startsWith('space-') ? A[area] && A[area].get() != null : area === 'inventory' ? inv.length > 0 : area === 'world' ? W.objs && W.objs.size > 0 : plc.items.length > 0;
  function loadSSIfNeeded() { if (!ss._w || ss._w !== slug(cfg.world)) { loadSS(); ss._w = slug(cfg.world); } }
  async function push(area, remote, forceData) {
    for (let tries = 0; tries < 4; tries++) {
      if (tries > 0 || remote === undefined || remote === 'same') remote = await ghGet(area, true);
      const prev = remote && remote.doc, now = Math.max(Date.now(), (prev && prev.updatedAt || 0) + 1);
      const hist = prev ? [{ rev: prev.rev || 0, updatedAt: prev.updatedAt || 0, by: prev.by || '', data: prev.data }].concat(prev.history || []).slice(0, 3) : [];
      const doc = { area, world: cfg.world, rev: (prev && prev.rev || 0) + 1, updatedAt: now, by: device, data: forceData || A[area].get(), history: hist };
      const r = await ghPut(area, doc, remote && remote.sha, 'palace ' + slug(cfg.world) + '/' + area + ' r' + doc.rev + ' by ' + device);
      if (r === 'ok') { ss[area].seen = ss[area].localAt = now; ss[area].hash = hashOf(A[area].get()); return true; }
      remote = undefined;
    }
    throw new Error('the file kept changing under us, try again');
  }
  setInterval(() => { if (!document.hidden && ghOK() && !document.querySelector('.mpd.open input:focus,.mpd.open textarea:focus')) sync(); }, 20000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) sync(); });
  const o0 = YX.onChange; YX.onChange = function () { const r = o0 && o0.apply(this, arguments); try { if (slug(cfg.world)) localStorage.setItem(CK('world'), JSON.stringify(A.world.get())); } catch (e) {} touch('world'); return r; };

  /* ================= config drawer ================= */
  function drawer(id, title) { const d = el('aside', { class: 'mpd', id, role: 'dialog', 'aria-label': title }); d.append(el('header', {}, el('h2', { text: title }), el('button', { class: 'x', type: 'button', 'aria-label': 'Close', onclick: () => closeAll(), text: '×' })), el('div', { class: 'body' })); d.addEventListener('click', (e) => e.stopPropagation()); d.addEventListener('pointerdown', (e) => e.stopPropagation()); document.body.append(d); return d; }
  const dCfg = drawer('mpCfg', 'Config'), dCards = drawer('mpCards', 'Card');
  function closeAll() { try { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); } catch (e) {} dCfg.classList.remove('open'); dCards.classList.remove('open'); }
  function openCfg(focus, said) { closeAll(); exitLock(); paintCfg(said); dCfg.classList.add('open'); if (focus === 'ai') setTimeout(() => { const i = $('#mpk-' + (MP.chain()[0] || cfg.order[0]), dCfg); if (i) i.focus(); }, 250); }
  MP.openDrawer = (what, said) => openCfg(what, said);
  bCfg.onclick = (e) => { e.stopPropagation(); dCfg.classList.contains('open') ? closeAll() : openCfg(); };
  icons.addEventListener('pointerdown', (e) => e.stopPropagation()); icons.addEventListener('click', (e) => e.stopPropagation());

  function paintCfg(said) {
    const b = $('.body', dCfg); b.textContent = '';
    if (said) b.append(el('div', { class: 'st', text: 'Needs an AI key: “' + said + '”. Add one below and it runs right away.' }));
    b.append(el('h3', { text: 'World' }), el('div', { class: 'row' }, el('b', { text: cfg.world || '(none yet)' }), el('span', { style: 'flex:1' }), el('button', { type: 'button', text: 'Switch world…', onclick: () => { closeAll(); openStart(); } })),
      el('div', { class: 'st', id: 'mpSync', text: status.text || 'Saved on this device only.' }), el('div', { class: 'row' }, el('button', { class: 'pri', type: 'button', text: 'Save & sync now', onclick: saveCfg }), el('button', { type: 'button', text: 'Test GitHub', onclick: testGH })));
    b.append(el('button', { type: 'button', text: 'Card badge…', style: 'margin-top:8px', onclick: () => openBadge() }));
    b.append(el('h3', { text: 'Inventory' }), el('div', { class: 'muted', text: 'What you have built, and the portals to other spaces. Tap Jump or Enter to go there.' }), el('div', { id: 'mpInv' }), el('div', { id: 'mpPortals' })); paintInv(); if (MP.spaces) MP.spaces.paintPortals();
    b.append(el('h3', { text: 'Library' }), el('div', { class: 'muted', text: 'Cards standing in this world. Tap Jump to go there.' }), el('div', { id: 'mpLib' }), el('div', { id: 'mpSpaces' })); paintLib(); loadPlaced(); if (MP.spaces) MP.spaces.paintSpaces();
    b.append(el('h3', { text: 'GitHub storage' }), el('div', { class: 'muted', text: 'Where this world is kept: palace/<world>/world.json, placements.json and inventory.json. Each file keeps the three versions before the current one. Last update wins.' }),
      el('div', { class: 'row' }, el('div', {}, el('label', { text: 'Owner' }), el('input', { id: 'mpOwner', value: cfg.gh.owner, placeholder: 'acmeproducts' })), el('div', {}, el('label', { text: 'Repo' }), el('input', { id: 'mpRepo', value: cfg.gh.repo, placeholder: 'stuff' })), el('div', {}, el('label', { text: 'Branch' }), el('input', { id: 'mpBranch', value: cfg.gh.branch || 'main' }))),
      el('label', { text: 'Token (fine-grained, Contents: read & write on that repo)' }), el('input', { id: 'mpTok', type: 'password', value: cfg.gh.token, autocomplete: 'off', placeholder: 'github_pat_…' }));
    b.append(el('h3', { text: 'Card boards' }), el('div', { class: 'muted', text: 'Where the kanban boards are (the same files kanban.html uses). Cards are read from and saved to these in place. Leave the token empty to use the one above.' }),
      el('div', { class: 'row' }, el('div', {}, el('label', { text: 'Owner' }), el('input', { id: 'mpbOwner', value: cfg.boards.owner })), el('div', {}, el('label', { text: 'Repo' }), el('input', { id: 'mpbRepo', value: cfg.boards.repo })), el('div', {}, el('label', { text: 'Branch' }), el('input', { id: 'mpbBranch', value: cfg.boards.branch || 'main' }))),
      el('label', { text: 'Token (optional)' }), el('input', { id: 'mpbTok', type: 'password', value: cfg.boards.token, autocomplete: 'off', placeholder: 'same as above if empty' }));
    b.append(el('h3', { text: 'AI (first one with a key is tried first)' }));
    cfg.order.forEach((p, i) => {
      const dl = el('datalist', { id: 'mpm-' + p });
      b.append(el('div', { class: 'prov' }, el('div', { class: 'row' }, el('b', { text: PROV[p].name + (i === 0 ? ' · primary' : '') }), el('span', { style: 'flex:1' }), el('button', { type: 'button', text: '↑', title: 'Move up', onclick: () => { readCfg(); if (i > 0) { [cfg.order[i - 1], cfg.order[i]] = [cfg.order[i], cfg.order[i - 1]]; } MP.save(); paintCfg(said); } }), el('button', { type: 'button', text: '↓', title: 'Move down', onclick: () => { readCfg(); if (i < cfg.order.length - 1) { [cfg.order[i + 1], cfg.order[i]] = [cfg.order[i], cfg.order[i + 1]]; } MP.save(); paintCfg(said); } })),
        el('label', { text: 'API key' }), el('input', { id: 'mpk-' + p, type: 'password', value: cfg.providers[p].key, autocomplete: 'off', spellcheck: 'false' }),
        el('label', { text: 'Model' }), el('div', { class: 'row' }, el('input', { id: 'mpmo-' + p, value: cfg.providers[p].model, list: 'mpm-' + p }), el('button', { type: 'button', text: 'Load', onclick: async (ev) => { readCfg(); ev.target.disabled = true; try { const ms = await MP.listModels(p); dl.textContent = ''; ms.forEach((m) => dl.append(el('option', { value: m }))); ev.target.textContent = ms.length + ' ✓'; } catch (e) { ev.target.textContent = 'Load'; alert(e.message || e); } ev.target.disabled = false; } })), dl));
    });
    { const bs = el('select', { id: 'mpbuildP' }); bs.append(el('option', Object.assign({ value: '', text: 'Same as above' }, !cfg.build.provider ? { selected: '' } : {}))); for (const pp of cfg.order) bs.append(el('option', Object.assign({ value: pp, text: PROV[pp].name }, cfg.build.provider === pp ? { selected: '' } : {})));
      b.append(el('h3', { text: 'Building objects' }), el('div', { class: 'muted', text: 'Objects the AI invents come out better from a stronger model. Pick a provider (and a model, e.g. claude-sonnet-4-5) just for building; everything else keeps using the list above.' }), bs, el('label', { text: 'Model for building (optional)' }), el('input', { id: 'mpbuildM', value: cfg.build.model || '', placeholder: 'leave empty for that provider’s model above' })); }
    b.append(el('div', { class: 'muted', text: 'Keys and the token stay in this browser. They are never written to the repo.' }));
    b.append(el('h3', { text: 'Restore' }), el('div', { id: 'mpVers' })); paintVersions();
  }
  function readCfg() {
    const v = (id) => { const e = $('#' + id, dCfg); return e ? e.value.trim() : null; };
    if (v('mpWorld') !== null) cfg.world = v('mpWorld'); if (v('mpOwner') !== null) { cfg.gh.owner = v('mpOwner'); cfg.gh.repo = v('mpRepo'); cfg.gh.branch = v('mpBranch') || 'main'; cfg.gh.token = v('mpTok'); }
    if (v('mpbuildP') !== null) { cfg.build.provider = v('mpbuildP'); cfg.build.model = v('mpbuildM') || ''; }
    if (v('mpbOwner') !== null) { cfg.boards.owner = v('mpbOwner'); cfg.boards.repo = v('mpbRepo'); cfg.boards.branch = v('mpbBranch') || 'main'; cfg.boards.token = v('mpbTok'); }
    for (const p of cfg.order) { const k = v('mpk-' + p); if (k !== null) { cfg.providers[p].key = k; cfg.providers[p].model = v('mpmo-' + p) || PROV[p].model; } }
  }
  async function saveCfg() {
    const was = slug(cfg.world); readCfg(); MP.save(); MP.keysChanged();
    if (slug(cfg.world) !== was) { loadSS(); ss._w = slug(cfg.world); plc = normPlc(ld('placements', null)); inv = ld('inventory', []); if (!Array.isArray(inv)) inv = []; syncMarkers(true); }
    primeSS(); saveSS(); await sync(); loadPlaced();
  }
  function primeSS() { for (const a of AREAS) if (!ss[a].hash) ss[a].hash = hashOf(A[a].get()); } // first time on this device for this world: nothing counts as a local change yet, so the repo's copy wins
  async function testGH() { readCfg(); if (!ghOK()) return setStatus('bad', 'Enter a world name, owner and repo first.'); try { const r = await fetch('https://api.github.com/repos/' + cfg.gh.owner + '/' + cfg.gh.repo, { headers: ghHdr() }); if (!r.ok) throw new Error(r.status + ' ' + ((await r.json().catch(() => ({}))).message || '')); const j = await r.json(); setStatus('ok', 'Repo found' + (j.permissions && j.permissions.push ? ', you can write.' : cfg.gh.token ? ', but this token cannot write.' : '. Add a token to write.')); } catch (e) { setStatus('bad', 'GitHub: ' + (e.message || e)); } }
  async function paintVersions() {
    const box = $('#mpVers'); if (!box) return; box.textContent = ''; if (!ghOK()) { box.append(el('div', { class: 'muted', text: 'Set a world name and repo to keep earlier versions.' })); return; }
    for (const area of AREAS) {
      let r; try { r = await ghGet(area, true); } catch (e) { box.append(el('div', { class: 'muted', text: area + ': ' + e.message })); continue; }
      const sec = el('div', {}, el('b', { text: area.charAt(0).toUpperCase() + area.slice(1) })); box.append(sec);
      const list = r && r.doc ? [{ cur: true, rev: r.doc.rev, updatedAt: r.doc.updatedAt, by: r.doc.by, data: r.doc.data }].concat(r.doc.history || []) : [];
      if (!list.length) sec.append(el('div', { class: 'muted', text: 'Nothing saved yet.' }));
      list.forEach((v) => sec.append(el('div', { class: 'ver' }, el('span', { text: (v.cur ? 'current · ' : '') + new Date(v.updatedAt).toLocaleString() + ' · ' + (v.by === device ? 'this device' : v.by || '?') }), v.cur ? null : el('button', { type: 'button', text: 'Restore', onclick: async () => { if (!confirm('Restore the ' + area + ' from ' + new Date(v.updatedAt).toLocaleString() + '? It becomes the newest version for every device.')) return; try { A[area].set(JSON.parse(JSON.stringify(v.data))); ss[area].hash = ''; ss[area].localAt = Date.now(); saveSS(); await push(area, undefined); saveSS(); setStatus('ok', 'Restored ' + area + '.'); paintVersions(); } catch (e) { setStatus('bad', 'Restore failed: ' + (e.message || e)); } } }))));
    }
  }

  const PLATFORMS0 = ['Gemini', 'Claude', 'ChatGPT', 'Perplexity'], LINEAGES = ['pre-base', 'base', 'pre-ship', 'ship', 'post-ship', 'post-ship-plus-1', 'post-ship-plus-x'];
  const COLORS = { gray: '#9ca3af', red: '#ef4444', yellow: '#eab308', green: '#22c55e', blue: '#3b82f6', orange: '#f97316', white: '#ffffff', black: '#111827' }, CN = Object.keys(COLORS);
  const normColor = (c) => (CN.includes(String(c || '').trim().toLowerCase()) ? String(c).trim().toLowerCase() : 'gray');
  const normLineage = (v) => (LINEAGES.includes(String(v || '').trim().toLowerCase()) ? String(v).trim().toLowerCase() : LINEAGES[0]);
  const normTags = (v) => { const arr = Array.isArray(v) ? v : typeof v === 'string' ? v.split(',') : []; return [...new Set(arr.map((x) => String(x == null ? '' : x).trim().toLowerCase()).filter(Boolean))].sort((a, b) => a.localeCompare(b)); };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  /* links and notes: the same rules as kanban.html, plus bare domains. "https://" and the ".com" may be left out. */
  const SCHEME = /^[a-zA-Z][a-zA-Z\d+\-.]*:\/\//, TLDS = 'com|org|net|io|ai|dev|app|co|edu|gov|me|us|uk|info|xyz|tv|gg|ly|fm|so|sh|cc|ca|de|fr|jp|in|au|nl|se|ch|be|it|es|ru|cn|kr|br|mx';
  function normalizeUrl(url) { const v = String(url || '').trim(); if (!v) return ''; if (SCHEME.test(v)) return v; if (/^[\w.-]+\.[a-zA-Z]{2,}(?:[\/:?#]|$)/.test(v)) return 'https://' + v; if (/^[\w-]+$/.test(v)) return 'https://' + v + '.com'; return v; }
  function normalizeShorthandUrl(url) { const raw = String(url || '').trim(); if (!raw) return ''; if (SCHEME.test(raw)) return raw; const m = raw.match(/^([^\/?#]+)(.*)$/); if (!m) return 'https://' + raw; let host = m[1]; const rest = m[2]; if (!host.includes('.')) host += '.com'; return 'https://' + host + rest; }
  function shorthandToMarkdown(text) {
    return String(text || '').replace(/(^|[\s(>])([A-Za-z0-9][^\n<>()\[\]]*?\S)\s*--\s*([^\s<>()]+)(?=$|[\s),.!?])/g, (match, prefix, label, rawUrl) => { const l = label.trim(), u = normalizeShorthandUrl(rawUrl); if (!l || !u) return match; return prefix + '[**' + l + '**](' + u + ')'; });
  }
  function preprocessNotes(s) {
    const chunks = [], protect = (t) => t.replace(/!?\[[^\]]+\]\([^)]+\)/g, (m) => { chunks.push(m); return '\u0001' + (chunks.length - 1) + '\u0002'; });
    let t = protect(String(s || ''));
    t = shorthandToMarkdown(t); t = protect(t);
    t = t.replace(/https?:\/\/[^\s<>"]+/g, (raw) => { const tr = raw.replace(/[),.;!?]+$/g, ''), suffix = raw.slice(tr.length); let label = 'link'; try { label = (new URL(tr).hostname || '').replace(/^www\./i, '') || 'link'; } catch (e) { return raw; } return '[' + label + '](' + tr + ')' + suffix; });
    t = protect(t);
    t = t.replace(new RegExp('(^|[\\s(>])((?:www\\.)?[a-z0-9][a-z0-9-]*(?:\\.[a-z0-9-]+)*\\.(?:' + TLDS + ')(?:[/?#][^\\s<>"]*)?)(?=$|[\\s),.;!?])', 'gi'), (m, pre, dom) => { const tr = dom.replace(/[),.;!?]+$/g, ''); return pre + '[' + tr.replace(/^www\./i, '').replace(/\/$/, '') + '](https://' + tr + ')'; });
    return t.replace(/\u0001(\d+)\u0002/g, (_, i) => chunks[+i]);
  }
  const linkify = (s) => String(s || '').replace(/(?<!\]\()https?:\/\/[^\s)]+(?![^<]*>)/g, '<a href="$&" target="_blank" rel="noopener">$&</a>');
  const inline = (t) => String(t || '').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\*([^*]+)\*/g, '<em>$1</em>').replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  function renderMarkdown(source) {
    const lines = esc(preprocessNotes(source || '')).replace(/!\[[^\]]*\]\((data:image\/[a-zA-Z0-9+.-]+;base64,[^)]+)\)/g, '<img src="$1" alt="pasted"/>').split(/\r?\n/); let html = '', inList = false, inCode = false;
    for (const line of lines) {
      if (line.startsWith('```')) { html += inCode ? '</code></pre>' : '<pre><code>'; inCode = !inCode; continue; }
      if (inCode) { html += line + '\n'; continue; }
      const li = line.match(/^\s*[-*]\s+(.*)$/); if (li) { if (!inList) { html += '<ul>'; inList = true; } html += '<li>' + inline(linkify(li[1])) + '</li>'; continue; }
      if (inList) { html += '</ul>'; inList = false; } if (/^\s*$/.test(line)) continue;
      const h = line.match(/^#{1,3} (.*)$/); html += h ? '<p><strong>' + inline(linkify(h[1])) + '</strong></p>' : '<p>' + inline(linkify(line)) + '</p>';
    }
    if (inList) html += '</ul>'; if (inCode) html += '</code></pre>'; return html;
  }
  /* ================= boards: the card boards of kanban.html, read and written in place =================
     A card lives on a board (one JSON file per board, the same files kanban.html uses). The world keeps only where cards stand.
     Saving is card by card: fetch the latest board, change only the cards that changed (the newer edit of each card wins), write. */
  const bTok = () => cfg.boards.token || cfg.gh.token;
  const bOK = () => cfg.boards.owner && cfg.boards.repo;
  const bURL = (path) => 'https://api.github.com/repos/' + encodeURIComponent(cfg.boards.owner) + '/' + encodeURIComponent(cfg.boards.repo) + '/contents/' + path.split('/').map(encodeURIComponent).join('/');
  const bHdr = (more) => Object.assign({ Accept: 'application/vnd.github+json' }, bTok() ? { Authorization: 'Bearer ' + bTok() } : {}, more || {});
  const bEtag = {};
  async function bGet(path, fresh) { // -> { sha, json } | null
    if (!bOK()) throw new Error('Set the boards repo in Config.');
    const h = bHdr(); const c = bEtag[path]; if (c && !fresh) h['If-None-Match'] = c.tag;
    const r = await fetch(bURL(path) + '?ref=' + encodeURIComponent(cfg.boards.branch || 'main') + (fresh || !c ? '&_=' + Date.now() : ''), { headers: h, cache: 'no-store' });
    if (r.status === 304 && c) return c.res; if (r.status === 404) return null;
    if (!r.ok) throw new Error('GitHub ' + r.status + ': ' + ((await r.json().catch(() => ({}))).message || ''));
    const j = await r.json(); let txt; if (j.content) txt = dec(j.content); else { const rr = await fetch(bURL(path) + '?ref=' + encodeURIComponent(cfg.boards.branch || 'main'), { headers: bHdr({ Accept: 'application/vnd.github.raw+json' }), cache: 'no-store' }); if (!rr.ok) throw new Error('GitHub ' + rr.status); txt = await rr.text(); }
    const res = { sha: j.sha, json: JSON.parse(txt) }, t = r.headers.get('ETag'); if (t) bEtag[path] = { tag: t, res }; return res;
  }
  const boardSlug = (name) => (String(name || '').toLowerCase().trim().replace(/[^A-Za-z0-9_-]+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '') || 'kanban');
  const boards = new Map(); let index = null, indexAt = 0;
  async function loadIndex(force) {
    if (index && !force && Date.now() - indexAt < 60000) return index;
    const r = await bGet('kanban-boards.json', force), list = r && r.json && Array.isArray(r.json.boards) ? r.json.boards : [];
    index = list.filter((b) => b && b.name && !b.archived).map((b) => ({ name: b.name, slug: boardSlug(b.name), count: +b.cardCount || 0 })); indexAt = Date.now(); return index;
  }
  const boardName = (slug) => { const i = (index || []).find((x) => x.slug === slug); return i ? i.name : slug; };
  function normBoard(d) {
    d = d && typeof d === 'object' ? d : {}; d.cards = Array.isArray(d.cards) ? d.cards : []; d.archive = Array.isArray(d.archive) ? d.archive : []; d.platforms = Array.isArray(d.platforms) && d.platforms.length ? d.platforms : PLATFORMS0.slice(); d.stages = Array.isArray(d.stages) && d.stages.length ? d.stages : ['Done', 'Doing', 'Next']; d.collapsed = d.collapsed || {};
    for (const c of d.cards.concat(d.archive)) { c.platform = c.platform || d.platforms[0]; c.lineage = c.lineage || LINEAGES[0]; c.dev = c.dev || ''; c.live = c.live || ''; c.tags = Array.isArray(c.tags) ? c.tags : []; c.notes = c.notes || ''; c.statusColor = c.statusColor || 'gray'; if (!Array.isArray(c.files)) c.files = []; }
    return d;
  }
  async function loadBoard(slug, force) {
    let b = boards.get(slug); if (b && b.changed.size) return b; // unsaved edits here: do not overwrite them
    if (b && !force && Date.now() - b.at < 30000) return b;
    const r = await bGet(slug + '.json', !!force); if (!r) return b || null;
    const data = normBoard(r.json); if (b) { b.sha = r.sha; b.data = data; b.at = Date.now(); } else { b = { slug, sha: r.sha, data, at: Date.now(), changed: new Set(), removed: new Set(), meta: false }; boards.set(slug, b); }
    if (slug === curBoard) cards = b.data; return b;
  }
  async function loadAll(each) { const idx = await loadIndex(); const todo = idx.filter((i) => i.count > 0 || boards.has(i.slug)); let n = 0; await Promise.all([0, 1, 2, 3].map(async () => { while (n < todo.length) { const i = todo[n++]; try { await loadBoard(i.slug); } catch (e) { /* one board failing must not hide the others */ } if (each) each(); } })); }
  const cardOf = (slug, id) => { const b = boards.get(slug); return b ? b.data.cards.find((c) => c.id === id) || b.data.archive.find((c) => c.id === id) || null : null; };
  function mergeBoards(remote, local, changed, removed, meta) {
    if (!remote) return JSON.parse(JSON.stringify(local)); const out = JSON.parse(JSON.stringify(remote)); const all = () => out.cards.concat(out.archive);
    for (const id of removed) { out.cards = out.cards.filter((c) => c.id !== id); out.archive = out.archive.filter((c) => c.id !== id); }
    for (const id of changed) {
      const lc = local.cards.find((x) => x.id === id), la = local.archive.find((x) => x.id === id), c = lc || la; if (!c) continue;
      const r = all().find((x) => x.id === id); if (r && (r.updatedAt || 0) > (c.updatedAt || 0)) continue; // somebody else changed it later: theirs stays
      out.cards = out.cards.filter((x) => x.id !== id); out.archive = out.archive.filter((x) => x.id !== id); (lc ? out.cards : out.archive).push(JSON.parse(JSON.stringify(c)));
    }
    if (meta) { out.stages = local.stages.slice(); out.platforms = local.platforms.slice(); out.collapsed = Object.assign({}, local.collapsed); }
    return out;
  }
  const saveTimers = {};
  function saveB(slug) { const b = boards.get(slug); if (!b) return; clearTimeout(saveTimers[slug]); saveTimers[slug] = setTimeout(() => flushBoard(slug), 800); setStatus('busy', 'Saving card…'); }
  async function flushBoard(slug) {
    const b = boards.get(slug); if (!b || (!b.changed.size && !b.removed.size && !b.meta)) return;
    if (!bTok()) { setStatus('bad', 'Card edits stay on this device until you add a GitHub token in Config.'); return; }
    try {
      for (let t = 0; t < 4; t++) {
        const r = await bGet(slug + '.json', true), merged = mergeBoards(r ? normBoard(r.json) : null, b.data, b.changed, b.removed, b.meta); merged.lastModified = Date.now();
        const body = { message: 'Palace: update ' + slug, content: enc(JSON.stringify(merged, null, 2)), branch: cfg.boards.branch || 'main' }; if (r) body.sha = r.sha;
        const res = await fetch(bURL(slug + '.json'), { method: 'PUT', headers: bHdr({ 'Content-Type': 'application/json' }), body: JSON.stringify(body) });
        if (res.status === 409 || res.status === 422) continue;
        if (res.status === 404) { setStatus('bad', 'Boards repo not found, or the token cannot write to it (' + cfg.boards.owner + '/' + cfg.boards.repo + ').'); return; }
        if (!res.ok) { setStatus('bad', 'Saving the card failed: GitHub ' + res.status); return; }
        b.data = normBoard(merged); if (slug === curBoard) cards = b.data; delete bEtag[slug + '.json']; b.changed.clear(); b.removed.clear(); b.meta = false; b.at = Date.now(); setStatus('ok', 'Saved to ' + boardName(slug)); return;
      }
      setStatus('bad', 'The board kept changing, try again.');
    } catch (e) { setStatus('bad', 'Saving the card failed: ' + (e.message || e)); }
  }
  window.addEventListener('pagehide', () => { for (const slug of boards.keys()) flushBoard(slug); });

  /* ================= where cards stand in this world (the world's own data; the cards stay on their boards) ================= */
  const curSp = () => (MP.curSpace ? MP.curSpace() : 'root');
  const inSpace = async (sp, then) => { sp = sp || 'root'; if (sp !== curSp() && MP.enterSpace) { await MP.enterSpace(sp); } then(); };
  function plcDefault() { return { items: [], badge: { kind: 'info', value: '' }, defaultBoard: '' }; }
  function normPlc(d) { d = d && typeof d === 'object' ? d : plcDefault(); d.items = Array.isArray(d.items) ? d.items.filter((p) => p && p.board && p.card && isFinite(p.x) && isFinite(p.y) && isFinite(p.z)) : []; if (!d.badge || !d.badge.kind) d.badge = { kind: 'info', value: '' }; d.defaultBoard = d.defaultBoard || ''; return d; }
  const savePlc = () => { try { localStorage.setItem(CK('placements'), JSON.stringify(plc)); } catch (e) {} touch('placements'); };
  const pkey = (b, id) => b + '|' + id, placedKeys = () => new Set(plc.items.map((p) => pkey(p.board, p.card))), placementOf = (b, id) => plc.items.find((p) => p.board === b && p.card === id);
  function addPlacement(board, card, pt) { plc.items = plc.items.filter((p) => !(p.board === board && p.card === card)); plc.items.push({ id: uid(), s: curSp(), board, card, x: pt.x, y: pt.y, z: pt.z }); savePlc(); syncMarkers(); }
  function removePlacement(p) { plc.items = plc.items.filter((x) => x !== p); savePlc(); syncMarkers(); paintLib(); }

  /* ---- cards: state and helpers ---- */
  let cards = normBoard(null), curBoard = '', query = '';
  const coll = new Map(); // which cards are expanded in the board view (this device only)
  const posTop = (stage) => { const l = cards.cards.filter((c) => c.stage === stage); return l.length ? Math.min(...l.map((c) => c.pos || 0)) - 1 : 0; };
  const tagHistory = () => { const all = []; for (const b of boards.values()) for (const c of b.data.cards.concat(b.data.archive)) all.push(...(c.tags || [])); return normTags(all).filter((t) => !dismissed().includes(t)); };
  const dismissed = () => { try { return JSON.parse(localStorage.getItem('mp.tags.dismissed') || '[]'); } catch (e) { return []; } };
  const dismiss = (t) => { try { localStorage.setItem('mp.tags.dismissed', JSON.stringify(normTags(dismissed().concat(t)))); } catch (e) {} };
  const mark = (c) => { const b = boards.get(curBoard); if (b) b.changed.add(c.id); };
  function upd(c, patch, rerender) { Object.assign(c, patch, { updatedAt: Date.now() }); c.tags = normTags(c.tags); c.dev = String(c.dev || '').trim(); c.live = String(c.live || '').trim(); mark(c); saveB(curBoard); if (rerender !== false) redraw(); syncMarkers(); }
  function newCardIn(slug) { // a blank card on a board, in kanban.html's own shape
    const b = boards.get(slug); if (!b) return null; const d = b.data, st = d.stages[0], now = Date.now();
    const c = { id: uid(), title: '', platform: d.platforms[0], stage: st, lineage: LINEAGES[0], dev: '', live: '', statusColor: 'gray', tags: [], notes: '', pos: (d.cards.filter((x) => x.stage === st).reduce((m, x) => Math.min(m, x.pos || 0), 0)) - 1, createdAt: now, updatedAt: now, files: [] };
    d.cards.push(c); b.changed.add(c.id); saveB(slug); return c;
  }
  const lastSeen = () => { const m = ((x) => (x ? x.textContent : ''))(document.querySelector('#mpDraw .upd')); return m; };

  /* ---- the card, as kanban.html draws it ---- */
  const SVG_COPY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 8h11v13H8V8Zm-3-5h11v3H8a3 3 0 0 0-3 3v8H5V3Z"/></svg>', SVG_ARCH = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3h6l1 2h5v2H3V5h5l1-2Zm1 7h2v8h-2v-8Zm4 0h2v8h-2v-8ZM8 10h2v8H8v-8Zm-1 10h10a2 2 0 0 0 2-2V8H5v10a2 2 0 0 0 2 2Z"/></svg>';
  function tagEditor(tagArr, changed) { // the kanban tag editor: chips, type + Enter, suggestions from every tag in the palace
    const wrap = el('div', { class: 'ite' }), assigned = el('div', { class: 'ite-a' }), tagIn = el('input', { placeholder: 'type tag, press Enter', autocapitalize: 'none', autocomplete: 'off', enterkeyhint: 'done' }), sugLabel = el('div', { class: 'ite-l', text: 'Suggestions (tap to add · × to dismiss)' }), sug = el('div', { class: 'ite-s' }), clr = el('button', { type: 'button', class: 'ite-x', text: '×', style: 'display:none', 'aria-label': 'Clear tag input' });
    const inRow = el('div', { class: 'ite-r' }, el('div', { class: 'ite-w' }, tagIn, clr), el('button', { type: 'button', text: 'Add', onclick: () => commit() }));
    wrap.append(assigned, inRow, sugLabel, sug);
    for (const ev of ['click', 'pointerdown', 'pointerup']) wrap.addEventListener(ev, (e) => e.stopPropagation());
    const noBlur = (n) => n.addEventListener('pointerdown', (e) => e.preventDefault()); // keep the keyboard and focus in the input
    const chip = (t, onx) => { const c = el('span', { class: 'chip' }, t + ' '); const b = el('button', { type: 'button', title: 'remove tag', text: '×' }); noBlur(b); b.onclick = (e) => { e.stopPropagation(); onx(); }; c.append(b); return c; };
    function paintA() { assigned.textContent = ''; tagArr.forEach((t) => assigned.append(chip(t, () => { tagArr.splice(tagArr.indexOf(t), 1); paintA(); paintS(); changed(); }))); }
    function paintS() { sug.textContent = ''; const q = tagIn.value.trim().toLowerCase(), show = q.length > 0; sugLabel.style.display = sug.style.display = show ? '' : 'none'; clr.style.display = show ? '' : 'none'; if (!show) return;
      tagHistory().filter((t) => !tagArr.includes(t) && t.includes(q)).forEach((t) => { const c = el('span', { class: 'chip' }); const tx = el('span', { text: t }), x = el('span', { class: 'sx', text: '×', title: 'dismiss suggestion' }); c.append(tx, ' ', x); noBlur(c); c.onclick = (e) => { e.stopPropagation(); if (e.target === x) { dismiss(t); paintS(); return; } if (!tagArr.includes(t)) { tagArr.push(t); tagArr.sort(); paintA(); paintS(); changed(); } tagIn.focus(); }; sug.append(c); }); }
    function commit() { const raw = tagIn.value.trim(); if (!raw) return; raw.split(/[,\s]+/).forEach((p) => { const t = p.trim().toLowerCase(); if (t && !tagArr.includes(t)) tagArr.push(t); }); tagArr.sort(); tagIn.value = ''; paintA(); paintS(); changed(); }
    noBlur(clr); clr.onclick = (e) => { e.stopPropagation(); tagIn.value = ''; paintS(); tagIn.focus(); };
    tagIn.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); e.stopPropagation(); commit(); } });
    tagIn.addEventListener('input', () => { if (/[,\s]$/.test(tagIn.value) && tagIn.value.trim()) commit(); else paintS(); });
    tagIn.addEventListener('blur', () => { if (tagIn.value.trim()) commit(); });
    paintA(); paintS(); return wrap;
  }

  function cardEl(c, opts) {
    opts = opts || {}; const collapsed = opts.open ? false : coll.get(c.id) !== false, e = el('article', { class: 'mpcard' + (query && matches(c) ? ' hit' : ''), 'data-card': c.id }), slugHere = curBoard;
    const m = { title: c.title || '', platform: c.platform, stage: c.stage, lineage: normLineage(c.lineage), dev: c.dev || '', live: c.live || '', tagArr: (c.tags || []).slice(), notes: c.notes || '', related: (c.related || []).slice() };
    let st0 = 0; const later = () => { clearTimeout(st0); st0 = setTimeout(() => saveInline(true), 1500); }; // edits are kept a moment after you stop typing, without redrawing under your fingers
    const saveInline = (quiet) => { clearTimeout(st0); const patch = { title: m.title.trim() || '(untitled)', platform: m.platform, stage: m.stage, lineage: m.lineage, dev: m.dev.trim(), live: m.live.trim(), tags: m.tagArr.slice(), notes: m.notes.trim(), related: m.related.slice() };
      if (!patch.related.length && !c.related) delete patch.related;
      if (patch.title === c.title && patch.platform === c.platform && patch.stage === c.stage && patch.lineage === normLineage(c.lineage) && patch.dev === (c.dev || '') && patch.live === (c.live || '') && patch.notes === (c.notes || '') && JSON.stringify(patch.tags) === JSON.stringify(c.tags || []) && JSON.stringify(patch.related || []) === JSON.stringify(c.related || [])) return;
      if (patch.stage !== c.stage) patch.pos = posTop(patch.stage); upd(c, patch, quiet ? false : undefined); };
    const title = el('button', { class: 'ttl', type: 'button', text: c.title || '(untitled)', title: collapsed ? 'Expand card' : 'Collapse card', onclick: (ev) => { ev.stopPropagation(); if (opts.open) return; coll.set(c.id, collapsed ? false : true); redraw(); } });
    const link = (label, url) => { const u = normalizeUrl(url); if (!u) return el('span', { class: 'empty', text: label }); const a = el('a', { text: label, href: u, target: '_blank', rel: 'noopener' }); a.addEventListener('click', (ev) => ev.stopPropagation()); return a; };
    const dot = el('button', { class: 'sd', type: 'button', title: 'Status: ' + normColor(c.statusColor), 'aria-label': 'Change status colour', style: 'background:' + COLORS[normColor(c.statusColor)] + (normColor(c.statusColor) === 'white' ? ';border:1px solid #cbd5e1' : ';border:0') });
    const pal = el('div', { class: 'pal', style: 'display:none' }); CN.forEach((n) => pal.append(el('button', { type: 'button', title: n, style: 'background:' + COLORS[n] + (n === 'white' ? ';border:1px solid #cbd5e1' : ''), onclick: (ev) => { ev.stopPropagation(); upd(c, { statusColor: n }); } })));
    dot.onclick = (ev) => { ev.stopPropagation(); pal.style.display = pal.style.display === 'none' ? 'flex' : 'none'; };
    const copy = el('button', { class: 'ic cp', type: 'button', title: 'Duplicate card', 'aria-label': 'Duplicate card', onclick: (ev) => { ev.stopPropagation(); const n = Object.assign({}, c, { id: uid(), title: (c.title || '(untitled)') + ' (copy)', createdAt: Date.now(), updatedAt: Date.now(), pos: posTop(c.stage), tags: (c.tags || []).slice(), files: (c.files || []).map((f) => Object.assign({}, f)), related: (c.related || []).slice() }); cards.cards.push(n); mark(n); saveB(curBoard); redraw(); } }); copy.innerHTML = SVG_COPY;
    const arch = el('button', { class: 'ic ar', type: 'button', title: 'Archive card', 'aria-label': 'Archive card', onclick: (ev) => { ev.stopPropagation(); cards.cards = cards.cards.filter((x) => x !== c); cards.archive.unshift(c); c.updatedAt = Date.now(); mark(c); saveB(curBoard); redraw(); syncMarkers(); } }); arch.innerHTML = SVG_ARCH;
    e.append(el('div', { class: 'line' }, title, el('span', { class: 'lk' }, link('Dev', c.dev), link('Live', c.live), dot)), pal, copy, arch);
    const chips = el('div', { class: 'ctags' }); const sc = (t, cls) => el('button', { type: 'button', class: 'chip tsb ' + (cls || ''), text: t, title: 'Search: ' + t, onclick: (ev) => { ev.stopPropagation(); if (view.mode === 'card') { showBoard(slugHere); } setQuery(t); } });
    chips.append(sc(c.platform, 'plat'), sc(normLineage(c.lineage), 'lin')); (c.tags || []).forEach((t) => chips.append(sc(t))); e.append(chips);
    const pl = placementOf(slugHere, c.id); if (pl) chips.append(el('button', { type: 'button', class: 'chip tsb', text: '📍 go there', onclick: (ev) => { ev.stopPropagation(); jumpTo(pl.x, pl.y, pl.z, 1); } }));
    const det = el('div', { class: 'det' + (collapsed ? ' collapsed' : '') }); for (const ev of ['pointerdown', 'pointerup']) det.addEventListener(ev, (x) => x.stopPropagation());
    det.addEventListener('focusout', (ev) => { if (det.contains(ev.relatedTarget)) return; saveInline(); });
    const field = (label, node, full) => el('div', { class: 'f' + (full ? ' full' : '') }, el('label', { text: label }), node);
    const sel = (opts2, cur, on) => { const s = el('select', { onchange: (ev) => { on(ev.target.value); later(); } }); opts2.forEach((o) => s.append(el('option', Object.assign({ value: o, text: o }, o === cur ? { selected: '' } : {})))); return s; };
    const titleIn = el('input', { 'data-f': 'title', value: m.title, placeholder: 'Card title', oninput: (ev) => { m.title = ev.target.value; later(); } });
    const plats = cards.platforms.includes(m.platform) ? cards.platforms : cards.platforms.concat(m.platform);
    const urlIn = (key, ph) => el('input', { value: m[key], placeholder: ph, inputmode: 'url', autocapitalize: 'none', autocomplete: 'off', oninput: (ev) => { m[key] = ev.target.value; later(); }, onblur: (ev) => { const n = normalizeUrl(ev.target.value); if (n !== ev.target.value) { ev.target.value = n; m[key] = n; } } });
    const notesIn = el('textarea', { rows: '4', placeholder: 'Notes or linktext--url' }); notesIn.value = m.notes; const prev = el('div', { class: 'md', tabindex: '0' });
    const showPrev = () => { notesIn.style.display = 'none'; prev.style.display = ''; prev.innerHTML = m.notes ? renderMarkdown(m.notes) : '<span class="ph">Notes or linktext--url</span>'; };
    notesIn.oninput = () => { m.notes = notesIn.value; later(); }; notesIn.onblur = () => { const n = preprocessNotes(notesIn.value); if (n !== notesIn.value) notesIn.value = n; m.notes = notesIn.value; showPrev(); };
    prev.onclick = (ev) => { if (ev.target.closest('a')) return; if (String(window.getSelection && window.getSelection()).length) return; ev.stopPropagation(); prev.style.display = 'none'; notesIn.style.display = ''; notesIn.focus(); };
    showPrev();
    // cards linked to this one, on this board or any other
    const rel = el('div', { class: 'rel' }); const paintRel = () => { rel.textContent = '';
      m.related.forEach((r) => { const rc = cardOf(r.b, r.id), chip = el('span', { class: 'chip' }); const go2 = el('button', { type: 'button', class: 'tsb', text: rc ? (rc.title || '(untitled)') : 'card ' + r.id, title: boardName(r.b), onclick: (ev) => { ev.stopPropagation(); showCard(r.b, r.id); } }); const x = el('button', { type: 'button', text: '×', title: 'Unlink', onclick: (ev) => { ev.stopPropagation(); m.related = m.related.filter((q) => q !== r); paintRel(); saveInline(); } }); chip.append(go2, x); if (!rc) loadBoard(r.b).then(() => paintRel()).catch(() => {}); rel.append(chip); });
      rel.append(el('button', { type: 'button', class: 'chip tsb', text: '＋ Link a card', onclick: (ev) => { ev.stopPropagation(); openSheet({ title: 'Link a card', filter: (cd, b) => !(b === slugHere && cd.id === c.id) && !m.related.some((q) => q.b === b && q.id === cd.id), onPick: (b, cd) => { m.related.push({ b, id: cd.id }); paintRel(); saveInline(); } }); } })); }; paintRel();
    const place = el('div', { class: 'row', style: 'margin-top:8px;flex-wrap:wrap' }, pl ? el('button', { type: 'button', text: '📍 Go there', onclick: () => jumpTo(pl.x, pl.y, pl.z, 1) }) : el('span', { class: 'muted', text: 'Not placed in this world' }), pl ? el('button', { type: 'button', text: 'Remove from world', onclick: () => { removePlacement(pl); redraw(); } }) : null, el('button', { type: 'button', text: 'Badge…', onclick: () => openBadge() }));
    det.append(el('div', { class: 'grid' }, field('Title', titleIn, true), el('div', { class: 'f full pull' }, field('Platform', sel(plats, m.platform, (v) => { m.platform = v; })), field('Lane', sel(cards.stages.includes(m.stage) ? cards.stages : cards.stages.concat(m.stage), m.stage, (v) => { m.stage = v; })), field('Lineage', sel(LINEAGES, m.lineage, (v) => { m.lineage = v; }))), field('Dev Link', urlIn('dev', 'https://dev…')), field('Live Link', urlIn('live', 'https://live…')),
      field('Tags', tagEditor(m.tagArr, () => later()), true), field('Notes', el('div', {}, notesIn, prev), true), field('Linked cards', rel, true)), place, el('div', { class: 'muted upd', text: 'Updated ' + new Date(c.updatedAt || Date.now()).toLocaleString() }));
    e.append(det);
    if (view.mode === 'board') { // touch drag between lanes: hold the title row for a moment, then move
      let hold = 0, drag = null; const startDrag = (ev) => { drag = { id: ev.pointerId }; e.classList.add('dragging'); try { e.setPointerCapture(ev.pointerId); } catch (x) {} };
      e.querySelector('.line').addEventListener('pointerdown', (ev) => { if (ev.target.closest('button,a,input,select,textarea')) return; hold = setTimeout(() => startDrag(ev), 350); });
      e.addEventListener('pointermove', (ev) => { if (drag) { ev.preventDefault(); const t = document.elementFromPoint(ev.clientX, ev.clientY), col = t && t.closest('.mpcol'); dCards.querySelectorAll('.mpcol.over').forEach((x) => x.classList.remove('over')); if (col) col.classList.add('over'); } else if (hold && (Math.abs(ev.movementX) + Math.abs(ev.movementY) > 6)) { clearTimeout(hold); hold = 0; } });
      const done = (ev) => { clearTimeout(hold); hold = 0; if (!drag) return; drag = null; e.classList.remove('dragging'); const t = document.elementFromPoint(ev.clientX, ev.clientY), col = t && t.closest('.mpcol'); dCards.querySelectorAll('.mpcol.over').forEach((x) => x.classList.remove('over'));
        if (col && col.dataset.stage) { const st = col.dataset.stage, peers = [...col.querySelectorAll('.mpcard')].filter((x) => x !== e); let before = null; for (const p of peers) { const r = p.getBoundingClientRect(); if (ev.clientY < r.top + r.height / 2) { before = cards.cards.find((x) => x.id === p.dataset.card); break; } }
          c.stage = st; const lane = cards.cards.filter((x) => x.stage === st && x !== c).sort((a, b) => (a.pos || 0) - (b.pos || 0)); lane.splice(before ? lane.indexOf(before) : lane.length, 0, c); lane.forEach((x, i) => { if (x.pos !== i) { x.pos = i; x.updatedAt = Date.now(); mark(x); } }); c.updatedAt = Date.now(); mark(c); saveB(curBoard); redraw(); } };
      e.addEventListener('pointerup', done); e.addEventListener('pointercancel', done);
    }
    return e;
  }
  const matches = (c) => { if (!query) return true; const q = query.toLowerCase(); return [c.title, c.notes, c.platform, c.lineage, c.stage, (c.tags || []).join(' ')].join('\n').toLowerCase().includes(q); };

  /* ---- the drawer: one card, or the board's lanes ---- */
  let view = { mode: 'card', board: '', id: '' };
  const drawHead = (b) => el('div', { class: 'row', style: 'padding:10px 12px 0;flex-wrap:wrap' }, b);
  function redraw() { if (!dCards.classList.contains('open')) return; if (view.mode === 'board') renderBoard(); else renderCard(); }
  async function showCard(slug, id) { try { setStatus('busy', 'Opening card…'); await loadBoard(slug); } catch (e) { setStatus('bad', 'Could not load that board: ' + (e.message || e)); return; } if (!cardOf(slug, id)) { setStatus('bad', 'That card is no longer on its board.'); return; } setCur(slug); view = { mode: 'card', board: slug, id }; closeAll(); exitLock(); dCards.classList.add('open'); renderCard(); setStatus(status.kind === 'busy' ? 'ok' : status.kind, status.kind === 'busy' ? 'Ready' : status.text); }
  async function showBoard(slug) { try { await loadBoard(slug); } catch (e) { setStatus('bad', 'Could not load that board.'); return; } setCur(slug); view = { mode: 'board', board: slug, id: '' }; closeAll(); exitLock(); dCards.classList.add('open'); renderBoard(); }
  function setCur(slug) { curBoard = slug; const b = boards.get(slug); if (b) cards = b.data; }
  function renderCard() {
    const b = $('.body', dCards); if (!b) return; b.style.padding = '0'; b.textContent = ''; const c = cardOf(view.board, view.id); if (!c) { b.append(el('div', { class: 'muted', style: 'padding:14px', text: 'That card is gone.' })); return; }
    b.append(drawHead([el('button', { type: 'button', text: '‹ ' + boardName(view.board), title: 'Open the whole board', onclick: () => showBoard(view.board) })]), el('div', { style: 'padding:10px 12px 40px' }, cardEl(c, { open: true })));
  }
  function setQuery(q) { query = q; redraw(); const s = $('#mpQ', dCards); if (s) s.value = q; }
  function renderBoard() {
    const b = $('.body', dCards); if (!b) return; if (document.activeElement && dCards.contains(document.activeElement) && document.activeElement.id !== 'mpQ') document.activeElement.blur(); b.style.padding = '0'; b.textContent = ''; const bd = boards.get(view.board);
    const q = el('input', { id: 'mpQ', type: 'search', placeholder: 'Search cards, tags…', value: query, style: 'flex:1;min-width:120px', oninput: (ev) => { query = ev.target.value.trim(); clearTimeout(q._t); q._t = setTimeout(() => { renderBoard(); const n = $('#mpQ', dCards); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } }, 250); } });
    b.append(drawHead([el('b', { text: boardName(view.board) }), el('button', { class: 'pri', type: 'button', text: '+ New card', onclick: () => { const c = newCardIn(view.board); coll.set(c.id, false); renderBoard(); setTimeout(() => { const t = $('[data-card="' + c.id + '"] [data-f="title"]', dCards); if (t) t.focus(); }, 80); } }), el('button', { type: 'button', text: '+ Lane', onclick: () => { const n = (prompt('Lane name') || '').trim(); if (n && !cards.stages.includes(n)) { cards.stages.push(n); bd.meta = true; saveB(view.board); renderBoard(); } } }), q, el('span', { class: 'muted', text: cards.cards.length + ' cards' })]));
    const board = el('div', { class: 'mpb' });
    for (const s of cards.stages) {
      const lane = el('input', { class: 'lane', value: s, 'aria-label': 'Lane name', spellcheck: 'false', onchange: (ev) => { const v = ev.target.value.trim(), i = cards.stages.indexOf(s); if (!v || (v !== s && cards.stages.includes(v))) { ev.target.value = s; return; } cards.stages[i] = v; if (cards.collapsed[s] != null) { cards.collapsed[v] = cards.collapsed[s]; delete cards.collapsed[s]; } for (const c of cards.cards.concat(cards.archive)) if (c.stage === s) { c.stage = v; c.updatedAt = Date.now(); mark(c); } bd.meta = true; saveB(view.board); renderBoard(); } });
      const inLane = cards.cards.filter((c) => c.stage === s), isEmpty = !inLane.length && cards.stages.length > 1, lc = !!cards.collapsed[s];
      const col = el('div', { class: 'mpcol', 'data-stage': s }, el('h4', {}, el('button', { type: 'button', class: 'tw', text: lc ? '▸' : '▾', title: lc ? 'Expand lane' : 'Collapse lane', onclick: () => { cards.collapsed[s] = !lc; bd.meta = true; saveB(view.board); renderBoard(); } }), lane, el('span', { class: 'muted', text: String(inLane.length) }), isEmpty ? el('button', { type: 'button', text: '×', title: 'Remove empty lane', style: 'padding:0 8px', onclick: () => { cards.stages = cards.stages.filter((x) => x !== s); bd.meta = true; saveB(view.board); renderBoard(); } }) : null));
      if (!lc) inLane.filter(matches).sort((a, b2) => (a.pos || 0) - (b2.pos || 0) || (a.createdAt || 0) - (b2.createdAt || 0)).forEach((c) => col.append(cardEl(c)));
      board.append(col);
    }
    const orphan = cards.cards.filter((c) => !cards.stages.includes(c.stage)); if (orphan.length) { const col = el('div', { class: 'mpcol' }, el('h4', {}, el('b', { text: 'Other' }))); orphan.forEach((c) => col.append(cardEl(c))); board.append(col); }
    b.append(board);
    if (cards.archive.length) { const d = el('details', { style: 'padding:0 12px 30px' }, el('summary', { text: 'Archive (' + cards.archive.length + ')' })); cards.archive.forEach((c) => d.append(el('div', { class: 'ver' }, el('span', { text: c.title || '(untitled)' }), el('span', { class: 'row' }, el('button', { type: 'button', text: 'Restore', onclick: () => { cards.archive = cards.archive.filter((x) => x !== c); if (!cards.stages.includes(c.stage)) c.stage = cards.stages[0]; cards.cards.push(c); upd(c, {}); } }), el('button', { type: 'button', text: 'Delete', onclick: () => { if (confirm('Delete for good?')) { cards.archive = cards.archive.filter((x) => x !== c); bd.removed.add(c.id); saveB(view.board); renderBoard(); } } }))))); b.append(d); }
  }
  dCards.style.width = 'min(840px,100vw)';

  /* ---- the sheet: choose a card (to stand here, or to link) ---- */
  function openSheet(o) {
    const old = document.getElementById('mpSheet'); if (old) old.remove(); const open2 = new Set(); let q = '';
    const sh = el('div', { id: 'mpSheet', class: 'mpd open', style: 'transform:none;top:auto;left:0;right:0;bottom:0;width:100%;max-height:78vh;border-radius:16px 16px 0 0;z-index:75' });
    const body = el('div', { class: 'body' }), close = () => sh.remove();
    sh.append(el('header', {}, el('h2', { text: o.title }), el('button', { class: 'x', type: 'button', text: '×', onclick: close })), body); document.body.append(sh); sh.addEventListener('click', (e) => e.stopPropagation()); sh.addEventListener('pointerdown', (e) => e.stopPropagation());
    const paint = () => {
      body.textContent = '';
      if (o.onNew) { const sel = el('select', {}); (index || []).forEach((i) => sel.append(el('option', Object.assign({ value: i.slug, text: i.name }, i.slug === (plc.defaultBoard || (index[0] && index[0].slug)) ? { selected: '' } : {})))); body.append(el('div', { class: 'row' }, el('button', { class: 'pri', type: 'button', text: '＋ New card', onclick: async () => { const slug = sel.value; plc.defaultBoard = slug; savePlc(); close(); await o.onNew(slug); } }), el('span', { class: 'muted', text: 'in' }), sel), el('h3', { text: 'Choose existing' })); }
      body.append(el('input', { type: 'search', placeholder: 'Search…', value: q, oninput: (ev) => { q = ev.target.value.trim().toLowerCase(); clearTimeout(body._t); body._t = setTimeout(() => { paint(); const n = body.querySelector('input[type=search]'); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } }, 200); } }));
      const placed = o.filter ? null : null; let any = false;
      for (const i of index || []) { const b = boards.get(i.slug); if (!b) continue; let list = b.data.cards.filter((c) => o.filter(c, i.slug)); if (q) list = list.filter((c) => (c.title + ' ' + (c.tags || []).join(' ')).toLowerCase().includes(q)); if (!list.length) continue; any = true;
        const isOpen = open2.has(i.slug) || !!q;
        body.append(el('div', { class: 'ver', style: 'cursor:pointer', onclick: () => { open2.has(i.slug) ? open2.delete(i.slug) : open2.add(i.slug); paint(); } }, el('b', { text: (isOpen ? '▾ ' : '▸ ') + i.name }), el('span', { class: 'muted', text: String(list.length) })));
        if (isOpen) list.forEach((c) => body.append(el('div', { class: 'ver', style: 'padding-left:16px;cursor:pointer', onclick: () => { close(); o.onPick(i.slug, c); } }, el('span', { style: 'flex:1;min-width:0' }, el('div', { text: c.title || '(untitled)' }), el('div', { class: 'muted', text: [c.stage, (c.tags || []).join(' ')].filter(Boolean).join(' · ') })), el('span', { class: 'chip', style: 'border:1px solid #dfe2e7;border-radius:999px;padding:3px 10px', text: o.pickLabel || 'Place' }))));
      }
      if (!any) body.append(el('div', { class: 'muted', style: 'padding:8px 0', text: loading ? 'Loading boards…' : (o.empty || 'No cards available.') }));
    };
    let loading = true; paint();
    loadIndex().then(() => { paint(); return loadAll(paint); }).then(() => { loading = false; paint(); }).catch((e) => { loading = false; body.append(el('div', { class: 'st bad', text: 'Could not load the boards: ' + (e.message || e) })); });
  }

  /* ================= the badge: every card in the world looks the same, and the look is a setting of the world ================= */
  const BADGE_PX = 128, texCache = new Map(); let imgCache = {};
  function drawBadge(g, b) {
    g.clearRect(0, 0, BADGE_PX, BADGE_PX); g.beginPath(); g.arc(64, 64, 58, 0, Math.PI * 2); g.fillStyle = '#6b7280'; g.fill(); g.lineWidth = 7; g.strokeStyle = '#fff'; g.stroke();
    g.strokeStyle = '#fff'; g.fillStyle = '#fff'; g.lineCap = 'round';
    if (b.kind === 'emoji' && b.value) { g.font = '64px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(Array.from(b.value).slice(0, 2).join(''), 64, 70); return true; }
    if (b.kind === 'png' && b.value) { const im = imgCache[b.value]; if (im && im.complete && im.naturalWidth) { g.drawImage(im, 24, 24, 80, 80); return true; } if (!im) { const n = new Image(); n.onload = () => { texCache.clear(); syncMarkers(true); }; n.src = b.value; imgCache[b.value] = n; } return false; }
    g.lineWidth = 6; g.beginPath(); g.arc(64, 64, 32, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.arc(64, 50, 3.5, 0, Math.PI * 2); g.fill(); g.lineWidth = 7; g.beginPath(); g.moveTo(64, 63); g.lineTo(64, 80); g.stroke(); // the information icon, white outline
    return true;
  }
  function badgeTex() { const b = plc.badge, key = b.kind + '|' + b.value; if (texCache.has(key)) return texCache.get(key); const c = document.createElement('canvas'); c.width = c.height = BADGE_PX; const ok = drawBadge(c.getContext('2d'), b), t = new THREE.CanvasTexture(c); if (ok) texCache.set(key, t); return t; }
  function badgeDOM(size) { const c = document.createElement('canvas'); c.width = c.height = BADGE_PX; drawBadge(c.getContext('2d'), plc.badge); c.style.cssText = 'width:' + size + 'px;height:' + size + 'px'; return c; }
  function openBadge() {
    const old = document.querySelector('#mpBadge'); if (old) old.remove();
    const w = el('div', { id: 'mpBadge', class: 'mpd open', style: 'transform:none;top:10%;bottom:auto;left:50%;right:auto;margin-left:calc(min(380px,92vw)/-2);width:min(380px,92vw);border-radius:14px;z-index:80;max-height:80vh;overflow:auto' });
    const prev = el('div', { style: 'display:grid;place-items:center;padding:6px' }), paint = () => { prev.textContent = ''; prev.append(badgeDOM(72)); };
    const msg = el('div', { class: 'st', text: 'Every card in this world shows this badge.' });
    const emo = el('input', { placeholder: '🏠  or a letter', maxlength: '4', value: plc.badge.kind === 'emoji' ? plc.badge.value : '' });
    const set = (b) => { plc.badge = b; texCache.clear(); savePlc(); paint(); syncMarkers(true); };
    const file = el('input', { type: 'file', accept: 'image/png', onchange: (ev) => { const f = ev.target.files[0]; if (!f) return; const fr = new FileReader(); fr.onload = () => { const im = new Image(); im.onload = () => { if (f.type !== 'image/png') return (msg.textContent = 'That is not a PNG.'); if (im.naturalWidth !== BADGE_PX || im.naturalHeight !== BADGE_PX) return (msg.textContent = 'The PNG must be exactly ' + BADGE_PX + ' × ' + BADGE_PX + ' px. This one is ' + im.naturalWidth + ' × ' + im.naturalHeight + '.'); if (fr.result.length > 80000) return (msg.textContent = 'That PNG is too large (keep it under about 60 KB).'); imgCache[fr.result] = im; set({ kind: 'png', value: fr.result }); msg.textContent = 'Image badge set.'; }; im.onerror = () => (msg.textContent = 'That image could not be read.'); im.src = fr.result; }; fr.readAsDataURL(f); } });
    w.append(el('header', {}, el('h2', { text: 'Card badge' }), el('button', { class: 'x', type: 'button', text: '×', onclick: () => w.remove() })),
      el('div', { class: 'body' }, prev, msg,
        el('button', { type: 'button', text: 'Information icon (standard)', onclick: () => set({ kind: 'info', value: '' }) }),
        el('label', { text: 'Emoji or a letter' }), el('div', { class: 'row' }, emo, el('button', { type: 'button', class: 'pri', text: 'Use', onclick: () => { const v = emo.value.trim(); if (v) set({ kind: 'emoji', value: v }); } })),
        el('label', { text: 'Your own PNG: exactly 128 × 128 px, transparent background works best. It is drawn inside the grey circle.' }), file));
    paint(); document.body.append(w); w.addEventListener('click', (e) => e.stopPropagation()); w.addEventListener('pointerdown', (e) => e.stopPropagation());
  }

  /* ================= cards standing in the world ================= */
  const markers = new Map();
  function label(text) { const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d'); g.fillStyle = 'rgba(16,14,10,.82)'; g.fillRect(0, 0, 512, 128); g.strokeStyle = '#fff'; g.lineWidth = 6; g.strokeRect(3, 3, 506, 122); g.fillStyle = '#f4efe6'; g.font = '600 44px system-ui,sans-serif'; g.textBaseline = 'middle'; let t = text || '(untitled)'; while (g.measureText(t).width > 470 && t.length > 4) t = t.slice(0, -2); if (t !== (text || '(untitled)')) t += '…'; g.fillText(t, 20, 66); return new THREE.CanvasTexture(c); }
  function syncMarkers(force) {
    const sc = YX.three && YX.three.scene; if (!sc) return; const want = new Map(plc.items.filter((p) => (p.s || 'root') === curSp()).map((p) => [p.id, p]));
    for (const [id, m] of markers) if (!want.has(id) || force) { sc.remove(m.g); markers.delete(id); }
    for (const [id, p] of want) {
      const c = cardOf(p.board, p.card), ttl = c ? (c.title || '(untitled)') : '…'; let m = markers.get(id);
      if (m && m.sig !== ttl) { sc.remove(m.g); markers.delete(id); m = null; }
      if (!m) { const g = new THREE.Group(), bd = new THREE.Sprite(new THREE.SpriteMaterial({ map: badgeTex(), transparent: true, depthWrite: false, sizeAttenuation: false })), lb = new THREE.Sprite(new THREE.SpriteMaterial({ map: label(ttl), transparent: true, depthWrite: false, sizeAttenuation: false })); bd.scale.set(0.034, 0.034, 1); lb.scale.set(0.17, 0.0425, 1); lb.position.y = 0.45; /* the badge stays the same small size on screen however far away it is, so a card placed across the town is still there to see */ lb.visible = false; g.add(bd, lb); sc.add(g); m = { g, bd, lb, sig: ttl }; markers.set(id, m); }
      m.g.position.set(p.x, p.y, p.z); m.p = p;
    }
  }
  async function loadPlaced() { const slugs = [...new Set(plc.items.map((p) => p.board))]; if (!slugs.length) return; try { await loadIndex(); } catch (e) {} for (const s of slugs) { try { await loadBoard(s); } catch (e) { /* offline: the badge shows without a title */ } } syncMarkers(); paintLib(); }
  const f0 = YX.onFrame;
  YX.onFrame = function (dt) {
    if (f0) f0.apply(this, arguments); if (!markers.size) return; const P = W.player;
    for (const m of markers.values()) { const d = Math.hypot(m.p.x - P.x, m.p.z - P.z); m.lb.visible = d < 14; }
  };
  function pick(px, py) { // what is under a screen point: the nearest surface, or a badge
    const cv = YX.three.renderer.domElement, r = cv.getBoundingClientRect(), v = new THREE.Vector2((px - r.left) / r.width * 2 - 1, -((py - r.top) / r.height) * 2 + 1), rc = new THREE.Raycaster(); rc.setFromCamera(v, YX.three.camera);
    const shown = (o) => { for (; o; o = o.parent) if (o.visible === false) return false; return true; };
    const hits = rc.intersectObjects(YX.three.scene.children, true).filter((h) => h.distance > 0.8 && h.distance < 600 && shown(h.object) && (h.object.isSprite || (h.object.isMesh && h.object.material && h.object.material.side !== THREE.BackSide && !Array.isArray(h.object.material))));
    return { hit: hits[0] || null, ray: rc.ray };
  }
  const cvs = document.getElementById('stage');
  if (cvs) cvs.addEventListener('click', (e) => { // a tap on a badge (found on the screen, not by ray, since the badge is the same size at any distance) opens its card
    if (document.querySelector('.mpd.open') || document.getElementById('mpSheet') || !markers.size) return; const cam = YX.three.camera, r = cvs.getBoundingClientRect(), v = new THREE.Vector3(); let best = null, bd = 34;
    for (const m of markers.values()) { v.copy(m.g.position).project(cam); if (v.z > 1 || v.z < -1) continue; const dx = (v.x + 1) / 2 * r.width + r.left - e.clientX, dy = (1 - v.y) / 2 * r.height + r.top - e.clientY, d = Math.hypot(dx, dy); if (d < bd) { bd = d; best = m.p; } }
    if (best) showCard(best.board, best.card); });

  /* ================= the crosshair: double-tap it to put a card where it points ================= */
  document.addEventListener('mp-crosshair', () => {
    if (document.querySelector('.mpd.open') || document.getElementById('mpSheet')) return;
    const { hit, ray } = pick(innerWidth / 2, innerHeight / 2); let p;
    if (hit && !hit.object.isSprite) { p = hit.point.clone(); if (hit.face) { const n = hit.face.normal.clone().transformDirection(hit.object.matrixWorld); p.addScaledVector(n, 0.12); } }
    else p = ray.at(10, new THREE.Vector3()); // open sky: a spot in the air in front of you
    const pt = { x: +p.x.toFixed(2), y: +p.y.toFixed(2), z: +p.z.toFixed(2) };
    openSheet({ title: 'Put a card here', pickLabel: 'Place', empty: 'Every card is already in this world. Make a new one.', filter: (c, b) => !placedKeys().has(pkey(b, c.id)),
      onPick: (b, c) => { addPlacement(b, c.id, pt); setStatus('ok', 'Placed “' + (c.title || 'card') + '”'); try { if (YX.ui && YX.ui.toast) YX.ui.toast('Placed “' + (c.title || 'card') + '” where the cross points'); } catch (e) {} },
      onNew: async (slug) => { try { await loadBoard(slug); } catch (e) { setStatus('bad', 'Could not open that board: ' + (e.message || e)); return; } setCur(slug); const c = newCardIn(slug); if (!c) return; addPlacement(slug, c.id, pt); view = { mode: 'card', board: slug, id: c.id }; closeAll(); exitLock(); dCards.classList.add('open'); renderCard(); setTimeout(() => { const t = $('[data-f="title"]', dCards); if (t) t.focus(); }, 300); } });
  });

  /* ================= inventory (what you built) and library (cards placed here): tap a chip, you are there ================= */
  function jumpTo(x, y, z, r) {
    const P = W.player; let dx = P.x - x, dz = P.z - z; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; const d = Math.max(5, (r || 2) * 2.2 + 3), tx = x + dx * d, tz = z + dz * d;
    P.fly = y > 3; YX.setPose({ x: tx, y: Math.max(1.7, y + 1.7), z: tz, yaw: Math.atan2(-(x - tx), -(z - tz)), pitch: 0 }); closeAll();
  }
  /* ================= inventory: what you have made. Tap one and you are there. ================= */
  let known = null, lastSaid = { text: '', at: 0 }, lockUntil = 0;
  const alive = (id) => { const o = W.objs.get(id); return o && !o.dead && o.type !== '__pending' ? o : null; };
  const labelOf = (o) => { const d = YX.defOf(o); return (o.name || (YX.labelOf && YX.labelOf(d)) || (d && d.label) || o.type || 'thing'); };
  function jumpToOLD(x, y, z, r) {
    const P = W.player; let dx = P.x - x, dz = P.z - z; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; const d = Math.max(5, (r || 2) * 2.2 + 3), tx = x + dx * d, tz = z + dz * d;
    P.fly = y > 3; YX.setPose({ x: tx, y: Math.max(1.7, y + 1.7), z: tz, yaw: Math.atan2(-(x - tx), -(z - tz)), pitch: 0 }); closeAll();
  }
  async function jumpObj(e) { if ((e.s || 'root') !== curSp() && MP.enterSpace) await MP.enterSpace(e.s); const id = (e.ids || []).find(alive), o = id && alive(id); if (!o) { setStatus('bad', 'That is gone from the world.'); return; } jumpTo(o.x, o.y, o.z, o.fr); }
  function watchInventory() {
    const ids = []; for (const o of W.objs.values()) if (!o.dead && o.type !== '__pending') ids.push(o.id);
    if (!ids.length) return; if (known === null) { known = new Set(ids); return; }
    const fresh = ids.filter((id) => !known.has(id)); for (const id of ids) known.add(id);
    let changed = false;
    if (fresh.length && !applying && performance.now() > lockUntil && lastSaid.text && Date.now() - lastSaid.at < 120000) { // only what you asked for: the town builds its own shop interiors as you walk by
      const now = Date.now(), said = lastSaid.text, top = inv[0], first = alive(fresh[0]);
      if (top && now - top.t < (said ? 20000 : 3000) && (top.said || '') === said) { top.ids = top.ids.concat(fresh); top.n = top.ids.length; top.t = now; }
      else inv.unshift({ id: uid(), s: curSp(), label: said || labelOf(first), type: labelOf(first), said, ids: fresh.slice(), n: fresh.length, t: now });
      changed = true;
    }
    const before = inv.length; for (const e of inv) { if ((e.s || 'root') !== curSp()) continue; const n = e.ids.filter(alive); if (n.length !== e.ids.length) { e.ids = n; e.n = n.length; changed = true; } } inv = inv.filter((e) => e.ids.length || (e.s || 'root') !== curSp()); if (inv.length !== before) changed = true;
    if (inv.length > 200) { inv.length = 200; changed = true; }
    if (changed) { try { localStorage.setItem(CK('inventory'), JSON.stringify(inv)); } catch (e) {} touch('inventory'); paintInv(); }
  }
  setInterval(watchInventory, 800);
  for (const k of ['buildTown', 'clearWorld']) { const f = YX[k]; if (f) YX[k] = function () { lockUntil = performance.now() + 2500; const r = f.apply(this, arguments); setTimeout(() => { known = null; }, 100); return r; }; }
  if (YX.mind) { const c1 = YX.mind.commit; YX.mind.commit = function (t) { lastSaid = { text: String(t || '').trim().slice(0, 80), at: Date.now() }; return c1.apply(this, arguments); }; }
  const jchip = (onclick) => el('button', { type: 'button', class: 'jchip', text: 'Jump', onclick });
  const irow = (main, sub, jump, x) => el('div', { class: 'ver' }, el('span', { style: 'flex:1;min-width:0' }, el('b', { text: main }), sub ? el('div', { class: 'muted', text: sub }) : null), jchip(jump), x || null);
  function paintInv() {
    const box = $('#mpInv'); if (!box) return; box.textContent = ''; if (!inv.length) { box.append(el('div', { class: 'muted', text: 'Things you build appear here.' })); return; }
    for (const e of inv) box.append(irow(e.label, e.type + (e.n > 1 ? ' × ' + e.n : ''), () => jumpObj(e), el('button', { type: 'button', text: '×', title: 'Remove from the list (it stays in the world)', onclick: () => { inv = inv.filter((x) => x !== e); try { localStorage.setItem(CK('inventory'), JSON.stringify(inv)); } catch (x) {} touch('inventory'); paintInv(); } })));
  }
  function paintLib() {
    const box = $('#mpLib'); if (!box) return; box.textContent = ''; if (!plc.items.length) { box.append(el('div', { class: 'muted', text: 'Double-tap the crosshair to place a card.' })); return; }
    for (const p of plc.items) { const c = cardOf(p.board, p.card); box.append(irow(c ? (c.title || '(untitled)') : 'card ' + p.card, boardName(p.board), () => inSpace(p.s, () => jumpTo(p.x, p.y, p.z, 1)), el('button', { type: 'button', text: 'Open', onclick: () => showCard(p.board, p.card) }))); }
  }

  /* ================= worlds: pick one (or make one) when the app opens ================= */
  const worldsLocal = () => { try { const l = JSON.parse(localStorage.getItem('mp.worlds') || '[]'); return Array.isArray(l) ? l : []; } catch (e) { return []; } };
  const rememberWorld = (n) => { try { const l = worldsLocal().filter((x) => slug(x) !== slug(n)); l.unshift(n); localStorage.setItem('mp.worlds', JSON.stringify(l.slice(0, 50))); } catch (e) {} };
  async function listWorlds() {
    const names = new Map(); for (const n of worldsLocal()) names.set(slug(n), n);
    if (cfg.gh.owner && cfg.gh.repo) { try { const r = await fetch(ghURL('palace') + '?ref=' + encodeURIComponent(cfg.gh.branch || 'main') + '&_=' + Date.now(), { headers: ghHdr(), cache: 'no-store' }); if (r.ok) { const j = await r.json(); if (Array.isArray(j)) for (const x of j) if (x.type === 'dir' && !names.has(x.name)) names.set(x.name, x.name); } } catch (e) { /* offline: the ones on this device */ } }
    return [...names.values()];
  }
  async function enterWorld(name) {
    name = String(name || '').trim(); const nw = slug(name); if (!nw) return; const old = slug(cfg.world);
    if (old === nw) { setStatus(status.kind, status.text); return; }
    if (MP.spaces) { try { await MP.spaces.toRoot(); } catch (e) {} }
    if (old) { try { if (ghOK()) await sync(); } catch (e) {} try { localStorage.setItem(CK('world'), JSON.stringify(A.world.get())); } catch (e) {} } // the world we leave is kept, here and in the repo
    cfg.world = name; MP.save(); rememberWorld(name); loadSS(); ss._w = nw;
    plc = normPlc(ld('placements', null)); inv = ld('inventory', []); if (!Array.isArray(inv)) inv = [];
    const mine = ld('world', null); applying = true;
    try { if (mine && Array.isArray(mine.objs) && mine.objs.length) YX.restore(mine, { instant: true, player: false }); else { YX.clearWorld(); YX.buildTown(); } } finally { applying = false; }
    known = null; primeSS(); saveSS(); syncMarkers(true);
    if (MP.spaces) MP.spaces.onWorldChanged();
    if (ghOK()) await sync(); if (MP.spaces) MP.spaces.afterSync(); loadPlaced(); paintLib(); paintInv();
  }
  function openStart() {
    const old = document.getElementById('mpStart'); if (old) old.remove();
    const wrap = el('div', { id: 'mpStart' }), card = el('div', { class: 'sc' }); wrap.append(card); document.body.append(wrap);
    for (const ev of ['click', 'pointerdown']) wrap.addEventListener(ev, (e) => e.stopPropagation());
    const close = () => wrap.remove();
    async function paint() {
      card.textContent = ''; card.append(el('h1', { text: 'Memory Palace' }));
      if (cfg.world) card.append(el('button', { class: 'big', type: 'button', text: 'Continue · ' + cfg.world, onclick: close }));
      const list = el('div', { class: 'wl' }), nameIn = el('input', { placeholder: 'New world name', autocomplete: 'off', autocapitalize: 'none', enterkeyhint: 'go' });
      const make = async () => { const n = nameIn.value.trim(); if (!n) return; list.textContent = 'Opening…'; close(); await enterWorld(n); };
      card.append(el('h3', { text: 'Worlds' }), list, el('h3', { text: 'New world' }), el('div', { class: 'row' }, nameIn, el('button', { class: 'pri', type: 'button', text: 'Create', onclick: make })));
      nameIn.addEventListener('keydown', (e) => { if (e.key === 'Enter') make(); });
      if (!ghOK() && !(cfg.gh.owner && cfg.gh.repo)) {
        const o = el('input', { value: cfg.gh.owner, placeholder: 'GitHub owner' }), r = el('input', { value: cfg.gh.repo, placeholder: 'repo' }), t = el('input', { type: 'password', value: cfg.gh.token, placeholder: 'token (Contents: read & write)', autocomplete: 'off' });
        card.append(el('details', {}, el('summary', { text: 'Keep worlds in GitHub (optional)' }), el('div', { class: 'muted', text: 'Without this, worlds stay on this device.' }), o, r, t, el('button', { type: 'button', text: 'Save', onclick: () => { cfg.gh.owner = o.value.trim(); cfg.gh.repo = r.value.trim(); cfg.gh.token = t.value.trim(); MP.save(); paint(); } })));
      }
      const names = await listWorlds();
      list.textContent = ''; if (!names.length) list.append(el('div', { class: 'muted', text: 'No worlds yet. Make one below.' }));
      for (const n of names) list.append(el('button', { type: 'button', class: 'wrow' + (slug(n) === slug(cfg.world) ? ' cur' : ''), text: n, onclick: async () => { close(); await enterWorld(n); } }));
    }
    paint();
  }
  MP.openStart = openStart;
  document.head.append(el('style', { text: '#mpStart{position:fixed;inset:0;z-index:90;display:grid;place-items:center;background:rgba(6,8,12,.55);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);overflow:auto;padding:max(16px,env(safe-area-inset-top)) 16px max(16px,env(safe-area-inset-bottom))}#mpStart .sc{width:min(420px,100%);background:#f6f7f9;color:#0a0d12;border-radius:16px;padding:22px 20px;font:400 15px/1.45 system-ui,sans-serif;color-scheme:light;box-shadow:0 18px 60px rgba(0,0,0,.4)}#mpStart h1{margin:0 0 14px;font:700 20px/1.2 system-ui;letter-spacing:.14em;text-transform:uppercase}#mpStart h3{margin:16px 0 6px;font:600 12px/1 system-ui;letter-spacing:.08em;text-transform:uppercase;color:#4a505a}#mpStart button,#mpStart input,#mpStart summary{font:inherit}#mpStart input{width:100%;box-sizing:border-box;padding:11px 12px;border:1px solid #cfd3d9;border-radius:10px;background:#fff;color:#0a0d12;margin:4px 0}#mpStart button{padding:11px 14px;border-radius:10px;border:1px solid #0a0d12;background:#fff;color:#0a0d12}#mpStart .big{width:100%;background:#ffd84a;font-weight:700;padding:14px}#mpStart .pri{background:#ffd84a}#mpStart .row{display:flex;gap:8px;align-items:center}#mpStart .wl{display:flex;flex-direction:column;gap:6px;max-height:34vh;overflow:auto}#mpStart .wrow{text-align:left;width:100%}#mpStart .wrow.cur{border-width:2px}#mpStart .muted{color:#5b6270;font-size:13px}#mpStart details{margin-top:14px}' }));

  /* ================= start ================= */
  loadSS(); ss._w = slug(cfg.world);
  setStatus('', ghOK() ? 'Waiting to sync…' : 'Saved on this device only. Open Config to name this world and connect GitHub.');
  const boot = () => { if (!(W.objs && W.objs.size)) return setTimeout(boot, 400); if (ghOK()) { primeSS(); saveSS(); sync(); } syncMarkers(); loadPlaced(); openStart(); };
  if (document.readyState === 'complete') setTimeout(boot, 600); else window.addEventListener('load', () => setTimeout(boot, 600));
  MP.onChange(() => { syncMarkers(); });
  /* what spaces.js (portals and the spaces behind them) needs from here */
  const ghDeleteArea = async (area) => { try { const r = await ghGet(area, true); if (r && r.sha) await fetch(ghURL(pathOf(area)), { method: 'DELETE', headers: Object.assign({ 'Content-Type': 'application/json' }, ghHdr()), body: JSON.stringify({ message: 'palace: delete ' + area, sha: r.sha, branch: cfg.gh.branch || 'main' }) }); delete etags[pathOf(area)]; } catch (e) { /* nothing there, or offline */ } };
  const registerArea = (name, h) => { A[name] = h; if (!AREAS.includes(name)) AREAS.push(name); ss[name] = ss[name] || { seen: 0, localAt: 0, hash: '' }; if (!ss[name].hash) { const g = h.get(); ss[name].hash = g == null ? '' : hashOf(g); } };
  const unregisterArea = (name) => { delete A[name]; const i = AREAS.indexOf(name); if (i >= 0) AREAS.splice(i, 1); try { localStorage.removeItem(CK(name)); } catch (e) {} delete ss[name]; saveSS(); };
  const applyDoc = (d) => { applying = true; try { if (d && Array.isArray(d.objs)) YX.restore(d, { instant: true, player: false }); else { YX.clearWorld(true); YX.setEnv({ time: 15.5, weather: 'clear', ground: 'grass', light: 'normal', atmosphere: null, atmoDesc: '' }, { instant: true }); } known = null; } finally { applying = false; } lockUntil = performance.now() + 2500; };
  MP.refreshMarkers = () => { syncMarkers(true); paintLib(); };
  MP.api = { el, uid, slug, CK, ld, A, AREAS, touch, setStatus, closeAll, exitLock, applyDoc, registerArea, unregisterArea, ghDeleteArea, ghOK, quiet: (ms) => { lockUntil = performance.now() + (ms || 2500); known = null; }, ss: () => ss, hashOf, saveSS, sync, status: () => status, jumpTo, openSheetBase: drawer, curBoardPick: () => null };
  YX.palace = { markers: () => markers.size, flush: flushBoard, status: () => status, sync, placements: () => plc, boards: () => boards, showCard, showBoard };
})();
