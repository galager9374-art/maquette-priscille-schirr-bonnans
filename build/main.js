import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { Draggable } from 'gsap/Draggable';
import { InertiaPlugin } from 'gsap/InertiaPlugin';

gsap.registerPlugin(ScrollTrigger, Draggable, InertiaPlugin);

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const rm = document.documentElement.classList.contains('rm');
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const win = (a, b, c, d, p) => sm(a, b, p) * (1 - sm(c, d, p));
const lines = (root) => $$('.ln > span', root);

/* découpe un mot en lettres (pour les mots géants) */
function chars(el) {
  el.innerHTML = [...el.dataset.word].map((c) => `<span class="ch">${c === ' ' ? '&nbsp;' : c}</span>`).join('');
  return $$('.ch', el);
}

/* ---------- scroll fluide (Lenis branché sur le ticker GSAP) ---------- */
let lenis = null;
let svel = 0, vel = 0; // vitesse de scroll lissée : bandeau, cadre de la palette
if (!rm) {
  lenis = new Lenis({ lerp: 0.15, wheelMultiplier: 1.35 });
  lenis.on('scroll', (e) => { ScrollTrigger.update(); vel = e.velocity; });
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  gsap.ticker.add(() => { vel *= 0.9; svel += (vel - svel) * 0.12; });
}

/* ancres */
$$('a[href^="#"]').forEach((a) => {
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    const target = id === '#top' ? document.body : $(id);
    if (!target) return;
    e.preventDefault();
    if (a.id === 'f-cta') { $('#fiche').close(); if (lenis) lenis.start(); }
    if (lenis) lenis.scrollTo(id === '#top' ? 0 : target, { duration: 1.8, easing: (t) => 1 - Math.pow(1 - t, 4) });
    else target.scrollIntoView();
  });
});

/* header : se cache en descendant, revient en remontant ; repère de progression */
const hdr = $('#hdr');
const rb = $('#rb');
ScrollTrigger.create({
  start: 0, end: 'max',
  onUpdate: (self) => {
    hdr.classList.toggle('hide', self.direction === 1 && self.scroll() > 140);
    rb.style.transform = `scaleY(${self.progress.toFixed(4)})`;
  },
});

/* bouton flottant mobile : masqué sur la section devis */
const fab = $('#fab');
new IntersectionObserver(([en]) => fab.classList.toggle('off', en.isIntersecting), { threshold: 0.15 }).observe($('#devis'));

/* ---------- objets flottants du hero : vraies matières et objets de ses photos ---------- */
const SW = [
  { k: 'sejour', x: '60%', y: '10%', w: '15vw', h: '10vw', d: 0.8, r: -4, b: 0, bd: 6.5 },
  { k: 'bain', x: '84%', y: '25%', w: '9vw', h: '12.5vw', d: 0.55, r: 5, b: 2, bd: 7.5, m: 0 },
  { k: 'chambre', x: '56%', y: '63%', w: '16vw', h: '10vw', d: 1.15, r: 3, b: 0, bd: 5.5 },
  { k: 'sw-chene', x: '79%', y: '66%', w: '11vw', h: '9.5vw', d: 1.3, r: -5, b: 0, bd: 7 },
  { k: 'sw-vase', x: '44%', y: '9%', w: '6vw', h: '6vw', d: 0.6, r: 6, b: 1.5, bd: 6 },
  { k: 'sw-ciel', x: '88%', y: '8%', w: '8vw', h: '5.4vw', d: 0.4, r: 8, b: 3, bd: 8 },
  { k: 'sw-planches', x: '88%', y: '52%', w: '6vw', h: '6vw', d: 0.35, r: -7, b: 3, bd: 8.5, m: 0 },
  { k: 'sw-lin', x: '9%', y: '73%', w: '7vw', h: '7vw', d: 0.9, r: -6, b: 0, bd: 6.8 },
];
const swHost = $('#sws');
const CHIPS = [
  { t: '@priscille.sb', x: '9%', y: '14.5%', d: 0.5 },
  { t: '32 rue des Gravilliers · Paris 3e', x: '9%', y: '82%', d: 0.7 },
];
const swEls = SW.map((s, i) => {
  const el = document.createElement('div');
  el.className = 'sw';
  if (s.m === 0) el.dataset.m = '0';
  el.style.cssText = `left:${s.x};top:${s.y};--w:${s.w};--h:${s.h};--r:${s.r}deg;--b:${s.b}px;--bd:${s.bd}s;--dl:${-i * 0.9}s`;
  el.innerHTML = `<div class="swi"><div class="swb" style="background-image:var(--img-${s.k})"></div></div>`;
  swHost.appendChild(el);
  return { el, inner: $('.swi', el), d: s.d, cx: 0, cy: 0, tx: 0, ty: 0, bx: 0, by: 0 };
}).concat(CHIPS.map((s) => {
  const el = document.createElement('div');
  el.className = 'sw chip';
  el.dataset.m = '0';
  el.style.cssText = `left:${s.x};top:${s.y}`;
  el.innerHTML = `<div class="swi"><div class="chipb">${s.t}</div></div>`;
  swHost.appendChild(el);
  return { el, inner: $('.swi', el), d: s.d, cx: 0, cy: 0, tx: 0, ty: 0, bx: 0, by: 0 };
}));
let mouse = { x: -9999, y: -9999, nx: 0, ny: 0 };
const measureSw = () => { swEls.forEach((s) => { s.bx = s.el.offsetLeft + s.el.offsetWidth / 2; s.by = s.el.offsetTop + s.el.offsetHeight / 2; }); };
window.addEventListener('resize', measureSw);
document.fonts.ready.then(measureSw);
if (fine && !rm) { // les objets réagissent à la souris : décalage en profondeur et fuite quand on s'approche
  window.addEventListener('pointermove', (e) => {
    mouse = { x: e.clientX, y: e.clientY, nx: e.clientX / innerWidth - 0.5, ny: e.clientY / innerHeight - 0.5 };
  });
  gsap.ticker.add(() => {
    if (last > 0.14 || mouse.x < -9000) return;
    swEls.forEach((s) => {
      let rx = 0, ry = 0;
      const dx = s.bx - mouse.x, dy = s.by - mouse.y, dd = Math.hypot(dx, dy) || 1;
      if (dd < 280) { const f = Math.pow(1 - dd / 280, 2) * 150; rx = (dx / dd) * f; ry = (dy / dd) * f; }
      s.tx = -mouse.nx * s.d * 70 + rx; s.ty = -mouse.ny * s.d * 70 + ry;
      const ex = s.tx - s.cx, ey = s.ty - s.cy;
      if (Math.abs(ex) < 0.05 && Math.abs(ey) < 0.05) return;
      s.cx += ex * 0.08; s.cy += ey * 0.08;
      s.el.style.setProperty('--mx', s.cx.toFixed(2));
      s.el.style.setProperty('--my', s.cy.toFixed(2));
    });
  });
}

