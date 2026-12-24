/*
  The Xova logo has no symbol, only four letters. So the letters do the work:
  every product gets one act, and between acts they always return to the plain logo.

  Units are font units (1000 per em). The baseline is y = 0 and the wordmark
  spans x 0..W. Every act is a function of its own clock `t` and its presence
  `e` (0 = plain logo, 1 = act fully on stage).
*/
(() => {
  'use strict';

  const BLUE = '#1B55EC';
  const TINT = '#C3D3FA';
  const WHITE = '#fff';

  /* Letterforms taken from the logo itself (Manrope ExtraBold, logo spacing). */
  const GLYPHS = [
    { x: -10, c: 281.5, d: 'M14-540L174-540L282-380L388-540L548-540L359-273L553 0L393 0L282-166L170 0L10 0L203-273Z' },
    { x: 502.8, c: 313.5, d: 'M313.13-555C480.08-555 587.03-432.99 587.03-269.79C587.03-106.52 479.46 15 312.71 15C278.16 15 243.84 9.79 211.46-1.8C134.54-29.31 76.35-95.51 53.36-173.13C44.07-204.5 40-237.37 40-270.21C40-306.1 44.92-342.14 56.32-376.04C82.14-452.8 142.14-515.08 219.38-540.69C249.43-550.65 281.35-555 313.13-555ZM184.03-269.79C184.03-185.67 219.16-112.01 313.13-112.01C337.09-112.01 361.39-116.72 381.88-129.24C428.04-157.47 442.96-219.66 442.96-270.21C442.96-326.61 425.87-391.58 370.21-417.03C352.42-425.17 332.26-427.98 312.71-427.98C217.73-427.98 184.03-354.51 184.03-269.79Z' },
    { x: 1069.8, c: 284, d: 'M20-540L156-540L284-166L412-540L548-540L352 0L216 0Z' },
    { x: 1570.7, c: 281.5, d: 'M523 0L404 0L404-66.4C358.14-13.82 312.75 10.42 242.29 14.29C212.62 15.92 182.48 14.66 153.96 6.15C81.69-15.39 39.02-77.84 40.04-152.71C40.45-182.75 46.65-213.99 62.11-239.79C75.81-262.64 96.06-280.82 118.96-294.09C171.82-324.71 256.55-337.76 317.29-346.74C341.24-350.28 365.17-353.94 389.12-357.47C385.82-375.77 381.95-392.31 369.03-406.46C347.99-429.52 302.79-433.76 273.54-429.95C251.67-427.1 224.67-418.56 207.71-404.07C195.28-393.45 187.97-379.8 181.92-365.02L58.93-403.99C62.54-414.78 66.37-425.4 71.29-435.63C80.58-454.92 93.12-472.37 107.82-488.13C152.23-535.72 211.66-552.55 275.21-554.66C293.73-555.27 312.2-554.86 330.63-553.03C373.27-548.78 419.51-538.22 454.38-512.37C482.6-491.45 503.07-460.36 513.68-427.29C518.82-411.26 520.52-394.51 521.59-377.71C523-355.78 523-333.84 523-311.88ZM387.71-247.24C339.41-239.06 250.79-226.62 209.79-204.12C190.42-193.49 175.23-178.65 173.22-155.63C172.41-146.32 173.77-136.67 177.43-128.13C196.37-83.94 267.63-86.51 304.79-101.75C325.44-110.21 343.94-124.39 358.4-141.46C365.74-150.12 372.36-159.24 376.6-169.79C386.47-194.34 386.79-221.01 387.71-247.24Z' }
  ];
  const W = 2093.7, TOP = -555, BOTTOM = 15, MID = -270;

  const P = GLYPHS.map(({ x, d }) => {
    const path = new Path2D();
    path.addPath(new Path2D(d), new DOMMatrix([1, 0, 0, 1, x, 0]));
    return path;
  });
  const C = GLYPHS.map(({ x, c }) => x + c);
  const ALL = new Path2D();
  P.forEach(path => ALL.addPath(path));

  const probe = document.createElement('canvas').getContext('2d');
  const inside = (x, y) => P.findIndex(path => probe.isPointInPath(path, x, y));

  /* ---------- small maths ---------- */
  const TAU = Math.PI * 2;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const smooth = t => t * t * (3 - 2 * t);
  const easeOut = t => 1 - (1 - t) ** 3;
  const inOut = t => (t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
  const back = t => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2;
  const rnd = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
  const noise = (x, y = 0) => {
    const xi = Math.floor(x), yi = Math.floor(y), u = smooth(x - xi), v = smooth(y - yi);
    return lerp(lerp(rnd(xi, yi), rnd(xi + 1, yi), u), lerp(rnd(xi, yi + 1), rnd(xi + 1, yi + 1), u), v);
  };
  const mix = (a, b, t) => `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], t))).join(',')})`;

  /* ---------- drawing helpers ---------- */
  /* Squash is anchored to the baseline, spin to the middle of the letter. */
  function letter(g, i, { x = 0, y = 0, r = 0, sx = 1, sy = 1 } = {}, paint = () => g.fill(P[i])) {
    g.save();
    g.translate(C[i] + x, y);
    g.scale(sx, sy);
    g.translate(0, MID);
    g.rotate(r);
    g.translate(-C[i], -MID);
    paint();
    g.restore();
  }
  /* An act can also be played by one letter alone: S.only is that letter's index. */
  const plays = (S, i) => S.only === undefined || S.only === i;
  const cast = S => (S.only === undefined ? ALL : P[S.only]);
  /* Same letter, moved and scaled around its own centre. */
  function placed(g, i, cx, cy, k, r = 0) {
    g.save();
    g.translate(cx, cy);
    g.rotate(r);
    g.scale(k, k);
    g.translate(-C[i], -MID);
    g.fill(P[i]);
    g.restore();
  }
  const dot = (g, x, y, r) => { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); g.fill(); };
  const box = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };

  function text(g, S, str, x, y, { size = 54, min = 14, weight = 700, align = 'left', fill = WHITE } = {}) {
    const px = Math.max(size, min / S.s);
    g.font = `${weight} ${px}px Manrope, sans-serif`;
    g.textAlign = align;
    g.textBaseline = 'alphabetic';
    g.fillStyle = fill;
    g.fillText(str, x, y);
    return px;
  }
  const caption = (g, S, str) => text(g, S, str, 0, BOTTOM + Math.max(150, 30 / S.s), { size: 78, min: 17 });
  function pill(g, S, str, cx, cy, k = 1) {
    const px = Math.max(52, 13 / S.s);
    g.font = `700 ${px}px Manrope, sans-serif`;
    const w = g.measureText(str).width + px * 1.1, h = px * 1.75;
    g.save();
    g.translate(cx, cy);
    g.scale(k, k);
    g.fillStyle = WHITE;
    g.strokeStyle = BLUE;
    g.lineWidth = px * .22;
    box(g, -w / 2, -h / 2, w, h, h / 2);
    g.stroke();
    g.fill();
    g.fillStyle = BLUE;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(str, 0, px * .04);
    g.restore();
  }

  /* ---------- the acts ---------- */
  const acts = {};

  /*
    The plain logo. After a roll call every letter shows its party piece once, then it is a
    logo again. A tap brings the party piece back. Letters can also be picked up: they
    spring home and shove their neighbours on the way.
  */
  acts.rest = (() => {
    const PARTY = [
      { act: 'ciftligim', lasts: 5.6 }, { act: 'pixivo', lasts: 5.4 },
      { act: 'tatarai', lasts: 5.8 }, { act: 'earlyaccessempire', lasts: 6.3, pace: 1.35 }
    ];
    const SPIN = [Math.PI, 0, TAU, 0];
    const L = P.map(() => ({ k: 0 }));
    let clock = 0, next = 0, turn = 0, held = -1, grab = [0, 0], headroom = 200;

    const hop = (i, height, spin = 0) => Object.assign(L[i], { hop: 0, height: Math.min(height, headroom), spin });
    const perform = (i, delay = 0) => {
      const o = L[i];
      if (o.on) { o.on = false; return; }
      if (o.k > 0) return;
      acts[PARTY[i].act].reset();
      o.t = -delay; o.on = true;
    };
    const solo = (S, i) => Object.assign(Object.create(S), {
      only: i, active: false, e: smooth(L[i].k) * S.e, t: Math.max(0, L[i].t) * (PARTY[i].pace || 1),
      words: { ...S.words, plant: ['', ''], leaf: ['', ''] }
    });

    return {
      fit: { l: 0, r: 0, t: 90, b: 60 },
      still: 0,
      /* The camera steps back only as far as the performing letters need. */
      view() {
        const [, o, v, a] = L.map(q => smooth(q.k));
        return { l: 30 * v, r: 30 * Math.max(v, a), t: Math.max(90 + 60 * o, 90 + 160 * a, 90 + 500 * v), b: 60 + 80 * o };
      },
      reset() {
        L.forEach(o => Object.assign(o, { x: 0, y: 0, vx: 0, vy: 0, hop: -1, height: 0, spin: 0, k: 0, t: 0, on: false }));
        clock = 0; next = turn ? 3 : .7; held = -1;
      },
      update(dt, S) {
        clock += dt; headroom = TOP - S.top + 25;
        if (clock > next && held < 0 && !S.leaving) {
          if (turn < 4) { hop(turn, 210, SPIN[turn]); next = clock + (turn === 3 ? 1.4 : .17); turn++; }
          else if (turn === 4) { L.forEach((_, i) => perform(i, i * .4)); next = clock + 10.5; turn++; }
          else if (L.every(o => !o.k)) { const i = Math.floor(rnd(clock) * 4); hop(i, 170, rnd(clock, 2) > .5 ? SPIN[i] : 0); next = clock + 3.6 + rnd(clock, 1) * 2; }
        }
        L.forEach((o, i) => {
          let tx = 0, ty = 0;
          if (i === held) { tx = S.px - grab[0]; ty = S.py - grab[1]; }
          else if (held >= 0 && Math.abs(L[held].y) < 420) {
            const rest = C[i] - C[held], gap = rest - L[held].x, need = Math.abs(rest) * .96;
            if (Math.sign(rest) * gap < need) tx = Math.sign(rest) * (need - Math.sign(rest) * gap);
          }
          const k = i === held ? 420 : 210, c = i === held ? 34 : 13;
          o.vx += ((tx - o.x) * k - o.vx * c) * dt; o.vy += ((ty - o.y) * k - o.vy * c) * dt;
          o.x += o.vx * dt; o.y += o.vy * dt;
          if (o.hop >= 0) { o.hop += dt / .82; if (o.hop > 1) o.hop = -1; }

          if (o.on || o.k > 0) o.t += dt;
          if (o.on && (o.t > PARTY[i].lasts || S.leaving)) o.on = false;
          o.k = clamp(o.k + (o.on && o.t > 0 ? dt / .7 : -dt / .55));
          if (o.k > 0) acts[PARTY[i].act].update(dt, solo(S, i));
        });
      },
      draw(g, S) {
        L.forEach((o, i) => {
          let y = 0, sq = 0, r = 0;
          if (o.hop >= 0) {
            const h = o.hop;
            if (h < .16) sq = smooth(h / .16) * .2;
            else if (h < .68) { const p = (h - .16) / .52; y = -o.height * 4 * p * (1 - p); sq = lerp(.2, -.08, seg(p, 0, .2)); r = o.spin * inOut(p); }
            else { const p = (h - .68) / .32; sq = Math.sin(p * Math.PI * 2.2) * .17 * (1 - p); }
          }
          const lean = clamp(o.vx * .00012, -.25, .25);
          g.fillStyle = WHITE;
          letter(g, i, { x: o.x * S.e, y: (o.y + y) * S.e, r: (r + lean) * S.e, sx: 1 + sq * .45 * S.e, sy: 1 - sq * S.e },
            o.k > 0 ? () => acts[PARTY[i].act].draw(g, solo(S, i)) : undefined);
        });
      },
      down(x, y) { held = inside(x, y); if (held >= 0) { grab = [x - L[held].x, y - L[held].y]; L[held].hop = -1; } return held >= 0; },
      up(moved) { if (held >= 0 && !moved) this.key(held); held = -1; },
      key(i) { if (!L[i].on) hop(i, 170, L[i].k ? 0 : SPIN[i]); perform(i, .55); }
    };
  })();

  /* Pixivo: the logo is an old print, and the handle restores it. */
  acts.pixivo = (() => {
    let dots, x;
    const SCRATCH = [[-60, -470, 640, -60], [310, -640, 180, 60], [820, -600, 1010, 90], [930, -300, 1560, -420], [1290, -620, 1180, 70], [1500, -90, 2140, -330], [1880, -610, 1800, 60], [90, -150, 520, -230]];
    const auto = t => {
      const c = t % 7.4;
      return c < 1.3 ? lerp(1.03, .12, inOut(c / 1.3)) : c < 1.8 ? .12 : c < 5.4 ? lerp(.12, 1.03, inOut((c - 1.8) / 3.6)) : 1.03;
    };
    return {
      fit: { l: 110, r: 110, t: 170, b: 150 },
      still: 3.5,
      reset() {
        x = W * 1.03;
        if (dots) return;
        dots = new Path2D();
        const step = 23;
        for (let j = 0, y = TOP; y < BOTTOM; y += step * .5, j++) for (let u = (j % 2) * step / 2; u < W; u += step) {
          if (inside(u, y) < 0) continue;
          const wear = noise(u / 150, y / 150);
          if (wear < .15) continue;
          const r = step * (.2 + .24 * wear + .08 * rnd(u, y));
          dots.moveTo(u + r, y); dots.arc(u, y, r, 0, TAU);
        }
      },
      update(dt, S) { x += ((S.active ? clamp(S.px, -40, W + 60) : auto(S.t) * W) - x) * Math.min(1, dt * 14); },
      draw(g, S) {
        const h = lerp(W + 120, x, S.e), t = TOP - 90, b = BOTTOM + 90;
        if (S.only !== undefined) { g.beginPath(); g.rect(C[S.only] - 273.5, t - 60, 547, b - t + 120); g.clip(); }
        g.save(); g.beginPath(); g.rect(-400, t - 400, h + 400, 2000); g.clip();
        g.fillStyle = WHITE; g.fill(cast(S)); g.restore();
        g.save(); g.beginPath(); g.rect(h, t - 400, W + 800, 2000); g.clip();
        g.fillStyle = WHITE; g.fill(dots);
        g.strokeStyle = BLUE; g.lineCap = 'round';
        SCRATCH.forEach(([x0, y0, x1, y1], i) => {
          g.lineWidth = 8 + 9 * rnd(i); g.beginPath(); g.moveTo(x0, y0);
          g.quadraticCurveTo((x0 + x1) / 2 + 60 * (rnd(i, 3) - .5), (y0 + y1) / 2 + 60 * (rnd(i, 4) - .5), x1, y1); g.stroke();
        });
        g.restore();
        g.globalAlpha = S.e; g.fillStyle = WHITE;
        g.fillRect(h - 5, t - 40, 10, b - t + 80);
        const k = Math.max(1, 26 / S.s / 74);
        box(g, h - 37 * k, MID - 66 * k, 74 * k, 132 * k, 37 * k); g.fill();
        g.strokeStyle = BLUE; g.lineWidth = 10 * k; g.lineJoin = g.lineCap = 'round';
        g.beginPath(); g.moveTo(h - 9 * k, MID - 16 * k); g.lineTo(h - 21 * k, MID); g.lineTo(h - 9 * k, MID + 16 * k);
        g.moveTo(h + 9 * k, MID - 16 * k); g.lineTo(h + 21 * k, MID); g.lineTo(h + 9 * k, MID + 16 * k); g.stroke();
        g.globalAlpha = 1;
      }
    };
  })();

  /* Setwise: four letters under one bar, five reps, then more weight. */
  acts.setwise = (() => {
    const REP = 1.75, REPS = 5;
    let clock, plates, plateAge;
    const depth = t => { const p = (t % REP) / REP; return p < .1 ? 0 : p < .5 ? inOut((p - .1) / .4) : p < .78 ? 1 - easeOut((p - .5) / .28) : 0; };
    return {
      fit: { l: 300, r: 300, t: 225, b: 200 },
      still: .72,
      reset() { clock = 0; plates = 1; plateAge = 9; },
      update(dt) {
        const before = Math.floor(clock / REP); clock += dt * (1 - .07 * (plates - 1)); plateAge += dt;
        const rep = Math.floor(clock / REP);
        if (rep !== before && rep % REPS === 0) { plates = plates % 3 + 1; plateAge = 0; }
      },
      draw(g, S) {
        const load = .27 + .045 * plates, E = S.e, shake = plates > 2 ? Math.sin(S.t * 46) * 3 : 0;
        const q = i => depth(Math.max(0, clock - i * .025)) * load * E;
        g.fillStyle = WHITE;
        P.forEach((_, i) => letter(g, i, { sy: 1 - q(i), sx: 1 + q(i) * .3, x: shake * E }));
        const lift = (1 - easeOut(E)) * -620, y = TOP * (1 - (q(1) + q(2)) / 2) - 17 + lift;
        const lag = TOP * (1 - depth(Math.max(0, clock - .11)) * load * E) - 17 + lift + 16;
        const l = -270, r = W + 270, bend = lag - y;
        g.globalAlpha = seg(E, 0, .5);
        g.strokeStyle = WHITE; g.lineWidth = 22; g.lineCap = 'round';
        g.beginPath(); g.moveTo(l, y + bend); g.quadraticCurveTo(l + 260, y, W * .3, y); g.lineTo(W * .7, y); g.quadraticCurveTo(r - 260, y, r, y + bend); g.stroke();
        for (let n = 0; n < plates; n++) {
          const slide = n === plates - 1 ? (1 - easeOut(seg(plateAge, 0, .5))) * 260 : 0, ph = [370, 300, 235][n];
          for (const side of [-1, 1]) {
            const px = (side < 0 ? -105 : W + 105) + side * (n * 58 + slide);
            box(g, px - 23, y + bend * .7 - ph / 2, 46, ph, 18); g.fillStyle = WHITE; g.fill();
          }
        }
        const rep = Math.floor(clock / REP) % REPS, up = (clock % REP) / REP > .74 ? 1 : 0;
        caption(g, S, `${20 + plates * 40} kg × ${rep + up}`);
        g.globalAlpha = 1;
      },
      tap() { plates = plates % 3 + 1; plateAge = 0; clock = Math.floor(clock / REP / REPS) * REPS * REP; }
    };
  })();

  /* TatarAI: the v is a vase. The camera names the plant, then finds what is wrong with it. */
  acts.tatarai = (() => {
    const X = C[2], ROOT = -190, TIP = -960;
    const LEAVES = [{ p: .565, side: -1, size: 1, when: .55, spots: true }, { p: .6, side: 1, size: .72, when: .85 }];
    const SPOTS = [[112, -26, 17], [152, 6, 11], [160, -40, 12], [78, 6, 9]];
    let fr, sway;
    const phase = t => (t < 2.7 ? 0 : 1 + Math.floor((t - 2.7) / 3.2) % 2);
    const wide = [-60, TOP - 60, W + 60, BOTTOM + 60];
    function plant(S) {
      const grow = easeOut(seg(S.t, .15, 2.1)) * S.e, top = lerp(ROOT, TIP, grow), hx = X + sway * grow;
      const at = p => { const u = 1 - p, cx = X - sway * .3; return [u * u * X + 2 * u * p * cx + p * p * hx, lerp(ROOT, top, p)]; };
      return { grow, at, head: at(1) };
    }
    return {
      fit: { l: 60, r: 60, t: 590, b: 60 },
      still: 4.6,
      reset() { fr = wide.slice(); sway = 0; },
      update(dt, S) {
        const sun = S.active ? clamp((S.px - X) * .16, -170, 170) : Math.sin(S.t * .8) * 46;
        sway += (sun - sway) * Math.min(1, dt * 3);
        const { head: [hx, hy], at } = plant(S), [lx, ly] = at(LEAVES[0].p);
        const to = [wide, [hx - 185, hy - 185, hx + 185, hy + 185], [lx - 258, ly - 152, lx + 30, ly + 32]][phase(S.t)];
        fr = fr.map((v, i) => v + (to[i] - v) * Math.min(1, dt * 7));
      },
      draw(g, S) {
        const { grow, at, head } = plant(S), now = phase(S.t);
        g.fillStyle = g.strokeStyle = WHITE; g.lineCap = 'round';
        g.fill(cast(S));
        if (grow > .02) {
          g.lineWidth = 24; g.beginPath(); g.moveTo(X, ROOT + 10);
          for (let p = .05; p <= 1.001; p += .05) g.lineTo(...at(p));
          g.stroke();
          LEAVES.forEach(({ p, side, size, when, spots }) => {
            const k = back(seg(S.t, when, when + 1)) * S.e * size;
            if (k <= 0) return;
            g.save(); g.translate(...at(p)); g.scale(side * k, k); g.rotate(-.42 + Math.sin(S.t * 1.7 + p * 9) * .05);
            g.fillStyle = WHITE; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(50, -92, 170, -92, 250, -10); g.bezierCurveTo(170, 52, 60, 52, 0, 0); g.fill();
            if (spots) { g.fillStyle = BLUE; SPOTS.forEach(q => dot(g, ...q)); }
            g.restore();
          });
          const k = back(seg(S.t, 1.35, 2.5)) * S.e * .86;
          if (k > 0) {
            g.save(); g.translate(...head); g.rotate(sway * .0018); g.scale(k, k);
            g.fillStyle = WHITE;
            for (let i = 0; i < 18; i++) { g.save(); g.rotate(i / 18 * TAU + Math.sin(S.t * .6) * .04); g.beginPath(); g.ellipse(0, -122, 25, 62, 0, 0, TAU); g.fill(); g.restore(); }
            g.fillStyle = BLUE; dot(g, 0, 0, 86);
            const look = clamp(sway * .12, -18, 18);
            g.fillStyle = WHITE;
            for (let i = 0; i < 34; i++) { const a = i * 2.39996, r = 12.5 * Math.sqrt(i); dot(g, look + Math.cos(a) * r, Math.sin(a) * r - 4, 5.4); }
            g.restore();
          }
        }
        g.globalAlpha = S.e * (S.only === undefined ? 1 : seg(S.t, 2.75, 3)); g.strokeStyle = WHITE; g.lineWidth = Math.max(12, 2.6 / S.s); g.lineJoin = 'round';
        const [x0, y0, x1, y1] = fr, c = Math.min(90, (y1 - y0) * .26);
        g.beginPath();
        [[x0, y0, 1, 1], [x1, y0, -1, 1], [x1, y1, -1, -1], [x0, y1, 1, -1]].forEach(([x, y, a, b]) => { g.moveTo(x + a * c, y); g.lineTo(x, y); g.lineTo(x, y + b * c); });
        g.stroke();
        const local = (S.t - 2.7) % 3.2, on = now ? seg(local, .5, .75) * (1 - seg(local, 2.95, 3.2)) : 0;
        if (on > 0) {
          g.globalAlpha = on * S.e;
          const [name, latin] = now === 1 ? S.words.plant : S.words.leaf, y = (y0 + y1) / 2;
          const px = text(g, S, name, x0 - 45, y + (latin ? 0 : 28), { size: 82, min: 17, align: 'right' });
          if (latin) text(g, S, latin, x0 - 45, y + px * 1.1, { size: 58, min: 13, weight: 500, align: 'right' });
        }
        g.globalAlpha = 1;
      }
    };
  })();

  /* XovaPDF: every letter becomes a page, four pages become one file. */
  acts.xovapdf = (() => {
    const PW = 500, PH = 707, GAP = (W - PW * 4) / 3, CYCLE = 6.8;
    let clock;
    const merge = t => { const c = t % CYCLE; return c < 1.7 ? 0 : c < 2.7 ? inOut(c - 1.7) : c < 4.9 ? 1 : c < 5.8 ? 1 - inOut((c - 4.9) / .9) : 0; };
    return {
      fit: { l: 40, r: 40, t: 125, b: 125 },
      still: .9,
      reset() { clock = 0; },
      update(dt) { clock += dt; },
      draw(g, S) {
        const E = S.e, m = merge(clock) * E, k = lerp(lerp(1, .72, E), .19, m);
        const pages = P.map((_, i) => {
          const sx = i * (PW + GAP) + PW / 2, tilt = [-.05, .035, -.03, .055][i] * E * (1 - m);
          return { x: lerp(sx, W / 2 + (i - 1.5) * 15, m), y: MID + (i - 1.5) * -13 * m, r: tilt };
        });
        g.fillStyle = WHITE;
        P.forEach((_, i) => { const q = pages[i]; if (E < 1) placed(g, i, lerp(C[i], q.x, E), lerp(MID, q.y, E), lerp(1, .72, E)); });
        pages.forEach((q, i) => {
          const w = PW * E, h = PH * E, f = 104 * E;
          if (w < 2) return;
          g.save(); g.translate(lerp(C[i], q.x, E), lerp(MID, q.y, E)); g.rotate(q.r);
          const sheet = new Path2D();
          sheet.moveTo(-w / 2, -h / 2); sheet.lineTo(w / 2 - f, -h / 2); sheet.lineTo(w / 2, -h / 2 + f); sheet.lineTo(w / 2, h / 2); sheet.lineTo(-w / 2, h / 2); sheet.closePath();
          g.lineJoin = 'round'; g.lineWidth = 12 * m; g.strokeStyle = BLUE; if (m > 0) g.stroke(sheet);
          g.fillStyle = WHITE; g.fill(sheet);
          g.fillStyle = TINT; g.beginPath(); g.moveTo(w / 2 - f, -h / 2); g.lineTo(w / 2 - f, -h / 2 + f); g.lineTo(w / 2, -h / 2 + f); g.fill();
          const lines = 1 - seg(m, .5, 1);
          g.save(); g.clip(sheet);
          g.globalAlpha = E * lines; [[0, .8], [1, .8], [2, .46]].forEach(([n, len]) => g.fillRect(-w * .4, h * .5 - 118 + n * 34, w * len, 14));
          g.globalAlpha = 1; g.fillStyle = BLUE;
          if (m < .5) placed(g, i, 0, 0, k);
          else if (i === 3) { g.fillStyle = TINT; for (let n = 0; n < 5; n++) g.fillRect(-w * .37, 118 + n * 42, w * (n === 4 ? .4 : .74), 15); }
          g.restore(); g.restore();
        });
        if (m >= .5) { const q = pages[3]; g.fillStyle = BLUE; g.save(); g.translate(q.x - W / 2 * .19, q.y - 60 - MID * .19); g.scale(.19, .19); g.globalAlpha = seg(m, .5, .7); g.fill(ALL); g.restore(); }
        g.globalAlpha = seg(m, .8, 1);
        text(g, S, S.words.pages, W / 2 + 390, MID + 24, { size: 78, min: 16 });
        g.globalAlpha = 1;
      },
      tap() { const c = clock % CYCLE; clock += c < 1.7 ? 1.7 - c : c > 2.7 && c < 4.9 ? 4.9 - c : 0; }
    };
  })();

  /* Çiftliğim: seen from above, the letters are fields and the tractor leaves the rows. */
  acts.ciftligim = (() => {
    const STEP = 47, TURN = 3.1, HOLD = 1.6, ANGLE = [.55, -.35, 1.05, .12];
    let fields;
    const build = () => P.map((_, j) => {
      const a = ANGLE[j], ca = Math.cos(a), sa = Math.sin(a), rows = [];
      for (let d = -430; d <= 430; d += STEP) {
        let lo = Infinity, hi = -Infinity;
        for (let u = -430; u <= 430; u += 10) if (probe.isPointInPath(P[j], C[j] + u * ca - d * sa, MID + u * sa + d * ca)) { lo = Math.min(lo, u); hi = Math.max(hi, u); }
        if (hi > lo) rows.push([d, lo - 24, hi + 24]);
      }
      const at = (u, d) => [C[j] + u * ca - d * sa, MID + u * sa + d * ca];
      return { rows, at, a, total: rows.reduce((s, r) => s + r[2] - r[1], 0) };
    });
    return {
      fit: { l: 60, r: 60, t: 110, b: 110 },
      still: 8.2,
      reset() { fields = fields || build(); },
      update() {},
      draw(g, S) {
        const E = S.e, LOOP = TURN * 4 + HOLD, pass = Math.floor(S.t / LOOP), t = S.t % LOOP, odd = pass % 2, big = Math.max(1, .3 / S.s);
        let tractor = null;
        fields.forEach((f, j) => {
          if (!plays(S, j)) return;
          let left = seg(t, j * TURN, (j + 1) * TURN) * f.total;
          const thick = new Path2D(), thin = new Path2D();
          f.rows.forEach(([d, lo, hi], n) => {
            const len = hi - lo, done = clamp(left, 0, len), dir = n % 2 ? -1 : 1, from = dir > 0 ? lo : hi, cut = from + dir * done, to = dir > 0 ? hi : lo;
            const A = odd ? thin : thick, B = odd ? thick : thin;
            if (done > 0) { A.moveTo(...f.at(from, d)); A.lineTo(...f.at(cut, d)); }
            if (done < len) { B.moveTo(...f.at(cut, d)); B.lineTo(...f.at(to, d)); }
            if (left > 0 && left <= len && t < TURN * 4) tractor = { p: f.at(cut, d), a: f.a + (dir < 0 ? Math.PI : 0) };
            left -= len;
          });
          g.save(); g.clip(P[j]);
          g.strokeStyle = WHITE; g.lineCap = 'butt';
          g.lineWidth = lerp(STEP + 3, 33, E); g.stroke(thick);
          g.lineWidth = lerp(STEP + 3, 11, E); g.stroke(thin);
          g.lineWidth = 20 * E; g.stroke(P[j]);
          g.restore();
        });
        if (tractor && E > .3) {
          g.save(); g.translate(...tractor.p); g.rotate(tractor.a); g.scale(big * E, big * E); g.globalAlpha = seg(E, .3, .8);
          const parts = [[-58, -48, 52, 22, 8], [-58, 26, 52, 22, 8], [22, -36, 34, 15, 6], [22, 21, 34, 15, 6], [-50, -24, 118, 48, 14]];
          g.strokeStyle = BLUE; g.lineWidth = 20; g.lineJoin = 'round';
          parts.forEach(q => { box(g, ...q); g.stroke(); });
          g.fillStyle = WHITE; parts.forEach(q => { box(g, ...q); g.fill(); });
          g.fillStyle = BLUE; box(g, -36, -16, 40, 32, 8); g.fill();
          g.restore();
        }
        S.words.area.forEach((label, j) => {
          const k = back(seg(t, (j + 1) * TURN - .15, (j + 1) * TURN + .3)) * (1 - seg(t, LOOP - .35, LOOP)) * E;
          if (k > 0 && plays(S, j)) pill(g, S, label, C[j], MID, k);
        });
      }
    };
  })();

  /* Lumira AI: the logo is a voice. One half asks, the other half answers, in seven languages. */
  acts.lumira = (() => {
    const N = 48, HALF = 25, STEP = W / N, SAY = 2.3, REPLY = 2.1, GAP = .35, CYCLE = SAY + REPLY + GAP * 2;
    const LINES = [
      ['What can I get you?', 'A coffee, please.'], ['Was darf es sein?', 'Einen Kaffee, bitte.'], ['¿Qué le pongo?', 'Un café, por favor.'],
      ['Vous désirez ?', 'Un café, s’il vous plaît.'], ['Cosa le porto?', 'Un caffè, per favore.'], ['ご注文は？', 'コーヒーをください。'], ['Ne alırsınız?', 'Bir kahve lütfen.']
    ];
    const level = new Float32Array(N);
    return {
      fit: { l: 20, r: 20, t: 330, b: 160 },
      still: .9,
      reset() { level.fill(1); },
      speaker(t) { const c = t % CYCLE; return c < SAY ? [0, c / SAY] : c < SAY + GAP ? [-1, 0] : c < SAY + GAP + REPLY ? [1, (c - SAY - GAP) / REPLY] : [-1, 0]; },
      update(dt, S) {
        const [who, p] = this.speaker(S.t), syll = .55 + .45 * Math.abs(Math.sin(S.t * 9.5)) * noise(S.t * 3.1);
        for (let i = 0; i < N; i++) {
          const mine = (i < HALF ? 0 : 1) === who;
          let to = .13;
          if (mine) to = .34 + 1.15 * noise(i * .42 + S.t * 1.5, S.t * 7.5) * syll * Math.sin(Math.PI * clamp(p, .06, .94)) ** .4;
          if (S.active) to += .5 * Math.exp(-((((i + .5) * STEP - S.px) / 190) ** 2));
          level[i] += (to - level[i]) * Math.min(1, dt * (mine ? 22 : 9));
        }
      },
      draw(g, S) {
        const E = S.e, half = lerp(STEP / 2 + .6, STEP * .31, E);
        g.fillStyle = WHITE;
        for (let i = 0; i < N; i++) {
          const x = (i + .5) * STEP, k = lerp(1, level[i], E);
          g.save(); g.beginPath(); g.roundRect(x - half, MID - 293 * k, half * 2, 586 * k, half * E); g.clip();
          g.translate(0, MID); g.scale(1, k); g.translate(0, -MID); g.fill(ALL); g.restore();
        }
        const [who, p] = this.speaker(S.t);
        if (who >= 0) {
          const line = LINES[Math.floor(S.t / CYCLE) % LINES.length][who], n = Math.ceil(line.length * seg(p, .02, .62));
          g.globalAlpha = E * (1 - seg(p, .94, 1));
          text(g, S, line.slice(0, n), who ? W : 0, TOP - 175, { size: 92, min: 18, align: who ? 'right' : 'left' });
          g.globalAlpha = 1;
        }
      }
    };
  })();

  /* Early Access Empire: garage, office, campus. Then sell up and start over. */
  acts.earlyaccessempire = (() => {
    const STAGES = [.46, .8, 1.2], AT = [0, 2.5, 5.2], CYCLE = 9.6;
    let win, coins, last;
    const height = (t, i) => {
      const c = t % CYCLE, d = i * .09, go = (at, from, to) => lerp(from, to, back(seg(c, at + d, at + d + .55)));
      if (c < AT[1]) return go(0, t < CYCLE ? 1 : STAGES[2], STAGES[0]);
      return c < AT[2] ? go(AT[1], STAGES[0], STAGES[1]) : go(AT[2], STAGES[1], STAGES[2]);
    };
    const now = t => { const c = t % CYCLE; return c < AT[1] ? 0 : c < AT[2] ? 1 : 2; };
    return {
      fit: { l: 90, r: 90, t: 340, b: 200 },
      still: 7,
      reset() {
        coins = []; last = 0;
        win = win || P.map((path, i) => {
          const list = [];
          for (let y = -512; y < -40; y += 74) for (let x = C[i] - 290; x < C[i] + 290; x += 57) {
            const m = 13; if ([[0, 0], [27, 0], [0, 40], [27, 40]].every(([a, b]) => probe.isPointInPath(path, x + a + (a ? m : -m), y + b + (b ? m : -m)))) list.push([x, y, rnd(x, y)]);
          }
          return list;
        });
      },
      update(dt, S) {
        last += dt * [1.1, 2.4, 5][now(S.t)];
        if (last > 1) { last = 0; const i = S.only ?? Math.floor(rnd(S.t) * 4); coins.push({ i, x: C[i] + (rnd(S.t, 1) - .5) * 300, a: 0 }); }
        coins = coins.filter(c => (c.a += dt / 1.3) < 1);
      },
      draw(g, S) {
        const E = S.e, n = now(S.t), tick = S.t * 1.1;
        P.forEach((_, i) => {
          if (!plays(S, i)) return;
          const h = lerp(1, height(S.t, i), E);
          g.save(); g.scale(1, h);
          g.fillStyle = WHITE; g.fill(P[i]);
          win[i].forEach(([x, y, r]) => { g.globalAlpha = E; g.fillStyle = rnd(r * 99, Math.floor(tick + r * 7)) > .3 ? BLUE : TINT; g.fillRect(x, y, 27, 40); });
          g.restore(); g.globalAlpha = 1;
          const roof = -540 * h, flag = n === 2 ? back(seg(S.t % CYCLE, AT[2] + .6 + i * .12, AT[2] + 1.1 + i * .12)) * E * (1 - seg(S.t % CYCLE, CYCLE - .3, CYCLE)) : 0;
          if (flag > 0) {
            const fx = [C[0] - 190, C[1], C[2] + 190, C[3]][i], wave = Math.sin(S.t * 5 + i) * 9;
            g.strokeStyle = WHITE; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(fx, roof + 10); g.lineTo(fx, roof - 128 * flag); g.stroke();
            g.fillStyle = WHITE; g.beginPath(); g.moveTo(fx, roof - 130 * flag); g.quadraticCurveTo(fx + 48, roof - 130 * flag + wave, fx + 98 * flag, roof - 98 * flag); g.quadraticCurveTo(fx + 48, roof - 66 * flag + wave, fx, roof - 66 * flag); g.fill();
          }
        });
        coins.forEach(c => {
          const y = -545 * lerp(1, height(S.t, c.i), E) - 40 - 190 * easeOut(c.a), r = Math.max(30, 6 / S.s);
          g.globalAlpha = E * (1 - c.a ** 3); g.save(); g.translate(c.x, y); g.scale(Math.cos(c.a * 7), 1);
          g.fillStyle = WHITE; dot(g, 0, 0, r); g.strokeStyle = BLUE; g.lineWidth = r * .16; g.beginPath(); g.arc(0, 0, r * .64, 0, TAU); g.stroke(); g.restore();
        });
        g.globalAlpha = S.only === undefined ? E : 0;
        g.fillStyle = WHITE; g.fillRect(-90 * E, BOTTOM + 22, W + 180 * E, 10);
        caption(g, S, S.words.stages[n]);
        g.globalAlpha = 1;
      },
      tap(x) { const i = clamp(Math.floor(x / W * 4), 0, 3); for (let k = 0; k < 5; k++) coins.push({ i, x: C[i] + (rnd(x, k) - .5) * 320, a: -k * .07 }); }
    };
  })();

  /* Gece Vardiyası: lights out. A torch, a clock that says 02:14, and someone typing. */
  acts.gecevardiyasi = (() => {
    const CYCLE = 12.5;
    let fx, fy;
    const off = c => (c > 6.1 && c < 6.24) || (c > 6.34 && c < 6.46) || (c > 11.7 && c < 11.85);
    return {
      fit: { l: 40, r: 40, t: 400, b: 90 },
      still: 5,
      night: true,
      reset() { fx = C[1]; fy = MID; },
      update(dt, S) {
        const x = S.active ? S.px : W / 2 + Math.sin(S.t * .62 - .7) * W * .46, y = S.active ? S.py : MID + Math.sin(S.t * 1.13) * 150;
        fx += (x - fx) * Math.min(1, dt * 7); fy += (y - fy) * Math.min(1, dt * 7);
      },
      draw(g, S) {
        const E = S.e, c = S.t % CYCLE, lit = (off(c) ? .04 : 1) * E, turned = c > 6.2 && c < 11.75;
        g.fillStyle = mix([255, 255, 255], [10, 22, 66], smooth(seg(E, .1, .9)));
        P.forEach((_, i) => letter(g, i, { r: i === 2 && turned ? Math.PI * E : 0 }));
        const R = 560, cone = (a, b) => { const q = g.createRadialGradient(fx, fy, 0, fx, fy, R); q.addColorStop(0, a); q.addColorStop(.55, a); q.addColorStop(1, b); return q; };
        g.save(); g.globalCompositeOperation = 'destination-over'; g.globalAlpha = lit * .9;
        g.fillStyle = cone('rgba(27,85,236,.75)', 'rgba(27,85,236,0)'); dot(g, fx, fy, R); g.restore();
        g.globalAlpha = lit; g.fillStyle = cone('rgba(255,255,255,1)', 'rgba(255,255,255,0)');
        P.forEach((_, i) => letter(g, i, { r: i === 2 && turned ? Math.PI * E : 0 }));
        g.globalAlpha = E;
        const px = text(g, S, '02:14', 0, TOP - 190, { size: 84, min: 18, weight: 800 });
        const line = c < 3 ? 0 : c < 5 ? 1 : c < 6.5 ? 0 : 2, typing = (c > .8 && c < 3) || (c > 5 && c < 6.5);
        if (line || typing) {
          const str = line ? S.words.night[line - 1] : '', x = Math.max(px * 3.3, C[1] - 250);
          g.font = `600 ${px}px Manrope, sans-serif`;
          const w = (line ? g.measureText(str).width : px * 1.9) + px * 1.3, h = px * 1.9, y = TOP - 190 - px * .36 - h / 2;
          g.fillStyle = '#12256B'; box(g, x, y, w, h, [h * .42, h * .42, h * .42, h * .1]); g.fill();
          g.fillStyle = WHITE;
          if (line) { g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(str, x + px * .65, y + h / 2 + px * .04); }
          else for (let i = 0; i < 3; i++) { g.globalAlpha = E * (.3 + .7 * Math.max(0, Math.sin(S.t * 6 - i * .8))); dot(g, x + px * (.95 + i * .65), y + h / 2, px * .17); }
        }
        g.globalAlpha = 1;
      }
    };
  })();

  /* Console Cafe: x, o, v, a are the buttons, and every table is on the clock. */
  acts.consolecafe = (() => {
    const R = 206, RING = R + 34, EDGE = RING + 11, D = [0, 1, 2, 3].map(i => lerp(EDGE, W - EDGE, i / 3)), TIME = [3.4, 4.6, 2.7, 5.3];
    let clock;
    return {
      fit: { l: 40, r: 40, t: 260, b: 80 },
      still: 2.3,
      reset() { clock = [1.1, 3.1, .9, 2.2]; },
      update(dt) { clock = clock.map(v => v + dt); },
      draw(g, S) {
        P.forEach((_, i) => {
          const E = smooth(seg(S.e, i * .08, .76 + i * .08)), c = clock[i] % TIME[i], paid = clock[i] > TIME[i] || S.t > 1 ? c : 9;
          const press = paid < .3 ? Math.sin(paid / .3 * Math.PI) : 0, r = R * E * (1 - press * .13), x = lerp(C[i], D[i], E), k = lerp(1, .5, E) * (1 - press * .13);
          g.fillStyle = WHITE;
          if (E < 1) placed(g, i, x, MID, k);
          if (r > 1) {
            dot(g, x, MID, r);
            g.save(); g.beginPath(); g.arc(x, MID, r, 0, TAU); g.clip(); g.fillStyle = BLUE; placed(g, i, x, MID, k); g.restore();
            g.lineWidth = 22; g.lineCap = 'round'; g.globalAlpha = E * .28; g.strokeStyle = WHITE; g.beginPath(); g.arc(x, MID, RING, 0, TAU); g.stroke();
            g.globalAlpha = E; g.beginPath(); g.arc(x, MID, RING, -TAU / 4, -TAU / 4 + TAU * Math.max(.002, 1 - c / TIME[i])); g.stroke();
            if (paid < 1.2) {
              const p = paid / 1.2, y = MID - R - 70 - 170 * easeOut(p), cr = Math.max(36, 7 / S.s);
              g.globalAlpha = E * (1 - p ** 3); g.fillStyle = WHITE; dot(g, x - cr * 1.3, y, cr);
              g.strokeStyle = BLUE; g.lineWidth = cr * .16; g.beginPath(); g.arc(x - cr * 1.3, y, cr * .62, 0, TAU); g.stroke();
              text(g, S, '+120', x, y + cr * .55, { size: 78, min: 15, weight: 800 });
            }
            g.globalAlpha = 1;
          }
        });
      },
      key(i) { clock[i] = (Math.floor(clock[i] / TIME[i]) + 1) * TIME[i]; },
      tap(x) { this.key(D.reduce((b, d, i) => (Math.abs(d - x) < Math.abs(D[b] - x) ? i : b), 0)); }
    };
  })();

  /* Stack Hunter: the logo is a pile of cash. Sweep it clean and it rains back in. */
  acts.stackhunter = (() => {
    let notes, hx, hy, idle, rain, shown;
    const sprite = document.createElement('canvas'); sprite.width = 220; sprite.height = 116;
    { const c = sprite.getContext('2d'); c.scale(2, 2); c.fillStyle = BLUE; c.beginPath(); c.roundRect(0, 0, 110, 58, 9); c.fill(); c.fillStyle = WHITE; c.beginPath(); c.roundRect(4, 4, 102, 50, 6); c.fill(); c.fillStyle = BLUE; c.beginPath(); c.arc(55, 29, 13, 0, TAU); c.fill(); c.fillRect(12, 12, 9, 9); c.fillRect(89, 37, 9, 9); }
    const make = () => {
      const list = [];
      for (let y = TOP + 14, j = 0; y < BOTTOM; y += 33, j++) for (let x = (j % 2) * 31; x < W; x += 62) {
        const u = x + (rnd(x, y) - .5) * 26, v = y + (rnd(y, x) - .5) * 16;
        if (inside(u, v) >= 0) list.push({ hx: u, hy: v, hr: (rnd(u, v) - .5) * .9, x: u, y: v, r: 0, vx: 0, vy: 0, vr: 0, s: 0, d: 0 });
      }
      return list;
    };
    return {
      fit: { l: 60, r: 60, t: 230, b: 200 },
      still: 5,
      reset() { notes = make(); notes.forEach(n => { n.r = n.hr; }); hx = -300; hy = MID; idle = 0; rain = 0; shown = 0; },
      update(dt, S) {
        const lane = S.t % 9 / 9, ax = lerp(-250, W + 250, lane < .5 ? lane * 2 : 2 - lane * 2), ay = MID + Math.sin(S.t * 2.1) * 250;
        const k = Math.min(1, dt * (S.active ? 16 : 5)); hx += ((S.active ? S.px : ax) - hx) * k; hy += ((S.active ? S.py : ay) - hy) * k;
        const gone = notes.filter(n => n.s).length / notes.length;
        shown += (gone - shown) * Math.min(1, dt * 9);
        idle = gone > .86 ? idle + dt : 0;
        if (idle > .9 && !rain) { rain = 1; notes.forEach(n => { n.s = 2; n.d = rnd(n.hx, n.hy) * .9 + n.hx / W * .5; n.t = 0; n.y0 = -1500 - rnd(n.hy) * 500; n.x = n.hx; }); }
        let budget = S.active ? 14 : 3;
        for (const n of notes) {
          if (n.s === 0) {
            const dx = n.x - hx, dy = n.y - hy;
            if (S.t > .9 && !rain && budget > 0 && dx * dx + dy * dy < 165 ** 2) { n.s = 1; n.vx = -dx * 2 + (rnd(n.hx, S.t) - .5) * 500; n.vy = -900 - rnd(n.hy, S.t) * 700; n.vr = (rnd(n.hx) - .5) * 14; budget--; }
          } else if (n.s === 1) { n.vy -= 1500 * dt; n.x += n.vx * dt; n.y += n.vy * dt; n.r += n.vr * dt; }
          else { n.t += dt; const p = seg(n.t, n.d, n.d + .75); n.y = lerp(n.y0, n.hy, p * p); n.r = lerp(n.hr + 5, n.hr, p); if (p >= 1) { n.s = 0; n.y = n.hy; n.r = n.hr; } }
        }
        if (rain && notes.every(n => n.s === 0)) { rain = 0; idle = 0; }
      },
      draw(g, S) {
        const E = S.e, put = n => { g.save(); g.translate(n.x, n.y); g.rotate(n.r); g.drawImage(sprite, -55, -29, 110, 58); g.restore(); };
        if (E < 1) { g.globalAlpha = 1 - seg(E, .35, 1); g.fillStyle = WHITE; g.fill(ALL); }
        g.globalAlpha = seg(E, 0, .5);
        g.save(); g.clip(ALL); g.lineWidth = 8; g.strokeStyle = 'rgba(255,255,255,.55)'; g.stroke(ALL);
        notes.forEach(n => { if (n.s === 0) put(n); }); g.restore();
        /* Flying notes fade before they reach the menu. */
        notes.forEach(n => { const a = n.s ? E * clamp((n.y - S.top) / 160) : 0; if (a > 0) { g.globalAlpha = a; put(n); } });
        
        g.strokeStyle = WHITE; g.lineWidth = Math.max(10, 2 / S.s); g.globalAlpha = E * seg(S.t, .6, 1); g.beginPath(); g.arc(hx, hy, 165, 0, TAU); g.stroke();
        caption(g, S, S.words.emptied(Math.round(clamp(shown) * 100)));
        g.globalAlpha = 1;
      }
    };
  })();

  /* ---------- the stage ---------- */
  function createStage({ canvas, frame, words, onNight }) {
    const g = canvas.getContext('2d');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const S = { t: 0, e: 0, s: 1, px: 0, py: 0, active: false, words };
    let current = 'rest', wanted = 'rest', presence = 1, exit = 0, paused = false, visible = true;
    let vw = 0, vh = 0, dpr = 1, area = { x: 0, y: 0, w: 1, h: 1 }, cam = null, raf = 0, last = 0;
    const mouse = { x: 0, y: 0, at: -1e9, down: false, moved: false, type: 'mouse' };
    acts.rest.reset();

    const still = () => paused || reduced.matches;

    function camera(f) {
      const s = Math.min(area.w / (W + f.l + f.r), area.h / (BOTTOM - TOP + f.t + f.b));
      return { s, x: area.x + area.w / 2 - (W + f.r - f.l) / 2 * s, y: area.y + area.h / 2 - (TOP - f.t + BOTTOM + f.b) / 2 * s };
    }
    function measure() {
      const c = canvas.getBoundingClientRect(), f = frame.getBoundingClientRect();
      vw = c.width; vh = c.height;
      dpr = Math.min(window.devicePixelRatio || 1, Math.sqrt(7e6 / Math.max(1, vw * vh)));
      canvas.width = Math.round(vw * dpr); canvas.height = Math.round(vh * dpr);
      area = { x: f.left - c.left, y: f.top - c.top, w: f.width, h: f.height };
      cam = null;
      invalidate();
      return camera(acts.rest.fit).s * W;
    }
    function track() {
      const r = canvas.getBoundingClientRect();
      S.px = (mouse.x - r.left - cam.x) / cam.s; S.py = (mouse.y - r.top - cam.y) / cam.s;
      const y = mouse.y - r.top, hold = mouse.type === 'mouse' ? 2200 : 900;
      S.active = mouse.down || (performance.now() - mouse.at < hold && y > area.y - 40 && y < area.y + area.h + 20);
    }
    function render() {
      const act = acts[current];
      S.e = smooth(clamp(presence));
      const a = acts.rest.fit, b = act.view ? act.view() : act.fit, to = camera({ l: lerp(a.l, b.l, S.e), r: lerp(a.r, b.r, S.e), t: lerp(a.t, b.t, S.e), b: lerp(a.b, b.b, S.e) });
      if (!cam || still()) cam = to;
      else { const k = Math.min(1, S.dt * 9); cam = { s: lerp(cam.s, to.s, k), x: lerp(cam.x, to.x, k), y: lerp(cam.y, to.y, k) }; }
      S.s = cam.s; S.top = (area.y - cam.y) / cam.s; S.leaving = exit > 0;
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, canvas.width, canvas.height);
      /* On a tall screen the last blue sits above and below the crossing, where the next text rises: finish sooner. */
      const z = reduced.matches ? 0 : inOut(seg(exit, .1, vh / 200 > vw / 148 ? .64 : .92));
      if (z >= 1) { g.fillStyle = WHITE; g.fillRect(0, 0, canvas.width, canvas.height); return; }
      let { s, x, y } = cam;
      if (z > 0) {
        /* Fly into the crossing of the x until its white fills the screen. */
        const ux = C[0], uy = -273, full = Math.max(vw / 148, vh / 200), zs = s * (full / s) ** z, k = smooth(clamp(z * 1.7));
        const sx = lerp(x + ux * s, vw / 2, k), sy = lerp(y + uy * s, vh / 2, k);
        s = zs; x = sx - ux * s; y = sy - uy * s; S.s = s;
      }
      g.setTransform(dpr * s, 0, 0, dpr * s, dpr * x, dpr * y);
      if (z > 0) S.e *= 1 - clamp(z * 3);
      act.draw(g, S);
    }
    function swap() {
      if (acts[current].night !== acts[wanted].night) onNight(!!acts[wanted].night);
      current = wanted; S.t = 0; acts[current].reset();
      if (still()) { S.e = 1; S.active = false; for (let t = 0; t < acts[current].still; t += 1 / 60) { S.t = t; acts[current].update(1 / 60, S); } }
    }
    function tick(now) {
      raf = 0;
      if (!visible || !vw) return;
      S.dt = clamp((now - last) / 1000 || 0, 0, .05); last = now;
      if (still()) { if (wanted !== current) swap(); presence = 1; render(); return; }
      if (wanted !== current) { presence -= S.dt / (exit > 0 ? .12 : .26); if (presence <= 0 || exit > .3) { presence = 0; swap(); } } else presence = Math.min(1, presence + S.dt / .75);
      if (cam) track();
      S.t += S.dt;
      acts[current].update(S.dt, S);
      render();
      raf = requestAnimationFrame(tick);
    }
    function invalidate() { if (!raf && visible) { last = performance.now(); raf = requestAnimationFrame(tick); } }

    const overStage = e => !e.target.closest('a, button') && visible && exit < .1;
    const seen = e => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.type = e.pointerType; mouse.at = performance.now(); };
    addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse' && !mouse.down) return;
      if (mouse.down && Math.hypot(e.clientX - mouse.x0, e.clientY - mouse.y0) > 6) mouse.moved = true;
      seen(e);
      if (cam && current === 'rest' && visible) { track(); canvas.style.cursor = mouse.down ? 'grabbing' : S.active && inside(S.px, S.py) >= 0 ? 'grab' : ''; } else canvas.style.cursor = '';
    }, { passive: true });
    canvas.addEventListener('pointerdown', e => {
      if (!overStage(e) || !cam || still()) return;
      seen(e); mouse.down = true; mouse.moved = false; mouse.x0 = e.clientX; mouse.y0 = e.clientY; track();
      acts[current].down?.(S.px, S.py);
    });
    const release = () => {
      if (!mouse.down) return; mouse.down = false;
      acts[current].up?.(mouse.moved);
      if (!mouse.moved && !still()) acts[current].tap?.(S.px, S.py);
    };
    addEventListener('pointerup', release); addEventListener('pointercancel', () => { mouse.moved = true; release(); });
    addEventListener('keydown', e => {
      const i = 'xova'.indexOf(e.key.toLowerCase());
      if (i < 0 || e.key.length > 1 || e.metaKey || e.ctrlKey || e.altKey || still()) return;
      acts[current].key?.(i);
    });
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) invalidate(); }).observe(canvas);
    reduced.addEventListener('change', () => { swap(); invalidate(); });

    return {
      measure,
      show(id) { if (wanted !== id) { wanted = id; invalidate(); } },
      exit(p) { if (p !== exit) { exit = p; invalidate(); } },
      words(w) { S.words = w; invalidate(); },
      pause(on) { paused = on; invalidate(); },
      get calm() { return reduced.matches; }
    };
  }

  window.createStage = createStage;
})();
