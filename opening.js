// The opening. The page shows how it is built: a drawing in red arrives, the pieces and words flicker in where it says, the red
// goes, and the signature is written last, in full white; then it dims to the grey of the words. The head of the page loads this
// file where the opening is to be seen: once in each tab, always with #opening, never with reduced motion. The wall loads it for
// whoever holds the signature: then it is unwritten, and with the last dot the opening begins again. Every number is
// read from the page as it stands in this window.
(() => {
  const REAL = '.piece, footer div > span, footer p, footer button, footer > span', PEN = 1.84, HELD = 1.1; // seconds that the signature takes: in the opening, but for its slower end, and while it is held
  const seen = () => { try { sessionStorage.opened = 1; } catch {} }; // some browsers forbid it
  // At the end the signature has its full white for a moment more, then it slowly takes the grey of the words.
  const dim = () => document.querySelector('h1 img').animate([{ opacity: 1, offset: 0 }], { delay: 400, duration: 1600, fill: 'backwards', easing: 'ease-in-out' });

  let file; // the signature as text
  const quiet = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FONT = '8px "Apfel Grotezk"', works = () => [...document.querySelectorAll('.piece:not(.album) img')];
  // What is measured must stand there as it will stay: in its styles, its typeface, and with the ink that is counted. And the opening
  // does not begin before all works are there too, loaded and unpacked. One that fails holds up nothing.
  const ready = async (all) => {
    const comes = async () => {
      await window.built;
      const styles = document.querySelector('link[href="style.css"]');
      if (!styles.sheet) await new Promise((come) => styles.addEventListener('load', come));
      await Promise.all([document.fonts.load(FONT), document.querySelector('h1 img').decode(), ...all ? works().map((one) => one.decode().catch(() => {})) : []]);
    };
    [file] = await Promise.all([file ?? fetch('signature.svg').then((answer) => answer.ok ? answer.text() : Promise.reject(answer.status)), comes()]);
  };
  const sheet = ({ W, H }) => { // the paper of the drawing
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    for (const [key, value] of [['aria-hidden', 'true'], ['viewBox', `0 0 ${W} ${H}`]]) svg.setAttribute(key, value);
    svg.style.cssText = `width: ${W}px; height: ${H}px`;
    document.body.append(svg);
    if (getComputedStyle(svg).position === 'absolute') return svg;
    svg.remove();
    throw Error('no styles, or older ones that the browser had kept');
  };

  // Lines lie on whole points of the screen, or they would be blurred.
  const point = () => 1 / Math.min(4, devicePixelRatio || 1);
  const sharp = (w) => { const dot = point(), thick = Math.max(dot, Math.round(w / dot) * dot); return { thick, snap: (v) => Math.round((v - thick / 2) / dot) * dot + thick / 2 }; };
  const notch = (x) => x % 100 ? x % 50 ? 3 : 5 : 9; // the ticks of the ruler

  // Whoever has to wait for that sees the ruler of the drawing fill along the upper edge, as far as the files have come. Its numbers
  // are not there yet, they come with the drawing; a wave runs through the ticks, so it never stands still. Not in the first second:
  // to fill it would take longer than what is left to wait.
  const ruler = (over) => {
    const PATIENCE = 1, LEAST = .15, FASTEST = .45, { thick, snap } = sharp(.5); // seconds: since the page was called, since this file came, and for the whole width
    let svg, line, W, before, clock = 0, head = 0, swell = 1, full; // full: called when the last tick stands; from then on nothing holds it up
    const share = () => { const there = [file, document.fonts.check(FONT), ...[document.querySelector('h1 img'), ...works()].map((one) => one?.complete)]; return there.filter(Boolean).length / Math.max(20, there.length); };
    const appear = () => {
      const wide = () => { W = Math.floor(document.body.getBoundingClientRect().width); };
      wide();
      svg = sheet({ W, H: 20 });
      svg.classList.add('ruler');
      line = make('path', { class: 't', 'stroke-width': thick }, svg);
      addEventListener('resize', () => { wide(); svg.style.width = `${W}px`; svg.setAttribute('viewBox', `0 0 ${W} 20`); }, { signal: over.signal });
      over.signal.addEventListener('abort', () => { if (svg.isConnected) svg.animate({ opacity: 0 }, quiet() ? 0 : 250).onfinish = () => svg.remove(); }, { once: true });
      window.wait?.(); // it can be seen that something comes: four seconds more
    };
    requestAnimationFrame(function next(now) {
      if (over.signal.aborted || full && !svg) return;
      if (!svg && now - before > 500) clock = 0; // back from another tab: what is left is only to be unpacked
      const passed = Math.min(.04, Math.max(0, now - (before ?? now)) / 1000); before = now; clock += passed;
      if (!svg) {
        const waits = clock >= LEAST && performance.now() >= 1000 * PATIENCE && document.body && document.querySelector('link[href="style.css"]')?.sheet;
        if (!waits) return requestAnimationFrame(next);
        try { appear(); } catch { return; } // no drawing in such styles, and no ruler
      }
      const to = full ? W + 40 : W * share(); // the last 40 pixels behind the head are still growing
      head = Math.min(full ? to : W, head + Math.min(Math.max(0, to - head) * (1 - Math.exp(-9 * passed)) + (full ? 200 : 8) * passed, Math.max(W, 400) / FASTEST * passed));
      if (full) swell = Math.max(0, swell - 3 * passed);
      const wave = clock * .8 % 1.25 * W;
      let d = '';
      for (let x = 10; x < W && x < head; x += 10) d += `M${snap(x)} 0V${(notch(x) * (1 - (1 - Math.min(1, (head - x) / 40)) ** 3) + 5 * swell * Math.exp(-(((x - wave) / 34) ** 2)) * Math.min(1, (head - x) / 40)).toFixed(2)}`;
      line.setAttribute('d', d);
      if (full && head >= W + 40 && !swell) full(); else requestAnimationFrame(next);
    });
    return { filled: () => new Promise((done) => { full = done; if (!svg) done(); }), leave: () => svg?.remove(), get shown() { return !!svg; } }; // at once for who did not have to wait
  };

  async function open(over, drawing) { // with a drawing: the page was there and goes first
    const again = !!drawing, run = { over, again, end: () => over.abort(), shown: again, wait: again ? null : ruler(over) }, { end } = run;
    if (over.signal.aborted) return;
    over.signal.addEventListener('abort', () => { // the page as it always is
      run.svg?.remove();
      for (const one of document.querySelectorAll(REAL)) one.style.opacity = one.style.clipPath = one.style.pointerEvents = '';
      if (run.shown) seen(); // else it may come another time
    }, { once: true });
    try {
      if (!again) await ready(true);
      if (over.signal.aborted) return;
      clearTimeout(window.late);
      if (!again) window.wait?.(); // until it has begun (play)
      if (!again) await run.wait.filled(); // the drawing takes a moment to make: nothing may move meanwhile
      if (over.signal.aborted) return;
      const foot = () => { // its place on the page, however far that is turned
        const { left, top, width, height } = document.querySelector('footer').getBoundingClientRect();
        return [left + scrollX, top + scrollY, width, height].map(Math.round).join();
      }, stood = foot();
      addEventListener('resize', () => { if (foot() !== stood) end(); }, { signal: over.signal }); // the drawing fits this window only
      drawing ??= draw(file);
      run.svg = sheet(drawing);
      play(drawing, run);
    } catch { end(); }
  }

  // Whoever holds the signature sees it unwritten, from left to right: each stroke goes from where it began, in the order of the hand,
  // but for the long line, which would leave a hole ahead of the letters; it runs out last. With the last dot the opening begins again.
  // Whoever lets go before that sees the pen come back, faster, until all is there again.
  let held, light, gone = 0; // its drawing, how strong it stood there, and how much of it is unwritten
  async function hold(signal) {
    await ready();
    if (signal.aborted) return;
    const sign = document.querySelector('h1 img'), place = () => { const { x, y, width } = sign.getBoundingClientRect(); return [x + scrollX, y + scrollY, width].map(Math.round).join(); }, stood = place();
    const drawing = draw(file), { strokes, name } = drawing, line = strokes[11], svg = sheet(drawing), into = small(svg, drawing);
    const order = drawing.written.filter((one) => one !== line); order.splice(-1, 0, line);
    if (!held) light = getComputedStyle(sign).opacity; // it may still be on its way to the grey
    for (const slow of sign.getAnimations()) slow.cancel();
    held?.remove(); // or the pen was still on its way back
    held = svg;
    svg.style.opacity = light;
    sign.style.opacity = 0;
    pace(order);
    for (const one of order) one.white = inked(one, name, into);
    const unwrite = () => { for (const one of order) write(one, one.white, reached(one, gone), 1, true); };
    const over = () => { svg.remove(); held = null; gone = 0; sign.style.opacity = ''; };
    let before;
    unwrite();
    return new Promise((done) => requestAnimationFrame(function next(now) {
      if (held !== svg) return done();
      const passed = Math.min(.04, Math.max(0, now - (before ?? now)) / 1000), back = signal.aborted || document.querySelector('dialog[open]'); before = now;
      if (back) done();
      gone += (back ? -3 : 1) * passed / HELD;
      if (back && (gone <= 0 || place() !== stood || quiet())) {
        over();
        if (light - getComputedStyle(sign).opacity > .02 && !quiet()) sign.animate([{ opacity: light, offset: 0 }], 600);
        return;
      }
      if (gone < 1) { unwrite(); return requestAnimationFrame(next); }
      const opening = window.begin();
      if (opening) open(opening, drawing);
      over();
      done();
    }));
  }

  // ------------------------------------------------------------------------------------------------ what the drawing consists of
  function draw(file) {
    const across = (one) => one.getBoundingClientRect();
    const { width, height } = across(document.body), sight = visualViewport, W = Math.floor(width), H = Math.floor(Math.max(height, sight.height * sight.scale + .01)); // never larger than the page, or scroll bars come
    const pieces = [...document.querySelectorAll('.piece')], places = pieces.map(across), [first] = places;
    const SIZE = first.height / 2, CELL = first.width, TOP = first.top + scrollY, SIDE = first.left, s = SIZE / 56;
    const COLS = places.filter((place) => place.top === first.top).length, FULL = Math.ceil(places.length / COLS), ROWS = FULL + 1, LAST = places.length - COLS * (FULL - 1);
    const { left: L0, right: R0 } = across(document.querySelector('footer')), BOT = TOP + 2 * SIZE * ROWS;
    const foot = (row) => TOP + 1.5 * SIZE + 2 * SIZE * row, col = (c) => SIDE + CELL * c;
    const square = (c) => c === 0 ? L0 : c === COLS - 1 ? R0 - SIZE : col(c) + (CELL - SIZE) / 2;
    const name = across(document.querySelector('h1 img')), SIGN = name.height, SY = name.top + scrollY, FS = SY + SIGN / 2;
    const UNIT = Math.min(name.width / 8000, SIGN / 2044), SX = (name.left + name.right) / 2 - 4000 * UNIT, SR = SX + 8000 * UNIT; // the picture has 8000 by 2044 units and lies in the middle of its box
    const wide = COLS === 9 && L0 >= 90; // a laptop: all notes; else only the lines, and the notes that find room
    const text = document.createElement('canvas').getContext('2d');
    const n = (v, digits = 1) => String(+v.toFixed(digits)).replace(/^(-?)0\./, '$1.');

    // ---- the signature: 22 strokes and 5 dots, each a closed outline, up the left side of the pen and back on the right
    const FOOT = 947; // its long line, in its own units
    const outlines = file.match(/ d="([^"]+)"/)[1].split('M').slice(1).map((part) => {
      const [head, ...curves] = part.replace('z', '').split('q');
      let at = head.match(/-?\d+/g).map(Number);
      return { path: `M${part}`, points: curves.map((curve) => {
        const [a, b, c, d] = curve.match(/-?\d+/g).map(Number), [x, y] = at;
        at = [x + c, y + d];
        return [x + a, y + b];
      }) };
    });
    const way = (line) => line.reduce((sum, [x, y], i) => [...sum, i ? sum[i - 1] + Math.hypot(x - line[i - 1][0], y - line[i - 1][1]) : 0], []);
    // In the order of the hand: Y, u, v, r, a, then the j with its long tail and its dot, C, h and the rest. A number is a stroke
    // of the file, a letter one of its dots, from left to right.
    const hand = 'a 1 2 3 4 5 6 8 9 10 11 7 b 12 13 14 15 16 17 18 19 20 c d 21 22 e'.split(' ');
    const strokes = hand.filter(Number).map((number) => outlines[number - 1]).map(({ path, points }) => {
      const half = (points.length - 2) / 2, a = points.slice(0, half), b = points.slice(half + 1, 2 * half + 1).reverse();
      const mid = a.map(([x, y], i) => [(x + b[i][0]) / 2, (y + b[i][1]) / 2]), sum = way(mid);
      return { path, a, b, mid, sum, length: sum.at(-1) * UNIT, pen: a.map(([x, y], i) => Math.hypot(x - b[i][0], y - b[i][1])) };
    });
    const dots = outlines.slice(22).map(({ path, points }) => ({ path, mid: [[0, 1].map((i) => points.reduce((sum, one) => sum + one[i], 0) / points.length)] }));
    const written = (([line, dot]) => hand.map((one) => Number(one) ? line.next().value : dot.next().value))([strokes.values(), dots.values()]);

    // The slant of stroke 13 meets the right edge in one point. From there the signature is enlarged, so that both the small and the
    // large one lie on the same slant, its line lies on the grid of the wall if it can, and its highest ink stays below the line
    // under the words (YL). Where the window ends before that, there is no large one.
    const small = ([x, y]) => [SX + x * UNIT, FS + (y - FOOT) * UNIT];
    const [tip, tail] = [strokes[12].mid[0], strokes[12].mid.at(-1)].map(small), slope = (tip[0] - tail[0]) / (tail[1] - tip[1]);
    const YC = tip[1] - (R0 - tip[0]) / slope, half = SIZE / 2, YL = BOT - 14 * s, grid = (y, to = Math.round) => TOP + to((y - TOP) / half - 1e-6) * half;
    const least = YC + (YL + 12 - YC) / (small([0, 3.2])[1] - YC) * (FS - YC), wanted = grid(Math.min(H - 66 * s, YC + 5.5 * (FS - YC)));
    const FB = wanted >= least ? wanted : grid(least, Math.ceil) <= H - 14 ? grid(least, Math.ceil) : least, large = FB <= H - 14, Z = (FB - YC) / (FS - YC);
    const big = ([x, y]) => [R0 + (x - R0) * Z, YC + (y - YC) * Z], U = (p) => big(small(p));
    for (const stroke of strokes) { stroke.a = stroke.a.map(U); stroke.b = stroke.b.map(U); }
    const BL = U([0, 0])[0], YT = U([0, 3.2])[1], TIP = big(tip); // its left end, its highest ink, the tip of stroke 13

    // ---- the words of the page, line by line, and all of it in black and white: how much of each column and line is covered
    const said = [...document.querySelectorAll('.album a:first-child span, footer div > span, footer p a > span, footer button span, footer > span')].filter((one) => one.getClientRects().length);
    const type = parseFloat(getComputedStyle(said[0]).fontSize), LINE = Math.round(1.45 * type), CAP = .668 * type;
    const lines = said.flatMap((one) => {
      const box = across(one), found = new Map(), walk = document.createTreeWalker(one, 4), range = document.createRange();
      while (walk.nextNode()) for (let i = 0; i < walk.currentNode.length; i++) {
        range.setStart(walk.currentNode, i); range.setEnd(walk.currentNode, i + 1);
        const { top, left, right, width } = across(range); if (!width) continue;
        const key = Math.round(top), line = found.get(key) ?? { text: '', left, right: 0, from: one.closest('.piece') };
        line.text += walk.currentNode.data[i]; line.right = Math.max(line.right, right); line.left = Math.min(line.left, left); found.set(key, line);
      }
      const all = [...found.values()];
      text.font = `${type}px "Apfel Grotezk"`;
      return all.map((line, i) => {
        line.text = line.text.trim().toUpperCase(); line.foot = box.bottom + scrollY - LINE * (all.length - 1 - i); line.right -= .04 * type;
        const ink = text.measureText(line.text);
        return { ...line, a: line.left - ink.actualBoundingBoxLeft, b: line.right - ink.width + ink.actualBoundingBoxRight };
      });
    });
    const last = lines.filter((line) => !line.from); // the words under the signature
    const works = pieces.map((piece) => { const { left: x, top, width: w, height: h } = across(piece.querySelector('img')); return piece.matches('.album') ? null : { x, y: top + scrollY, w, h, gold: piece.matches('.gold') }; });
    const sheet = Object.assign(document.createElement('canvas'), { width: W, height: H }), plan = sheet.getContext('2d', { willReadFrequently: true });
    plan.font = `${type}px "Apfel Grotezk"`; plan.letterSpacing = `${.04 * type}px`;
    for (const { text: words, left, foot: y } of lines) plan.fillText(words, left, y);
    plan.drawImage(document.querySelector('h1 img'), SX, SY, SR - SX, SIGN);
    const column = new Float64Array(W), row = new Float64Array(H), pixels = plan.getImageData(0, 0, W, H).data, ink = [];
    let rest = 0, pictures = 0;
    for (let i = 3, at = 0; i < pixels.length; i += 4, at++) if (pixels[i]) { const v = pixels[i] / 255; column[at % W] += v; row[at / W | 0] += v; rest += v; }
    const span = Math.ceil(SR - SX) + 1; // the signature again, four times as fine
    Object.assign(sheet, { width: 4 * span, height: 4 * SIGN });
    plan.drawImage(document.querySelector('h1 img'), 4 * (SX - Math.floor(SX)), 0, 4 * (SR - SX), 4 * SIGN);
    const fine = plan.getImageData(0, 0, 4 * span, 4 * SIGN).data;
    for (let i = 3, at = 0; i < fine.length; i += 4, at++) { const x = at % (4 * span) >> 2; ink[x] = (ink[x] ?? 0) + fine[i] / 4080; }
    for (const work of works) if (work) {
      const { x, y, w, h } = work, share = (i, a, b) => Math.max(0, Math.min(i + 1, b) - Math.max(i, a));
      for (let i = Math.floor(x); i < x + w; i++) column[i] += h * share(i, x, x + w);
      for (let i = Math.floor(y); i < y + h; i++) row[i] += w * share(i, y, y + h);
      pictures += w * h; if (work.gold) rest += 7;
    }

    // ---- the pen of the drawing
    const parts = []; let part;
    const AXIS = '12 3 2 3', DOTTED = '2 3', DASHED = '3 2';
    const coarse = point() > .7; // there a line is a whole pixel, and fainter
    const add = (layer, points, w, c, dash, more) => {
      const [[x1, y1], [x2, y2]] = points, { thick, snap } = sharp(w);
      if (more?.frame) points = points.map((point) => point.map(snap));
      else if (points.length === 2 && x1 === x2) points = [[snap(x1), y1], [snap(x2), y2]];
      else if (points.length === 2 && y1 === y2) points = [[x1, snap(y1)], [x2, snap(y2)]];
      parts.push({ layer, part, points, w: thick, c: c === 'r' && w < 1 ? 't' : c, dash, ...more });
    };
    const between = (a, b, cuts) => { // what is left of a way after the cuts
      const out = [];
      for (const [p, q] of cuts.sort((c, d) => c[0] - d[0])) { if (q <= a || p >= b) continue; if (p > a) out.push([a, p]); a = Math.max(a, q); }
      return a < b ? [...out, [a, b]] : out;
    };
    const barred = lines.map(({ left, right, foot: y }) => [left - 5, y - CAP - 4, right + 5, y + 4]);
    const line = (x1, y1, x2, y2, { w = .5, c = 'r', dash = '', layer = 'lines', ...more } = {}) => {
      const cuts = dash !== AXIS && dash !== DOTTED ? [] : barred.flatMap(([a, b, c, d]) => { // where a dashed line would run through a word
        const [p, q, u, v] = [[a - x1, c - x1, x2 - x1], [b - y1, d - y1, y2 - y1]].flatMap(([from, to, all]) => all ? [from / all, to / all].sort((i, j) => i - j) : from < 0 && to > 0 ? [0, 1] : [1, 0]);
        return Math.max(p, u) < Math.min(q, v) ? [[Math.max(p, u), Math.min(q, v)]] : [];
      });
      for (const [a, b] of between(0, 1, cuts)) add(layer, [[x1 + (x2 - x1) * a, y1 + (y2 - y1) * a], [x1 + (x2 - x1) * b, y1 + (y2 - y1) * b]], w, c, dash, more);
    };
    const holes = last.map(({ left, right, foot: y }) => [left - 6, y - CAP - 5, right + 6, y + 5]); // the other lines stop before the words of the last row
    const h = (y, x1, x2, { w = .5, up, ...o } = {}) => { for (const [a, b] of between(x1, x2, holes.filter((one) => one[1] < y && y < one[3]).map((one) => [one[0], one[2]]))) line(a, y + (up ? -w : w) / 2, b, y + (up ? -w : w) / 2, { w, ...o }); };
    const v = (x, y1, y2, { w = .5, left, ...o } = {}) => { for (const [a, b] of between(y1, y2, holes.filter((one) => one[0] < x && x < one[2]).map((one) => [one[1], one[3] + (last.some((next) => next.foot > one[3] && next.foot < one[3] + 2 * LINE) ? LINE / 2 : 0)]))) line(x + (left ? -w : w) / 2, a, x + (left ? -w : w) / 2, b, { w, ...o }); };
    const tick = (x, y) => line(x - 3, y + 3, x + 3, y - 3, { w: 1 });
    const rect = (x, y, w, h_, dash) => add('lines', [[x, y], [x + w, y], [x + w, y + h_], [x, y + h_], [x, y]], .5, 'r', dash, { frame: true });
    // A note is written only where there is room: inside the window, on no work, no word, no stroke of the large signature and no other note.
    const taken = [...works.filter(Boolean).map(({ x, y, w, h: h_ }) => [x, y, x + w, y + h_]), ...lines.map(({ left, right, foot: y }) => [left, y - CAP, right, y]), [SX, SY, SR, SY + SIGN], [R0 - .5, 0, R0 + .5, H], [0, YL - .5, W, YL + .5]];
    const inked = !large ? [] : strokes.flatMap(({ a, b }) => a.flatMap(([x, y], i) => {
      const mid = (j) => [(a[j][0] + b[j][0]) / 2, (a[j][1] + b[j][1]) / 2], [p, q] = mid(i), [u, v] = mid(Math.min(i + 1, a.length - 1)), more = Math.ceil(Math.hypot(u - p, v - q) / 4) || 1;
      return Array.from({ length: more }, (_, k) => [p + (u - p) * k / more, q + (v - q) * k / more]);
    }).filter(([x, y]) => x > 0 && y < H));
    const scale = Math.min(1.4, Math.max(1, s));
    const tall = (size) => Math.max(size * scale, coarse ? 8.5 : 0);
    const long = (words, size = 8) => { text.font = `${tall(size)}px "Apfel Grotezk"`; return text.measureText(words).width + .04 * tall(size) * (words.length - 1); };
    const note = (x, y, words, { size = 8, at = 'start', turn = 0, air = 0, free, through } = {}) => { // air: more room beside it; free: close to the ink; through: a line it may lie on
      const z = tall(size), width = long(words, size), from = at === 'end' ? -width : at === 'middle' ? -width / 2 : 0, angle = turn * Math.PI / 180;
      const corners = [[from, 0], [from + width, 0], [from, -.7 * z], [from + width, -.7 * z]].map(([u, v]) => [x + u * Math.cos(angle) - v * Math.sin(angle), y + u * Math.sin(angle) + v * Math.cos(angle)]);
      const [a, c] = [Math.min, Math.max].map((of) => of(...corners.map(([u]) => u))), [b, d] = [Math.min, Math.max].map((of) => of(...corners.map(([, v]) => v)));
      if (a < 2 || b < 2 || c > W - 2 || d > H - 2) return false;
      if (!turn || turn === -90) {
        if (taken.some((one) => one !== through && a - air < one[2] + 2 && c + air > one[0] - 2 && b < one[3] + 2 && d > one[1] - 2)) return false;
        const rim = free ? 1 : 3;
        if (inked.some(([p, q]) => p > a - rim && p < c + rim && q > b - rim && q < d + rim)) return false;
        taken.push([a, b, c, d]);
      }
      return parts.push({ layer: 'notes', part, words, x: x + (at === 'end' ? .04 * z : 0), y, z, at, turn, left: x + from, width }) > 0;
    };
    const together = (...notes) => { // all or none
      const before = [parts.length, taken.length];
      if (notes.every((one) => note(...one))) return true;
      [parts.length, taken.length] = before;
      return false;
    };
    const block = (y, words, lead, options) => { for (let i = 0; i < 40 && y + i < H; i++) if (together(...words.map((one, j) => [R0 + 8, y + i + lead * j, one, options]))) return; }; // on the right, lower if it must
    const nice = (v_) => [.5, .75, 1, 1.25, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10, 12, 15, 20].find((one) => one >= v_) ?? Math.ceil(v_); // a scale one can say

    // ---- the window: the two great lines, foot line of the signature and right edge; then edge, middles, rows and columns
    part = 'window';
    const YB = TOP - 36 * s, XB = Math.max(26, Math.min(48, .244 * L0)), END = SIDE + COLS * CELL;
    h(FS, 0, W, { w: 1, great: true }); v(R0, 0, H, { w: 1, great: true });
    v(L0, Math.max(0, TOP - 88 * s), H, { left: true });
    v(W / 2 - .25, 0, H / 2 + 30, { dash: AXIS }); h(H / 2 - .25, W / 2 - 30, W, { dash: AXIS });
    for (let r = 0; r < ROWS; r++) {
      if (r !== FULL - 1) h(foot(r), wide ? XB : 0, r ? W : R0 + 78 * s);
      if (r < FULL - 1) h(foot(r) - half - .25, SIDE, R0 + (r ? 124 : 92) * s, { c: 'd', dash: AXIS });
      else if (r === FULL - 1 && wide) h(foot(r) - half - .25, col(3), col(LAST) - 11 * s, { c: 'd', dash: AXIS });
      const y = TOP + 2 * SIZE * r;
      h(y - .25, wide ? XB : 0, r === FULL ? col(LAST) : Math.abs(y - H / 2) < 2 ? W / 2 - 36 : END, { c: 'd', dash: DOTTED });
    }
    for (let c = 0; c <= COLS; c++) if (Math.abs(col(c) - W / 2) > 3) v(col(c) - .25, YB, TOP + 2 * SIZE * (c <= LAST ? FULL : FULL - 1), { c: 'd', dash: DOTTED });

    // ---- every piece: its square, its middle, itself, its size
    part = 'piece';
    if (wide) taken.push([col(5) - 4, TOP, col(5) + 4, TOP + 2 * SIZE]); // the ticks of the place that is carried up
    pieces.forEach((piece, i) => {
      const c = i % COLS, f = foot(i / COLS | 0), x = square(c), t = f - SIZE, work = works[i];
      v(x + half - .25, Math.min(t, work?.y ?? t) - 9, Math.min(t, work?.y ?? t) - 3);
      if (!work) { // the box of a word touches its letters and runs on past the corners; the square ends on it
        const own = lines.filter((one) => one.from === piece), out = 7 * s, close = (p, q) => Math.abs(p - q) < 1 ? q : p;
        const a = close(Math.min(...own.map((one) => one.a)), x), b = close(Math.max(...own.map((one) => one.b)), x + SIZE), head = own[0].foot - CAP;
        h(t, x, x + SIZE); h(head, a - out, Math.max(b, c >= COLS - 2 ? b : x + SIZE) + out, { up: true });
        for (const [p, left] of [[a, true], [b, false]]) if (p !== L0 && p !== R0) v(p, p === x || p === x + SIZE ? t : p - x - SIZE > 0 && p - x - SIZE < 3 ? head : head - out, f + out, { left });
        for (const [p, left] of [[x, true], [x + SIZE, false]]) if (![L0, R0, a, b].includes(p)) v(p, t, head, { left });
        const all = `${piece.children.length} PIECES`;
        note(x + 5, t + 10, long(all, 7) < SIZE - 8 ? all : String(piece.children.length), { size: 7 });
        const edge = c === COLS - 1;
        note(edge ? R0 - 5 : x + 5, f + 15, `${n(Math.max(...own.map((one) => one.right - one.left)))} × ${n(.65 * type + LINE * (own.length - 1))}`, { size: 7, at: edge ? 'end' : 'start' });
        return;
      }
      const px = (p) => Math.round(p * devicePixelRatio) / devicePixelRatio, { x: a, y: b, w, h: h_ } = work, [l, o] = [px(a), px(b)];
      rect(l - .25, o - .25, px(a + w) - l + .5, px(b + h_) - o + .5, '');
      if (Math.abs(w - SIZE) <= 1 && Math.abs(h_ - SIZE) <= 1) return;
      rect(x - .25, t - .25, SIZE + .5, SIZE + .5, DASHED);
      const more = w * h_ / SIZE ** 2 * 100 - 100;
      const under = Math.max(f + 15, Math.round(b + h_ + 8 + .7 * tall(7))), size = `${n(w)} × ${n(h_)}, ${Math.abs(more) < .05 ? '0' : (more > 0 ? '+' : '−') + Math.abs(more).toFixed(1).replace(/^0/, '')} %`;
      note(a + (work.gold ? 9 : c ? 0 : 5), under, size, { size: 7 }) || (c === COLS - 1 && note(R0 - 5, under, size, { size: 7, at: 'end' }));
    });
    const even = works.findIndex((work, i) => work && i % COLS && Math.abs(work.w - SIZE) < .01 && Math.abs(work.h - SIZE) < .01), gold = works.findIndex((work, i) => work?.gold && i % COLS);
    if (even > 0) note(square(even % COLS), foot(even / COLS | 0) + 15, `${n(SIZE)} × ${n(SIZE)} = ${n(SIZE ** 2)} PX²`, { size: 7 });
    part = 'window';
    note(W / 2 + 8, H / 2 - 6, `MIDDLE ${n(H / 2)}`) || note(W / 2 - 8, H / 2 - 6, `MIDDLE ${n(H / 2)}`, { at: 'end' });
    part = 'piece';
    if (gold > 0) note(works[gold].x + 10, foot(gold / COLS | 0) + 9, 'MEDAL 3 WIDE, 5 BELOW', { size: 7 });

    // ---- what is covered, from above and from the side
    part = 'cover';
    const step = Math.max(3, Math.round(4 * s)), sum = (all, from) => all.slice(from, from + step).reduce((p, q) => p + q, 0) / step, stop = Math.min(W, Math.ceil(SR));
    const YD = TOP - 140 * s, carried = wide && YD > 34, from = square(1), peak = (a, b) => Math.max(...column.slice(Math.floor(a), Math.ceil(b)));
    const above = nice(Math.max(Math.max(...column) / Math.max(20, YB - 40), ...carried ? [peak(from, from + SIZE) / (YB - YD), peak(from + SIZE + 8, from + SIZE + 8 + long('16 + 2.6 % OF 1512 = 55.3, TO AN EVEN PIXEL: 56')) / (YB - YD - 16)] : [])), beside = nice(Math.max(...row) / (L0 - XB - 3));
    const high_ = YB > 64, sides = carried ? [square(1), square(1) + SIZE] : []; // room for the columns; and the lines beside which there is none
    if (high_) for (let i = Math.floor(L0); i < stop; i += step) { const m = sum(column, i); if (m > .3 && !sides.some((x) => Math.abs(i + step / 2 - x) < 2.5)) line(i + step / 2, YB, i + step / 2, YB - m / above, { layer: 'under', bar: true }); }
    if (high_) h(YB, wide ? SIDE : 0, Math.min(W, SR));
    const marks = [SIDE, ...Array.from({ length: COLS }, (_, c) => [square(c), square(c) + SIZE]).flat(), END];
    if (high_) for (const x of marks) if (x > 3 && x < W - 3) tick(x, YB);
    if (high_) note(R0 + 32 * s, YB - 6, `COVERED, FROM ABOVE, 1 : ${n(above, 2)}`, { size: 7 }) || (note(L0 + 5, YB + 12, `COVERED, FROM ABOVE, 1 : ${n(above, 2)}`, { size: 7 }));
    // the small wall gets its place before the notes above it
    const high = !high_ ? 0 : Math.max(...column.slice(Math.floor(R0 - R0 / 8), stop)) / above, k = wide && [8, 9, 10, 12].find((one) => 17 + H / one < YB - high - 1);
    if (k) taken.push([R0 - R0 / k, 17, R0 + (W - R0) / k, 17 + H / k]);
    if (wide) {
      v(XB, 0, H);
      for (let i = Math.floor(TOP); i < BOT; i += step) { const m = sum(row, i); if (m > 1) line(XB, i + step / 2, XB + m / beside, i + step / 2, { layer: 'under', bar: true }); }
      for (const i of [0, 2, 4]) note(marks[i] + 5, YB + 12, n(marks[i + 1] - marks[i]), { size: 7 });
      for (let i = 0; i <= 4 * ROWS; i++) {
        const y = TOP + half * i;
        if (i % 4 === 0) tick(XB, y);
        if (i !== 4 * ROWS - 3 && i !== 4 * ROWS - 2) note(XB - 8, y + 2.4, n(y), { size: 7, at: 'end' });
      }
      note(XB - 6, TOP - 10, `${n(TOP)} + ${ROWS} × ${n(2 * SIZE)} + ${n(H - BOT)} = ${n(H)}`, { size: 7, turn: -90 });
    }

    // ---- the ruler of the window, and where it changes
    part = 'ruler';
    for (let x = 10; x < W; x += 10) v(x - .25, 0, notch(x));
    for (let x = 100; x < W - 12; x += 100) note(x + 4, 13, String(x), { size: 7 });
    note(W / 2 + 8, 28, `MIDDLE ${n(W / 2)}`);
    if (wide) {
      if (note(592, 28, 'UNDER 600: 4 ACROSS, 8 ROWS', { at: 'end' })) v(600 - .25, 0, 30);
      if (together([992, 28, 'TO 1000: 6 ACROSS, 6 ROWS', { at: 'end' }], [1008, 28, 'OVER 1000: 9 ACROSS, 4 ROWS'])) v(1000 - .25, 0, 30);
    }

    // ---- one square and one place, carried up
    part = 'carry';
    if (wide) {
      const YE = TOP - 16 * s, x = square(2 - 1), rem = parseFloat(getComputedStyle(page).fontSize), fluid = rem + .026 * W, pitch = +getComputedStyle(document.body).getPropertyValue('--pitch');
      const beside_ = .94 * W / (9 * pitch), below = Math.max(2 * rem, (H - .04 * Math.min(W, H)) / 8);
      if (carried) {
        for (const p of [x, x + SIZE]) { v(p - .25, YD - 6, TOP + 24 * s); tick(p, YD); }
        h(YD, x, x + SIZE);
        if (Math.abs(2 * Math.round(Math.min(fluid, beside_) / 2) - SIZE) < .01 && fluid < below) note(x + SIZE + 8, YD + 3, `${n(rem)} + 2.6 % OF ${n(W)} = ${n(fluid)}, TO AN EVEN PIXEL: ${n(SIZE)}`);
        else note(x + SIZE + 8, YD + 3, `ROOM FOR 4 ROWS: ${n(below)}, DOWN TO AN EVEN PIXEL: ${n(SIZE)}`);
        note(x + SIZE + 8, YD + 15, `ROOM FOR 9 ACROSS: ${n(beside_)}, FOR 4 ROWS: ${n(below)}`, { size: 7 });
      }
      const [a, d] = [col(4), col(5)], b = square(4), c = b + SIZE;
      h(YE, a, d); for (const p of [a, b, c, d]) tick(p, YE);
      note(a + 5, YE - 4, n(b - a), { size: 7 }); note(c + 5, YE - 4, n(d - c), { size: 7 });
      note(d + 8, YE + 3, `${pitch} × ${n(SIZE)} = ${n(pitch * SIZE)}, TO AN EVEN PIXEL: ${n(CELL)}`);
      for (const y of [TOP, foot(0) - SIZE, foot(0), TOP + 2 * SIZE]) tick(d, y);
      note(d + 8, TOP + SIZE / 4 + 2.5, n(half), { size: 7 }); note(d + 8, TOP + 1.25 * SIZE + 3, n(SIZE), { size: 7 }); note(d + 8, TOP + 1.75 * SIZE + 2.5, n(half), { size: 7 });
      const broad = works.slice(1, 8).find((work) => work && work.w > SIZE + 2); // a picture that is wider and lower than its square
      if (broad) {
        const c_ = works.indexOf(broad), p = square(c_), q = broad.x + broad.w, y = broad.y - 20 * s, x_ = q + 10 * s, t = foot(0) - SIZE;
        h(y, broad.x, q); for (const m of [broad.x, p, p + SIZE, q]) tick(m, y);
        note(q + 5, y + 2.5, n(p - broad.x), { size: 7 });
        v(x_, t, foot(0)); for (const m of [t, broad.y, broad.y + broad.h, foot(0)]) tick(x_, m);
        note(x_ + 6, t + 6.5, n(broad.y - t), { size: 7 });
      }
    }

    // ---- from edge to edge, the words of the last row, the ends of the rows
    part = 'edge';
    const light = page.classList.contains('light'), total = W * H, one = (count, word) => `${count} ${word}${count === 1 ? '' : 'S'}`;
    h(YL, 0, W); for (const x of [L0, R0]) tick(x, YL);
    const XD = W - 18, great = [0, FB - 1, W, FB + 1]; // how high the large signature is: a line from its highest ink, and one on the right
    if (large) {
      taken.push(great);
      if (wide) taken.push([TIP[0] + 26, YT - 1, XD, YT + 1], [XD - 3, YT, XD + 3, H]);
    }
    block(YL + 12, [`${n(L0)} + ${n(R0 - L0)} + ${n(W - R0)} = ${n(W)}`], 0);
    note(L0 - 6, YB - 4, 'LEFT EDGE', { turn: -90 }); for (let i = 0; i < 90 && !note(R0 - 6, YL + 8 + long('RIGHT EDGE') + i, 'RIGHT EDGE', { turn: -90 }); i++); // the first place that is free
    if (wide) {
      const [who, mail] = last;
      h(who.foot, XB, L0 + 276 * s); note(L0 + 288 * s, who.foot + 2.6, `CAPITALS .65 EM = ${n(.65 * type)} PX, .81 AS WIDE AS HIGH`);
      h(mail.foot, XB, L0 + 414 * s); note(L0 + 426 * s, mail.foot + 2.6, `APFEL GROTEZK, ${Math.abs(.205 * SIZE - type) < .01 ? `.205 × ${n(SIZE)} = ` : ''}${n(type)} PX, SPACED .04 EM`);
      note(L0 + 702 * s, last.at(-1).foot - 6, `LINES 1.45 EM = ${LINE} PX`);
      const word = getComputedStyle(document.documentElement).getPropertyValue('--word').trim().toUpperCase(), shine = ((parseInt(word.slice(-2), 16) / 255 + .055) / 1.055) ** 2.4; // a grey
      together([R0 + 8, last.at(-1).foot - 17, `${word} ON ${light ? '#FFF' : '#000'}, ${n(light ? 1.05 / (shine + .05) : (shine + .05) / .05)} TO 1`, { size: 7 }], [R0 + 8, last.at(-1).foot - 6, `POINTED AT: ${light ? '#000' : '#FFF'}, 21 TO 1`, { size: 7 }]);
      h(foot(0) - SIZE - .25, R0, R0 + 106 * s, { c: 'd' });
      const kinds = (r) => { const all = works.slice(COLS * r, COLS * (r + 1)), drawn = all.filter(Boolean).length; return one(drawn, 'PICTURE') + (all.length > drawn ? `, ${one(all.length - drawn, 'WORD')}` : ''); };
      note(R0 + 37 * s, foot(0) - SIZE - 6, kinds(0), { size: 7 }); note(R0 + 37 * s, foot(0) - half - 6, 'MIDDLE LINE', { size: 7 }); note(R0 + 37 * s, foot(0) - 6, 'FOOT LINE', { size: 7 });
      note(R0 + 124 * s, foot(1) - half - 6, kinds(1), { size: 7, at: 'end' });
      note(col(LAST) + 8, foot(2) - 54 * s, kinds(2), { size: 7 });
      const hidden = pieces.filter((_, i) => !works[i]), drawn = pieces.length - hidden.length;
      note(col(LAST), TOP + 2 * SIZE * FULL + 12, `${one(drawn, 'PICTURE')}, ${one(hidden.length, 'WORD')} WITH ${hidden.reduce((all, piece) => all + piece.children.length, 0)} MORE`, { size: 7, at: 'end' });
      const share = (px) => n(100 * px / total);
      block(BOT + 30 * s, [`${share(total - pictures - rest)} % OF THE WINDOW EMPTY`, `WORKS ${share(pictures)} %, THE REST ${share(rest)} %`], 10 * scale, { size: 7 });
    }

    // ---- the signature on the page: its box, its edge
    part = 'sign';
    const under = SY + SIGN + 17 * s;
    for (const y of [SY, SY + SIGN]) h(y - .25, SX - 14, SR, { c: 'd', dash: DASHED });
    for (const x of [SX, SR]) v(x - .25, SY, under + 6, { c: 'd', dash: DASHED });
    v(SX - 12, SY, SY + SIGN); for (const y of [SY, FS, SY + SIGN]) tick(SX - 12, y);
    note(SX, SY - 7, `1.038 × ${n(SIZE)} = ${n(1.038 * SIZE)}`, { size: 7 });
    for (const y of [(SY + FS) / 2, (FS + SY + SIGN) / 2]) note(SX - 20, y + 2.5, n(SIGN / 2), { size: 7, at: 'end' });
    h(under, SX, SR); for (const x of [SX, R0, SR]) tick(x, under);
    note(SX + 5, under + 12, n(R0 - SX), { size: 7 }); note(R0 + 8, under + 12, n(SR - R0), { size: 7 });

    // ---- one point, enlarged: the slant goes through both signatures
    part = 'point';
    const at = (y) => tip[0] + (tip[1] - y) * slope, angle = Math.atan(slope), TAIL = big(tail), r = 90 * s;
    const enters = Math.max(scrollY, tip[1] - (W - tip[0]) / slope); // where it comes into the window, however far the page is scrolled, so that all of its fall can be seen
    for (const [y0, y1, meets] of [[enters, large ? TIP[1] - 6 : H, true], ...large ? [[TAIL[1] + 8, H]] : []]) if (y1 > y0) line(at(y0), y0, at(y1), y1, { dash: AXIS, layer: 'under', slant: true, meets, span: [y0, y1] });
    add('lines', Array.from({ length: 40 }, (_, i) => [R0 + r * Math.sin(angle * i / 39), YC - r * Math.cos(angle * i / 39)]), .5, 'r', '');
    note(R0 + 8, YC - r - 6, `${(angle * 180 / Math.PI).toFixed(1)}°`, { size: 7 });
    if (wide) note(at(TOP + 116 * s) + 11.5 * Math.cos(angle), TOP + 116 * s + 11.5 * Math.sin(angle), 'THE SLANT OF STROKE 13', { turn: angle * 180 / Math.PI - 90 });
    if (large) { line(R0, YC, ...big([SX, SY + SIGN]), { c: 'd', dash: DOTTED, layer: 'under' }); note(R0 + 8, YC + 20, `${n(Z, 2)} : 1 FROM THIS POINT, ${n(YC)}`); }

    // ---- the large signature: its line, its height, how tightly the pen turns, how wide it is, the order of its strokes
    if (large) {
    part = 'big';
    line(0, FB - 1 / 6, W, FB - 1 / 6, { w: 1, layer: 'under', great: true });
    if (wide) {
      h(YT, TIP[0] + 8, XD, { c: 'd', dash: DOTTED, up: true, layer: 'under' });
      v(XD - .25, YT, H); tick(XD, YT);
      note(XD - 8, (YT + FB) / 2 + 3, ((FOOT - 3.2) * UNIT).toFixed(1), { at: 'end' });
      note(XD - 8, FB + 39 * s, ((1967.5 - FOOT) * UNIT).toFixed(1), { at: 'end' });
    }
    const [tx, ty] = U([3397.6, 835.6]), round = 55.4 * UNIT; // the tightest turn, on stroke 5
    add('ink', Array.from({ length: 49 }, (_, i) => [tx + round * Z * Math.cos(i / 48 * 2 * Math.PI), ty + round * Z * Math.sin(i / 48 * 2 * Math.PI)]), .5, 'r', '');
    line(tx - 2.5, ty, tx + 2.5, ty, { layer: 'ink' }); line(tx, ty - 2.5, tx, ty + 2.5, { layer: 'ink' });
    note(tx - round * Z - 6, ty + 2.4, `R ${n(round)}`, { size: 7.5, at: 'end', free: true });
    for (const [x0, y0, x1, y1, nx, ny, thick] of [[1309, 1002, 1307, 973, .083, .9965, 3.6], [4066, 389, 4050, 380, .8616, .5075, 2.3], [4056, 1048, 4058, 1043, -.3052, .9523, .7]]) { // the pen at three places
      const [a, b] = U([x0, y0]), [c, d] = U([x1, y1]);
      if (!note(a + 17.2 * nx + 5, b + 17.2 * ny + 2.5, `${n(thick)} ‰`, { size: 7.5, free: true })) continue;
      line(a + 1.2 * nx, b + 1.2 * ny, a + 17.2 * nx, b + 17.2 * ny); line(c - 1.2 * nx, d - 1.2 * ny, c - 7.2 * nx, d - 7.2 * ny);
    }
    const gap = n(R0 - SX - 5415.75 * UNIT);
    note(R0 + 8, FB + 18 * s, `LAST LETTER: ${gap === '0' || gap === '-0' ? 'ON THE EDGE' : gap.startsWith('-') ? `${gap.slice(1)} PAST THE EDGE` : `${gap} BEFORE THE EDGE`}`, { size: 7, free: true });
    for (const [k, dx, dy, to] of [[1, 0, -7, 'middle'], [2, 0, -7, 'middle'], [3, 0, -8, 'middle'], [4, 9, 1, 'start'], [5, -5, 9, 'end'], [11, 5, 16, 'start'], [12, 0, -7, 'end'], [13, 9, 5, 'start'], [18, 8, 2, 'start'], [19, 2, -6, 'middle'], [20, 0, -9, 'middle']]) {
      const [x, y] = U(strokes[k - 1].mid[0]);
      note(x + dx, y + dy, String(k), { size: 7.5, at: to, free: true });
    }
    const ours = ink.reduce((all, m) => all + m), before = 100 * ink.reduce((all, m, i) => all + m * Math.min(1, Math.max(0, R0 - Math.floor(SX) - i)), 0) / ours;
    block(BOT + 76 * s, [`THE SIGNATURE, ${n(Z, 2)} : 1`, '22 STROKES, 5 DOTS', `PEN IN ‰ OF THE WIDTH OF ${n(SR - SX)}`, `${n(before)} % OF ITS INK LEFT OF THE EDGE`, `${n(100 - before)} % RIGHT OF IT`], 11 * scale, { size: 7 });

    // ---- its ink, pixel by pixel, in its own columns
    part = 'ink';
    const times = [30, 25, 20, 15].find((one) => one * Math.max(...ink) < H - YL - 8) ?? 10; // they stay below the words
    ink.forEach((m, i) => { const x = big([Math.floor(SX) + i + .5, 0])[0]; if (m > .02 && x > 0 && x < W) line(x, H, x, H - times * m, { c: 'd', layer: 'under', bar: true }); });
    const most = ink.indexOf(Math.max(...ink));
    note(big([Math.floor(SX) + most + .5, 0])[0], H - times * ink[most] - 6, `${n(ink[most])} PX`, { size: 7.5, at: 'middle' });
    note(BL - 10, H - 8, `THE INK, PIXEL BY PIXEL, ${times} : 1`, { size: 9, at: 'end' });
    }

    // ---- the 22 strokes laid straight, from the left edge of the wall
    part = 'laid';
    const loose = Math.min(SIZE / 6, (H - BOT) / 22), rows = Math.ceil((FB - BOT) / loose - 1e-6), fits = large && rows < 22, lower = fits ? (FB - BOT) / rows : loose; // one of them lies on the great line
    if (COLS === 9 && lower > 5.4) {
      strokes.forEach(({ length, sum: along, pen }, i) => {
        const y = BOT + lower * i;
        if (length > 60 * s) for (let a = 4 / 3, j = 0; a < length; a += 4 / 3) {
          while (along[j + 1] * UNIT < a) j++;
          const f = (a / UNIT - along[j]) / (along[j + 1] - along[j]);
          line(L0 + 3 * a, y, L0 + 3 * a, y - (pen[j] + (pen[j + 1] - pen[j]) * f) * UNIT * 40, { c: 'd', layer: 'under', bar: true, stroke: i });
        }
        if (Math.abs(y - FB) > 1) h(y - .25, L0, L0 + 3 * length, { stroke: i });
        if (lower < .7 * tall(7) + 2.7 && (i - (fits ? rows : 0)) % 2) return; // too tight: every second one, and always the one on the great line
        const through = Math.abs(y - FB) > 1 ? null : great; // its own line is the great one
        note(L0 - 6, y + 2.4, String(i + 1), { size: 7, at: 'end', through }); note(L0 + 3 * length + 6, y + 2.4, length.toFixed(1), { size: 7, through });
      });
      ['THE STROKES LAID STRAIGHT, 3 : 1', 'WIDTH OF THE PEN ON THE FOUR LONGEST, 40 : 1', `${n(strokes.reduce((all, { length }) => all + length, 0))} PX IN ALL`].forEach((words, i) => note(L0 + 336 * s, BOT + 2 + 11 * scale * i, words));
    }

    // ---- beside them what comes from the side, and how high a piece opens
    part = 'cover';
    if (wide) note(XB + 8, BOT + 12, `FROM THE SIDE, 1 : ${beside}`, { size: 7, air: 6 });
    part = 'ruler';
    const least_ = .1 * Math.min(innerWidth, innerHeight);
    if (wide) for (const [y, words] of [[least_, 'OPENED, FROM HERE'], [H - least_, 'OPENED, TO HERE']]) if (together([XB - 8, y + 2.4, n(y), { size: 7, at: 'end' }], [XB + 8, y + 2.4, words, { size: 7, air: 6 }])) tick(XB, y);

    // ---- the whole wall, small, its right edge on the right edge
    part = 'view';
    let view;
    if (k) {
      const x0 = R0 - R0 / k, y0 = 17, box = (x, y, w, h_) => rect(x0 + x / k, y0 + y / k, w / k, h_ / k, '');
      box(0, 0, W, H);
      for (const work of works) if (work) box(work.x, work.y, work.w, work.h);
      for (const { left, right, foot: y } of lines) line(x0 + left / k, y0 + (y + 4) / k, x0 + right / k, y0 + (y + 4) / k);
      line(x0, y0 + FS / k, x0 + W / k + 20, y0 + FS / k, { c: 'd', layer: 'under' });
      note(x0 + W / k + 6, y0 + FS / k - 4, n(FS), { size: 7.5 });
      note(x0 + W / k + 8, y0 + 10, `THE WALL, 1 : ${k}`, { size: 9 });
      view = { x: x0, y: y0, k: 1 / k, name: `translate(${x0 + SX / k} ${y0 + FS / k}) scale(${UNIT / k}) translate(0 -${FOOT})` };
    }
    // a browser puts the edges of a picture on whole points of the screen, and stretches what is in it that much
    const onto = (v) => Math.round(v * devicePixelRatio) / devicePixelRatio, fit = (onto(name.right) - onto(name.left)) / name.width;
    // The field under a note never ends inside a dashed line, which would be half as thick there: it reaches past it.
    const dashed = parts.filter(({ dash, points }) => (dash === AXIS || dash === DOTTED) && points[0][1] === points[1][1]);
    for (const one of parts) if (one.words && !one.turn) {
      const met = (edge) => dashed.find(({ w, points: [[a, y], [b]] }) => Math.abs(edge - y) <= w / 2 + .5 && a < one.left + one.width + 2 && b > one.left - 2)?.points[0][1];
      const up = one.y - .7 * one.z - 2, down = one.y + 2;
      one.up = Math.min(up, (met(up) ?? Infinity) - 2); one.down = Math.max(down, (met(down) ?? 0) + 2);
    }

    return { W, H, large, hang: `translate(${onto(name.left)} 0) scale(${fit} 1) translate(${-name.left} 0)`, L0, R0, YC, Z, BL, FS, MX: (SX + SR) / 2, YB, XB, BOT, lower, parts, strokes, tip, tail, dots, written, view, name: `translate(${BL} ${FB}) scale(${Z * UNIT}) translate(0 -${FOOT})` };
  }

  // ------------------------------------------------------------------------------------------------------------ how it is written
  const clip = (v) => Math.min(1, Math.max(0, v)), f2 = (v) => v.toFixed(2);
  const make = (tag, attributes, into) => {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const key in attributes) if (attributes[key] !== '') node.setAttribute(key, attributes[key]);
    into.append(node);
    return node;
  };
  const hide = (node, no) => { if (node.off !== no) { node.off = no; node.style.display = no ? 'none' : ''; } };
  const spot = (points, way, v) => { // the place after v pixels of a way, also a little beyond its end
    let i = 1;
    while (i < way.length - 1 && way[i] < v) i++;
    const f = (v - way[i - 1]) / (way[i] - way[i - 1] || 1), [a, b] = [points[i - 1], points[i]];
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
  };
  const path = (points) => `M${points.map(([x, y]) => `${f2(x)} ${f2(y)}`).join('L')}`;
  // ---- the hand: one pen, so one stroke after the other and never two at once. It takes longer for a long stroke, but not as much
  // longer as it is, so the great sweeps are fast; every stroke starts from rest, is fastest in its middle and stops again; it
  // brakes where the line bends; and where the next stroke does not begin at the end of the last, the pen is in the air for a moment.
  const travelled = (points) => points.reduce((all, [x, y], i) => [...all, i ? all[i - 1] + Math.hypot(x - points[i - 1][0], y - points[i - 1][1]) : 0], []);
  const pace = (written) => {
    let sum = 0, from;
    for (const one of written) {
      const { mid } = one, way = travelled(mid), long = way.at(-1), air = from ? Math.hypot(mid[0][0] - from[0], mid[0][1] - from[1]) : 0;
      if (air > 30) sum += (one === written.at(-1) ? 1.7 : 1) * (8 + air ** .5); // the last dot takes a breath
      one.from = sum; one.long = long ? long ** .69 : 9;
      sum += one.long; from = mid.at(-1);
      const towards = mid.map(([x, y], i) => { const [p, q] = mid[Math.min(i + 1, mid.length - 1)], [u, v] = mid[Math.max(i - 1, 0)]; return Math.atan2(q - v, p - u); });
      one.time = way.reduce((all, at, i) => {
        if (!i) return [0];
        const step = at - way[i - 1], bend = Math.abs(Math.atan2(Math.sin(towards[i] - towards[i - 1]), Math.cos(towards[i] - towards[i - 1]))) / (step || 1);
        return [...all, all[i - 1] + step * (1 / 2800 + bend) ** .26 / (.4 + Math.sin(Math.PI * (at - step / 2) / long)) ** .7];
      }, []);
      one.time = one.time.map((v) => v / (one.time.at(-1) || 1));
    }
    for (const one of written) { one.from /= sum; one.long /= sum; } // now in shares of the whole signature
    for (const one of written) if (one.a) one.way = travelled(one.mid);
  };
  // The white signature ends calmly: over the last strokes the pen slows down to a third of its speed, it stops for a moment,
  // and then it sets the last dot. Gives how much is written after so many seconds, and how many it takes in all.
  const calm = (written) => {
    const LAST = .13, SLOWER = .65, BREATH = .3, DOT = .2; // the first two in shares of the signature and of the speed, then seconds
    const [stroke, dot] = written.slice(-2), to = stroke.from + stroke.long, from = to - LAST;
    const set = (from - LAST / SLOWER * Math.log(1 - SLOWER)) * PEN + BREATH;
    const reach = (t) => {
      if (t >= set) return dot.from + dot.long * clip((t - set) / DOT);
      return t / PEN < from ? t / PEN : Math.min(to, from + LAST / SLOWER * (1 - Math.exp(-SLOWER * (t / PEN - from) / LAST)));
    };
    return [reach, set + DOT];
  };
  const small = (svg, { hang, R0, YC, Z }) => make('g', { class: 'sign', transform: `${hang} translate(${R0} ${YC}) scale(${1 / Z}) translate(${-R0} ${-YC})` }, svg); // where it belongs on the page
  const inked = ({ path, a, mid }, name, into) => ({ name, dot: !a && into.matches('.sign') && mid[0], whole: make('path', { d: path, transform: name }, into), now: a && make('path', {}, into) });
  const reached = ({ from, long }, done) => clip((done - from) / long + 1e-6); // so that the last one is finished in spite of rounding
  const along = ({ way, time }, p) => { const i = Math.max(1, time.findIndex((v) => v >= p)); return way[i - 1] + (way[i] - way[i - 1]) * clip((p - time[i - 1]) / (time[i] - time[i - 1] || 1)); }; // how far the pen has come
  const outline = (one, p, back) => { // a stroke as far as the pen has come, or what it has left of it on its way back
    const { a, b, way } = one, to = along(one, p), done = way.filter((v) => v < to).length;
    const [u, v] = [a, b].map((side) => spot(side, way, to));
    return `${path(back ? [u, ...a.slice(done), ...b.slice(done).reverse(), v] : [...a.slice(0, done), u, v, ...b.slice(0, done).reverse()])}Z`;
  };
  const write = (one, { name, dot, whole, now }, p, light, back) => { // back: p is how much of it is gone
    const there = back ? 1 - p : p;
    hide(whole, there < (dot ? .01 : 1) || light <= 0);
    if (dot && whole.set !== there) { // a white dot grows from its middle while the pen is set down
      const [x, y] = dot;
      whole.setAttribute('transform', there < 1 ? `${name} translate(${x} ${y}) scale(${f2(.4 + .6 * there)}) translate(${-x} ${-y})` : name);
      whole.set = there;
    }
    if (whole.seen !== light && (light < 1 || whole.seen !== undefined)) whole.setAttribute('opacity', (whole.seen = light).toFixed(3));
    if (!now) return;
    hide(now, p <= 0 || p >= 1);
    if (!now.off) now.setAttribute('d', outline(one, p, back));
  };

  // ------------------------------------------------------------------------------------------------------------ how it moves
  function play({ W, H, large, hang, L0, R0, YC, Z, BL, FS, MX, YB, XB, BOT, lower, parts, strokes, tip, tail, dots, written, view, name }, run) {
    const { over, again, end, svg } = run;
    let going; // it has begun
    const DRAWN = .36, WRITE = [1.05, 3.1], HOLD = .84, AWAY = .4; // seconds; the first two in their own time, which runs faster; the last: how long before the drawing a page that was there begins to go
    const layers = Object.fromEntries(['under', 'lines', 'notes', 'ink'].map((key) => [key, make('g', {}, svg)]));

    const rnd = Math.random;
    const quint = (p) => 1 - (1 - p) ** 5, cubic = (p) => 1 - (1 - p) ** 3, both = (p) => p < .5 ? 16 * p ** 5 : 1 - (2 - 2 * p) ** 5 / 2;
    const soft = (p) => p < .5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2, spring = (p) => p >= 1 ? 1 : 1 - Math.exp(-6.2 * p) * Math.cos(7.5 * p);
    const inward = (x, y) => 1 - Math.min(1, Math.hypot((x - W / 2) / (W / 2), (y - H / 2) / (H / 2)) / 1.25); // 0 at the edge of the window, 1 in its middle
    const nearby = (x, y) => 1 - Math.min(1, Math.hypot(x - MX, y - FS) / (.886 * W)); // 1 in the middle of the signature

    const flicker = (from) => { const at = [from]; for (let i = Math.floor(rnd() * 3); i > 0; i--) { const on = .02 + rnd() * .05, off = .025 + rnd() * .07; at.push(at.at(-1) + on, at.at(-1) + on + off); } return at; };
    const lit = (at, t) => at.filter((v) => t >= v).length % 2 === 1;
    // Where a page was there before, it goes as lamps go out: off, on again once or twice, weaker each time, then off; in about the
    // order in which it came, from the edge to the middle. The signature is gone already: it was unwritten.
    const dying = (from) => { const at = [from]; for (let i = 1 + Math.floor(rnd() * 2); i > 0; i--) { const off = .02 + rnd() * .03, on = .02 + rnd() * .035; at.push(at.at(-1) + off, at.at(-1) + off + on); } return at; };
    const left = (at, t) => { const turns = at.filter((v) => t >= v).length; return turns % 2 ? 0 : .6 ** (turns / 2); };
    pace(written);
    const pen = strokes.map(({ from, long }) => [WRITE[0] + (WRITE[1] - WRITE[0]) * from, (WRITE[1] - WRITE[0]) * long]);

    // ---- when a part of the drawing begins, how long it takes, how it moves: from the edges to the middle, the signature with its notes
    const begin = (e, c) => {
      const words = e.words, x = inward(...c), [p, q] = e.points ?? [], upright = p && p[0] === q[0];
      switch (e.part) {
        case 'window': return words ? [.5, .3] : e.great ? [0, .7, both] : e.dash === '2 3' ? [.35 + .5 * x, .7] : [.12 + .4 * x, .8];
        case 'ruler': return words && !/^\d+$/.test(words) ? [.75 + .3 * x, .35] : [.22 + .75 * x, .2];
        case 'piece': return [.5 + .75 * x + (words ? .22 : e.dash ? .1 : 0), words ? .3 : .4, both];
        case 'cover': return words ? [.7 + .5 * x, .3] : e.bar ? [(upright ? .6 : .7) + .7 * x, .5] : [.5 + .3 * x, .5];
        case 'carry': return [1 + .6 * x + (words ? .15 : 0), words ? .4 : .35];
        case 'edge': return [1 + .5 * x + (words ? .2 : 0), words ? .45 : .5];
        case 'sign': return [1.05 + .3 * x + (words ? .2 : 0), .35];
        case 'point': return e.slant ? [1.1 + .3 * x, .22, (v) => v] : [words ? 1.45 : 1.3, .5];
        case 'big': return e.great ? [1.1, .6, both] : words && /^\d+$/.test(words) ? [pen[words - 1][0], .12] : [2.2 + .3 * x, .4];
        case 'ink': return words ? [2.7, .4] : [WRITE[0] + (WRITE[1] - WRITE[0]) * .85 * (p[0] - BL) / (W - BL), .55];
        case 'laid': {
          if (words && !/^[\d.]+$/.test(words)) return [1.5 + .1 * (e.y - BOT) / 11, .5];
          const i = words ? Math.round((e.y - 2.4 - BOT) / lower) : e.stroke, [from, long] = pen[i];
          if (words) return [from, e.at === 'end' ? .1 : Math.max(.15, long)];
          return upright ? [from + long * (p[0] - L0) / (3 * strokes[i].length), .3] : [from, Math.max(.1, long), (v) => v];
        }
        default: return [2.35, .3]; // the notes of the small wall
      }
    };
    const cut = (points, way, from, to) => { // the piece of a line between two shares of its length
      const [a, b] = [from * way.at(-1), to * way.at(-1)];
      return path([spot(points, way, a), ...points.filter((_, i) => way[i] > a && way[i] < b), spot(points, way, b)]);
    };
    const still = parts.filter((e) => e.part !== 'view' || e.words);
    // More than a thousand lines, and most of them move at once: all that look alike are one path, or every picture would cost the browser too much.
    const alike = new Map(), together = ({ layer, c, w }) => {
      const key = [layer, c, w].join();
      if (!alike.has(key)) alike.set(key, { d: '', node: make('path', { class: c, 'stroke-width': w }, layers[layer]) });
      return alike.get(key);
    };
    const put = (one, d) => { if (one.d !== d) one.node.setAttribute('d', one.d = d); }; // nothing is written that is there already
    for (const e of still) {
      const centre = e.words ? [e.x, e.y] : [0, 1].map((i) => (e.points[0][i] + e.points.at(-1)[i]) / 2), [from, long, ease = quint] = begin(e, centre), own = e.part === 'laid' || e.part === 'big';
      const filled = run.wait?.shown && e.part === 'ruler' && !e.words && !e.points[0][1] && e.points[1][1] < 10; // the ruler of the wait stands already
      Object.assign(e, { from: filled ? -1 : (from + (own ? 0 : .2 * rnd())) * DRAWN, long: Math.max(.07, long * DRAWN * (own ? 1 : .9 + .9 * rnd())), ease });
      e.middle = e.words ? centre : [0, 1].map((i) => e.points.reduce((a, p) => a + p[i], 0) / e.points.length);
    }

    // ---- the pieces and words of the page: a glimmer, at most three times, then each opens in one of four ways
    const real = [...document.querySelectorAll(REAL)].map((node) => {
      const box = node.getBoundingClientRect(), x = box.x + box.width / 2, y = box.y + scrollY + box.height / 2, long = .1 + .12 * rnd(); // on the page, as the drawing is, not in the window
      const own = still.filter((e) => e.part === 'piece' && !e.words && !e.dash && Math.abs(e.middle[0] - x) < box.width / 2 && Math.abs(e.middle[1] - y) < box.height / 2).map((e) => e.from + e.long);
      const at = flicker(own.length ? Math.max(...own) + .09 + .1 * rnd() : .5 + .4 * inward(x, y) + .2 * rnd()); // as soon as its own square is drawn, while others are still on their way
      return { node, file: node.matches('.piece:not(.album)') && node.querySelector('img'), at, long, x, y, way: box.height < 26 || box.width < 26 ? 2 : Math.floor(rnd() * 4), last: at.at(-1), end: at.at(-1) + long, off: again && dying(.26 * inward(x, y) + .12 * rnd() - AWAY) };
    });
    const come = (one, t) => {
      const { node, file, at, long, way, last, end: whole, off } = one, { style } = node;
      if (again && t < off.at(-1)) { style.opacity = left(off, t); return; }
      if (t >= whole) {
        if (one.open) return;
        style.opacity = 1; style.clipPath = '';
        if (!file || file.complete) { one.open = true; style.pointerEvents = 'auto'; } // no picture there yet: nothing to press
        return;
      }
      if (t < last) {
        style.opacity = lit(at, t) ? .45 : 0;
        return;
      }
      const p = cubic(clip((t - last) / long)), side = `${f2(50 * (1 - p))}%`;
      style.opacity = .45 + .55 * p;
      style.clipPath = way === 1 ? `inset(${side} -9px ${p > .98 ? '-9px' : side} -9px)` : way === 2 ? `inset(-9px ${f2(100 * (1 - p))}% -9px -9px)` : way === 3 ? `inset(-9px ${side} -9px ${side})` : '';
    };
    const closest = (x, y) => real.reduce((a, b) => Math.hypot(b.x - x, b.y - y) < Math.hypot(a.x - x, a.y - y) ? b : a);

    // ---- when each part goes
    for (const e of still) {
      const { middle } = e, near = nearby(...middle);
      [e.go, e.gone] = [1.11 + .52 * near ** 1.3 + .07 * rnd(), .2 + .14 * rnd()]; // it goes as it came, what is nearest to the signature last
      if (['big', 'ink', 'laid'].includes(e.part)) [e.go, e.gone] = [1.13 + .4 * middle[0] / W + .07 * rnd(), .24];
      if (e.part === 'view') [e.go, e.gone] = [1.32, .2];
      if (e.part === 'piece') { // the frame of a piece, as soon as it stands
        e.by = closest(...(e.words ? [e.x + 20, e.y - 30] : middle));
        [e.go, e.gone] = [Math.max(e.from + e.long, e.by.end) - .02 + .05 * rnd(), .16];
      }
      if (e.words) {
        // on a field of the ground, so that no line runs through a letter; not a rim around each letter, which Safari lays over the one before
        e.node = make('g', { transform: e.turn ? `rotate(${e.turn} ${e.x} ${e.y})` : '' }, layers.notes);
        e.field = make('rect', { x: f2(e.left - 2), y: f2(e.up ?? e.y - .7 * e.z - 2), width: f2(e.width + 4), height: f2((e.down ?? e.y + 2) - (e.up ?? e.y - .7 * e.z - 2)), rx: 2 }, e.node);
        e.text = make('text', { x: f2(e.x), y: f2(e.y), 'font-size': f2(e.z), 'text-anchor': e.at }, e.node);
        e.digits = /^\d*\.?\d+$/.test(e.words) ? (e.words.split('.')[1] ?? '').length : -1;
        e.go = Math.max(e.go, e.from + e.long + .08); // no note goes before it is written
        e.flicker = flicker(e.from); e.typed = e.at === 'start' && e.digits < 0 && rnd() < .7;
        continue;
      }
      if (e.dash || e.great) e.node = make('path', { class: e.c, 'stroke-width': e.w, 'stroke-dasharray': e.dash }, layers[e.layer]);
      else e.among = together(e);
      e.way = travelled(e.points);
      const [p, q] = [e.points[0], e.points.at(-1)], length = e.way.at(-1), to = ([x, y]) => e.frame ? 0 : clip(((x - p[0]) * (q[0] - p[0]) + (y - p[1]) * (q[1] - p[1])) / (length * length || 1));
      if (e.bar && e.part !== 'laid') { e.ease = spring; e.long = Math.max(.3, e.long * 1.5); }
      Object.assign(e, { half: to([W / 2, H / 2]), aim: to([MX, FS]), kind: Math.floor(rnd() * 3), turn: Math.floor(rnd() * 4), wave: (p[0] + p[1]) / 60 });
      if (e.great) [e.go, e.gone] = [e.part === 'big' ? 1.35 : p[0] === q[0] ? 1.38 : 1.49, .42]; // the great lines stay where they stand, and the one through the white signature is the last
    }
    // The slant through the h is one line, and stays until the white pen comes to it: from above it falls to the tip, where the pen
    // sets down at that moment and then takes it along, and from below it closes at the foot exactly when the stroke is written. It
    // goes by what the pen has written and not by the clock, so the two cannot part.
    const stem = strokes[12], FALL = .23, [high, low] = [0, -1].map((i) => stem.mid.at(i)[1]); // the second in shares of the signature
    for (const e of still) if (e.meets) [e.go, e.gone] = [0, 0];
    const closed = (done) => clip((done - stem.from + FALL) / (FALL + stem.long) + 1e-6);
    const falling = ({ span: [top, foot], points: [a, b], way }, done) => { // a word may lie on it: its parts go as if they were one
      const fall = clip((done - stem.from + FALL) / FALL), pen = (spot(stem.mid, stem.way, along(stem, reached(stem, done)))[1] - high) / (low - high);
      const upper = fall < 1 ? top + (tip[1] - top) * fall * fall * (2 - fall) : tip[1] + (tail[1] - tip[1]) * pen; // from rest, and still at full speed when it meets the pen
      const [from, to] = [upper, foot - (foot - tail[1]) * closed(done) ** 2].map((y) => clip((y - a[1]) / (b[1] - a[1])));
      return from < to ? cut([a, b], way, from, to) : '';
    };
    // A great line grows shorter from both ends, until it is gone in the middle of the white signature, or above or below it. It may
    // consist of several parts, which go as if they were one.
    const shorter = ({ points: [a, b], way }, p) => {
      const i = +(a[0] === b[0]), whole = [W, H][i], aim = [MX, FS][i], share = (v) => clip((v - a[i]) / (b[i] - a[i]));
      const [from, to] = [share(aim * p), share(whole - (whole - aim) * p)];
      return from < to ? cut([a, b], way, from, to) : '';
    };
    const CORNERS = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    const frame = ({ points: [a, , c], kind, turn }, p) => { // three ways to draw a frame, each from a little larger
      const more = 1 + .22 * (1 - p), x = (a[0] + c[0]) / 2, y = (a[1] + c[1]) / 2, w = (c[0] - a[0]) / 2 * more, h = (c[1] - a[1]) / 2 * more;
      if (kind === 0) return CORNERS.map(([i, j]) => `M${f2(x + i * w * (1 - p))} ${f2(y + j * h)}H${f2(x + i * w)}V${f2(y + j * h * (1 - p))}`).join('');
      if (kind === 1) return `M${f2(x - w * p)} ${f2(y - h)}H${f2(x + w * p)}M${f2(x - w * p)} ${f2(y + h)}H${f2(x + w * p)}M${f2(x - w)} ${f2(y - h * p)}V${f2(y + h * p)}M${f2(x + w)} ${f2(y - h * p)}V${f2(y + h * p)}`;
      const round = [0, 1, 2, 3, 4].map((i) => CORNERS[(i + turn) % 4]).map(([i, j]) => [x + i * w, y + j * h]);
      return cut(round, travelled(round), 0, p);
    };

    // ---- the signature: large in red, and small where it belongs
    const red = make('g', { class: 'ink' }, svg), white = small(svg, { hang, R0, YC, Z });
    if (!large) red.style.display = 'none';
    layers.ink.prepend(red);
    // The red one goes stroke by stroke, by chance; only every fifth blinks before that, once and not quite off, or all of it would tremble.
    const out = (i) => { const blinks = i % 5 === 2, at = [1.31 + (blinks ? .2 : .34) * rnd()]; if (blinks) at.push(at[0] + .04 + .02 * rnd(), at[0] + .1 + .04 * rnd()); return at; };
    const glow = ({ out: at }, t) => t >= at.at(-1) ? 1 - soft(clip((t - at.at(-1)) / .16)) : lit(at, t) ? .45 : 1;
    for (const [i, one] of written.entries()) {
      one.out = out(i);
      [one.red, one.white] = [red, white].map((into) => inked(one, name, into));
    }
    // The white one begins when the red one is written and still going, so that half of it is left to write when everything else has ended.
    const LAST = Math.max(Math.max(...still.map(({ go, gone }) => go + gone), ...real.map((one) => one.end), ...written.map((one) => one.out.at(-1) + .16)) - PEN / 2, DRAWN * WRITE[1]), [reach, signed] = calm(written), END = LAST + signed + .03;
    // ---- the small wall: at first it lies exactly on the page, then it shrinks along the right edge
    const tiny = view && make('g', {}, svg), wall = parts.filter((e) => e.part === 'view' && !e.words);
    if (view) {
      for (const e of wall) make('path', { class: e.c, 'stroke-width': e.w, 'vector-effect': 'non-scaling-stroke', d: path(e.points) }, tiny);
      tiny.name = make('g', { class: 'ink', 'stroke-width': 90, transform: view.name }, tiny);
      for (const { path: d } of [...strokes, ...dots]) make('path', { d }, tiny.name);
    }

    function render(t, clock) { // everything as it is at one moment; nothing is remembered but what is already on the screen
      const first = (t / DRAWN - WRITE[0]) / (WRITE[1] - WRITE[0]), last = reach(Math.max(0, t - LAST)); // how much is written in red and in white
      if (going) for (const one of real) come(one, t);
      for (const one of alike.values()) one.next = '';
      for (const e of still) {
        const x = clip((t - e.from) / e.long), p = e.ease(x), y = e.meets ? closed(last) : clip((t - e.go) / e.gone), q = both(y), none = t < e.from || y >= 1 || (!e.words && x <= 0);
        if (e.node) hide(e.node, none);
        if (none) continue;
        if (e.words) {
          const now = e.typed && x < 1 ? e.words.slice(0, Math.ceil(e.words.length * (1 - (1 - x) ** 2))) : e.digits >= 0 && p < 1 ? (e.words * p).toFixed(e.digits).padStart(e.words.length, '0').slice(-e.words.length) : e.words;
          if (e.now !== now) { e.text.textContent = e.now = now; if (e.typed) e.field.setAttribute('width', f2(e.width * now.length / e.words.length + 4)); }
          const light = (e.typed || e.digits >= 0 ? clip((t - e.from) / .06) : lit(e.flicker, t) ? clip(.4 + (t - e.flicker.at(-1)) / .12) : 0) * (1 - cubic(y));
          if (e.light !== light) e.node.setAttribute('opacity', (e.light = light).toFixed(3));
          continue;
        }
        if (e.dash) e.node.setAttribute('stroke-dashoffset', f2(-26 * clock)); // dashes never stand still
        const { half: m, aim } = e, live = e.bar ? 1 + .035 * Math.sin(clock * 13 - e.wave) * clip((t - e.from) / .4) : 1;
        const d = e.bar ? cut(e.points, e.way, 0, Math.max(.001, p * live * (1 - q)))
          : e.great && y > 0 ? shorter(e, soft(y))
          : e.meets && y > 0 ? falling(e, last)
          : e.frame && p < 1 ? frame(e, p)
          : q > 0 ? cut(e.points, e.way, aim * q, 1 - (1 - aim) * q)
          : p >= 1 ? e.whole ??= cut(e.points, e.way, 0, 1)
          : e.part === 'window' && m > 0 && m < 1 ? cut(e.points, e.way, 0, m * p) + cut(e.points, e.way, 1 - (1 - m) * p, 1)
          : cut(e.points, e.way, 0, p);
        if (e.among) e.among.next += d; else put(e, d);
      }
      for (const one of alike.values()) { hide(one.node, !one.next); if (one.next) put(one, one.next); }
      // The red signature is written, and flickers out with the rest, every stroke at its own tempo. Then the white one, in its own time.
      for (const one of written) { write(one, one.red, reached(one, first), glow(one, t)); write(one, one.white, reached(one, last), 1); }
      if (view) {
        const small = both(clip((t - .55) / .5)), k = Math.exp(Math.log(view.k) * small), top = view.y * (1 - k) / (1 - view.k), none = t < .55 || t >= 1.52;
        hide(tiny, none); hide(tiny.name, small < .6);
        if (!none) { tiny.setAttribute('transform', `translate(${R0 - R0 * k - view.x / view.k * k} ${top - view.y / view.k * k}) scale(${k / view.k})`); tiny.setAttribute('opacity', ((.3 + .7 * small ** 3) * (1 - cubic(clip((t - 1.34) / .18)))).toFixed(3)); }
      }
    }

    // ---- the clock, without a jump after a slow moment. Everything costs a browser the most when it does it for the first time, so
    // some moments run through unseen before it begins; and it begins when the pictures of the screen come evenly.
    const unseen = again ? [] : [.3, .7, 1, 1.4, 0];
    let t = again ? -AWAY : 0, clock = 0, before, tried = 0, step = 0, even = 0;
    const veil = (no) => { for (const node of [svg, ...real.map((one) => one.node)]) node.style.opacity = no ? .001 : ''; };
    // It builds up: the first lines come at a third of the speed, then faster and faster, until most of the red is there.
    const tempo = () => t < .05 ? 1 : Math.min(1, .3 + 1.27 * (t - .05));
    if (unseen.length) veil(true);
    going = again;
    render(t, 0);
    requestAnimationFrame(function next(now) {
      if (over.signal.aborted) return;
      const real = Math.max(0, now - (before ?? now)) / 1000, passed = Math.min(.04, real);
      before = now;
      if (!going) {
        try { if (unseen.length) render(unseen.shift(), 0); } catch { return end(); }
        even = Math.abs(real - step) < .004 ? even + 1 : 0; step = real; // whatever the pace of this screen is
        tried += real;
        if (unseen.length || !(even > 2 || tried > .5)) return requestAnimationFrame(next);
        going = true;
        clearTimeout(window.late); window.wait = null;
        veil(false);
        run.wait.leave();
      }
      clock += passed;
      const on = passed * tempo();
      if (t <= HOLD && t + on > HOLD) seen(); // the drawing is there: whoever leaves now does not get it again
      t += on;
      run.shown ||= t > 0;
      if (t >= END) { end(); dim(); return; }
      try { render(t, clock); } catch { return end(); }
      requestAnimationFrame(next);
    });
  }

  const first = !window.pen; // or the wall has loaded this file too, while the one of the head was still on its way
  window.pen = { hold };
  if (first && window.opening) open(window.opening);
})();
