/* Memory Palace · mobile-first layer: a clean opening, a floating stick like Buzz (left thumb walks, right thumb looks),
   a compose strip like chat-test (mic that listens or is muted, say/type, send, help), one menu for the tools.
   Desktop keys keep working; they are just not what the screen talks about. */
(function () {
  'use strict';
  const YX = window.YX; if (!YX) return;
  const $ = (id) => document.getElementById(id), I = YX.input, W = YX.world;
  const el = (tag, attrs, html) => { const e = document.createElement(tag); for (const k in attrs || {}) e.setAttribute(k, attrs[k]); if (html != null) e.innerHTML = html; return e; };

  document.head.append(el('style', {}, `
kbd,#bHelp,#popHelp,#bar .hint{display:none!important}
#intro{display:none!important}
#top{left:calc(12px + env(safe-area-inset-left));right:calc(12px + env(safe-area-inset-right));top:calc(10px + env(safe-area-inset-top))}
#mpLev{right:calc(14px + env(safe-area-inset-right))}
#mpLev .mid{display:none}body.mpWalk #mpLev .mid{display:block}
/* opening: the name, one button */
#intro .tband.top>*,#intro .try,#intro .how3,#intro .caps,#intro .cta .or{display:none!important}
#intro .tband{min-height:0!important;background:transparent!important;padding:0}
#intro .cta{justify-content:center}
/* tools behind one button */
#mpMenu{pointer-events:auto;width:40px;height:40px;border-radius:10px;border:1px solid var(--line);background:var(--ink-glass);color:var(--paper);display:grid;place-items:center;margin-left:auto;padding:0}
#mpMenu svg{width:20px;height:20px;stroke:currentColor;fill:none;stroke-width:1.8;stroke-linecap:round}
#top{flex-wrap:nowrap}#timepill{margin:0}
#top .tools{display:none;position:fixed;right:16px;top:60px;flex-direction:column;align-items:stretch;gap:4px;padding:6px;z-index:9;pointer-events:auto}
body.mpMenuOpen #top .tools{display:flex}#top .tools .tbtn{justify-content:flex-start;padding:10px 14px}#bSrc{display:none!important}
#pad{display:none!important}
/* compose strip */
#bar{width:calc(100% - 20px);bottom:max(10px,env(safe-area-inset-bottom));gap:6px}
#bar .hint,#live{display:none!important}
#say{padding:6px;gap:6px;border-radius:14px}
#mic{width:44px;height:44px;border-radius:50%;position:relative}
#mic svg{width:22px;height:22px}
#mic .mslash{stroke:#e5645a;stroke-width:2.4}#mic.on .mslash{display:none}
#mic.on{box-shadow:0 0 0 5px rgba(255,216,77,.22)}
#cmd{font-size:16px;min-width:0}
#mpSend,#mpHelp{width:42px;height:42px;border-radius:50%;border:1px solid var(--line);background:rgba(255,255,255,.07);color:var(--paper);display:grid;place-items:center;flex:none;padding:0;font:600 17px/1 system-ui}
#mpSend svg{width:20px;height:20px;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
#mpSend{background:var(--voice);color:var(--ink);border-color:var(--voice)}
body.mpHelp #mpHelp{background:var(--paper);color:var(--ink)}
/* help sheet: suggestions + how to move */
#chips{display:none}
body.mpHelp #chips{display:flex;flex-wrap:wrap;position:absolute;left:0;right:0;bottom:calc(100% + 6px);max-height:46vh;overflow:auto;padding:10px;border-radius:14px;background:var(--ink-glass);border:1px solid var(--line);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);gap:8px}
#mpHow{display:none;width:100%;font-size:12.5px;line-height:1.5;color:var(--paper-dim);padding:2px 2px 6px}
body.mpHelp #mpHow{display:block}
/* the stick */
#mpStick{position:fixed;left:0;top:0;width:120px;height:120px;border-radius:50%;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.25);transform:translate(-999px,-999px);z-index:4;pointer-events:none}
#mpStick i{position:absolute;left:50%;top:50%;width:52px;height:52px;margin:-26px;border-radius:50%;background:rgba(255,255,255,.55)}
#mpHint{position:fixed;left:0;right:0;bottom:calc(var(--bar-h,90px) + 90px);text-align:center;color:rgba(255,255,255,.75);font:500 12px/1.6 system-ui;letter-spacing:.08em;z-index:4;pointer-events:none;transition:opacity .6s;text-shadow:0 1px 6px rgba(0,0,0,.7)}
#mpLev{position:fixed;right:14px;bottom:calc(var(--bar-h,90px) + 22px);width:52px;height:150px;border-radius:14px;background:rgba(8,12,18,.6);border:1px solid rgba(255,255,255,.25);z-index:4;touch-action:none}
#mpLev .fill{position:absolute;left:7px;right:7px;bottom:7px;border-radius:8px;background:linear-gradient(0deg,#35d0c0,#ffb020 60%,#ff5a3c);opacity:.55}
#mpLev .mid{position:absolute;left:10px;right:10px;top:50%;height:2px;margin-top:-1px;background:rgba(255,255,255,.5)}
#mpLev .knob{position:absolute;left:3px;right:3px;height:24px;margin-top:-12px;border-radius:8px;background:#fff;box-shadow:0 2px 6px rgba(0,0,0,.5)}
#mpLev span{position:absolute;left:0;right:0;top:3px;text-align:center;font:700 8px system-ui;letter-spacing:.1em;color:rgba(255,255,255,.55);pointer-events:none}
body.title #mpLev,body.title #mpHint,body.cinema #mpLev{display:none}
#mpIcons{top:64px}body.title #mpIcons{display:none}
@media(max-width:640px){#mpIcons{top:64px;bottom:auto}}
`));

  /* ---- phone only: nothing on screen talks about keys or a mouse ---- */
  const mic0 = $('mic'); if (mic0) mic0.removeAttribute('title');
  document.querySelectorAll('[title*="Space"],[title*="Esc"]').forEach((n) => n.removeAttribute('title'));

  /* ---- the menu button ---- */
  const top = $('top'), tools = top && top.querySelector('.tools');
  if (top && tools) {
    const m = el('button', { id: 'mpMenu', type: 'button', 'aria-label': 'Menu' }, '<svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg>');
    top.insertBefore(m, tools);
    const item = (label, fn) => { const b = el('button', { class: 'tbtn glass', type: 'button' }, label); b.onclick = (e) => { e.stopPropagation(); document.body.classList.remove('mpMenuOpen'); fn(); }; return b; };
    tools.prepend(item('Worlds', () => window.MP && MP.openStart && MP.openStart()), item('Config', () => window.MP && MP.openDrawer && MP.openDrawer()));
    m.onclick = (e) => { e.stopPropagation(); document.body.classList.toggle('mpMenuOpen'); };
    tools.addEventListener('click', () => document.body.classList.remove('mpMenuOpen'));
    document.addEventListener('pointerdown', (e) => { if (!e.target.closest('#mpMenu,#top .tools')) document.body.classList.remove('mpMenuOpen'); }, true);
  }

  /* ---- the compose strip: mic (listening / muted), say or type, send, help ---- */
  const mic = $('mic'), cmd = $('cmd'), say = $('say'), live = $('live');
  if (mic && cmd && say) {
    mic.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line class="mslash" x1="3" y1="3" x2="21" y2="21"/></svg>';
    mic.setAttribute('aria-label', 'Listening on or off');
    // one tap turns listening on or off (the page's Live mode); the old hold-to-talk is for the Space key only
    for (const ev of ['pointerdown', 'pointerup', 'pointerleave', 'pointercancel']) mic.addEventListener(ev, (e) => { e.stopImmediatePropagation(); }, true);
    mic.addEventListener('click', (e) => { e.stopPropagation(); live.click(); });
    const paintMic = () => { const on = live.getAttribute('aria-pressed') === 'true'; mic.setAttribute('aria-pressed', on ? 'true' : 'false'); };
    new MutationObserver(paintMic).observe(live, { attributes: true, attributeFilter: ['aria-pressed'] });
    const send = el('button', { id: 'mpSend', type: 'button', 'aria-label': 'Send' }, '<svg viewBox="0 0 24 24"><path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4z"/></svg>');
    const help = el('button', { id: 'mpHelp', type: 'button', 'aria-label': 'Help and suggestions' }, '?');
    say.append(send, help);
    const PH = 'Say or type…', setPH = () => { cmd.placeholder = PH; };
    setPH(); Object.defineProperty(cmd, 'placeholder', { get: () => PH, set: () => {} }); // the page keeps rewriting this with key hints; here it stays plain
    send.addEventListener('pointerdown', (e) => e.preventDefault());
    send.onclick = () => { cmd.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); };
    const chips = $('chips'); chips.prepend(el('div', { id: 'mpHow' }, 'Raise the lever on the right to move. Drag anywhere to steer: left/right turns, pull back climbs, push forward dives. Double-tap the speed strip to walk (up is forward, down is reverse) and again to fly. The cross is where you are pointing: double-tap it to put a card there. Tap a person to talk. Aim at something and say “make this taller”. Tap <b>mic</b> to talk, or type. Try one of these:'));
    help.onclick = (e) => { e.stopPropagation(); document.body.classList.toggle('mpHelp'); };
    chips.addEventListener('click', (e) => { if (e.target.closest('.chip')) document.body.classList.remove('mpHelp'); });
    document.addEventListener('pointerdown', (e) => { if (document.body.classList.contains('mpHelp') && !e.target.closest('#bar')) document.body.classList.remove('mpHelp'); }, true);
    const bar = $('bar'), setH = () => document.documentElement.style.setProperty('--bar-h', bar.offsetHeight + 'px'); setH(); if (window.ResizeObserver) new ResizeObserver(setH).observe(bar);
  }

  /* ---- the controls are Buzz's: touch anywhere and a stick appears under the thumb (left/right turns, push forward dives, pull back climbs),
          and one lever on the right sets the speed (the bottom of it is hover). The crosshair is where the nose points. Double-tap it to put a card there. ---- */
  const cv = $('stage'), stick = el('div', { id: 'mpStick' }, '<i></i>'), hint = el('div', { id: 'mpHint' }, 'RAISE THE LEVER TO MOVE<br>DRAG ANYWHERE TO STEER');
  document.body.append(stick, hint);
  let sid = null, sx = 0, sy = 0, downT = 0, moved = 0, lastTap = 0; const R = 58, curve = (v) => Math.sign(v) * Math.pow(Math.abs(v), 1.35);
  const started = () => { const i = $('intro'); return i && i.classList.contains('off'); };
  I.fl = 1; I.sx = 0; I.sy = 0; I.thr = 0;
  window.addEventListener('pointerdown', (e) => {
    if (sid !== null || !started() || e.target !== cv) return;
    sid = e.pointerId; sx = e.clientX; sy = e.clientY; downT = e.timeStamp; moved = 0; stick.style.transform = 'translate(' + (sx - 60) + 'px,' + (sy - 60) + 'px)'; stick.firstElementChild.style.transform = ''; hint.style.opacity = 0;
  }, true);
  window.addEventListener('pointermove', (e) => {
    if (e.pointerId !== sid) return; e.stopImmediatePropagation(); // the page must not also "look" with this finger
    let dx = (e.clientX - sx) / R, dy = (e.clientY - sy) / R; const l = Math.hypot(dx, dy); moved = Math.max(moved, l * R); if (l > 1) { dx /= l; dy /= l; }
    stick.firstElementChild.style.transform = 'translate(' + dx * R * 0.8 + 'px,' + dy * R * 0.8 + 'px)';
    I.sx = Math.abs(dx) < 0.07 ? 0 : curve(dx); I.sy = Math.abs(dy) < 0.07 ? 0 : curve(dy); // finger down the screen = pulled back = nose up
  }, true);
  const end = (e) => {
    if (e.pointerId !== sid) return; sid = null; I.sx = I.sy = 0; stick.style.transform = 'translate(-999px,-999px)';
    const now = e.timeStamp; // a quick tap on the crosshair, twice
    if (e.type === 'pointerup' && now - downT < 260 && moved < 14 && Math.hypot(e.clientX - innerWidth / 2, e.clientY - innerHeight / 2) < 70) {
      if (now - lastTap < 450) { lastTap = 0; document.dispatchEvent(new CustomEvent('mp-crosshair')); } else lastTap = now;
    }
  };
  window.addEventListener('pointerup', end, true); window.addEventListener('pointercancel', end, true);
  {
    const lev = el('div', { id: 'mpLev', 'aria-label': 'Speed' }, '<b class="fill"></b><b class="knob"></b><span>SPEED</span>'); document.body.append(lev);
    let lid = null, lastDown = 0, still = false; const knob = lev.querySelector('.knob'), fill = lev.querySelector('.fill'), lab = lev.querySelector('span');
    const draw = () => { const h = lev.clientHeight || 150, y = 12 + (1 - I.thr) * (h - 24); knob.style.top = y + 'px'; fill.style.height = I.walk ? '0' : Math.max(0, h - 7 - y) + 'px'; lab.textContent = I.walk ? 'WALK' : 'SPEED'; document.body.classList.toggle('mpWalk', !!I.walk); };
    const from = (e) => { const r = lev.getBoundingClientRect(); let t = 1 - (e.clientY - r.top - 12) / (r.height - 24); t = Math.max(0, Math.min(1, t)); if (I.walk) { if (Math.abs(t - 0.5) < 0.06) t = 0.5; } else if (t < 0.1) t = 0; I.thr = t; draw(); };
    const toggleWalk = () => { I.walk = I.walk ? 0 : 1; I.thr = I.walk ? 0.5 : 0; I.sx = I.sy = 0; draw(); try { if (YX.ui && YX.ui.toast) YX.ui.toast(I.walk ? 'Walking: lever up is forward, down is reverse. Double-tap it to fly.' : 'Flying'); } catch (x) {} };
    lev.addEventListener('pointerdown', (e) => { e.stopPropagation(); lid = e.pointerId; try { lev.setPointerCapture(e.pointerId); } catch (x) {} if (e.timeStamp - lastDown < 400) { lastDown = 0; still = true; toggleWalk(); return; } lastDown = e.timeStamp; still = false; from(e); }); // two taps on the strip switch between flying and walking
    lev.addEventListener('pointermove', (e) => { if (e.pointerId === lid && !still) from(e); });
    for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) lev.addEventListener(ev, (e) => { if (e.pointerId === lid) lid = null; });
    draw(); window.addEventListener('resize', draw);
  }
  const hp = setInterval(() => { if (started()) { clearInterval(hp); setTimeout(() => { hint.style.opacity = 0; }, 9000); } }, 500);
  /* ---- no title card: straight into the world, full screen as soon as there is a tap ---- */
  const goFullscreen = () => { try { const el = document.documentElement; if (!document.fullscreenElement && el.requestFullscreen) el.requestFullscreen({ navigationUI: 'hide' }).catch(() => {}); } catch (e) { /* not allowed here */ } };
  document.addEventListener('click', function fs() { goFullscreen(); if (document.fullscreenElement) document.removeEventListener('click', fs, true); }, true);
  window.MP = window.MP || {}; MP.fullscreen = goFullscreen;
  const startNow = () => { if (started()) return; try { if (YX.ui && YX.ui.skipTitle) YX.ui.skipTitle(); } catch (e) {} const g = $('go'); if (g) g.click(); if (!started()) setTimeout(startNow, 150); };
  setTimeout(startNow, 0);
  /* ---- a phone that kept an old copy notices a new build and reloads (the build is also written small in the corner) ---- */
  if (window.MP_BUILD) {
    const tag = el('div', { id: 'mpBuild' }, 'build ' + window.MP_BUILD); tag.style.cssText = 'position:fixed;right:calc(8px + env(safe-area-inset-right));bottom:calc(2px + env(safe-area-inset-bottom));z-index:3;font:500 9px/1 ui-monospace,Menlo,monospace;color:#fff;opacity:.3;pointer-events:none'; document.body.append(tag);
    let busy = false; const ask = async () => { if (busy || document.hidden) return; busy = true; try { const r = await fetch('version.json?' + Date.now(), { cache: 'no-store' }); if (r.ok) { const j = await r.json(); if (j && j.build && j.build !== window.MP_BUILD) { try { if (YX.onChange) YX.onChange(); } catch (e) {} setTimeout(() => location.reload(), 600); } } } catch (e) {} busy = false; };
    setInterval(ask, 60000); document.addEventListener('visibilitychange', ask); setTimeout(ask, 6000);
  }
})();