/* annotations d'architecte posées sur la photo (coordonnées dans l'image, recalées au cadrage) */
const IMG_W = 2000, IMG_H = 1125, POS_X = 0.3, POS_Y = 0.5, ORG = [0.3, 0.46];
const NOTES = [
  { u: 0.14, v: 0.29, dx: 70, dy: -70, t: 'Lumière du soir' },
  { u: 0.41, v: 0.25, dx: 90, dy: -80, t: 'Voûte en enduit' },
  { u: 0.26, v: 0.6, dx: 60, dy: -170, t: 'Une touche de rouge' },
  { u: 0.81, v: 0.76, dx: -80, dy: -120, t: 'Chaise en bois ciré' },
];
const notesHost = $('#notes');
const noteEls = NOTES.map((n, i) => {
  const el = document.createElement('div');
  el.className = 'note';
  const len = Math.hypot(n.dx, n.dy), ang = (Math.atan2(n.dy, n.dx) * 180) / Math.PI;
  el.innerHTML = `<i class="nd"></i><i class="nl" style="width:${len}px;transform:rotate(${ang}deg) scaleX(0)"></i><span class="nt" style="transform:translate(${n.dx}px,${n.dy}px)${n.dx < 0 ? " translateX(-100%)" : ""}"><b>0${i + 1}</b>${n.t}</span>`;
  if (i > 0) el.dataset.m = '0';
  notesHost.appendChild(el);
  return { el, dot: $('.nd', el), line: $('.nl', el), txt: $('.nt', el), ang, n };
});
let stW = innerWidth, stH = innerHeight;
const measureStage = () => { stW = innerWidth; stH = innerHeight; last = -1; };
window.addEventListener('resize', measureStage);
function layoutNotes(p) {
  const on = p > 0.27 && p < 0.64;
  if (!on) { if (notesHost.dataset.on !== '0') { notesHost.dataset.on = '0'; noteEls.forEach((o) => { o.el.style.opacity = 0; }); } return; }
  notesHost.dataset.on = '1';
  const sc = Math.max(stW / IMG_W, stH / IMG_H), iw = IMG_W * sc, ih = IMG_H * sc;
  const ox = (stW - iw) * POS_X, oy = (stH - ih) * POS_Y;
  const k = 1.18 - 0.18 * sm(0.1, 0.45, p) + 0.4 * sm(0.58, 0.85, p);
  const cx = ORG[0] * stW, cy = ORG[1] * stH;
  const out = 1 - sm(0.55, 0.62, p);
  noteEls.forEach((o, i) => {
    const px = ox + o.n.u * iw, py = oy + o.n.v * ih;
    const x = cx + (px - cx) * k, y = cy + (py - cy) * k;
    const s = 0.3 + i * 0.024;
    const visible = x > 20 && x < stW - 20 && y > 90 && y < stH - 20;
    o.el.style.opacity = visible ? out.toFixed(3) : 0;
    o.el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
    o.dot.style.transform = `scale(${sm(s, s + 0.03, p).toFixed(3)})`;
    o.line.style.transform = `rotate(${o.ang}deg) scaleX(${sm(s + 0.02, s + 0.06, p).toFixed(3)})`;
    const q = sm(s + 0.045, s + 0.085, p);
    o.txt.style.opacity = q.toFixed(3);
  });
}

