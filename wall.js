// Every picture is a plain link to its large copy. This opens it in place instead.
const links = [...document.querySelectorAll('main a')];
const wall = links.filter((link) => !link.previousElementSibling); // the works, and the words that open albums
const dialog = document.querySelector('dialog');
const frame = dialog.querySelector('figure');
let large = frame.querySelector('img'); // a new one for every picture (hang)
const label = frame.querySelector('figcaption'); // a medal, or who took it
const [shut, back, on] = dialog.querySelectorAll('button');
const count = dialog.querySelector('p');
const said = dialog.querySelector('output'); // for screen readers
let now = 0; // the picture that is open, or was last

// A mouse acts when its button goes down, not when it comes up again: a tenth of a second sooner. Fingers and keys act as usual.
let last = { at: -400 }; // when and where it last opened or closed by the pointer
const again = ({ clientX: x, clientY: y }) => performance.now() - last.at < 400 && Math.hypot(x - last.x, y - last.y) < 24; // the rest of a double click
const note = ({ clientX: x, clientY: y, currentTarget: by }) => { last = { at: performance.now(), x, y, by }; };
let pressed = false; // the last press has done its work already, so the click that belongs to it has none
function onPress(target, act) {
  target.addEventListener('pointerdown', (event) => {
    if (event.pointerType !== 'mouse' || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    pressed = true;
    if (!again(event)) act(event);
  });
  target.addEventListener('click', (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (!event.detail || !again(event)) act(event); // a key has no detail
  });
}
addEventListener('pointerdown', () => { pressed = false; }, true);
addEventListener('mousedown', (event) => { if (pressed) event.preventDefault(); }, true); // it would take the focus away again
addEventListener('click', (event) => {
  if (!pressed || !event.detail) return; // a key and voice control click without a press
  pressed = false;
  event.preventDefault();
  event.stopPropagation();
}, true);

const copies = [];
function load(n) {
  if (copies[n]) return copies[n];
  const copy = copies[n] = Object.assign(new Image(), { src: links[n].href });
  // Unpacked too, so that nothing waits at the click: Safari shows nothing before that. A failed one is tried again.
  copy.decode().then(() => { copy.unpacked = true; }, () => { delete copies[n]; });
  return copy;
}

// Every picture gets an element of its own, and none stays behind when the wall is back: in one that is used again
// the picture before could be seen for a moment.
function hang(src, alt = '') {
  const one = Object.assign(new Image(), { alt, decoding: 'sync' }); // painted together with the page around it, not a moment later
  one.addEventListener('error', () => one.removeAttribute('src')); // no sign of a broken picture
  if (src) one.src = src;
  large.replaceWith(one);
  return large = one;
}

// Back to the wall, at the piece or at the word. At once, so that a fast key after it counts from there.
function leave() {
  dialog.close();
  hang();
  carry();
  links[now].parentElement.firstElementChild.focus();
}

function show(n) {
  if (!links[n]) return;
  now = n;
  const small = links[n].querySelector('img'), copy = load(n);
  const [width, height] = ['width', 'height'].map((side) => small.getAttribute(side));
  frame.style.setProperty('--shape', width / height);
  frame.style.setProperty('--file', `${width}px`);
  const album = [...links[n].parentElement.children], place = album.indexOf(links[n]) + 1;
  count.textContent = album.length > 1 ? album.length : '';
  label.textContent = links[n].dataset.label ?? '';
  said.value = [small.alt, label.textContent, album.length > 1 && `${place} of ${album.length}`].filter(Boolean).join(', ');
  // The arrows stay inside an album. One that has nowhere to go is not there.
  const focused = document.activeElement;
  back.hidden = !links[n].previousElementSibling;
  on.hidden = !links[n].nextElementSibling;
  if (focused.hidden) shut.focus();
  const one = hang((copy.unpacked ? copy : small).src, small.alt); // the small copy stands in until the large one is there, and before that an empty place
  if (!copy.unpacked) copy.decode().then(() => { if (large === one) one.src = copy.src; }, () => {});
  if (links[n + 1]) load(n + 1);
  if (dialog.open && dot.isConnected) feel(document.elementFromPoint(x, y)); // the mouse may lie still
}

links.forEach((link, n) => {
  link.addEventListener('pointerenter', () => load(n)); // so that it is there at the click
  onPress(link, (event) => {
    show(n);
    dialog.showModal();
    carry();
    note(event);
  });
});

// Large: the arrows go on through an album, and so does a click anywhere inside the white, also beside a smaller picture.
// Every other click goes back to the wall. Arrow keys and swipes go on through everything.
// The picture and the space around it, but for the edges: there a press turns an album.
function within(target, x, y) {
  const air = shut.offsetWidth, low = .1 * Math.min(innerWidth, innerHeight); // --low: the highest pictures reach up to it
  return target !== shut && target !== count && (frame.contains(target) || (x > air && y > low && x < innerWidth - air && y < innerHeight - low));
}
onPress(dialog, (event) => {
  const { target, clientX: x, clientY: y } = event, inside = within(target, x, y);
  const level = Math.abs(y - innerHeight / 2) < shut.offsetWidth / 2, inAlbum = !(back.hidden && on.hidden);
  if (target === back) show(now - 1);
  else if (target === on || (inside && !on.hidden)) show(now + 1);
  else if (inAlbum && level && !inside && target !== shut && target !== count) return; // where an arrow was a moment ago
  else { leave(); note(event); }
});
dialog.addEventListener('cancel', leave); // Escape, or back on Android
let start; // one finger turns; two fingers, or a page zoomed in, do not
dialog.addEventListener('touchstart', ({ touches }) => {
  start = touches.length === 1 && visualViewport.scale < 1.01 ? touches[0] : null;
}, { passive: true });
dialog.addEventListener('touchend', (event) => {
  if (!start) return;
  const [end] = event.changedTouches, way = end.clientX - start.clientX;
  if (Math.abs(way) < 40 || Math.abs(way) < Math.abs(end.clientY - start.clientY)) return;
  if (event.cancelable) event.preventDefault(); // no click after it
  show(now - Math.sign(way));
});

// The site opens in white (index.html). "Dark mode" turns it black, and this browser remembers that; "light mode" turns it back.
const page = document.documentElement;
onPress(document.querySelector('footer button'), (event) => {
  note(event); // a double click counts once
  page.classList.add('turns'); // the words change with the ground, not after it
  const light = page.classList.toggle('light');
  page.offsetWidth; // now they have
  page.classList.remove('turns');
  try { if (light) localStorage.removeItem('light'); else localStorage.light = 0; } catch {} // some browsers forbid it
});

// The name stays spread around its U and V as long as it is pressed, wherever the pointer goes meanwhile. A mouse spreads it by pointing at it too.
const name = document.querySelector('footer div > span');
name.addEventListener('pointerdown', (event) => {
  if (event.button || event.ctrlKey) return;
  name.setPointerCapture(event.pointerId);
  name.classList.add('apart');
});
name.addEventListener('lostpointercapture', () => name.classList.remove('apart')); // let go, or taken away by the system

// A click on the address copies it, and says so beside it. Where a browser forbids that, a letter to it opens instead.
const mail = document.querySelector('footer a'), told = document.querySelector('footer output');
if (navigator.clipboard) mail.setAttribute('aria-description', 'Copies the address'); // for screen readers: it looks like a link
let silence;
mail.addEventListener('click', async (event) => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  if (event.detail > 1 || event.detail && last.by === dialog && again(event)) return; // the rest of a double click, here or on a piece
  try { await navigator.clipboard.writeText(mail.href.replace('mailto:', '')); } catch { location.href = mail.href; return; }
  told.value = 'Copied :)';
  clearTimeout(silence);
  silence = setTimeout(() => { told.value = ''; }, 1500);
});

