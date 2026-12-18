/* Memory Palace · what a model is told about quality when it invents an object: the bar, the new shapes, and three finished examples.
   The examples are real functions (so they are checked and can be run), turned into text for the prompt. */
'use strict';
(function () {
  const YX = window.YX; if (!YX) return;
  const ex = (meta, fn) => '//@meta ' + JSON.stringify(meta) + '\n' + fn.toString().replace(/^[^{]*\{/, '').replace(/\}\s*$/, '').replace(/^\n/, '').replace(/^ {4}/gm, '').trim();

  const armchair = ex({ name: 'armchair', label: 'Armchair', size: [0.9, 0.95, 0.95], motion: 'none', params: { width: { d: 0.9, min: 0.6, max: 1.5 }, color: { d: '#7a4a3a' }, wood: { d: '#4a3020' } }, dims: { width: 'width' } }, function (b, p, rand) {
    const W = p.width, D = W * 1.02, s = W / 0.9, F = p.color;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.group({ x: sx * W * 0.38, z: sz * D * 0.36, rz: -sx * 4, rx: sz * 4 }, () => { // splayed turned legs with brass caps
      b.cyl(0.022 * s, 0.034 * s, 0.2, p.wood, 0, 0, 0, { sides: 14, gloss: 0.6 }); b.cyl(0.038 * s, 0.038 * s, 0.012, '#c9a24a', 0, 0, 0, { metal: 1, rough: 0.25, sides: 14 }); });
    b.rbox(W * 0.96, 0.09, D * 0.94, 0.03, p.wood, 0, 0.19, 0, { gloss: 0.5 });               // frame
    b.rbox(W * 0.74, 0.17, D * 0.72, 0.07, F, 0, 0.27, D * 0.04, { rough: 0.95 });              // seat cushion, soft edges
    b.tube([[-W * 0.37, 0.355, D * 0.4], [0, 0.362, D * 0.415], [W * 0.37, 0.355, D * 0.4]], 0.008, '#3a2218', { sides: 8 }); // piping
    for (const sx of [-1, 1]) {
      b.rbox(0.13 * s, 0.3, D * 0.9, 0.055, F, sx * W * 0.43, 0.27, 0, { rough: 0.95 });         // arm
      b.sphere(0.075 * s, F, sx * W * 0.43, 0.54, D * 0.43, { sy: 0.9, rough: 0.95 });          // rolled arm front
      b.rbox(0.11 * s, 0.012, D * 0.5, 0.005, '#c9a24a', sx * W * 0.43, 0.575, 0, { metal: 1, rough: 0.3 });
      for (let i = 0; i < 9; i++) b.sphere(0.011, '#d6b25a', sx * (W * 0.43 + 0.066 * s), 0.36, -D * 0.4 + i * D * 0.1, { metal: 1, rough: 0.25 }); // brass nailheads
    }
    b.loft([[0.45, W * 0.38, 0.05, 3], [0.7, W * 0.4, 0.085, 3], [0.95, W * 0.36, 0.065, 3]], F, 0, 0, -D * 0.4, { rough: 0.95 }); // curved back
    for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) b.sphere(0.014, '#2f1a14', -W * 0.27 + c * W * 0.18, 0.62 + r * 0.17, -D * 0.4 + 0.075, { rough: 0.6 }); // tufting
    b.rbox(0.34 * s, 0.34 * s, 0.1, 0.04, '#d9c27a', W * 0.2, 0.46, D * 0.1, { ry: -20, rx: -18, rough: 0.95, tex: 'stripes' }); // a cushion thrown on the seat
  });

  const vase = ex({ name: 'ceramic_vase', label: 'Ceramic vase', size: [0.6, 0.9, 0.5], motion: 'none', params: { height: { d: 0.9, min: 0.3, max: 2.2 }, color: { d: '#2f5d8a' }, glaze: { d: '#e8e2d0' } }, dims: { height: 'height' } }, function (b, p, rand) {
    const H = p.height, k = H / 0.9;
    b.lathe([[0, 0], [0.16 * k, 0], [0.17 * k, 0.015 * k], [0.15 * k, 0.03 * k], [0.2 * k, 0.12 * k], [0.245 * k, 0.34 * k], [0.23 * k, 0.52 * k], [0.15 * k, 0.66 * k], [0.09 * k, 0.74 * k], [0.085 * k, 0.8 * k], [0.115 * k, 0.86 * k], [0.12 * k, 0.9 * k], [0.105 * k, 0.9 * k], [0.07 * k, 0.84 * k], [0, 0.84 * k]], p.color, 0, 0, 0, { sides: 48, gloss: 0.9 });
    b.cyl(0.162 * k, 0.168 * k, 0.012 * k, '#1b2a3a', 0, 0, 0, { sides: 48, rough: 0.7 });          // unglazed foot
    for (const [y, r, t] of [[0.37, 0.2465, 0.009], [0.43, 0.2455, 0.006], [0.57, 0.2, 0.007]]) b.torus(r * k, t * k, p.glaze, 0, y * k, 0, { rx: 90, gloss: 0.9 }); // glaze bands
    for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2, y = 0.4 * k, r = 0.2475 * k; // a ring of painted petals
      b.group({ x: Math.cos(a) * r, y: y, z: Math.sin(a) * r, ry: -(a * 180) / Math.PI + 90 }, () => { b.sphere(0.024 * k, p.glaze, 0, 0, 0, { sx: 1, sy: 1.8, sz: 0.25, gloss: 0.9 }); b.sphere(0.008 * k, '#c0463c', 0, -0.03 * k, 0.004, { gloss: 0.9 }); }); }
    const ring = Array.from({ length: 10 }, (_, i) => [Math.cos((i / 10) * 6.283) * 0.013 * k, Math.sin((i / 10) * 6.283) * 0.013 * k]);
    for (const sx of [-1, 1]) b.sweep(ring, [[sx * 0.1 * k, 0.69 * k, 0], [sx * 0.2 * k, 0.74 * k, 0], [sx * 0.29 * k, 0.62 * k, 0], [sx * 0.27 * k, 0.5 * k, 0], [sx * 0.2 * k, 0.46 * k, 0]], p.color, { gloss: 0.9 }); // looped handles
    b.torus(0.112 * k, 0.006 * k, '#c9a24a', 0, 0.9 * k, 0, { rx: 90, metal: 1, rough: 0.3 });     // gilt rim
  });

  const portal = ex({ name: 'laser_portal', label: 'Laser portal', size: [3.2, 3.6, 0.6], motion: 'none', params: { size: { d: 3.2, min: 1.5, max: 12 }, color: { d: '#ff2a2a' }, frame: { d: '#2a2f3a' } }, dims: { size: 'size', height: 'size' } }, function (b, p, rand) {
    const S = p.size, u = S / 3.2, R = S * 0.5, cy = R * 1.12, vtx = (i) => [Math.cos((i / 6) * Math.PI * 2 + Math.PI / 6) * R, Math.sin((i / 6) * Math.PI * 2 + Math.PI / 6) * R]; // a hexagon, point up
    b.cyl(R * 1.25, R * 1.3, 0.08 * u, '#16181e', 0, 0, 0, { sides: 6, metal: 0.7, rough: 0.35, ry: 30 });         // hex platform
    b.torus(R * 1.1, 0.012 * u, p.color, 0, 0.09 * u, 0, { rx: 90, emissive: p.color });                       // light ring on the floor
    for (let i = 0; i < 6; i++) { const a = vtx(i), c = vtx(i + 1), len = Math.hypot(c[0] - a[0], c[1] - a[1]), ang = (Math.atan2(c[1] - a[1], c[0] - a[0]) * 180) / Math.PI;
      b.group({ x: (a[0] + c[0]) / 2, y: cy + (a[1] + c[1]) / 2, rz: ang }, () => {                            // one side of the frame
        b.rbox(len + 0.05 * u, 0.15 * u, 0.36 * u, 0.04 * u, p.frame, 0, -0.075 * u, 0, { metal: 0.85, rough: 0.28 });
        b.rbox(len * 0.9, 0.05 * u, 0.4 * u, 0.012 * u, '#0c0e12', 0, -0.025 * u, 0, { metal: 1, rough: 0.2 });   // dark inlay
        b.box(len * 0.82, 0.018 * u, 0.03 * u, p.color, 0, 0.002, 0.2 * u, { emissive: p.color });               // light strip, front
        b.box(len * 0.82, 0.018 * u, 0.03 * u, p.color, 0, 0.002, -0.2 * u, { emissive: p.color });              // and back
        for (let k = 0; k < 4; k++) b.cyl(0.012 * u, 0.012 * u, 0.02 * u, '#9aa3b0', -len * 0.36 + k * len * 0.24, 0.0, 0.0, { rx: 90, metal: 1, rough: 0.3, sides: 10 }); }); } // bolts
    for (let i = 0; i < 6; i++) { const a = vtx(i); b.sphere(0.085 * u, '#ffd8d8', a[0], cy + a[1], 0, { emissive: p.color, gloss: 1 }); b.halo(0.9 * u, p.color, a[0], cy + a[1], 0.05); } // glowing corners
    b.group({ anim: { pulse: { amp: 0.03, freq: 2.5 } } }, () => {                                               // the lasers: horizontal, crossing the opening
      for (let i = 0; i < 9; i++) { const t = (i + 0.5) / 9, h = -R * 0.92 + t * R * 1.84, ah = Math.abs(h), hw = (ah < R / 2 ? 0.866 * R : 1.732 * (R - ah)) - 0.1 * u, tilt = (i % 2 ? 1 : -1) * 0.08 * u;
        b.tube([[-hw, cy + h - tilt, 0], [hw, cy + h + tilt, 0]], 0.011 * u, p.color, { emissive: p.color, sides: 8 });
        b.tube([[-hw, cy + h - tilt, 0], [hw, cy + h + tilt, 0]], 0.03 * u, p.color, { emissive: p.color, opacity: 0.18, sides: 8 }); }                  // soft glow round each beam
    });
    b.anchor('front', 0, 0, 0.9 * u);
  });

  YX.KIT = {
    EXAMPLES: [armchair, vase, portal],
    API_EXTRA_EN: [
      'b.dome(r,color,x,y,z,opt)          half sphere, bottom-centred (domes, helmets, lamp shades, bowls turned over)',
      'b.rbox(w,h,d,radius,color,x,y,z,opt)  box with ROUNDED edges and corners (radius in metres), bottom-centred. Use it instead of b.box for anything made, held, sat on or touched: furniture, cushions, appliances, casings, bodywork, bevelled slabs',
      'b.loft([[y,rx,rz,roundness],…],color,x,y,z,opt)  smooth body through cross-sections (y up; rx, rz half-widths; roundness 2 = ellipse, 4 = soft square, 8 = nearly square): bottles, hulls, fuselages, seats and cushions, torsos, boats, pillows',
      'b.sweep([[x,y],…],[[x,y,z],…],color,opt)  a closed 2D profile swept along a smooth 3D path: handles, rails, arches, mouldings, rims, pipes',
      'more opt: glass:true (clear glass that reflects the sky), gloss:0..1 (polish: 1 = glazed or lacquered, shows reflections), metal:1 + rough:0.2 (polished metal). Round parts are smooth by default: give lathe/cyl/sphere plenty of sides (opt.sides / opt.seg up to 48).',
    ].join('\n'),
    QUALITY_EN: [
      '- Make it look like a real, finished object an artist would be proud of: NOT a toy and NOT a pile of boxes. Think primary shapes first (the big silhouette, correctly proportioned in metres), then secondary forms (panels, cushions, frames, rims, curves), then tertiary detail (seams, bolts, handles, hinges, stitching, grooves, trim, feet, engraved lines, small wear and asymmetry).',
      '- Use 80 to 400 parts for anything bigger than a hand; be generous. Small props still need 40 or more.',
      '- Round things must be round: lathe, loft, sphere, dome, torus, tube and sweep with many sides. Use b.rbox (rounded) rather than b.box for almost everything man-made; keep b.box for truly sharp-edged things (bricks, slabs, planks, glass panes).',
      '- Give every surface a material that fits: metal:1 with low rough for polished metal, gloss for glaze and lacquer, glass:true for glass, rough:0.95 for fabric and soil, tex for brick, wood, stone, plaster and roof tiles, emissive or glow for lights and screens. Vary materials across the object; do not paint everything one flat colour.',
      '- Colour like a painter: 3 to 5 related hues with lighter and darker values, a contrasting accent, a darker tone where parts meet. Never pure #ffffff or #000000. Use rand() for small, believable variation (plank colours, leaf sizes, stone shapes) so nothing looks machine-perfect.',
      '- Build depth: parts stand proud of or sunk into the surface behind them, with panel gaps, inset, rims and shadows lines. Give every object a base, feet or a rim and an underside; nothing floats or ends in a bare flat face.',
    ].join('\n'),
  };
})();