/* objets qui traversent l'écran pendant l'intro */
const DR = [
  { k: 'planches', l: '72%', t: '18%', w: '15vw', s: 1.1, o: 0.9, r: 8 },
  { k: 'chene', l: '86%', t: '52%', w: '17vw', s: 1.6, o: 0.95, r: -6 },
  { k: 'ciel', l: '60%', t: '70%', w: '11vw', s: 0.7, o: 0.8, r: 5 },
  { k: 'lin', l: '78%', t: '4%', w: '9vw', s: 0.5, o: 0.7, r: -9 },
  { k: 'vase', l: '92%', t: '22%', w: '8vw', s: 0.9, o: 0.85, r: 12 },
];
const driftHost = $('#drift');
DR.forEach((d) => {
  const el = document.createElement('div');
  el.className = 'dr';
  el.dataset.s = d.s; el.dataset.o = d.o; el.dataset.r = d.r;
  el.style.cssText = `left:${d.l};top:${d.t};width:${d.w};aspect-ratio:1;background-image:var(--img-sw-${d.k})`;
  driftHost.appendChild(el);
});

/* ---------- intro cinéma ---------- */
const E = {
  loft: $('#loft'), ph: $('#loftph'), veil: $('#veil'), line: $('#hline'), notes: $$("#notes .note"), drift: $$("#drift .dr"), plan: $("#plan"), psvg: $("#plansvg"), badge: $("#badge"),
  t1: $('#t1'), t2: $('#t2'), t3: $('#t3'), w3: $('#w3line'), t4: $('#t4'),
  bain: $('#bain'), bph: $('#bainph'), ticks: $$('#ticks i'), cue: $('#cue'),
};
let last = -1;
function render(p) {
  if (Math.abs(p - last) < 0.0004) return; // n'écrit que si la progression a changé
  last = p;
  const open = sm(0.1, 0.38, p);
  const inset = (50 * (1 - open)).toFixed(2);
  E.loft.style.clipPath = `inset(${inset}% 0 ${inset}% 0)`;
  // plongée vers la cuisine : zoom 1,40 au maximum (limite maison 2,4)
  const scale = 1.18 - 0.18 * sm(0.1, 0.45, p) + 0.4 * sm(0.58, 0.85, p);
  E.ph.style.transform = `scale(${scale.toFixed(4)})`;
  const deep = sm(0.6, 0.88, p);
  E.ph.style.filter = deep > 0.01 ? `brightness(${(1 - 0.4 * deep).toFixed(3)})` : 'none';
  E.veil.style.opacity = (0.65 + 0.25 * sm(0.8, 0.95, p)).toFixed(3);

  const out1 = sm(0.05, 0.22, p);
  E.t1.style.opacity = (1 - out1).toFixed(3);
  E.t1.style.transform = `translateY(${(-out1 * 70).toFixed(1)}px)`;
  E.line.style.opacity = (1 - sm(0.1, 0.17, p)).toFixed(3);

  // objets flottants : ils s'envolent quand la pièce s'ouvre
  const fly = sm(0.03, 0.24, p), fade = (1 - sm(0.05, 0.2, p)).toFixed(3);
  swEls.forEach((s) => { s.el.style.setProperty('--sy', (-fly * s.d * 520).toFixed(1)); s.el.style.opacity = fade; });

  // mot géant « LUMIÈRE » : lettres qui montent une à une, puis glissent
  // plan au trait et grille : l'idée s'efface quand la pièce s'ouvre
  const planA = (1 - sm(0.06, 0.26, p)).toFixed(3);
  E.plan.style.opacity = planA; E.psvg.style.opacity = planA;
  E.badge.style.opacity = fade; E.badge.style.transform = `translateY(${(-fly * 260).toFixed(1)}px) rotate(${(p * 900).toFixed(1)}deg)`;
  E.badge.style.pointerEvents = p < 0.1 ? 'auto' : 'none';
  layoutNotes(p);
  // objets qui traversent l'écran pendant que la pièce se découvre
  const dv = win(0.26, 0.36, 0.78, 0.9, p);
  E.drift.forEach((d) => {
    const s = +d.dataset.s;
    d.style.opacity = (dv * +d.dataset.o).toFixed(3);
    d.style.transform = `translate3d(${((0.5 - p) * s * 90).toFixed(1)}px,${((0.55 - sm(0.2, 0.95, p)) * s * 900).toFixed(1)}px,0) rotate(${((p - 0.5) * s * 40 + +d.dataset.r).toFixed(1)}deg)`;
  });

  const a2 = win(0.34, 0.42, 0.52, 0.6, p);
  E.t2.style.opacity = a2.toFixed(3);
  E.t2.style.transform = `translateY(${((1 - sm(0.34, 0.42, p)) * 44 - sm(0.52, 0.6, p) * 44).toFixed(1)}px)`;

  const a3 = win(0.6, 0.68, 0.8, 0.86, p);
  E.t3.style.opacity = a3.toFixed(3);
  E.w3.style.transform = `scaleX(${sm(0.62, 0.74, p).toFixed(3)})`;

  const b = sm(0.82, 0.96, p);
  E.bain.style.clipPath = `inset(${((1 - b) * 100).toFixed(2)}% 0 0 0)`;
  E.bph.style.transform = `scale(${(1.25 - 0.25 * b).toFixed(4)})`;

  const a4 = sm(0.86, 0.95, p);
  E.t4.style.opacity = a4.toFixed(3);
  E.t4.style.pointerEvents = a4 > 0.6 ? 'auto' : 'none';

  const ph = p < 0.34 ? 0 : p < 0.6 ? 1 : p < 0.82 ? 2 : 3;
  E.ticks.forEach((t, i) => t.classList.toggle('on', i === ph));
  E.cue.style.opacity = p > 0.02 ? 0 : 1;
}