// Whoever holds the signature, with the pointer, or with Enter or the space bar, sees it unwritten, and then the opening
// (opening.js, loaded as soon as somebody comes near). Not where the opening never plays.
const sign = document.querySelector('h1 img'), calm = matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)');
if (window.begin) {
  let pen, held;
  const offer = () => { // a button only while it does something
    held?.abort();
    if (calm.matches) for (const name of ['tabindex', 'role', 'aria-description']) sign.removeAttribute(name);
    else for (const [name, value] of [['tabindex', 0], ['role', 'button'], ['aria-description', 'Hold to see the opening again']]) sign.setAttribute(name, value);
  };
  // The name with "?" is one of its own, so that no older copy answers which the browser had kept from before an update.
  const near = () => pen = calm.matches ? null : pen || (window.pen ? Promise.resolve() : new Promise((ready, fail) => {
    document.head.append(Object.assign(document.createElement('script'), { src: 'opening.js?hold', onload: () => window.pen ? ready() : fail(), onerror: fail }));
  })).catch(() => { pen = null; });
  const hold = async (by) => {
    if (page.classList.contains('opening')) return; // it is being written already
    held?.abort(); // one hand at a time
    const now = held = new AbortController(), { signal } = now, end = () => now.abort();
    for (const event of ['pointerup', 'pointercancel', 'keyup']) addEventListener(event, (one) => { if (one.key === by.key && one.pointerId === by.pointerId) end(); }, { signal }); // the same finger, the same key
    for (const event of ['blur', 'resize']) addEventListener(event, end, { signal });
    sign.addEventListener('blur', end, { signal }); // somebody goes on to a piece
    await near();
    if (!signal.aborted) await window.pen?.hold(signal).catch(() => {});
    end();
    vanish();
  };
  offer();
  calm.addEventListener('change', offer);
  sign.draggable = false;
  sign.addEventListener('pointerenter', near);
  sign.addEventListener('focus', near);
  sign.addEventListener('pointerdown', (event) => { if (!calm.matches && event.isPrimary && !event.button && !event.ctrlKey) hold(event); });
  sign.addEventListener('click', (event) => { if (!calm.matches && !event.detail) hold(event); }); // from a voice or a screen reader, which cannot hold
  sign.addEventListener('keydown', (event) => {
    if (calm.matches || !/^(Enter| )$/.test(event.key) || event.metaKey || event.ctrlKey || event.altKey) return;
    event.preventDefault(); // the space bar would turn the page
    if (!event.repeat) hold(event);
  });
  // what a system does with a picture that is held: a menu, a selection
  for (const event of ['contextmenu', 'selectstart']) sign.addEventListener(event, (one) => { if (held && !held.signal.aborted) one.preventDefault(); });
}

