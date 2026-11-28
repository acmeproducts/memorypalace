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
    const chips = $('chips'); chips.prepend(el('div', { id: 'mpHow' }, 'Drag anywhere to walk (up/down) and turn (left/right); the lever on the right sets your height. Tap a person to talk. Aim at something and say “make this taller”. Tap <b>mic</b> to talk, or type. Try one of these:'));
    help.onclick = (e) => { e.stopPropagation(); document.body.classList.toggle('mpHelp'); };
    chips.addEventListener('click', (e) => { if (e.target.closest('.chip')) document.body.classList.remove('mpHelp'); });
    document.addEventListener('pointerdown', (e) => { if (document.body.classList.contains('mpHelp') && !e.target.closest('#bar')) document.body.classList.remove('mpHelp'); }, true);
    const bar = $('bar'), setH = () => document.documentElement.style.setProperty('--bar-h', bar.offsetHeight + 'px'); setH(); if (window.ResizeObserver) new ResizeObserver(setH).observe(bar);
  }

  /* ---- one control, as in Buzz: touch anywhere and a stick appears under the thumb. Drag up/down to walk, left/right to turn.
          How far you push is how fast you go. One lever on the right sets the height: bottom is the ground, up is flying. ---- */
  const cv = $('stage'), stick = el('div', { id: 'mpStick' }, '<i></i>'), hint = el('div', { id: 'mpHint' }, 'DRAG ANYWHERE TO WALK');
  document.body.append(stick, hint);
  let sid = null, sx = 0, sy = 0; const R = 58, curve = (v) => Math.sign(v) * Math.pow(Math.abs(v), 1.35);
  const started = () => { const i = $('intro'); return i && i.classList.contains('off'); };
  const clear = () => { I.f = I.b = I.l = I.r = I.tl = I.tr = I.run = 0; };
  const onControl = (t) => t.closest && t.closest('#mpLev,#bar,#top,#mpIcons,#mpAim,#mpAimMsg,.mpd,.pop,#mpNear,button');
  window.addEventListener('pointerdown', (e) => {
    if (sid !== null || !started() || e.target !== cv || onControl(e.target)) return;
    sid = e.pointerId; sx = e.clientX; sy = e.clientY; stick.style.transform = 'translate(' + (sx - 60) + 'px,' + (sy - 60) + 'px)'; stick.firstElementChild.style.transform = ''; hint.style.opacity = 0;
  }, true);
  window.addEventListener('pointermove', (e) => {
    if (e.pointerId !== sid) return; e.stopImmediatePropagation(); // the page must not also "look" with this finger
    let dx = (e.clientX - sx) / R, dy = (e.clientY - sy) / R; const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l; }
    stick.firstElementChild.style.transform = 'translate(' + dx * R * 0.8 + 'px,' + dy * R * 0.8 + 'px)';
    const ax = Math.abs(dx) < 0.07 ? 0 : curve(dx), ay = Math.abs(dy) < 0.07 ? 0 : curve(dy);
    I.tl = ax < 0 ? -ax : 0; I.tr = ax > 0 ? ax : 0; // left of centre turns left
    I.f = ay < 0 ? -ay : 0; I.b = ay > 0 ? ay : 0; I.l = I.r = 0; I.run = l > 1.2 ? 1 : 0;
  }, true);
  const end = (e) => { if (e.pointerId !== sid) return; sid = null; clear(); stick.style.transform = 'translate(-999px,-999px)'; };
  window.addEventListener('pointerup', end, true); window.addEventListener('pointercancel', end, true);
  {
    const lev = el('div', { id: 'mpLev', 'aria-label': 'Height' }, '<b class="fill"></b><b class="knob"></b><span>UP</span>'); document.body.append(lev);
    let t = 0, lid = null, on = false; const knob = lev.querySelector('.knob'), fill = lev.querySelector('.fill');
    const draw = () => { const h = lev.clientHeight || 150, y = 12 + (1 - t) * (h - 24); knob.style.top = y + 'px'; fill.style.height = Math.max(0, h - 7 - y) + 'px'; };
    const from = (e) => { const r = lev.getBoundingClientRect(); t = Math.max(0, Math.min(1, 1 - (e.clientY - r.top - 12) / (r.height - 24))); if (t < 0.1) t = 0; on = true; draw(); };
    lev.addEventListener('pointerdown', (e) => { e.stopPropagation(); lid = e.pointerId; try { lev.setPointerCapture(e.pointerId); } catch (x) {} from(e); });
    lev.addEventListener('pointermove', (e) => { if (e.pointerId === lid) from(e); });
    for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) lev.addEventListener(ev, (e) => { if (e.pointerId === lid) lid = null; });
    setInterval(() => { // the lever is a height: climb or descend toward it
      if (!on) return; const P = W.player, target = t === 0 ? 1.7 : 1.7 + Math.pow(t, 1.6) * 80;
      I.up = P.y < target - 0.5 && t > 0 ? 1 : 0; I.down = (P.y > target + 0.5 && (P.fly || t > 0)) ? 1 : 0;
      if (t === 0 && !P.fly) { on = false; I.up = I.down = 0; }
    }, 60);
    draw(); window.addEventListener('resize', draw);
  }
  const hp = setInterval(() => { if (started()) { clearInterval(hp); setTimeout(() => { hint.style.opacity = 0; }, 8000); } }, 500);
})();