if (!rm) {
  ScrollTrigger.create({
    trigger: '#intro', start: 'top top', end: 'bottom bottom',
    onUpdate: (self) => render(self.progress),
    onRefresh: (self) => { last = -1; render(self.progress); },
  });
  render(0);
}

/* ---------- palette épinglée : couleur de fond, photo et mot changent au scroll ---------- */
const PCOL = [[96, 62, 22], [58, 40, 24], [18, 52, 62], [44, 38, 34]];
const P = {
  stage: $('#pstage'), imgs: $$('.pimg'), frame: $('#pframe'), caps: $$('.pcap'),
  words: $$('.pw').map((w) => ({ el: w, ch: chars(w) })), num: $('#pnum b'), bar: $('#pbar'),
};
let palOn = false, palLast = -1;
function renderPal(p) {
  palLast = p;
  const c = clamp(p * 4, 0, 3.999);
  let col = PCOL[0];
  for (let k = 1; k < 4; k++) {
    const t = sm(k - 0.3, k + 0.3, c);
    col = col.map((v, i) => v + (PCOL[k][i] - v) * t);
  }
  P.stage.style.backgroundColor = `rgb(${col.map(Math.round).join(',')})`;
  P.imgs.forEach((im, k) => {
    const rev = k === 0 ? 1 : sm(k * 0.25 - 0.07, k * 0.25 + 0.03, p);
    im.style.clipPath = `inset(${((1 - rev) * 100).toFixed(2)}% 0 0 0)`;
    im.style.transform = `scale(${(1.22 - 0.22 * rev + p * 0.05).toFixed(4)})`;
  });
  P.words.forEach((w, k) => {
    w.ch.forEach((ch, i) => {
      const inn = k === 0 ? sm(-0.06 + i * 0.004, 0.02 + i * 0.004, p) : sm(k * 0.25 - 0.04 + i * 0.004, k * 0.25 + 0.04 + i * 0.004, p);
      const outt = k === 3 ? 0 : sm((k + 1) * 0.25 - 0.04 + i * 0.004, (k + 1) * 0.25 + 0.04 + i * 0.004, p);
      ch.style.transform = `translateY(${((1 - inn) * 112 - outt * 112).toFixed(1)}%)`;
    });
  });
  P.caps.forEach((cap, k) => {
    const inn = k === 0 ? 1 : sm(k * 0.25 - 0.03, k * 0.25 + 0.05, p);
    const outt = k === 3 ? 0 : sm((k + 1) * 0.25 - 0.05, (k + 1) * 0.25 + 0.03, p);
    cap.style.opacity = (inn * (1 - outt)).toFixed(3);
    cap.style.transform = `translateY(${((1 - inn) * 22 - outt * 22).toFixed(1)}px)`;
  });
  P.num.textContent = '0' + (Math.floor(c) + 1);
  P.bar.style.transform = `scaleX(${p.toFixed(4)})`;
}
if (!rm) {
  ScrollTrigger.create({
    trigger: '#palette', start: 'top top', end: 'bottom bottom',
    onUpdate: (self) => renderPal(self.progress),
    onToggle: (self) => { palOn = self.isActive; },
    onRefresh: (self) => renderPal(self.progress),
  });
  renderPal(0);
  gsap.ticker.add(() => { // le cadre s'incline légèrement selon la vitesse de scroll
    if (palOn) P.frame.style.transform = `rotate(${clamp(svel * 0.07, -4, 4).toFixed(2)}deg)`;
  });
} else {
  // mouvement réduit : on montre simplement la première teinte et sa légende
  P.imgs.forEach((im, k) => { im.style.clipPath = k ? 'inset(100% 0 0 0)' : 'none'; });
  P.words.forEach((w, k) => { w.el.style.display = k ? 'none' : 'block'; });
  P.caps.forEach((c, k) => { c.style.opacity = k ? 0 : 1; });
}

/* ---------- repère vertical : numéro et nom de la section ---------- */
const SECS = [['#intro', 'Accueil'], ['.manifest', 'Manifeste'], ['#palette', 'Palette'], ['#regards', 'Regards'], ['#realisations', 'Ambiances'], ['#roue', 'Teintes'], ['#planche', 'Planche'], ['#methode', 'Méthode'], ['#avis', 'Avis'], ['#devis', 'Devis'], ['#contact', 'Contact']];
const rn = $('#rn'), rt = $('#rt');
let railI = -1;
SECS.forEach(([sel, label], i) => {
  ScrollTrigger.create({
    trigger: sel, start: 'top 50%', end: 'bottom 50%',
    onToggle: (self) => {
      if (!self.isActive || railI === i) return;
      railI = i;
      rn.textContent = String(i + 1).padStart(2, '0');
      rt.textContent = label;
      if (!rm) gsap.fromTo([rn, rt], { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.6, ease: 'expo.out' });
    },
  });
});

