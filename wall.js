// Every picture is a plain link to its large copy. This opens it in place instead.
const links = [...document.querySelectorAll('main a')];
const wall = links.filter((link) => !link.previousElementSibling); // the works, and the words that open albums
const dialog = document.querySelector('dialog');
const frame = dialog.querySelector('figure');
const large = frame.querySelector('img');
const [shut, back, on] = dialog.querySelectorAll('button');
const said = dialog.querySelector('output'); // for screen readers
let now = 0; // the picture that is open, or was last
let since = -400; // when it last opened or closed by a click
const twice = (event) => event.detail && performance.now() - since < 400; // the rest of a double click, or of fast ones

const copies = [];
const ready = (image) => image.complete && image.naturalWidth > 0;
function load(n) {
  if (copies[n]) return copies[n];
  const copy = copies[n] = Object.assign(new Image(), { src: links[n].href });
  copy.decode().catch(() => { delete copies[n]; }); // unpacked too, so that nothing waits at the click; a failed one is tried again
  return copy;
}

// As when a camera turns from the wall to one piece: the piece comes into focus while the wall goes out of it. What is out
// of focus shows its colours apart, as in a simple lens. So both move as three layers, one for the red, green and blue light;
// only place, blur and opacity change, which the graphics chip does by itself.
const behind = dialog.querySelector('.behind');
let moves = []; // of the piece
function arrive() {
  const time = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 480;
  const pull = (layer, i, side, soft, away) => {
    const off = { transform: `translateX(${(i - 1) * side}px)`, filter: `blur(${i === 1 ? .75 * soft : soft}px)` };
    const sharp = { transform: 'none', filter: 'blur(0)' };
    return layer.animate(away ? [sharp, off] : [off, sharp], { duration: time, easing: 'cubic-bezier(.16, .8, .24, 1)', fill: 'forwards' });
  };
  const square = document.querySelector('.album a').offsetWidth; // the blur of the wall grows with its pieces
  const walls = [0, 1, 2].map(() => document.querySelector('main').cloneNode(true));
  behind.style.top = `${wall[0].parentElement.getBoundingClientRect().top}px`;
  behind.replaceChildren(...walls);
  walls.forEach((layer, i) => pull(layer, i, .2 * square, .26 * square, true));
  behind.animate({ opacity: [1, .7] }, { duration: time, fill: 'forwards' });
  frame.className = 'soft';
  moves = [...frame.querySelectorAll('i')].map((layer, i) => pull(layer, i, .013 * frame.offsetWidth, 22));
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
  behind.replaceChildren();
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
  link.addEventListener('click', (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    if (twice(event)) return;
    show(n);
    dialog.showModal();
    arrive();
    since = performance.now();
  });
});

// Large: the arrows go on through an album, and so does a click anywhere inside the white, also beside a smaller picture.
// Every other click goes back to the wall. Arrow keys and swipes go on through everything.
dialog.addEventListener('click', (event) => {
  if (twice(event)) return;
  const { target, clientX: x, clientY: y } = event, air = shut.offsetWidth;
  const level = Math.abs(y - innerHeight / 2) < air / 2, inAlbum = !(back.hidden && on.hidden);
  const inside = x > air && y > air && x < innerWidth - air && y < innerHeight - air;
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
  const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
  if (/^(Tab|Enter)$/.test(event.key) || (step && !dialog.open)) mouse(false);
  if (!step || event.metaKey || event.ctrlKey || event.altKey) return;
  event.preventDefault();
  if (dialog.open) return show(now + step);
  (wall[wall.indexOf(document.activeElement) + step] ?? wall[0]).focus();
});
