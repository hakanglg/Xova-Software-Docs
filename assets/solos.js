/*
  After the stage the four letters go on alone, in the order they are read.
    x  its white is a room, where the studio introduces itself. Then design and technology cross, and make the x
    o  is a lens: the apps are blue on blue until you look at them through it
    v  holds the apps: take one out and it brings its support pages along
    a  grows a tail, becomes the @ and builds the address
  No room ends at an edge. You always move on through the ink of a letter.
  Without script, without height or with reduced motion the plain page underneath stays.
*/
(() => {
  'use strict';

  const BLUE = '#1B55EC', WHITE = '#fff', LINE = '#C3D3FA', TAU = Math.PI * 2;
  const $ = (q, el = document) => el.querySelector(q);
  const $$ = (q, el = document) => [...el.querySelectorAll(q)];
  const make = (tag, cls = '', text = '') => Object.assign(document.createElement(tag), { className: cls, textContent: text });

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const smooth = t => t * t * (3 - 2 * t);
  const easeOut = t => 1 - (1 - t) ** 3;
  const inOut = t => (t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
  const mod = (a, n) => ((a % n) + n) % n;
  const rnd = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

  /* The letterforms come from the wordmark in the page. */
  const [, O, , A] = $$('.box path').map(p => p.getAttribute('d'));

  /* An outline as four quarters of evenly spaced points, clockwise from the top: x, y, x, y and so on.
     Outlines in this form can melt into each other. */
  const QUARTER = 48;
  function outline(dense) {
    const area = dense.reduce((sum, [x, y], i) => { const [x2, y2] = dense[(i + 1) % dense.length]; return sum + x * y2 - x2 * y; }, 0);
    const all = area < 0 ? [...dense].reverse() : dense, out = [];
    const far = f => all.reduce((best, p, i) => (f(...p) > f(...all[best]) ? i : best), 0);
    const ends = [far((x, y) => -y - Math.abs(x) * .01), far((x, y) => x - Math.abs(y) * .01), far((x, y) => y - Math.abs(x) * .01), far((x, y) => -x - Math.abs(y) * .01)];
    ends.forEach((a, q) => {
      const run = [all[a]], at = [0];
      for (let i = a; i !== ends[(q + 1) % 4];) {
        i = (i + 1) % all.length;
        const last = run[run.length - 1];
        at.push(at[at.length - 1] + Math.hypot(all[i][0] - last[0], all[i][1] - last[1])); run.push(all[i]);
      }
      for (let i = 0, n = 0; i < QUARTER; i++) {
        const s = at[at.length - 1] * i / QUARTER;
        while (at[n + 1] < s) n++;
        const f = (s - at[n]) / (at[n + 1] - at[n] || 1);
        out.push(lerp(run[n][0], run[n + 1][0], f), lerp(run[n][1], run[n + 1][1], f));
      }
    });
    return out;
  }
  const DENSE = 720;
  /* Evenly spaced points on a closed line. Plain arithmetic: asking the browser for points on an SVG path froze the page for 150 ms. */
  function even(line) {
    const at = [0];
    line.forEach((p, i) => { const q = line[(i + 1) % line.length]; at.push(at[i] + Math.hypot(q[0] - p[0], q[1] - p[1])); });
    let n = 0;
    return Array.from({ length: DENSE }, (_, i) => {
      const s = at[line.length] * i / DENSE;
      while (at[n + 1] < s) n++;
      const a = line[n], b = line[(n + 1) % line.length], f = (s - at[n]) / (at[n + 1] - at[n] || 1);
      return [lerp(a[0], b[0], f), lerp(a[1], b[1], f)];
    });
  }
  /* The curves of an o (M, C and Z only), seen from (x, y). */
  function along(d, x = 0, y = 0) {
    const v = d.match(/-?[\d.]+/g).map(Number), line = [];
    for (let i = 0; i + 7 < v.length; i += 6) for (let n = 0; n < 48; n++) {
      const t = n / 48, u = 1 - t, A = u ** 3, B = 3 * u * u * t, C = 3 * u * t * t, D = t ** 3;
      line.push([A * v[i] + B * v[i + 2] + C * v[i + 4] + D * v[i + 6] - x, A * v[i + 1] + B * v[i + 3] + C * v[i + 5] + D * v[i + 7] - y]);
    }
    return even(line);
  }
  /* An ellipse for n = 2. The larger n is, the squarer it gets. */
  const oval = (a, b, n) => Array.from({ length: DENSE }, (_, i) => {
    const s = Math.sin(i / DENSE * TAU), c = -Math.cos(i / DENSE * TAU);
    return [a * Math.sign(s) * Math.abs(s) ** (2 / n), b * Math.sign(c) * Math.abs(c) ** (2 / n)];
  });
  const card = (a, b, r) => even([[0, -b], ...[[a - r, r - b, -1], [a - r, b - r, 0], [r - a, b - r, 1], [r - a, r - b, 2]].flatMap(([x, y, q]) =>
    Array.from({ length: 33 }, (_, i) => { const w = (q + i / 32) * Math.PI / 2; return [x + r * Math.cos(w), y + r * Math.sin(w)]; }))]);
  const melt = ([a, b], t) => a.map((v, i) => lerp(v, b[i], t));

  /* The same jump the letters make on the stage: [height, squash, spin], each as a share, for h from 0 to 1. */
  function jump(h) {
    if (h < .16) return [0, smooth(h / .16) * .2, 0];
    if (h < .68) { const p = (h - .16) / .52; return [4 * p * (1 - p), lerp(.2, -.08, seg(p, 0, .2)), inOut(p)]; }
    const p = (h - .68) / .32;
    return [0, Math.sin(p * Math.PI * 2.2) * .17 * (1 - p), 1];
  }

  /* ---------- x: the room ---------- */
  function room({ t, words, wake }) {
    const el = $('.studio'), line = $('.statement', el), G = 62;
    const pen = document.createElement('canvas').getContext('2d');
    let seats = [], actors = [], played = false, em = 16, base = 0;

    /* Every x, o, v and a of the sentence is a letter of the logo, so it gets a seat of its own. */
    function write() {
      const show = make('span');
      show.setAttribute('aria-hidden', 'true');
      words().who.split(/([xXova])/).forEach((part, i) => show.append(i % 2 ? make('i', played ? 'in' : '', part) : part));
      line.replaceChildren(make('span', 'sr', t().statement), show);
      seats = $$('i', show); actors = [];
    }
    function measure() {
      em = parseFloat(getComputedStyle(line).fontSize);
      pen.font = `800 ${em}px Manrope, sans-serif`;
      base = pen.measureText('x').fontBoundingBoxAscent;
    }
    /* A letter leaves its seat as a copy, so the sentence itself never moves. */
    function enter(seat, extra) {
      if (actors.some(o => o.seat === seat)) return;
      const r = seat.getClientRects()[0], p = line.getBoundingClientRect(), copy = make('b', '', seat.textContent);
      if (!r) return;
      copy.style.cssText = `left:${r.left - p.left}px;top:${r.top - p.top}px;height:${r.height}px;line-height:${r.height}px;transform-origin:${pen.measureText(copy.textContent).width / 2}px ${base - .27 * em}px`;
      copy.setAttribute('aria-hidden', 'true');
      line.append(copy);
      seat.classList.remove('in');
      actors.push({ seat, copy, r, t: 0, kind: seat.textContent.toLowerCase(), ...extra });
    }
    function begin() {
      played = true;
      measure();
      seats.forEach((s, i) => enter(s, { t: -i * .05 - rnd(i) * .05, come: true }));
    }
    function hop(seat, delay = 0) { measure(); enter(seat, { t: -delay }); wake(); }

    /* Falls from h above, then bounces a little. Returns the height and the time since the first touch. */
    function drop(s, h) {
      const T = .44;
      if (s < T) return [-h * (1 - (s / T) ** 2), 0];
      let u = s - T, b = .42 * em;
      for (let n = 0; n < 3; n++) { const len = 2 * Math.sqrt(2 * b / (G * em)); if (u < len) return [-4 * b * (u / len) * (1 - u / len), s - T]; u -= len; b *= .2; }
      return [0, s - T];
    }
    /* o rolls in along its line, x cartwheels, a drops and lands on its feet, v drops on its point and quivers. */
    function pose(o, p) {
      const s = Math.max(0, o.t), d = .27 * em;
      if (!o.come) {
        const h = s / .82, [up, sq, turn] = jump(clamp(h)), spin = { x: Math.PI, v: TAU, o: TAU, a: 0 }[o.kind];
        return { x: 0, y: -up * em * .62, r: turn * spin, sx: 1 + sq * .45, sy: 1 - sq, done: h >= 1 };
      }
      if (o.kind === 'o' || o.kind === 'x') {
        const mid = o.r.left + o.r.width / 2, side = o.kind === 'x' || mid < innerWidth / 2 ? -1 : 1;
        const way = side * (side < 0 ? mid + em : innerWidth - mid + em), x = way * Math.exp(-4.1 * s) * Math.cos(2.7 * s);
        if (o.kind === 'o') return { x, y: 0, r: x / (.279 * em), sx: 1, sy: 1, done: s > 1.9 };
        const r = x * Math.PI / 2 / (.54 * em);
        return { x, y: -.54 * em * (Math.SQRT1_2 * Math.cos(mod(r, Math.PI / 2) - Math.PI / 4) - .5), r, sx: 1, sy: 1, done: s > 1.9 };
      }
      const [y, u] = drop(s, p.top + o.r.top - p.y0 + em * 1.4), sq = u ? .24 * Math.exp(-9 * u) * Math.cos(19 * u) : -.06;
      if (o.kind === 'a') return { x: 0, y, r: 0, sx: 1 + sq * .5, sy: 1 - sq, done: u > .8 };
      const w = u ? .42 * Math.exp(-5.5 * u) * Math.sin(23 * u) : 0;
      return { x: d * Math.sin(w), y: Math.min(0, u ? 0 : y) + d * (1 - Math.cos(w)), r: u ? w : TAU * 1.5 * (s / .44 - 1), sx: 1, sy: 1, done: u > 1 };
    }

    line.addEventListener('pointerover', e => { if (played && e.pointerType === 'mouse' && e.target.matches('i')) hop(e.target); });
    line.addEventListener('click', e => { if (played && e.target.matches('i')) hop(e.target); });
    addEventListener('keydown', e => {
      const r = line.getBoundingClientRect(), k = e.key.toLowerCase();
      if (!played || !'xova'.includes(k) || e.metaKey || e.ctrlKey || e.altKey || r.bottom < 0 || r.top > innerHeight) return;
      seats.filter(s => s.textContent.toLowerCase() === k).forEach((s, i) => hop(s, i * .05));
    });

    return {
      el,
      fit(on) { if (on) { if (!seats.length || !line.contains(seats[0])) write(); actors.forEach(o => { o.copy.remove(); o.seat.classList.add('in'); }); actors = []; } else { seats = []; actors = []; line.textContent = t().statement; } },
      words: write,
      frame(dt) {
        const p = line.getBoundingClientRect();
        if (!played && p.top < innerHeight * .7 && p.bottom > 0) begin();
        if (!actors.length) return false;
        const at = { top: Math.max(0, p.top), y0: p.top };
        actors = actors.filter(o => {
          o.t += dt;
          const q = pose(o, at), d = .27 * em;
          o.copy.style.visibility = o.t < 0 && o.come ? 'hidden' : '';
          o.copy.style.transform = `translate(${q.x}px,${q.y + d}px) scale(${q.sx},${q.sy}) translateY(${-d}px) rotate(${q.r}rad)`;
          if (!q.done) return true;
          o.seat.classList.add('in'); o.copy.remove();
          return false;
        });
        return actors.length > 0;
      }
    };
  }

  /* ---------- x: the crossing ----------
     One stroke of the x is design, the other is technology. */
  function crossing({ words }) {
    const el = $('.cross'), pin = $('.pin', el), svg = $('svg', pin), beams = $$('g', svg), note = $('p', pin);
    const LEAN = Math.atan2(267, 187), FREE = 186, OFF = 213;
    let far = 2000, locked = false, shape = -1;

    /* On its own a stroke is straight. The strokes of the letter bend a little where they cross, so they do that on arrival. */
    const bend = (m, n) => {
      const at = (p, y, x) => lerp(p + (y + 540) / 540 * 379, x, m), x = v => (n * (v - 281.5) + 281.5).toFixed(2);
      return `M${x(14)} -540L${x(174)} -540L${x(at(174, -380, 282))} -380L${x(at(174, -273, 359))} -273L${x(553)} 0L${x(393)} 0L${x(at(14, -166, 282))} -166L${x(at(14, -273, 203))} -273Z`;
    };

    function label() {
      const g = document.createElement('canvas').getContext('2d'), { design, tech, both } = words();
      g.font = '800 100px Manrope, sans-serif';
      const size = Math.min(44, FREE / Math.max(...[...design, ...tech].map(w => g.measureText(w).width / 100 - .025 * w.length)));
      [design, tech].forEach((pair, i) => $$('text', beams[i]).forEach((node, n) => {
        node.textContent = pair[n]; node.setAttribute('font-size', size);
        node.setAttribute('transform', `translate(281.5 -273) rotate(${(i ? -1 : 1) * LEAN * 180 / Math.PI}) translate(${n ? OFF : -OFF} ${size * .27})`);
      }));
      note.textContent = both;
    }
    return {
      el,
      words: label,
      fit(on) { if (!on) return; label(); far = (pin.offsetWidth + pin.offsetHeight) / (svg.getBoundingClientRect().height / 540) * .62 + 330; },
      frame(dt, r) {
        const u = -r.top / pin.offsetHeight, x = Math.cos(LEAN), y = Math.sin(LEAN);
        const a = far * (1 - easeOut(seg(u, -.42, .46))), b = far * (1 - easeOut(seg(u, -.26, .62)));
        beams[0].setAttribute('transform', `translate(${x * a} ${y * a})`);
        beams[1].setAttribute('transform', `translate(${-x * b} ${y * b})`);
        const m = smooth(seg(b, 130, 0));
        if (m !== shape) { shape = m; beams.forEach((beam, i) => $('path', beam).setAttribute('d', bend(m, i ? -1 : 1))); }
        if ((b < 2) !== locked) { locked = b < 2; pin.classList.toggle('is-set', locked); }
        const p = seg(u, .56, .8);
        note.style.opacity = p; note.style.translate = `${(1 - smooth(p)) * 36}px 0`;
        return false;
      }
    };
  }

  /* ---------- o: the lens ----------
     On its way from app to app it is the round o, which enlarges whatever passes under it. When it comes to rest it grows
     tall, the way a variable font would, until the whole screen of the app fits into it. */
  function lens({ wake }) {
    const el = $('.screens'), pin = $('.lens', el), canvas = $('canvas', pin), link = $('a', pin), g = canvas.getContext('2d');
    const shots = $$('.strip img', el), stores = $$('.panel .pill').map(a => a.href);
    const CX = 313.5, CY = -270, cut = O.lastIndexOf('M');  /* the middle of the letter */
    const RIM = outline(along(O.slice(0, cut), CX, CY)), HOLE = outline(along(O.slice(cut), CX, CY));
    const SHAPE = 1564 / 720, POWER = 1.7;                  /* a screen's proportions, and how much the round o enlarges it */
    const IN = [.3, 1.16], STOPS = [1.26, 4.85], OUT = [5.05, 5.75], N = shots.length;      /* scroll, in screen heights */
    const ORDER = [0, 5, 2, 8, 4, 9, 1, 6, 3, 7];           /* the side columns show the same apps in another order */
    const names = shots.map(i => i.dataset.shot);
    let w = 0, h = 0, H = 0, dpr = 1, k = 1, tw = 0, th = 0, gap = 0, side = 0, fs = 0, tall = {}, forms = {};
    let tape = [], aside = 0, roll = null, tints = [], app = -1, zoom = 1;
    let stop = 0, row = 0, run = 0, drift = 0;              /* the app to rest on, the one under the o, its speed, and the scroll itself */
    let open = 0, pull = 0, m = 0;                          /* how tall the o is: 0 is the letter, 1 holds a whole screen */
    const held = { on: false, x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, gx: 0, gy: 0 };

    /* A screen in the colours of the page: white becomes a light blue, black almost disappears. */
    function tint(i) {
      const img = shots[i], c = document.createElement('canvas'), x = c.getContext('2d');
      c.width = Math.round(tw * dpr); c.height = Math.round(th * dpr);
      const fill = (mode, color) => { x.globalCompositeOperation = mode; x.fillStyle = color; x.fillRect(0, 0, c.width, c.height); };
      fill('source-over', WHITE);
      x.globalCompositeOperation = 'luminosity'; x.drawImage(img, 0, 0, c.width, c.height);
      fill('multiply', '#565656'); fill('lighter', '#151515'); fill('screen', BLUE);
      x.globalCompositeOperation = 'destination-in'; x.beginPath(); x.roundRect(0, 0, c.width, c.height, c.width * .125); x.fill();
      return c;
    }
    const ready = i => shots[i].complete && shots[i].naturalWidth > 0;

    function measure() {
      const r = canvas.getBoundingClientRect();
      w = r.width; h = r.height; H = pin.offsetHeight;
      if (!w) return;
      dpr = Math.min(devicePixelRatio || 1, Math.sqrt(7e6 / (w * h)));
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      g.imageSmoothingQuality = 'high';
      k = Math.min(H * .86 / 570, w * 1.45 / 547);
      tw = 259 * k * 1.05 / POWER; th = tw * SHAPE; gap = tw * .12;
      side = Math.ceil((w / 2 - tw / 2) / (tw + gap));
      tints = [];
      /* The hole of the tall o is exactly one screen. Its stroke has room for the name above and the button below. */
      const edge = Math.max(H * .1, 74), sh = Math.min(H * .94 - edge * 2, (w - 60) * SHAPE), sw = sh / SHAPE, rim = Math.min(edge * 1.1, (w - sw) / 2 - 8);
      tall = { w: sw, edge, a: sw / 2 + rim, b: sh / 2 + edge };
      const size = p => p.map(v => v * k);
      forms = {
        rim: [size(RIM), outline(oval(tall.a, tall.b, 3.6))],
        hole: [size(HOLE), outline(card(sw / 2, sh / 2, sw * .135))],
        text: [outline(oval(201.5 * k, 222 * k, 2)), outline(oval(tall.a - rim / 2, tall.b - edge / 2, 5))]    /* the names are engraved on the middle line */
      };
      /* A narrow window cuts the sides of the round o, so there only the name at the top shows. */
      fs = 37 * k; aside = 201.5 * k + fs * .7 > w / 2 ? 0 : .32;
      g.font = `800 ${fs}px Manrope, sans-serif`;
      let at = 0;
      tape = names.map(name => {
        const chars = [...name], ends = chars.map((_, i) => g.measureText(chars.slice(0, i + 1).join('')).width - fs * .025 * (i + 1)), len = ends[ends.length - 1];
        const n = { len, at: at + len / 2, fit: Math.min(1, tall.a * 1.32 / len), chars: chars.map((c, i) => ({ c, x: ((ends[i - 1] || 0) + ends[i]) / 2 - len / 2 })) };
        at += len + fs * 1.9;
        return n;
      });
      roll = null;
    }

    /* The middle column stops at every app. The others follow the scroll, each at its own pace. */
    const lane = c => ({ x: w / 2 + c * (tw + gap), pace: c % 2 ? -.5 : .72, shift: c * th * .37 });
    const top = (c, j) => { const l = lane(c), at = i => i * (th + gap) + th / 2; return H / 2 + j * (th + gap) - (c ? at(drift) * l.pace - l.shift : at(row)); };
    const which = (c, j) => (c ? ORDER[mod(j + c * 3, N)] : clamp(j, 0, N - 1));

    /* Draws every screen that touches the given window. */
    function wall(x0, y0, x1, y1, paint) {
      for (let c = -side - 1; c <= side + 1; c++) {
        const x = lane(c).x - tw / 2;
        if (x > x1 || x + tw < x0) continue;
        for (let j = Math.floor((y0 - top(c, 0)) / (th + gap)); top(c, j) < y1; j++) paint(which(c, j), x, top(c, j));
      }
    }
    function under() {
      const c = Math.round(held.x / (tw + gap));
      return which(c, Math.floor((H / 2 + held.y - top(c, 0) + gap / 2) / (th + gap)));
    }

    /* A closed curve through the points of an outline. */
    function trace(p, s = 1) {
      const n = p.length, v = i => p[i % n] * s;
      g.moveTo((v(n - 2) + v(0)) / 2, (v(n - 1) + v(1)) / 2);
      for (let i = 0; i < n; i += 2) g.quadraticCurveTo(v(i), v(i + 1), (v(i) + v(i + 2)) / 2, (v(i + 1) + v(i + 3)) / 2);
      g.closePath();
    }
    /* Finds the place and the slope at a distance from the top of an outline. */
    function ruler(p) {
      const n = p.length / 2, x = i => p[mod(i, n) * 2], y = i => p[mod(i, n) * 2 + 1], far = [0];
      for (let i = 1; i <= n; i++) far.push(far[i - 1] + Math.hypot(x(i) - x(i - 1), y(i) - y(i - 1)));
      const slope = i => Math.atan2(y(i + 1) - y(i - 1), x(i + 1) - x(i - 1));
      const at = s => {
        const v = mod(s, far[n]); let a = 0, b = n;
        while (b - a > 1) { const c = (a + b) >> 1; if (far[c] <= v) a = c; else b = c; }
        const f = (v - far[a]) / (far[b] - far[a]), turn = slope(a);
        return [lerp(x(a), x(b), f), lerp(y(a), y(b), f), turn + (mod(slope(b) - turn + Math.PI, TAU) - Math.PI) * f];
      };
      return { at, length: far[n] };
    }

    function engrave(ink) {
      g.font = `800 ${fs}px Manrope, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = BLUE;
      const line = ruler(melt(forms.text, m)), reach = line.length * .33;
      for (const n of tape) {
        const off = n.at - roll;
        if (Math.abs(off) - n.len / 2 > reach) continue;
        const now = 1 - smooth(seg(Math.abs(off), fs * .4, fs * 2.6)), near = 1 - smooth(seg(Math.abs(off), reach * .75, reach * 1.05)), size = lerp(1, n.fit, clamp(m));
        for (const { c, x } of n.chars) {
          const s = off + x * size, fade = 1 - seg(Math.abs(s), reach * .62, reach);
          if (fade <= 0 || c === ' ') continue;
          const [cx, cy, a] = line.at(s);
          g.save(); g.translate(cx, cy); g.rotate(a); g.scale(size, size); g.globalAlpha = lerp(aside, 1, now) * fade * near * ink; g.fillText(c, 0, fs * .355); g.restore();
        }
      }
      g.globalAlpha = 1;
    }

    function draw(u) {
      const wide = w > h;
      /* The camera starts and ends inside the ink of the ring, so the page around it is simply white. */
      const zi = 1 - inOut(seg(u, ...IN)), zo = inOut(seg(u, ...OUT)), first = zi > 0;
      zoom = Math.max(zi, zo);
      g.setTransform(1, 0, 0, 1, 0, 0);
      if (zoom >= 1) { g.fillStyle = WHITE; g.fillRect(0, 0, canvas.width, canvas.height); return; }
      const lx = w / 2 + held.x, ly = H / 2 + held.y;
      let c = 1, ox = 0, oy = 0;
      if (zoom > 0) {
        const fx = wide ? CX : first ? 112 : 515, fy = wide ? (first ? -491 : -48) : CY;
        const full = wide ? Math.max(h / 104, w / 190) : Math.max(w / 118, h / 230), qx = lx + (fx - CX) * k, qy = ly + (fy - CY) * k, f = smooth(clamp(zoom * 1.7));
        c = (full / k) ** zoom;
        ox = lerp(qx, w / 2, f) - qx * c; oy = lerp(qy, h / 2, f) - qy * c;
      }
      const x0 = -ox / c, y0 = -oy / c, x1 = (w - ox) / c, y1 = (h - oy) / c;
      g.setTransform(dpr * c, 0, 0, dpr * c, dpr * ox, dpr * oy);
      g.fillStyle = BLUE; g.fillRect(x0, y0, x1 - x0, y1 - y0);
      wall(x0, y0, x1, y1, (i, x, y) => { if (ready(i)) g.drawImage(tints[i] ??= tint(i), x, y, tw, th); });

      /* Through the hole: the same wall, larger, and in its real colours. The taller the hole, the more it steps back. */
      const hole = melt(forms.hole, m), hx = hole[QUARTER * 2], hy = -hole[1];
      const power = Math.max(lerp(POWER, (tall.w + 2) / tw, m), (hy + 1) * 2 / th), rx = (hx + 2) / power, ry = (hy + 2) / power;
      /* A screen that arrives fills the hole right away, however far the hole has opened. */
      const late = row - stop, slack = Math.max(0, th / 2 - (hy + 1) / power) / (th + gap);
      const dy = (late - clamp(late, -slack, slack)) * (1 - smooth(seg(Math.abs(late), .16, .34))) * (th + gap);
      g.translate(lx, ly);
      g.save();
      g.beginPath(); trace(hole, 1 + 1 / hx); g.clip();
      g.scale(power, power); g.translate(-lx, dy - ly);
      g.fillStyle = BLUE; g.fillRect(lx - rx, ly - dy - ry, rx * 2, ry * 2);
      wall(lx - rx, ly - dy - ry, lx + rx, ly - dy + ry, (i, x, y) => {
        g.save(); g.beginPath(); g.roundRect(x, y, tw, th, tw * .125); g.clip();
        if (ready(i)) g.drawImage(shots[i], x, y, tw, th); else { g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(x, y, tw, th); }
        g.restore();
      });
      g.restore();
      g.fillStyle = WHITE; g.beginPath(); trace(melt(forms.rim, m)); trace(hole); g.fill('evenodd');
      g.beginPath(); trace(hole); g.lineWidth = 2; g.strokeStyle = LINE; g.stroke();     /* or a white screen would run into the ring */
      engrave(smooth(seg(zoom, 1, .93)));
    }

    function name(i) {
      if (i === app) return;
      app = i;
      link.href = stores[i];
      link.setAttribute('aria-label', `${names[i]}: ${link.textContent}`);
    }

    /* The o can be picked up like any letter. It springs back to the middle. */
    const spot = e => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const grips = (x, y) => zoom < .02 && Math.abs((x - w / 2 - held.x) / lerp(273.5 * k, tall.a, m)) ** 2.6 + Math.abs((y - H / 2 - held.y) / lerp(285 * k, tall.b, m)) ** 2.6 < 1;
    canvas.addEventListener('pointerdown', e => {
      const [x, y] = spot(e);
      if (!grips(x, y)) return;
      held.on = true; held.gx = x - held.x; held.gy = y - held.y; held.tx = held.x; held.ty = held.y;
      canvas.setPointerCapture?.(e.pointerId); wake();
    });
    canvas.addEventListener('pointermove', e => {
      const [x, y] = spot(e);
      if (held.on) { held.tx = x - held.gx; held.ty = y - held.gy; wake(); }
      canvas.style.cursor = held.on ? 'grabbing' : grips(x, y) ? 'grab' : '';
    });
    const release = () => { held.on = false; wake(); };
    canvas.addEventListener('pointerup', release); canvas.addEventListener('pointercancel', release);
    link.addEventListener('focus', () => { if (zoom > .02) { const r = el.getBoundingClientRect(); scrollTo({ top: scrollY + r.top + STOPS[0] * H, behavior: 'instant' }); } });

    let loaded = null;
    const load = () => (loaded ??= shots.map(i => { i.loading = 'eager'; return i.decode ? i.decode().then(wake, () => {}) : Promise.resolve(); }));
    return {
      el,
      ahead: 1.5,
      /* Everything the lens needs, before anybody gets here: at most one blue screen per frame, so nothing stutters. */
      async prepare(step) {
        let turn = Promise.resolve();
        await Promise.all(load().map((p, i) => p.then(() => (turn = turn.then(() => new Promise(requestAnimationFrame)).then(() => { if (w && !tints[i] && ready(i)) tints[i] = tint(i); step?.(); })))));
      },
      /* The plain list stays for screen readers. It is just no stop for the keyboard while nobody can see it. */
      fit(on) { $('.strip', el).tabIndex = on ? -1 : 0; if (on) measure(); },
      words() { app = -1; roll = null; },
      frame(dt, r) {
        load();
        if (!w) return false;
        /* The blue screens are made one by one before anybody sees them. */
        const next = zoom >= 1 ? shots.findIndex((_, i) => !tints[i] && ready(i)) : -1;
        if (next >= 0) tints[next] = tint(next);
        if (r.top > innerHeight) return next >= 0;
        const u = -r.top / H;
        const kx = held.on ? 260 : 170, cx = held.on ? 26 : 15;
        held.vx += (((held.on ? held.tx : 0) - held.x) * kx - held.vx * cx) * dt; held.vy += (((held.on ? held.ty : 0) - held.y) * kx - held.vy * cx) * dt;
        held.x += held.vx * dt; held.y += held.vy * dt;
        const moving = held.on || Math.hypot(held.x, held.y) > .2 || Math.hypot(held.vx, held.vy) > 2;
        if (!moving) held.x = held.y = held.vx = held.vy = 0;

        /* It never rests between two apps: a short scroll is enough to send it to the next one. */
        drift = clamp((u - STOPS[0]) / (STOPS[1] - STOPS[0]) * (N - 1), 0, N - 1);
        if (zoom >= 1) { stop = row = Math.round(drift); run = open = pull = 0; } else if (Math.abs(drift - stop) > .56) stop = Math.round(drift);
        run += ((stop - row) * 130 - run * 21) * dt; row += run * dt;
        const rests = Math.abs(stop - row) < .16 && Math.hypot(held.x, held.y) < 6 ? 1 : 0;
        pull += ((rests - open) * 170 - pull * 18) * dt; open += pull * dt;
        const travels = Math.abs(stop - row) > .0004 || Math.abs(run) > .004, grows = Math.abs(rests - open) > .001 || Math.abs(pull) > .01;
        if (!travels) { row = stop; run = 0; }
        if (!grows) { open = rests; pull = 0; }
        /* Coming in and going out the camera flies through the ink of the letter, so there it has to be round. */
        m = open * smooth(seg(u, IN[1] - .12, IN[1] + .02)) * (1 - smooth(seg(u, OUT[0] - .02, OUT[0] + .18)));

        const now = under();
        name(now);
        roll = roll === null ? tape[now].at : roll + (tape[now].at - roll) * (1 - Math.exp(-dt * 9));
        draw(u);
        link.style.transform = `translate(-50%,-50%) translate(${w / 2 + held.x}px,${H / 2 + held.y + lerp(222 * k, tall.b - tall.edge / 2, m)}px)`;
        pin.classList.toggle('is-set', zoom <= 0);
        return moving || travels || grows || next >= 0 || Math.abs(tape[now].at - roll) > .3;
      }
    };
  }

  /* ---------- v: the pile ----------
     A small solver for convex shapes. Touching points remember their push from step to step, so the pile comes to rest. */
  function solid(points, mass = 0, spin = 0) {
    const n = points.length;
    const b = { points, normals: [], wp: points.map(() => [0, 0]), wn: points.map(() => [0, 0]), im: mass && 1 / mass, ii: spin && 1 / spin, x: 0, y: 0, a: 0, vx: 0, vy: 0, w: 0 };
    points.forEach((p, i) => { const q = points[(i + 1) % n], x = q[1] - p[1], y = p[0] - q[0], l = Math.hypot(x, y); b.normals.push([x / l, y / l]); });
    b.place = () => {
      const c = Math.cos(b.a), s = Math.sin(b.a);
      for (let i = 0; i < n; i++) {
        const [px, py] = points[i], [nx, ny] = b.normals[i];
        b.wp[i][0] = px * c - py * s + b.x; b.wp[i][1] = px * s + py * c + b.y;
        b.wn[i][0] = nx * c - ny * s; b.wn[i][1] = nx * s + ny * c;
      }
    };
    b.place();
    return b;
  }
  /* The face of a that b sinks into the least: [gap, face]. A gap above zero means they do not touch. */
  function face(a, b) {
    let best = -Infinity, at = 0;
    for (let i = 0; i < a.wn.length; i++) {
      const [nx, ny] = a.wn[i], [px, py] = a.wp[i];
      let low = Infinity;
      for (const [x, y] of b.wp) low = Math.min(low, (x - px) * nx + (y - py) * ny);
      if (low > best) { best = low; at = i; if (best > 0) break; }
    }
    return [best, at];
  }
  function touch(a, b, id, old, out) {
    const [ga, ia] = face(a, b); if (ga > 0) return;
    const [gb, ib] = face(b, a); if (gb > 0) return;
    const flip = gb > ga + .1, r = flip ? b : a, o = flip ? a : b, i = flip ? ib : ia, [nx, ny] = r.wn[i], p = r.wp[i], q = r.wp[(i + 1) % r.wp.length];
    let low = Infinity, j = 0;
    o.wn.forEach(([x, y], n) => { const d = x * nx + y * ny; if (d < low) { low = d; j = n; } });
    const u = o.wp[j], v = o.wp[(j + 1) % o.wp.length], tx = -ny, ty = nx, lo = p[0] * tx + p[1] * ty, hi = q[0] * tx + q[1] * ty;
    const su = u[0] * tx + u[1] * ty, sv = v[0] * tx + v[1] * ty;
    for (const [s, end] of [[su, 0], [sv, 1]]) {
      const c = clamp(s, lo, hi), m = su === sv ? 0 : (c - su) / (sv - su);
      if (m < 0 || m > 1) continue;
      const x = lerp(u[0], v[0], m), y = lerp(u[1], v[1], m), gap = (x - p[0]) * nx + (y - p[1]) * ny;
      if (gap > 0) continue;
      const key = `${id}:${+flip}${i}${j}${end}`, was = old.get(key), f = flip ? -1 : 1;
      out.set(key, { a, b, x, y, nx: nx * f, ny: ny * f, gap, pn: was ? was.pn : 0, pt: was ? was.pt : 0 });
    }
  }
  function step(bodies, walls, kept, dt, gravity) {
    const next = new Map();
    for (const b of bodies) { b.vy += gravity * dt; b.place(); }
    bodies.forEach((b, i) => {
      walls.forEach((s, n) => touch(s, b, `w${n}-${i}`, kept, next));
      for (let j = i + 1; j < bodies.length; j++) if (Math.hypot(b.x - bodies[j].x, b.y - bodies[j].y) < b.size * 1.42) touch(b, bodies[j], `${i}-${j}`, kept, next);
    });
    const push = (c, px, py) => {
      const { a, b } = c;
      a.vx -= px * a.im; a.vy -= py * a.im; a.w -= (c.ax * py - c.ay * px) * a.ii;
      b.vx += px * b.im; b.vy += py * b.im; b.w += (c.bx * py - c.by * px) * b.ii;
    };
    const speed = (c, x, y) => (c.b.vx - c.b.w * c.by - c.a.vx + c.a.w * c.ay) * x + (c.b.vy + c.b.w * c.bx - c.a.vy - c.a.w * c.ax) * y;
    for (const c of next.values()) {
      const { a, b, nx, ny } = c;
      c.ax = c.x - a.x; c.ay = c.y - a.y; c.bx = c.x - b.x; c.by = c.y - b.y;
      const load = (x, y) => a.im + b.im + a.ii * (c.ax * y - c.ay * x) ** 2 + b.ii * (c.bx * y - c.by * x) ** 2;
      c.mn = 1 / load(nx, ny); c.mt = 1 / load(-ny, nx);
      const hit = speed(c, nx, ny);
      c.lift = Math.max(-.18 / dt * Math.min(0, c.gap + .5), hit < -260 ? -hit * .2 : 0);
      push(c, nx * c.pn - ny * c.pt, ny * c.pn + nx * c.pt);
    }
    for (let n = 0; n < 9; n++) for (const c of next.values()) {
      const { nx, ny } = c, pn = Math.max(0, c.pn + c.mn * (c.lift - speed(c, nx, ny))), dn = pn - c.pn;
      c.pn = pn; push(c, nx * dn, ny * dn);
      const most = .42 * c.pn, pt = clamp(c.pt - c.mt * speed(c, -ny, nx), -most, most), dt2 = pt - c.pt;
      c.pt = pt; push(c, -ny * dt2, nx * dt2);
    }
    for (const b of bodies) { b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.w * dt; }
    return next;
  }

  function cone({ wake }) {
    const el = $('.help'), box = $('.cone', el), rows = $$('li', el), slot = $('.slot', el);
    const icons = $$('.dock img'), SIZE = matchMedia('(max-width: 760px)').matches ? 56 : 63, HALF = SIZE / 2, CUT = SIZE * .13, STEP = 1 / 120;
    /* The two arms of the v, and the floor it stands on. */
    const WALLS = [[[20, -540], [156, -540], [284, -166], [216, 0]], [[412, -540], [548, -540], [352, 0], [284, -166]], [[-4000, 0], [4000, 0], [4000, 300], [-4000, 300]]].map(p => solid(p));
    const SHAPE = [[-HALF + CUT, -HALF], [HALF - CUT, -HALF], [HALF, -HALF + CUT], [HALF, HALF - CUT], [HALF - CUT, HALF], [-HALF + CUT, HALF], [-HALF, HALF - CUT], [-HALF, -HALF + CUT]];
    let k = 1, kept = new Map(), begun = false, clock = 0, rest = 0, late = 0, chosen = -1, touched = false, lastY = null, speed = 0, held = null;

    const apps = icons.map((img, i) => {
      const button = make('button', 'app'), pic = new Image();
      button.type = 'button'; button.title = img.alt; button.setAttribute('aria-label', img.alt); button.setAttribute('aria-pressed', 'false');
      pic.src = img.src; pic.alt = ''; pic.draggable = false;
      button.append(pic); box.append(button);
      const b = Object.assign(solid(SHAPE, 1, SIZE * SIZE / 6), { size: SIZE, button, i, state: 'wait', grow: 1 });
      button.addEventListener('click', e => { if (b.dragged) { b.dragged = false; return; } touched = true; pick(i, e.detail === 0); });
      button.addEventListener('pointerdown', e => {
        if (e.pointerType !== 'mouse' || b.state !== 'in' || e.button) return;
        button.setPointerCapture(e.pointerId); held = { b, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY }; b.dragged = false;
      });
      button.addEventListener('pointermove', e => {
        if (held?.b !== b) return;
        held.x = e.clientX; held.y = e.clientY;
        if (Math.hypot(held.x - held.sx, held.y - held.sy) > 6) { b.dragged = touched = true; rest = 0; wake(); }
      });
      const drop = () => { if (held?.b === b) held = null; };
      button.addEventListener('pointerup', drop); button.addEventListener('pointercancel', drop);
      return b;
    });

    /* Above the opening, outside the window when there is room for it. */
    function pour(b, r, n = 0) {
      const high = Math.max(60, r.top / k + 60);
      Object.assign(b, { state: 'in', x: 284 + (rnd(b.i, 3) - .5) * 90, y: -540 - high - n * 8, a: (rnd(b.i, 7) - .5) * 1.6, vx: 0, vy: 700, w: (rnd(b.i, 11) - .5) * 5, grow: 1 });
    }
    function pick(i, byKey) {
      if (chosen >= 0 && chosen !== i) { apps[chosen].state = 'back'; apps[chosen].button.setAttribute('aria-pressed', 'false'); }
      if (chosen !== i) {
        const b = apps[i];
        chosen = i; b.state = 'out'; b.a = Math.atan2(Math.sin(b.a), Math.cos(b.a)); b.vy = Math.min(b.vy, -500);
        b.button.setAttribute('aria-pressed', 'true');
        rows.forEach((row, n) => row.classList.toggle('is-on', n === i));
        el.classList.add('is-open');
        kept = new Map(); rest = 0; wake();
      }
      if (byKey) $('a', rows[i]).focus();
    }
    function show(b) {
      b.button.style.transform = `translate(${(b.x - 20) * k}px,${(b.y + 540) * k}px) translate(-50%,-50%) rotate(${b.a}rad) scale(${b.grow})`;
      b.button.style.opacity = b.state === 'wait' ? 0 : '';
      b.button.style.zIndex = b.state === 'in' ? '' : 2;
    }

    return {
      el,
      fit(on) {
        if (!on) return;
        k = box.offsetWidth / 528;
        box.style.setProperty('--app', SIZE * k + 'px');
        apps.forEach(show);
        rest = 0;
      },
      words() {},
      frame(dt, section) {
        const r = box.getBoundingClientRect();
        /* The v moves with the page, so its load feels the scroll stop. */
        const y = scrollY, v = lastY === null || !dt ? 0 : (y - lastY) / dt / k; lastY = y;
        const kick = clamp((v - speed) * .22, -330, 0); speed = v;
        if (!begun) {
          if (r.top > innerHeight * .62) return false;
          begun = true; clock = 0;
        }
        clock += dt;
        apps.forEach((b, i) => { if (b.state === 'wait' && clock > i * .12) pour(b, r, i); });

        const s = slot.getBoundingClientRect(), goal = { x: (s.left + s.width / 2 - r.left) / k + 20, y: (s.top + s.height / 2 - r.top) / k - 540, grow: s.width / (SIZE * k) };
        let flying = false;
        for (const b of apps) {
          if (b.state !== 'out' && b.state !== 'back') continue;
          const back = b.state === 'back', to = back ? { x: 284, y: -540 - 95, grow: 1 } : goal, c = back ? 20 : 17, f = back ? 130 : 105;
          b.vx += ((to.x - b.x) * f - b.vx * c) * dt; b.vy += ((to.y - b.y) * f - b.vy * c) * dt; b.w += (-b.a * f - b.w * c) * dt;
          b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.w * dt; b.grow += (to.grow - b.grow) * (1 - Math.exp(-dt * 8));
          if (back && Math.hypot(to.x - b.x, to.y - b.y) < 40) { b.state = 'in'; b.grow = 1; b.vx *= .15; b.vy = 0; b.w = (rnd(b.i, clock) - .5) * 4; rest = 0; }
          else flying = flying || Math.hypot(to.x - b.x, to.y - b.y) > .2 || Math.hypot(b.vx, b.vy) > 1;
        }

        const pile = apps.filter(b => b.state === 'in');
        if (kick < -40 && pile.length) { pile.forEach(b => { b.vy += kick * (.6 + rnd(b.i, clock) * .7); b.w += (rnd(b.i, clock + 1) - .5) * -kick * .012; }); rest = 0; }
        if (rest < .45) {
          late = Math.min(late + dt, .05);
          while (late >= STEP) {
            late -= STEP;
            if (held?.b.dragged) { const b = held.b, tx = (held.x - r.left) / k + 20, ty = (held.y - r.top) / k - 540; b.vx = clamp((tx - b.x) * 16, -2600, 2600); b.vy = clamp((ty - b.y) * 16, -2600, 2600); b.w *= .94; }
            kept = step(pile, WALLS, kept, STEP, 2700);
          }
          const calm = pile.every(b => Math.hypot(b.vx, b.vy) < 9 && Math.abs(b.w) < .12);
          rest = calm && !held ? rest + dt : 0;
          /* Whatever falls beside the v is thrown in again. */
          pile.forEach(b => {
            b.lost = b.y > -90 && Math.hypot(b.vx, b.vy) < 60 ? (b.lost || 0) + dt : 0;
            if (b.lost > .2 || Math.abs(b.x) > 3000) { pour(b, r); b.lost = rest = 0; }
          });
        }
        apps.forEach(show);
        const waiting = apps.some(b => b.state === 'wait');
        /* The first one jumps out by itself: that is how the v explains what it is for. */
        if (!touched && chosen < 0 && !waiting && (rest > .1 || clock > 2.6)) pick(pile.reduce((a, b) => (b.y < a.y ? b : a)).i);
        return waiting || flying || rest < .45 || Math.abs(speed) > 1;
      }
    };
  }

  /* ---------- a: the address ---------- */
  function tail() {
    const el = $('.contact'), pin = $('.end', el), head = $('h2', pin), mail = $('.mail', pin), at = $('.at', mail), svg = $('svg', at), ring = $('.tail', svg), heel = $('.heel', svg), copy = $('.copy', pin);
    const letters = $$('b', mail), split = letters.filter(b => b.compareDocumentPosition(at) & Node.DOCUMENT_POSITION_FOLLOWING).length;
    const BOX = 1100, LONG = 1.75;
    let W = 0, H = 0, em = 16, home = null, seats = [], set = false;
    mail.addEventListener('focus', () => { if (home && !set && mail.matches(':focus-visible')) $('.land', el).scrollIntoView({ behavior: 'instant' }); });

    return {
      el,
      fit(on) {
        /* Single letters lose their kerning, so it is measured and put back. */
        em = parseFloat(getComputedStyle(mail).fontSize);
        const g = document.createElement('canvas').getContext('2d'); g.font = `800 ${em}px Manrope, sans-serif`;
        const wide = s => g.measureText(s).width;
        letters.forEach((b, i) => { const a = i && i !== split ? letters[i - 1].textContent : ''; b.style.marginLeft = a ? wide(a + b.textContent) - wide(a) - wide(b.textContent) + 'px' : ''; });
        [head, copy, ...letters].forEach((n, i) => { n.style.translate = n.style.rotate = n.style.opacity = ''; n.style.setProperty('--i', i - 2); });
        svg.style.cssText = ''; ring.style.strokeDashoffset = heel.style.opacity = copy.style.visibility = ''; el.classList.remove('is-set'); set = false; home = null;
        if (!on) return;
        W = pin.offsetWidth; H = pin.offsetHeight;
        const p = pin.getBoundingClientRect(), r = at.getBoundingClientRect(), s = svg.getBoundingClientRect();
        home = { x: s.left + s.width / 2 - p.left, y: s.top + s.height / 2 - p.top, size: s.width, left: r.left - p.left, top: r.top - p.top };
        seats = letters.map(b => { const q = b.getBoundingClientRect(); return { x: q.left - p.left, y: q.top - p.top, w: q.width }; });
      },
      words() {},
      frame(dt, r) {
        const q = clamp(-r.top / H / LONG);
        const grow = inOut(seg(q, .02, .4)), fly = inOut(seg(q, .46, .78));
        const big = Math.min(H * .78 / 570, W * .8 / 484) * BOX, whole = Math.min(H * .84, W * .88) / 1087 * BOX;
        const size = lerp(1, 0, fly) ? Math.exp(lerp(lerp(Math.log(big), Math.log(whole), smooth(grow)), Math.log(home.size), fly)) : home.size;
        const x = lerp(W / 2, home.x, fly), y = lerp(H / 2, home.y, fly);
        svg.style.cssText = `width:${size}px;height:${size}px;left:${x - size / 2 - home.left}px;top:${y - size / 2 - home.top}px`;
        ring.style.strokeDashoffset = 1 - grow; heel.style.opacity = seg(grow, 0, .05);
        const text = seg(q, .6, .84);
        head.style.opacity = copy.style.opacity = text; copy.style.visibility = text ? '' : 'hidden'; head.style.translate = `0 ${(1 - smooth(text)) * 40}px`;
        /* info walks in from the left, the domain from the right. The o rolls, as always. */
        letters.forEach((b, i) => {
          const left = i < split, d = left ? split - 1 - i : i - split, p = seg(q, .5 + d * .017, .74 + d * .017), e = 1 - (1 - p) ** 2, s = seats[i];
          const way = (left ? -(s.x + s.w + em * .3) : W - s.x + em * .3) * (1 - e), round = b.textContent === 'o';
          b.style.translate = `${way}px ${round ? 0 : -Math.abs(Math.sin(e * Math.PI * 3)) * em * .5 * (1 - e * .6)}px`;
          b.style.rotate = round ? `${way / (.279 * em)}rad` : `${Math.sin(e * Math.PI * 3) * (left ? 1 : -1) * .16 * (1 - e)}rad`;
        });
        if ((q > .97) !== set) { set = q > .97; el.classList.toggle('is-set', set); }
        return false;
      }
    };
  }

  /* One clock for all of them. It stops when nothing on screen moves. */
  window.createSolos = ({ t, words }) => {
    let on = false, raf = 0, last = 0;
    const wake = () => { if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    const scenes = [room, crossing, lens, cone, tail].map(build => build({ t, words, wake }));
    function tick(now) {
      raf = 0;
      if (!on) return;
      const dt = clamp((now - last) / 1000, 0, .05), rects = scenes.map(s => s.el.getBoundingClientRect());
      last = now;
      const more = scenes.map((s, i) => rects[i].bottom > -1 && rects[i].top < innerHeight * (1 + (s.ahead || 0)) && s.frame(dt, rects[i]));
      if (more.some(Boolean)) raf = requestAnimationFrame(tick);
    }
    addEventListener('scroll', wake, { passive: true });
    return {
      fit(v) { on = v; scenes.forEach(s => s.fit(on)); wake(); },
      prepare(step) { return Promise.all(scenes.map(s => s.prepare?.(step))); },
      words() { scenes.forEach(s => s.words()); if (on) scenes.forEach(s => s.fit(on)); wake(); }
    };
  };
})();