/* ---------- arrivée : préloader, puis trait, nom par lignes masquées, objets qui tombent ---------- */
gsap.set(lines($('#t1')), { yPercent: 110 });
gsap.set(['#sub', E.cue], { opacity: 0, y: 18 });
gsap.set(E.line, { scaleX: 0 });
const swIn = swEls.map((s) => s.inner);
if (!rm) gsap.set(swIn, { y: -700, opacity: 0 });

function heroIn() {
  if (rm) {
    gsap.set(lines($('#t1')), { yPercent: 0 });
    gsap.set(['#sub', E.cue], { opacity: 1, y: 0 });
    return;
  }
  const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
  tl.to(E.line, { scaleX: 1, duration: 1.5 }, 0)
    .to(lines($('#t1')), { yPercent: 0, duration: 1.3, stagger: 0.12 }, 0.2)
    .to('#sub', { opacity: 1, y: 0, duration: 1, onComplete: () => gsap.set('#sub', { clearProps: 'transform' }) }, 0.8)
    .to(swIn, { opacity: 1, duration: 0.4, stagger: 0.1, ease: 'power1.out' }, 0.35)
    .to(swIn, { y: 0, duration: 1.9, stagger: 0.1, ease: 'elastic.out(1,0.45)' }, 0.35)
    .to(E.cue, { opacity: 1, y: 0, duration: 1 }, 1.4);
  $$('[data-cnt]').forEach((el) => { // compteurs : 5,0 et 11 avis
    const to = +el.dataset.cnt, dec = +el.dataset.dec || 0, o = { v: 0 };
    gsap.to(o, { v: to, duration: 1.8, delay: 0.7, ease: 'expo.out', onUpdate: () => { el.textContent = o.v.toFixed(dec).replace('.', ','); } });
  });
}
function preloader() {
  const pre = $('#pre');
  if (rm || !pre) { if (pre) pre.remove(); return Promise.resolve(); }
  if (lenis) lenis.stop();
  const n = $('#pren'), l = $('#prel'), c = { v: 0 };
  return new Promise((res) => {
    const done = () => { if (pre.isConnected) pre.remove(); if (lenis) lenis.start(); res(); };
    setTimeout(done, 6000); // garde-fou
    const tl = gsap.timeline({ onComplete: done });
    tl.to(c, { v: 100, duration: 1.5, ease: 'power2.inOut', onUpdate: () => { n.textContent = Math.round(c.v); } }, 0)
      .to(l, { scaleX: 1, duration: 1.5, ease: 'power2.inOut' }, 0)
      .to('.pre-in', { opacity: 0, y: -24, duration: 0.5, ease: 'power2.in' }, 1.6)
      .to(pre, { clipPath: 'inset(0 0 100% 0)', duration: 1, ease: 'expo.inOut' }, 1.75)
      .add(res, 2.2);
  });
}
document.fonts.ready.then(() => preloader().then(heroIn));

/* ---------- révélations des sections ---------- */
if (!rm) {
  $$('[data-lines]').forEach((c) => {
    const s = lines(c);
    gsap.set(s, { yPercent: 110 });
    ScrollTrigger.create({
      trigger: c, start: 'top 85%', once: true,
      onEnter: () => gsap.to(s, { yPercent: 0, duration: 1.1, ease: 'expo.out', stagger: 0.1 }),
    });
  });
  gsap.set('.rv', { opacity: 0, y: 30 });
  ScrollTrigger.batch('.rv', {
    start: 'top 90%', once: true,
    onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 1, ease: 'expo.out', stagger: 0.1 }),
  });
  $$('[data-clip]').forEach((el) => gsap.fromTo(el, { clipPath: 'inset(100% 0 0 0)' }, {
    clipPath: 'inset(0% 0 0 0)', duration: 1.6, ease: 'expo.out',
    scrollTrigger: { trigger: el, start: 'top 85%', once: true },
  }));
  gsap.from('.card', { x: 90, opacity: 0, duration: 1.3, stagger: 0.12, ease: 'expo.out', scrollTrigger: { trigger: '#rail', start: 'top 85%', once: true } });

  /* manifeste : les mots s'allument un par un */
  const m = $('#manifest');
  const words = m.textContent.trim().split(/\s+/);
  m.setAttribute('aria-label', m.textContent.trim());
  m.innerHTML = words.map((w) => `<span class="w" aria-hidden="true">${w}</span>`).join(' ');
  gsap.to($$('.w', m), {
    opacity: 1, ease: 'none', stagger: 0.12,
    scrollTrigger: { trigger: '.manifest', start: 'top 72%', end: 'bottom 62%', scrub: true },
  });

  /* méthode : le trait se trace */
  gsap.to('#trace', {
    scaleX: 1, ease: 'none',
    scrollTrigger: { trigger: '.steps', start: 'top 85%', end: 'bottom 70%', scrub: true },
  });
}

