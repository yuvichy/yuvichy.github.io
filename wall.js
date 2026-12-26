// Every picture is a plain link to its large copy. This opens it in place instead.
const links = [...document.querySelectorAll('main a')];
const wall = links.filter((link) => !link.previousElementSibling); // the works, and the words that open albums
const dialog = document.querySelector('dialog');
const frame = dialog.querySelector('figure');
const large = frame.querySelector('img');
const [shut, back, on] = dialog.querySelectorAll('button');
const said = dialog.querySelector('output'); // for screen readers
let now = 0; // the picture that is open, or was last

// A mouse acts when its button goes down, not when it comes up again: a tenth of a second sooner. Fingers and keys act as usual.
let since = -400; // when it last opened or closed by the pointer
let pressed = false; // the button went down and has done its work, so the click that follows has none
function onPress(target, act) {
  target.addEventListener('pointerdown', (event) => {
    if (event.pointerType !== 'mouse' || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    pressed = true;
    if (performance.now() - since > 400) act(event); // else the rest of a double click
  });
  target.addEventListener('click', (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (!event.detail || performance.now() - since > 400) act(event); // a key has no detail
  });
}
addEventListener('mousedown', (event) => { if (pressed) event.preventDefault(); }, true); // it would take the focus away again
addEventListener('click', (event) => {
  if (!pressed) return;
  pressed = false;
  event.preventDefault();
  event.stopPropagation();
}, true);

const copies = [];
const ready = (image) => image.complete && image.naturalWidth > 0;
function load(n) {
  if (copies[n]) return copies[n];
  const copy = copies[n] = Object.assign(new Image(), { src: links[n].href });
  copy.decode().catch(() => { delete copies[n]; }); // unpacked too, so that nothing waits at the click; a failed one is tried again
  return copy;
}

// A piece comes up out of focus and gets sharp, as through a simple lens: what is out of focus shows its colours apart. So it
// moves in three layers, one for its red, green and blue light; only place, size and blur change, which the graphics chip
// does by itself. A lens that searches goes a little past the point and comes back.
const course = [[1, 0], [.56, .16], [.25, .32], [.06, .48], [0, .58], [-.075, .76], [0, 1]]; // how far out of focus, and when
let moves = [];
function arrive() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const size = Math.sqrt(frame.offsetWidth * frame.offsetHeight);
  frame.className = 'soft';
  moves = [...frame.querySelectorAll('i')].map((layer, i) => layer.animate(course.map(([far, offset]) => ({
    offset,
    transform: `translateX(${(i - 1) * .03 * size * (far > 0 ? far ** 1.6 : far)}px) scale(${1 + .045 * far})`,
    filter: `blur(${(i === 1 ? .0375 : .05) * size * Math.abs(far)}px)`,
  })), { duration: 180 }));
  moves[0].onfinish = sharpen;
}
function sharpen() {
  frame.className = '';
  moves.forEach((move) => move.cancel());
  moves = [];
}

// Back to the wall, at the piece or at the word. At once, so that a fast key after it counts from there.
function leave() {
  sharpen();
  dialog.close();
  links[now].parentElement.firstElementChild.focus();
}

function hang(image) {
  large.src = image.src;
  frame.style.setProperty('--picture', `url("${image.src}")`);
}

function show(n) {
  if (!links[n]) return;
  sharpen();
  now = n;
  const small = links[n].querySelector('img'), copy = load(n);
  const [width, height] = ['width', 'height'].map((side) => small.getAttribute(side));
  frame.style.setProperty('--shape', width / height);
  frame.style.setProperty('--file', `${width}px`);
  large.alt = small.alt;
  const album = [...links[n].parentElement.children];
  said.value = album.length > 1 ? `${small.alt}, ${album.indexOf(links[n]) + 1} of ${album.length}` : small.alt;
  // The arrows stay inside an album. One that has nowhere to go is not there.
  const focused = document.activeElement;
  back.hidden = !links[n].previousElementSibling;
  on.hidden = !links[n].nextElementSibling;
  if (focused.hidden) shut.focus();
  if (!ready(copy) && !ready(small)) large.removeAttribute('src'); // an empty place, never the picture before
  hang(ready(copy) ? copy : small); // the small copy stands in until the large one is there
  if (!ready(copy)) copy.decode().then(() => { if (now === n) hang(copy); }, () => {});
  if (links[n + 1]) load(n + 1);
}

links.forEach((link, n) => {
  link.addEventListener('pointerenter', () => load(n)); // so that it is there at the click
  onPress(link, () => {
    show(n);
    dialog.showModal();
    arrive();
    since = performance.now();
  });
});

// Large: the arrows go on through an album, and so does a click anywhere inside the white, also beside a smaller picture.
// Every other click goes back to the wall. Arrow keys and swipes go on through everything.
onPress(dialog, ({ target, clientX: x, clientY: y }) => {
  const air = shut.offsetWidth;
  const level = Math.abs(y - innerHeight / 2) < air / 2, inAlbum = !(back.hidden && on.hidden);
  const inside = frame.contains(target) || (x > air && y > air && x < innerWidth - air && y < innerHeight - air);
  if (target === back) show(now - 1);
  else if (target === on || (target !== shut && inside && !on.hidden)) show(now + 1);
  else if (inAlbum && level && !inside) return; // where an arrow was a moment ago
  else { leave(); since = performance.now(); }
});
dialog.addEventListener('cancel', leave); // Escape, or back on Android
large.addEventListener('error', () => large.removeAttribute('src')); // no sign of a broken picture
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

// The piece one is on turns lighter, but only for who moves with the keyboard.
const mouse = (used) => document.documentElement.classList.toggle('mouse', used);
addEventListener('pointerdown', () => mouse(true));
addEventListener('keydown', (event) => {
  pressed = false; // also when the button came up outside the window
  const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
  if (/^(Tab|Enter)$/.test(event.key) || (step && !dialog.open)) mouse(false);
  if (!step || event.metaKey || event.ctrlKey || event.altKey) return;
  event.preventDefault();
  if (dialog.open) return show(now + step);
  (wall[wall.indexOf(document.activeElement) + step] ?? wall[0]).focus();
});
