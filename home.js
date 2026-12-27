// Pogo Arena home page: rider and power-up pickers, screenshot slider, headlines punching in. No libraries.
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
document.documentElement.classList.add('js');

// One picker for both sections: a strip of buttons, back and next, arrow keys.
function picker(box, items, face, show) {
  const strip = $('.strip', box);
  strip.innerHTML = items.map(x => `<button type="button" aria-label="${x.name}">${face(x)}</button>`).join('');
  const all = $$('button', strip); let at = 0;
  const pick = (i, quiet) => {
    at = (i + items.length) % items.length;
    all.forEach((b, n) => b.setAttribute('aria-pressed', n === at));
    const b = all[at];
    strip.scrollTo({ left: b.offsetLeft + b.offsetWidth / 2 - strip.clientWidth / 2, behavior: still || quiet ? 'auto' : 'smooth' });
    $('.say h3', box).textContent = items[at].name;
    $('.say p', box).textContent = items[at].line;
    show(items[at], quiet);
  };
  all.forEach((b, i) => b.onclick = () => pick(i));
  $('.nav.back', box).onclick = () => pick(at - 1);
  $('.nav.on', box).onclick = () => pick(at + 1);
  strip.addEventListener('keydown', e => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (step) { e.preventDefault(); pick(at + step); all[at].focus({ preventScroll: true }); }
  });
  pick(5, true);   // start in the middle, with neighbours on both sides
  addEventListener('resize', () => { const b = all[at]; strip.scrollLeft = b.offsetLeft + b.offsetWidth / 2 - strip.clientWidth / 2; });
  return step => pick(at + step);
}

// Riders. Each move is a see-through animated picture, fetched only when that rider is picked.
const riders = [
  [2, 'Crabby Cora', 'Common', 'Wears a live crab and a scowl. Only the crab is scary.'],
  [45, 'Ninja Nibbles', 'Epic', 'The least stealthy ninja around. You can hear her ears flapping.'],
  [26, 'Froggy Frankie', 'Rare', 'Treats every match like an Olympic leap-frog final.'],
  [60, 'Penguin Pebble', 'Legendary', 'Waddles on land. Pure grace in mid-air.'],
  [8, 'Television Toby', 'Common', 'Live from his own head. Expect technical difficulties.'],
  [46, 'Dragon Drew', 'Legendary', 'Roars a tiny dragon roar after every basic jump.'],
  [35, 'Frostbyte Flynn', 'Epic', 'All attitude, and no regard for landing zones.'],
  [11, 'Pumpkin Patch', 'Rare', 'Tries an evil laugh mid-jump. Chokes on the dust.'],
  [56, 'Bunny Bonnie', 'Legendary', 'Twitches her nose, then stomps your score.'],
  [5, 'Paperbag Pip', 'Common', "Proof you don't need a face to be a menace."],
  [38, 'Cosmic Casey', 'Epic', 'Nobody knows who is under the helmet.'],
  [23, 'King Kieran', 'Rare', 'Would like everyone to bow. Everyone is mid-air.'],
].map(([id, name, tier, line]) => ({ id, name, tier, line }));
const mover = $('.mover'), spot = $('.spot'), ridersBox = $('.riders'), moves = {};
let turn = 0, seen = false, shown = riders[5], url;
$('.burst').innerHTML = Array.from({ length: 12 }, (_, i) => {
  const a = i / 12 * 6.283 + 0.2, d = 190 + i % 3 * 45;
  return `<i style="--w:${14 + i % 4 * 7}px;--x:${Math.round(Math.cos(a) * d)}px;--y:${Math.round(Math.sin(a) * d)}px"></i>`;
}).join('');
async function perform(r) {
  const mine = ++turn, file = `img/moves/${r.id}.webp`;
  mover.src = `img/moves/${r.id}-still.webp`;
  if (still || !seen) return;
  // A new address each time makes the move start from its first frame.
  let next = `${file}?${mine}`;
  if (location.protocol !== 'file:') {
    try { const b = await (moves[r.id] ??= fetch(file).then(x => { if (!x.ok) throw x.status; return x.blob(); })); next = URL.createObjectURL(b); }
    catch { delete moves[r.id]; return; }
  }
  const pre = new Image(); pre.src = next;
  try { await pre.decode(); } catch { return; }
  if (mine !== turn) return;
  mover.src = next;
  if (url) URL.revokeObjectURL(url);
  url = next.startsWith('blob:') ? next : null;
}
const step = picker(ridersBox, riders, r => `<img src="img/face/${r.id}.webp" alt="" loading="lazy">`, (r, quiet) => {
  shown = r; ridersBox.dataset.tier = r.tier; $('.say b', ridersBox).textContent = r.tier; mover.alt = r.name;
  if (!quiet) { spot.classList.remove('swap'); void spot.offsetWidth; spot.classList.add('swap'); }
  perform(r);
});
new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); seen = true; perform(shown); } }, { rootMargin: '300px' }).observe(spot);
let from = null;
spot.addEventListener('pointerdown', e => { from = e.clientX; });
spot.addEventListener('pointerup', e => { const d = e.clientX - from; if (from !== null && Math.abs(d) > 40) step(d < 0 ? 1 : -1); from = null; });
mover.draggable = false;

// All 60 rider cards in one belt, written twice so the loop has no seam.
new IntersectionObserver((e, o) => {
  if (!e.some(x => x.isIntersecting)) return;
  o.disconnect();
  const row = Array.from({ length: 60 }, (_, i) => `<img src="img/riders/${i + 1}.webp" width="260" height="390" alt="">`).join('');
  $('.marquee').innerHTML = `<div class="belt">${row}${still ? '' : row}</div>`;
}, { rootMargin: '400px' }).observe($('.marquee'));