/* ---------- parallaxes et avis empilés ---------- */
if (!rm) {
  $$('.mf').forEach((el) => gsap.to(el, { y: +el.dataset.sp, ease: 'none', scrollTrigger: { trigger: '.manifest', start: 'top bottom', end: 'bottom top', scrub: true } }));
  gsap.fromTo('.qp1', { y: 60, rotate: -4 }, { y: -50, rotate: 3, ease: 'none', scrollTrigger: { trigger: '#devis', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.fromTo('.qp2', { y: 90, rotate: 8 }, { y: -90, rotate: -6, ease: 'none', scrollTrigger: { trigger: '#devis', start: 'top bottom', end: 'bottom top', scrub: true } });
  $$('.photo').forEach((p) => gsap.fromTo(p, { backgroundPositionY: '15%' }, { backgroundPositionY: '85%', ease: 'none', scrollTrigger: { trigger: p, start: 'top bottom', end: 'bottom top', scrub: true } }));
  $$('.step .sthumb').forEach((s, i) => gsap.fromTo(s, { scale: 0, rotate: -50 }, { scale: 1, rotate: 0, duration: 1.2, ease: 'elastic.out(1,0.55)', delay: i * 0.08, scrollTrigger: { trigger: s, start: 'top 90%', once: true } }));
  const stack = matchMedia('(min-width: 861px)');
  const revs = $$('.rev');
  if (stack.matches) {
    revs.forEach((r, i) => {
      if (i === revs.length - 1) return;
      gsap.to(r, { scale: 0.94, filter: 'brightness(0.5)', ease: 'none', scrollTrigger: { trigger: revs[i + 1], start: 'top 80%', end: 'top 22%', scrub: true } });
    });
  }
}

/* ---------- galerie éditoriale : dévoilement, parallaxe interne et décalage ---------- */
if (!rm) {
  $$('.gi').forEach((fig) => {
    const m = $('.gm', fig), p = $('.gp', fig), cap = $('figcaption', fig);
    gsap.set(m, { clipPath: 'inset(100% 0 0 0)' });
    gsap.set(cap, { opacity: 0, y: 24 });
    gsap.set(p, { scale: 1.3 });
    ScrollTrigger.create({
      trigger: fig, start: 'top 82%', once: true,
      onEnter: () => {
        gsap.to(m, { clipPath: 'inset(0% 0 0 0)', duration: 1.5, ease: 'expo.out' });
        gsap.to(p, { scale: 1.12, duration: 2, ease: 'expo.out' });
        gsap.to(cap, { opacity: 1, y: 0, duration: 1.1, ease: 'expo.out', delay: 0.5 });
      },
    });
    gsap.fromTo(p, { yPercent: -7 }, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: fig, start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.to(fig, { y: +fig.dataset.sp, ease: 'none', scrollTrigger: { trigger: '.gal-grid', start: 'top bottom', end: 'bottom top', scrub: true } });
  });
}

/* ---------- carrousel de réalisations (glisser, flèches, swipe) ---------- */
const rail = $('#rail');
const cardsEls = $$('.card', rail);
const step = () => Math.round(cardsEls[1].offsetLeft - cardsEls[0].offsetLeft) || 300; // distance exacte entre deux points d'accroche
$('#prev').addEventListener('click', () => rail.scrollBy({ left: -step(), behavior: rm ? 'auto' : 'smooth' }));
$('#next').addEventListener('click', () => rail.scrollBy({ left: step(), behavior: rm ? 'auto' : 'smooth' }));

let down = false, moved = false, sx = 0, sl = 0;
rail.addEventListener('pointerdown', (e) => {
  if (e.pointerType !== 'mouse') return; // le tactile utilise le défilement natif
  down = true; moved = false; sx = e.clientX; sl = rail.scrollLeft;
});
window.addEventListener('pointermove', (e) => {
  if (!down) return;
  const dx = e.clientX - sx;
  if (Math.abs(dx) > 5) { moved = true; rail.classList.add('drag'); }
  if (moved) rail.scrollLeft = sl - dx;
});
window.addEventListener('pointerup', () => {
  if (!down) return;
  down = false;
  rail.classList.remove('drag');
  setTimeout(() => (moved = false), 0);
});

/* fiche détaillée */
const dlg = $('#fiche');
const imgVar = { sejour: '--img-sejour', bain: '--img-bain', chambre: '--img-chambre', arche: '--img-arche' };
cardsEls.forEach((c) => {
  c.addEventListener('click', () => {
    if (moved) return;
    $('#f-t').textContent = c.dataset.t;
    $('#f-d').textContent = c.dataset.d;
    const fig = $('#f-fig');
    fig.style.backgroundImage = `var(${imgVar[c.dataset.k]})`;
    fig.setAttribute('aria-label', c.dataset.t);
    dlg.showModal();
    if (lenis) lenis.stop();
  });
});
dlg.addEventListener('close', () => lenis && lenis.start());
$('#f-x').addEventListener('click', () => dlg.close());
dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });

/* ---------- roue des teintes : on touche une teinte, on voit où elle a été utilisée ---------- */
const TEINTES = [
  { n: 'Ocre', c: '#c9923f', k: 'ocre', w: "L'enduit de la niche voûtée" },
  { n: 'Bois clair', c: '#c58f5c', k: 'boisclair', w: 'Les lattes de la salle de bain' },
  { n: 'Bois brut', c: '#8a5a2e', k: 'planches', w: 'Les planches du séjour' },
  { n: 'Ciel', c: '#79bcc4', k: 'ciel', w: 'Le ciel derrière le luminaire' },
  { n: 'Bois de vase', c: '#d1a47c', k: 'vase', w: 'Le vase en bois clair' },
  { n: 'Lin', c: '#e1d4b8', k: 'lin', w: 'Le rideau du séjour' },
  { n: 'Chêne ciré', c: '#b9632a', k: 'chene', w: 'La chaise de la niche' },
  { n: 'Vert feuillage', c: '#55762f', k: 'vert', w: 'Les plantes sous la verrière' },
];
const svg = $('#wsvg'), wimg = $('#wimg');
const NS = 'http://www.w3.org/2000/svg';
const R1 = 192, R0 = 108, N = TEINTES.length, GAP = 1.4;
const pt = (r, a) => [(r * Math.cos(a)).toFixed(2), (r * Math.sin(a)).toFixed(2)];
const paths = TEINTES.map((t, i) => {
  const mid = -90 + (i * 360) / N;
  const a0 = ((mid - 180 / N + GAP / 2) * Math.PI) / 180, a1 = ((mid + 180 / N - GAP / 2) * Math.PI) / 180;
  const [x0, y0] = pt(R1, a0), [x1, y1] = pt(R1, a1), [x2, y2] = pt(R0, a1), [x3, y3] = pt(R0, a0);
  const p = document.createElementNS(NS, 'path');
  p.setAttribute('d', `M${x0} ${y0}A${R1} ${R1} 0 0 1 ${x1} ${y1}L${x2} ${y2}A${R0} ${R0} 0 0 0 ${x3} ${y3}Z`);
  p.setAttribute('fill', t.c);
  p.setAttribute('tabindex', '0');
  p.setAttribute('role', 'button');
  p.setAttribute('aria-label', `${t.n} : ${t.w}`);
  p.dataset.cursor = 'Voir';
  p.addEventListener('click', () => pick(i));
  p.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(i); }
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); paths[(i + 1) % N].focus(); pick((i + 1) % N); }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); paths[(i + N - 1) % N].focus(); pick((i + N - 1) % N); }
  });
  svg.appendChild(p);
  return p;
});
let wrot = 0, wsel = -1;
function pick(i, instant) {
  if (i === wsel) return;
  wsel = i;
  const t = TEINTES[i];
  paths.forEach((p, k) => {
    const mid = ((-90 + (k * 360) / N) * Math.PI) / 180;
    const on = k === i;
    p.classList.toggle('sel', on);
    p.setAttribute('aria-pressed', on);
    p.style.transform = on ? `translate(${(Math.cos(mid) * 14).toFixed(1)}px,${(Math.sin(mid) * 14).toFixed(1)}px)` : 'none';
  });
  $('#wname').textContent = t.n;
  $('#wwhere').textContent = t.w;
  $('#wnum').textContent = `${String(i + 1).padStart(2, '0')} / ${String(N).padStart(2, '0')}`;
  wimg.style.backgroundImage = `var(--img-sw-${t.k})`;
  wimg.classList.remove('sw1'); void wimg.offsetWidth; if (!rm && !instant) wimg.classList.add('sw1');
  const target = -i * (360 / N);
  const delta = ((target - wrot + 540) % 360) - 180;
  wrot += delta;
  if (rm || instant) gsap.set(svg, { rotation: wrot });
  else gsap.to(svg, { rotation: wrot, duration: 1.4, ease: 'elastic.out(1,0.7)' });
}
pick(0, true);