// The dot that stands for the pointer of a mouse. It is moved in the event itself, not a frame later, and it is larger over what
// can be pressed. An open piece lies above everything else, so the dot goes into it. While the opening plays, and is not covered by
// a piece, there is no pointer at all ("away"); when it is over the dot grows back where the mouse is, or where it moves first.
const dot = Object.assign(document.createElement('i'), { className: 'dot' });
let x = 0, y = 0;
const feel = (what) => dot.classList.toggle('can', !!what?.closest?.('a, button, [role="button"], footer div > span, dialog img')
  || (dialog.open && !on.hidden && within(what, x, y)));
function carry() {
  const away = page.classList.contains('opening') && !dialog.open, home = dialog.open ? dialog : page;
  if (away) page.classList.add('away');
  if (!page.classList.contains('pointed')) return;
  if (dot.parentNode !== home) home.append(dot);
  feel(document.elementFromPoint(x, y)); // something else lies under it now
  if (away || !page.classList.contains('away')) return;
  dot.offsetWidth; // it is nothing yet, and grows from there
  page.classList.remove('away');
}
function vanish() { // when an opening has begun
  if (!page.classList.contains('opening')) return;
  carry();
  window.opening.signal.addEventListener('abort', carry, { once: true });
}
vanish();
addEventListener('pointerover', ({ target }) => feel(target));
addEventListener('pointermove', ({ target, pointerType, clientX, clientY }) => {
  page.classList.remove('still');
  if (pointerType !== 'mouse') return lose();
  [x, y] = [clientX, clientY].map((at) => Math.round(at * devicePixelRatio) / devicePixelRatio); // whole pixels: sharp
  dot.style.transform = `translate(${x}px, ${y}px)`;
  if (dialog.open) feel(target); // the edges of its white are no elements
  if (page.classList.contains('pointed')) return;
  page.classList.add('pointed');
  carry();
}, { passive: true });
function lose() {
  if (!page.classList.contains('opening')) page.classList.remove('away'); // a pen has the pointer of the system
  page.classList.remove('pointed');
  dot.remove();
}
page.addEventListener('pointerleave', lose); // out of the window
addEventListener('dragstart', lose); // Safari sends no more moves while a word or a picture is dragged

// The other pieces step back from the one that one is on, but only for who moves with the keyboard.
const mouse = (used) => page.classList.toggle('mouse', used);
addEventListener('pointerdown', ({ pointerType }) => { mouse(true); page.classList.remove('still'); if (pointerType !== 'mouse') lose(); });
addEventListener('keydown', (event) => {
  if (event.repeat && event.key === 'Enter') return event.preventDefault(); // held down, it counts once
  const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
  if (/^(Tab|Enter)$/.test(event.key) || (step && !dialog.open)) {
    mouse(false);
    page.classList.add('still'); // until the pointer moves again
  }
  if (!step || event.metaKey || event.ctrlKey || event.altKey) return;
  event.preventDefault();
  if (dialog.open) return show(now + step);
  (wall[wall.indexOf(document.activeElement) + step] ?? wall[0]).focus();
});
