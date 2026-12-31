(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* Hero drawing: the gear sits behind Kenneth like a sun, with real drawing lines. */
const film = $('.film'), sky = $('.s1 .sky'), spin = $('.spin'), s2 = $('.s2');
const BORE = 34, view = { s: 1, rot: 0 };
let cx, cy, R, W, H;
function measure() {
  W = film.clientWidth; H = $('.s1').clientHeight;
  const tall = W <= H || (W <= 820 && H > 500);
  R = tall ? Math.min(W * .42, H * .2) : Math.min(H * .39, W * .27);
  cx = tall ? W * .54 : W * .7; const copy = $('.s1 .copy'); cy = tall ? Math.max(H * .64, copy.offsetTop + copy.offsetHeight + 14 + R) : H * .46;
  const set = (s, a) => { const e = $(s, sky); for (const k in a) e.setAttribute(k, a[k]); };
  set('.gx', { x1: 0, x2: W, y1: cy, y2: cy }); set('.gy', { x1: cx, x2: cx, y1: tall ? cy - R * 1.12 : 0, y2: H });
  const p = R * .957; set('.pitch', { cx, cy, r: p });
  const a = p * Math.SQRT1_2; set('.tick', { d: `M${cx - a} ${cy - a}l-${R * .2} -${R * .2}h-132` });
  set('.t1', { x: cx - a - R * .2 - 132, y: cy - a - R * .2 - 9 }); set('.t2', { x: cx + 10, y: cy - R - 12 });
  $$('.t1,.t2,.tick').forEach(e => e.style.display = tall ? 'none' : '');
  paint();
}
function paint() {
  const k = R / 500 * view.s;
  spin.setAttribute('transform', `translate(${cx} ${cy}) scale(${k}) rotate(${view.rot})`);
  if (film.classList.contains('on')) s2.style.clipPath = view.s <= 1.001 ? 'circle(0px at 50% 50%)' : `circle(${(BORE * k * Math.min(1, Math.max(0, (view.s - 1.5) / 1.5))).toFixed(1)}px at ${cx}px ${cy}px)`;
}
measure(); addEventListener('resize', measure);

/* Once the opening is in, fetch the rest of the pictures so none are blank on arrival. */
const fetchAll = r => $$('img[loading=lazy]', r).forEach(i => { i.loading = 'eager'; });
addEventListener('load', () => { if (!navigator.connection?.saveData) $$('img[loading=lazy]').forEach(i => { if (!i.closest('details')) i.loading = 'eager'; }); });
$$('details').forEach(d => d.addEventListener('toggle', () => fetchAll(d)));

/* Copy email */
$('#copy').addEventListener('click', async () => {
  const m = $('#copied');
  try { await navigator.clipboard.writeText($('#addr').textContent); m.textContent = 'Copied'; }
  catch { m.textContent = 'Press and hold the address to copy it'; }
});

/* Menu: loose tabs over the opening film, one solid bar over the pages below. */
const head = $('header'), work = $('#work');
const bar = () => head.classList.toggle('bar', work.getBoundingClientRect().top <= head.offsetHeight);
bar(); addEventListener('scroll', bar, { passive: true }); addEventListener('resize', bar);

/* Picture rows: arrows and a hint, only when there is more to see. */
const still = matchMedia('(prefers-reduced-motion: reduce)');
$$('.gal').forEach(g => {
  const c = document.createElement('div'); c.className = 'cue';
  c.innerHTML = '<span>Swipe or use the arrows to see more</span>' + ['Previous pictures|M10 3L5 8l5 5', 'Next pictures|M6 3l5 5-5 5'].map(b => { const [n, d] = b.split('|'); return `<button type="button" aria-label="${n}"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="${d}"/></svg></button>`; }).join('');
  g.after(c);
  const [prev, next] = $$('button', c);
  const see = () => { const max = g.scrollWidth - g.clientWidth; c.hidden = max < 8; prev.disabled = g.scrollLeft < 8; next.disabled = g.scrollLeft > max - 8; };
  const go = d => g.scrollBy({ left: d * g.clientWidth * .8, behavior: still.matches ? 'auto' : 'smooth' });
  prev.addEventListener('click', () => go(-1)); next.addEventListener('click', () => go(1));
  g.addEventListener('scroll', see, { passive: true });
  const ro = new ResizeObserver(see); ro.observe(g); $$('figure', g).forEach(f => ro.observe(f));
});

if (!window.gsap || !window.ScrollTrigger) return;
gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });
const mm = gsap.matchMedia();
mm.add('(prefers-reduced-motion: no-preference)', () => {
  film.classList.add('on'); measure();
  const voids = $$('.voids path');
  const reach = () => Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy)) / (BORE * R / 500) * 1.05;
  const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: film, start: 'top top', end: () => '+=' + innerHeight * 7.6, pin: true, scrub: .6, invalidateOnRefresh: true, onRefresh: paint } });
  tl.set('.s3,.s4,.s5,.s6', { autoAlpha: 0 }, 0)
    // 1 to 2: fly through the bore of the gear
    .to(view, { rot: 70, duration: 1.7, onUpdate: paint }, 0)
    .to('.s1 .copy', { yPercent: -30, autoAlpha: 0, duration: .45 }, .15)
    .to('.guides', { autoAlpha: 0, duration: .3 }, .3)
    .to('.s1 .summit', { yPercent: 95, scale: 1.25, duration: 1, ease: 'power2.in' }, .15)
    .to('.s1 .slash', { xPercent: 45, duration: .9, ease: 'power2.in' }, .2)
    .to('.s1 .bank', { yPercent: 160, scale: 1.4, duration: 1, ease: 'power1.in' }, .2)
    .to('.s1 .fog', { yPercent: 130, scale: 1.5, duration: .8, ease: 'power1.in' }, .15)
    .to('.s1 .puff', { xPercent: 60, yPercent: -80, duration: 1 }, .2)
    .to(view, { s: reach, duration: 1.4, ease: 'expo.in', onUpdate: paint }, .3)
    // 2: the design loses the material it does not need
    .from('.draw', { scale: .72, rotation: -40, duration: 1.1, ease: 'power2.out' }, 1.25)
    .from('.s2 .copy', { autoAlpha: 0, y: 40, duration: .3 }, 1.6)
    .from(voids, { scale: 0, duration: .22, stagger: { amount: .8, from: 'start' } }, 1.75)
    // 3: the rig slashes in along the diagonal
    .set('.s3', { autoAlpha: 1 }, 3.05)
    .fromTo('.s3', { clipPath: 'polygon(155% 0%, 155% 0%, 115% 100%, 115% 100%)' }, { clipPath: 'polygon(0% 0%, 155% 0%, 115% 100%, -40% 100%)', duration: .7, ease: 'power2.inOut' }, 3.05)
    .fromTo('.wipe', { xPercent: 155 }, { xPercent: 0, duration: .7, ease: 'power2.inOut' }, 3.05)
    .set('.wipe', { autoAlpha: 0 }, 3.8)
    .fromTo('.s3>img', { scale: 1.35 }, { scale: 1, duration: 1.5, ease: 'power1.out' }, 3.05)
    .from('.s3 .copy', { autoAlpha: 0, y: 40, duration: .25 }, 3.5)
    // 4: push through the print to the rig
    .to('.s3>img', { scale: 2.6, duration: .7, ease: 'power2.in' }, 4.6)
    .to('.s3 .copy', { autoAlpha: 0, duration: .2 }, 4.6)
    .fromTo('.s4', { autoAlpha: 0 }, { autoAlpha: 1, duration: .3 }, 5)
    .fromTo('.s4>img', { scale: 1.5, rotation: -5 }, { scale: 1, rotation: 0, duration: 1.1, ease: 'power2.out' }, 5)
    .from('.s4 .copy', { autoAlpha: 0, y: 40, duration: .25 }, 5.35)
    .fromTo('.strip', { x: () => W * 1.2 }, { x: () => W > H ? 0 : -W * .1, duration: .8, ease: 'power3.out' }, 5.25)
    .to('.strip', { x: () => W > H ? -W * .04 : -W * .75, duration: 1, ease: 'power1.inOut' }, 6.05)
    // 5: cider rises over the garage, then fills the jar and turns to wine
    .to('.s4>img', { scale: 1.15, duration: 1.4 }, 6.1)
    .to('.s4 .copy', { autoAlpha: 0, duration: .2 }, 6.3)
    .set('.s5', { autoAlpha: 1 }, 6.3)
    .fromTo('.s5', { yPercent: 118 }, { yPercent: 0, duration: .9, ease: 'power1.inOut' }, 6.3)
    .fromTo('.wave path', { x: -200 }, { x: 200, duration: .9 }, 6.3)
    .from('.s5 .copy', { autoAlpha: 0, y: 40, duration: .25 }, 6.95)
    .fromTo('.liquid', { y: 470, x: 0 }, { y: 0, x: 280, duration: 1.7, ease: 'power1.out' }, 6.9)
    .fromTo('.wine', { opacity: 0 }, { opacity: 1, duration: .7 }, 7.75)
    .fromTo('.bubbles circle', { y: 60, opacity: 0 }, { y: -330, opacity: 1, duration: 1.1, stagger: .09 }, 7.2)
    // 6: up through the clouds
    .to('.s5 .copy,.jar', { yPercent: -25, autoAlpha: 0, duration: .5 }, 8.95)
    .set('.s6', { autoAlpha: 1 }, 8.9)
    .fromTo('.s6', { yPercent: 135 }, { yPercent: 0, duration: 1, ease: 'power1.inOut' }, 8.9)
    .fromTo('.jacket', { yPercent: 30 }, { yPercent: 0, duration: 1.5, ease: 'power2.out' }, 9.2)
    .fromTo('.puff2', { xPercent: 30 }, { xPercent: -25, duration: 2 }, 8.9)
    .fromTo('.low', { xPercent: 8 }, { xPercent: -8, duration: 2 }, 8.9)
    .from('.s6 .copy', { autoAlpha: 0, y: 40, duration: .3 }, 9.75)
    .to({}, { duration: .4 }, 10.7);

  // the gear keeps turning, and cut-outs drift, as each project passes
  $$('[data-turn]').forEach(e => gsap.fromTo(e.firstElementChild, { rotation: -60 }, { rotation: 60, ease: 'none', scrollTrigger: { trigger: e, start: 'top bottom', end: 'bottom top', scrub: true } }));
  $$('[data-drift]').forEach(e => gsap.fromTo(e, { yPercent: 9, rotation: 2.5 }, { yPercent: -7, rotation: -2.5, ease: 'none', scrollTrigger: { trigger: e.closest('.proj'), start: 'top bottom', end: 'bottom top', scrub: true } }));
  gsap.fromTo('#contact .bank', { xPercent: -4 }, { xPercent: 6, ease: 'none', scrollTrigger: { trigger: '#contact', start: 'top bottom', end: 'bottom bottom', scrub: true } });
  gsap.from('.hiker', { x: () => innerWidth * .18, ease: 'none', scrollTrigger: { trigger: '#contact', start: 'top 80%', end: 'bottom bottom', scrub: .6 } });
  return () => { film.classList.remove('on'); view.s = 1; view.rot = 0; s2.style.clipPath = ''; measure(); };
});

$$('details').forEach(d => d.addEventListener('toggle', () => ScrollTrigger.refresh()));
addEventListener('load', () => {
  ScrollTrigger.refresh();
  const t = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
  if (t && t.id !== 'top') t.scrollIntoView({ behavior: 'instant' });
});
document.fonts?.ready.then(() => { measure(); ScrollTrigger.refresh(); });
})();