/* ---------- planche d'ambiance : on attrape, on lance ---------- */
const boardEl = $('#board');
const mbs = $$('.mb', boardEl);
if (!rm) {
  gsap.set(mbs, { opacity: 0 });
  ScrollTrigger.create({
    trigger: boardEl, start: 'top 80%', once: true,
    onEnter: () => gsap.fromTo(mbs, { y: -240, rotation: (i) => (i % 2 ? 40 : -40), opacity: 0 }, { y: 0, rotation: (i, el) => parseFloat(el.style.getPropertyValue('--r')) || 0, opacity: 1, duration: 1.5, ease: 'elastic.out(1,0.55)', stagger: 0.07 }),
  });
}
if (fine && !rm) {
  let zi = 10;
  mbs.forEach((m) => {
    m.dataset.cursor = 'Glisser';
  });
  Draggable.create(mbs, {
    type: 'x,y', bounds: boardEl, inertia: true,
    onPress() { zi += 1; this.target.style.zIndex = zi; gsap.to(this.target, { scale: 1.06, duration: 0.4, ease: 'expo.out' }); boardEl.classList.add('used'); },
    onRelease() { gsap.to(this.target, { scale: 1, duration: 0.8, ease: 'elastic.out(1,0.5)' }); },
  });
}

/* ---------- curseur, boutons magnétiques, cartes qui s'inclinent (souris uniquement) ---------- */
if (fine && !rm) {
  const curEl = $('#cur'), cl = $('#curl');
  const qx = gsap.quickTo(curEl, 'x', { duration: 0.28, ease: 'power3' });
  const qy = gsap.quickTo(curEl, 'y', { duration: 0.28, ease: 'power3' });
  window.addEventListener('pointermove', (e) => { curEl.classList.add('on'); qx(e.clientX); qy(e.clientY); });
  document.addEventListener('pointerleave', () => curEl.classList.remove('on'));
  rail.dataset.cursor = 'Glisser';
  cardsEls.forEach((c) => { c.dataset.cursor = 'Voir'; });
  document.addEventListener('pointerover', (e) => {
    const lab = e.target.closest('[data-cursor]');
    const clk = e.target.closest('a,button,label.opt');
    curEl.classList.toggle('big', !!lab);
    cl.textContent = lab ? lab.dataset.cursor : '';
    curEl.classList.toggle('grow', !lab && !!clk);
  });

  $$('.btn:not(.fab), .arrows button').forEach((b) => {
    b.classList.add('mag');
    b.addEventListener('pointerenter', () => gsap.to(b, { scale: 1.07, duration: 0.5, ease: 'expo.out' }));
    b.addEventListener('pointermove', (e) => {
      const r = b.getBoundingClientRect();
      gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * 0.3, y: (e.clientY - r.top - r.height / 2) * 0.4, duration: 0.5, ease: 'power3.out' });
    });
    b.addEventListener('pointerleave', () => gsap.to(b, { x: 0, y: 0, scale: 1, duration: 1, ease: 'elastic.out(1,0.4)' }));
  });

  cardsEls.forEach((c) => {
    const im = $('.im', c);
    c.addEventListener('pointermove', (e) => {
      if (down) return;
      const r = c.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
      gsap.to(c, { rotationY: px * 10, rotationX: -py * 10, transformPerspective: 900, duration: 0.6, ease: 'power3.out' });
      gsap.to(im, { x: -px * 22, y: -py * 22, duration: 0.8, ease: 'power3.out' });
    });
    c.addEventListener('pointerleave', () => {
      gsap.to(c, { rotationX: 0, rotationY: 0, duration: 1, ease: 'elastic.out(1,0.5)' });
      gsap.to(im, { x: 0, y: 0, duration: 1, ease: 'power3.out' });
    });
  });
}

