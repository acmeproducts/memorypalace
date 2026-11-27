/* Memory Palace · mobile-first layer: a clean opening, a floating stick like Buzz (left thumb walks, right thumb looks),
   a compose strip like chat-test (mic that listens or is muted, say/type, send, help), one menu for the tools.
   Desktop keys keep working; they are just not what the screen talks about. */
(function () {
  'use strict';
  const YX = window.YX; if (!YX) return;
  const $ = (id) => document.getElementById(id), I = YX.input, W = YX.world;
  const el = (tag, attrs, html) => { const e = document.createElement(tag); for (const k in attrs || {}) e.setAttribute(k, attrs[k]); if (html != null) e.innerHTML = html; return e; };

  document.head.append(el('style', {}, `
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
#mpUD{position:fixed;right:12px;bottom:calc(var(--bar-h,90px) + 60px);display:flex;flex-direction:column;gap:8px;z-index:4}
#mpUD button{width:44px;height:44px;border-radius:50%;border:1px solid rgba(255,255,255,.3);background:rgba(14,16,22,.62);color:#f4efe6;font-size:15px;touch-action:none;padding:0}
body.title #mpUD,body.title #mpHint,body.cinema #mpUD{display:none}
#mpIcons{top:64px}body.title #mpIcons{display:none}
@media(max-width:640px){#mpIcons{top:64px;bottom:auto}}
`));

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
    const chips = $('chips'); chips.prepend(el('div', { id: 'mpHow' }, 'Drag on the <b>left</b> to walk, on the <b>right</b> to look. Tap a person to talk. Aim at something and say “make this taller”. Tap <b>mic</b> to talk, or type. Try one of these:'));
    help.onclick = (e) => { e.stopPropagation(); document.body.classList.toggle('mpHelp'); };
    chips.addEventListener('click', (e) => { if (e.target.closest('.chip')) document.body.classList.remove('mpHelp'); });
    document.addEventListener('pointerdown', (e) => { if (document.body.classList.contains('mpHelp') && !e.target.closest('#bar')) document.body.classList.remove('mpHelp'); }, true);
    const bar = $('bar'), setH = () => document.documentElement.style.setProperty('--bar-h', bar.offsetHeight + 'px'); setH(); if (window.ResizeObserver) new ResizeObserver(setH).observe(bar);
  }

  /* ---- the stick: left half walks, right half looks (the page already looks on a drag); up and down buttons fly ---- */
  const cv = $('stage'), stick = el('div', { id: 'mpStick' }, '<i></i>'), hint = el('div', { id: 'mpHint' }, 'DRAG LEFT TO WALK<br>DRAG RIGHT TO LOOK');
  document.body.append(stick, hint);
  let sid = null, sx = 0, sy = 0; const R = 58;
  const started = () => { const i = $('intro'); return i && i.classList.contains('off'); };
  const clear = () => { I.f = I.b = I.l = I.r = I.run = 0; };
  window.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' || e.target !== cv || sid !== null || !started()) return;
    if (e.clientX > innerWidth * 0.5) return;
    sid = e.pointerId; sx = e.clientX; sy = e.clientY; stick.style.transform = 'translate(' + (sx - 60) + 'px,' + (sy - 60) + 'px)'; stick.firstElementChild.style.transform = ''; hint.style.opacity = 0;
  }, true);
  window.addEventListener('pointermove', (e) => {
    if (e.pointerId !== sid) return; e.stopImmediatePropagation(); // the page must not also look with this finger
    let dx = (e.clientX - sx) / R, dy = (e.clientY - sy) / R; const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l; }
    stick.firstElementChild.style.transform = 'translate(' + dx * R * 0.8 + 'px,' + dy * R * 0.8 + 'px)';
    I.f = dy < -0.22 ? 1 : 0; I.b = dy > 0.22 ? 1 : 0; I.l = dx < -0.22 ? 1 : 0; I.r = dx > 0.22 ? 1 : 0; I.run = l > 1.05 ? 1 : 0;
  }, true);
  const end = (e) => { if (e.pointerId !== sid) return; sid = null; clear(); stick.style.transform = 'translate(-999px,-999px)'; };
  window.addEventListener('pointerup', end, true); window.addEventListener('pointercancel', end, true);
  const ud = el('div', { id: 'mpUD' }); const up = el('button', { type: 'button', 'aria-label': 'Up' }, '▲'), dn = el('button', { type: 'button', 'aria-label': 'Down' }, '▼'); ud.append(up, dn);
  if (matchMedia('(pointer: coarse)').matches) document.body.append(ud); else hint.remove();
  for (const [b, k] of [[up, 'up'], [dn, 'down']]) { b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); I[k] = 1; }); for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(ev, () => { I[k] = 0; }); }
  const hp = setInterval(() => { if (started()) { clearInterval(hp); setTimeout(() => { hint.style.opacity = 0; }, 8000); } }, 500);
})();
