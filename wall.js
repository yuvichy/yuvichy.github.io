// Every picture is a plain link to its large copy. This opens it in place instead.
const links = [...document.querySelectorAll('main a')];
const wall = links.filter((link) => !link.previousElementSibling); // the works, and the words that open albums
const dialog = document.querySelector('dialog');
const large = dialog.querySelector('img');
let now = 0; // the picture that is open, or was last
let since = 0; // when it was opened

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
    show(n);
    dialog.showModal();
    since = performance.now();
  });
});

// Large: a click goes on through an album, then back to the wall. Arrow keys and swipes go on through everything.
dialog.addEventListener('click', (event) => {
  if (performance.now() - since < 400) return; // the second half of a double click on the wall
  if (event.target === large && links[now].nextElementSibling) show(now + 1); else dialog.close();
});
dialog.addEventListener('close', () => links[now].parentElement.firstElementChild.focus()); // at the piece, or at the word
let startX = NaN; // one finger turns; two fingers, or a page zoomed in, do not
dialog.addEventListener('touchstart', ({ touches }) => {
  startX = touches.length === 1 && visualViewport.scale < 1.01 ? touches[0].clientX : NaN;
}, { passive: true });
dialog.addEventListener('touchend', (event) => {
  const way = event.changedTouches[0].clientX - startX;
  if (Math.abs(way) > 40) { event.preventDefault(); show(now - Math.sign(way)); }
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