/* ---------- tunnel de devis ---------- */
const form = $('#qf');
const sets = $$('fieldset', form);
const bar = $('#bar'), count = $('#count'), back = $('#back'), nextq = $('#nextq'), err = $('#err');
let cur = 0;
function show(i) {
  cur = i;
  sets.forEach((s, k) => s.classList.toggle('on', k === i));
  bar.style.width = ((i + 1) / sets.length) * 100 + '%';
  count.textContent = `Question ${i + 1} sur ${sets.length}`;
  back.style.visibility = i ? 'visible' : 'hidden';
  nextq.textContent = i === sets.length - 1 ? 'Envoyer ma demande' : 'Suivant';
  err.textContent = '';
  check();
}
function check() {
  if (cur < sets.length - 1) nextq.disabled = !$('input:checked', sets[cur]);
  else nextq.disabled = false;
}
form.addEventListener('change', check);
back.addEventListener('click', () => cur && show(cur - 1));
nextq.addEventListener('click', async () => {
  if (cur < sets.length - 1) return show(cur + 1);
  const nom = form.nom.value.trim(), tel = form.tel.value.trim(), mail = form.email.value.trim();
  if (!nom) { err.textContent = 'Indiquez votre nom.'; form.nom.focus(); return; }
  if (!tel && !mail) { err.textContent = 'Indiquez un téléphone ou un e-mail.'; form.tel.focus(); return; }
  if (mail && !/^\S+@\S+\.\S+$/.test(mail)) { err.textContent = 'Cette adresse e-mail semble incorrecte.'; form.email.focus(); return; }
  nextq.disabled = true;
  try { // envoi Netlify Forms (fonctionne une fois le site en ligne)
    await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(new FormData(form)).toString() });
  } catch (e) { /* hors ligne ou maquette locale : on affiche quand même la confirmation */ }
  $('#formwrap').style.display = 'none';
  const mer = $('#merci');
  mer.classList.add('on');
  mer.focus();
});
form.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA') { e.preventDefault(); if (!nextq.disabled) nextq.click(); }
});
show(0);

/* ---------- mobile / rotation : on recalcule sans recharger ---------- */
const mqm = matchMedia('(max-width: 860px)');
mqm.addEventListener('change', () => ScrollTrigger.refresh());
window.addEventListener('load', () => ScrollTrigger.refresh());
document.fonts.ready.then(() => ScrollTrigger.refresh());
