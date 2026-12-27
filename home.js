// Pogo Arena home page: screenshot slider, rider cards, looping clips, sections hopping in. No libraries.
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
document.documentElement.classList.add('js');

$('.tiles').innerHTML = Array.from({ length: 28 }, (_, n) => `<i style="--n:${n}"></i>`).join('');

// Rider cards: two belts of 30, each written twice so the loop has no seam.
const card = n => `<img src="img/riders/${n}.webp" width="260" height="390" alt="">`;
const belt = from => { const row = Array.from({ length: 30 }, (_, i) => card(from + i)).join(''); return `<div class="belt">${row}${still ? '' : row}</div>`; };
new IntersectionObserver((e, o) => { if (e.some(x => x.isIntersecting)) { o.disconnect(); $('.marquee').innerHTML = belt(1) + belt(31); } },
  { rootMargin: '800px' }).observe($('.riders'));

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
  const box = $('.shots');
  const watch = new IntersectionObserver(([e]) => { clearInterval(timer); if (e.isIntersecting) timer = setInterval(() => go(at + 1), 4000); }, { threshold: 0.5 });
  watch.observe(box);
  for (const ev of ['pointerdown', 'pointerenter', 'wheel', 'focusin', 'touchstart'])
    box.addEventListener(ev, () => { watch.disconnect(); clearInterval(timer); }, { once: true, passive: true });
}

// Clips play only while on screen.
if (!still) {
  const clips = new IntersectionObserver(es => es.forEach(({ target, isIntersecting }) =>
    isIntersecting ? target.play().catch(() => {}) : target.pause()), { threshold: 0.25 });
  $$('.loop').forEach(v => clips.observe(v));

  const hop = new IntersectionObserver(es => es.forEach(({ target, isIntersecting }) => {
    if (isIntersecting) { target.classList.add('in'); hop.unobserve(target); }
  }), { threshold: 0.15 });
  $$('.steps li, .powers li, .pair figure, .duo > *').forEach(el => {
    el.style.setProperty('--i', [...el.parentNode.children].indexOf(el) % 5);
    el.classList.add('hop'); hop.observe(el);
  });
}
