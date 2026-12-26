// Every picture is a plain link to its large copy. This opens it in place instead.
const links = [...document.querySelectorAll('main a')];
const wall = links.filter((link) => !link.previousElementSibling); // the works, and the words that open albums
const dialog = document.querySelector('dialog');
const large = dialog.querySelector('img');
const [shut, back, on] = dialog.querySelectorAll('button');
let now = 0; // the picture that is open, or was last
let since = 0; // when it last opened or closed by a click
const twice = (event) => event.detail && performance.now() - since < 400; // the rest of a double click, or of fast ones

const copies = [];
const ready = (image) => image.complete && image.naturalWidth > 0;
const load = (n) => copies[n] ??= Object.assign(new Image(), {
  src: links[n].href,
  onerror() { delete copies[n]; }, // the next visit tries again
});

function show(n) {
  if (!links[n]) return;
  now = n;
  const small = links[n].querySelector('img'), copy = load(n);
  const [width, height] = ['width', 'height'].map((side) => small.getAttribute(side));
  large.style.setProperty('--shape', width / height);
  large.style.setProperty('--file', `${width}px`);
  large.alt = small.alt;
  // The arrows stay inside an album. One that has nowhere to go is not there.
  back.hidden = !links[n].previousElementSibling;
  on.hidden = !links[n].nextElementSibling;
  if (document.activeElement?.hidden) shut.focus();
  if (!ready(copy) && !ready(small)) large.removeAttribute('src'); // an empty place, never the picture before
  large.src = ready(copy) ? copy.src : small.src; // the small copy stands in until the large one is there
  if (!ready(copy)) copy.decode().then(() => { if (now === n) large.src = copy.src; }, () => {});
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
    since = performance.now();
  });
});

// Large: the arrows go on through an album, and so does a click anywhere inside the white, also beside a smaller picture.
// Every other click goes back to the wall. Arrow keys and swipes go on through everything.
dialog.addEventListener('click', (event) => {
  if (twice(event)) return;
  const { target, clientX: x, clientY: y } = event, air = shut.offsetWidth;
  const inside = x > air && y > air && x < innerWidth - air && y < innerHeight - air;
  if (target === back) show(now - 1);
  else if (target === on || (target !== shut && inside && !on.hidden)) show(now + 1);
  else { dialog.close(); since = performance.now(); }
});
dialog.addEventListener('close', () => links[now].parentElement.firstElementChild.focus()); // at the piece, or at the word
let start; // one finger turns; two fingers, or a page zoomed in, do not
dialog.addEventListener('touchstart', ({ touches }) => {
  start = touches.length === 1 && visualViewport.scale < 1.01 ? touches[0] : null;
}, { passive: true });
dialog.addEventListener('touchend', (event) => {
  if (!start) return;
  const [end] = event.changedTouches, way = end.clientX - start.clientX;
  if (Math.abs(way) > 40 && Math.abs(way) > Math.abs(end.clientY - start.clientY)) { event.preventDefault(); show(now - Math.sign(way)); }
});

// The piece one is on turns lighter, but only for who moves with the keyboard.
const mouse = (used) => document.documentElement.classList.toggle('mouse', used);
addEventListener('pointerdown', () => mouse(true));
addEventListener('keydown', (event) => {
  if (/^(Tab|Enter|Arrow)/.test(event.key)) mouse(false);
  const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
  if (!step || event.metaKey || event.ctrlKey || event.altKey) return;
  event.preventDefault();
  if (dialog.open) return show(now + step);
  (wall[wall.indexOf(document.activeElement) + step] ?? wall[0]).focus();
});