// Power-ups: real footage of each one.
const powers = [
  ['freeze', 'Freeze', 'Stop a rival cold.'], ['mortar', 'Mortar', 'Lob a bomb a few squares ahead.'], ['magnet', 'Magnet', 'Pull nearby squares to your colour.'],
  ['lightning', 'Lightning', 'Zap and stun your rivals.'], ['shield', 'Shield', 'Block the next hit.'], ['slam', 'Slam', 'Land hard and knock rivals back.'],
  ['ghost', 'Ghost', 'Hop straight through other riders.'], ['trap', 'Trap', 'Drop a mine where you land.'], ['splash', 'Splash', 'Claim every square around you.'],
  ['time', 'Time', 'Add seconds to the clock.'],
].map(([id, name, line]) => ({ id, name, line }));
const screen = $('.powers .phone video'); let onScreen = false;
if (still) screen.controls = true;
picker($('.powers'), powers, p => `<img src="img/powers/${p.id}.webp" alt="" loading="lazy">`, p => {
  screen.poster = `video/powers/${p.id}.webp`; screen.src = `video/powers/${p.id}.mp4`; screen.setAttribute('aria-label', `${p.name} in a match`);
  if (onScreen && !still) screen.play().catch(() => {});
});
new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; if (still) return; onScreen ? screen.play().catch(() => {}) : screen.pause(); }, { threshold: 0.2 }).observe($('.powers .phone'));

// Slider
const track = $('.track'), slides = $$('.slide'), dots = $('.dots'), prev = $('.prev'), next = $('.next');
let at = 0, timer;
const go = i => {
  const s = slides[(i + slides.length) % slides.length];
  track.scrollTo({ left: s.offsetLeft - (track.clientWidth - s.clientWidth) / 2, behavior: still ? 'auto' : 'smooth' });
};
dots.innerHTML = slides.map((_, i) => `<button type="button" aria-label="Screenshot ${i + 1} of ${slides.length}"></button>`).join('');
const mark = () => {
  const mid = track.scrollLeft + track.clientWidth / 2;
  const gap = s => Math.abs(s.offsetLeft + s.clientWidth / 2 - mid);
  at = slides.reduce((best, s, i) => gap(s) < gap(slides[best]) ? i : best, 0);
  slides.forEach((s, i) => s.classList.toggle('on', i === at));
  $$('button', dots).forEach((d, i) => d.setAttribute('aria-current', i === at));
};
track.addEventListener('scroll', mark, { passive: true });
addEventListener('resize', mark);
mark();
prev.hidden = next.hidden = false;
prev.onclick = () => go(at - 1);
next.onclick = () => go(at + 1);
$$('button', dots).forEach((d, i) => d.onclick = () => go(i));
track.addEventListener('keydown', e => {
  const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
  if (step) { e.preventDefault(); go(at + step); }
});
// Moves on by itself while on screen, until the visitor touches it.
if (!still) {
  const box = $('.slider');
  const watch = new IntersectionObserver(([e]) => { clearInterval(timer); if (e.isIntersecting) timer = setInterval(() => go(at + 1), 4000); }, { threshold: 0.5 });
  watch.observe(box);
  for (const ev of ['pointerdown', 'pointerenter', 'wheel', 'focusin', 'touchstart'])
    box.addEventListener(ev, () => { watch.disconnect(); clearInterval(timer); }, { once: true, passive: true });
}

// The bar's Play button is there from the start on a computer; its logo waits until the big one has gone.
const bar = $('.bar');
new IntersectionObserver(([e]) => bar.classList.toggle('top', e.isIntersecting), { threshold: 0.35 }).observe($('.hero'));
new IntersectionObserver(([e]) => { bar.classList.toggle('show', !e.isIntersecting); bar.inert = e.isIntersecting; }, { threshold: 0.3 }).observe($('.finale'));

// Clips play only while on screen; headlines and characters come in once.
if (!still) {
  const clips = new IntersectionObserver(es => es.forEach(({ target, isIntersecting }) =>
    isIntersecting ? target.play().catch(() => {}) : target.pause()), { threshold: 0.15 });
  $$('.loop').forEach(v => clips.observe(v));
  const enter = new IntersectionObserver(es => es.forEach(({ target, isIntersecting }) => {
    if (isIntersecting) { target.classList.add('in'); enter.unobserve(target); }
  }), { rootMargin: '0px 0px -12% 0px' });
  $$('.punch, .slide-in').forEach(el => enter.observe(el));
} else $$('.phone .loop').forEach(v => { v.controls = true; });

// Trailer in a pop-up
const film = $('dialog'), reel = $('video', film);
$('#watch').onclick = () => { film.showModal(); reel.play().catch(() => {}); };
film.addEventListener('close', () => reel.pause());
film.addEventListener('click', e => { if (e.target === film) film.close(); });

// Posters open full size
const view = $('.view'), big = $('img', view);
$$('.wall button').forEach(b => b.onclick = () => { 
  // The small picture shows at once at full size; the sharp one replaces it when it has arrived.
  const small = $('img', b), full = new Image();
  big.src = small.currentSrc || small.src; big.alt = small.alt;
  big.style.setProperty('--shape', small.getAttribute('width') / small.getAttribute('height'));
  view.showModal();
  full.onload = () => { if (big.alt === small.alt) big.src = full.src; };
  full.src = b.dataset.full;
});
view.addEventListener('click', e => { if (e.target === view) view.close(); });
