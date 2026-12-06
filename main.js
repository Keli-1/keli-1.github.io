{
const FALLBACK = 'https://github.com/Keli-1';
const PROJECTS = [
  ['finance-management-system','Finance Management System','Web app · Finance'],
  ['cybersecurity-monitoring','Cybersecurity Monitoring','Dashboard · Security'],
  ['e-commerce','E-commerce Store','Web app · Retail'],
  ['food-delivery','Food Delivery','Web app · Ordering'],
  ['recruitment','Recruitment Portal','Web app · HR'],
  ['rental-property','Rental Property','Web app · Real estate'],
  ['management-system','Management System','Web app · Operations'],
  ['social-media','Social Media App','Web app · Community'],
  ['learning-platform','Learning Platform','Web app · Education'],
  ['ai-chat','AI Chat Assistant','Web app · AI'],
];
const links = window.projectLinks || {};
const framed = window.self !== window.top; // inside a preview frame, let the host open links
if (framed) document.querySelectorAll('a.ext').forEach(a => a.removeAttribute('target'));
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// ---------- Project cards ----------
const track = document.getElementById('railTrack');
const totalEl = document.getElementById('railTotal');
if (totalEl) totalEl.textContent = String(PROJECTS.length).padStart(2, '0');
track.innerHTML = PROJECTS.map(([slug,title,tag],i) => {
  const url = (links[slug] || '').trim() || FALLBACK;
  return `<a class="pcard" href="${esc(url)}"${framed ? '' : ' target="_blank"'} rel="noopener noreferrer" aria-label="Open project: ${esc(title)}">
    <span class="pcard__num">${String(i+1).padStart(2,'0')}</span>
    <div class="pcard__img"><img src="assets/${slug}.webp" alt="${esc(title)} screenshot" loading="lazy"></div>
    <div class="pcard__body"><span class="pcard__tag">${esc(tag)}</span><h3 class="pcard__title">${esc(title)}</h3><span class="pcard__open">Open project <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M7 17 17 7M7 7h10v10"/></svg></span></div>
  </a>`;
}).join('');

// ---------- Contact form (opens the visitor's mail app) ----------
const form = document.getElementById('form'), err = document.getElementById('formErr');
form.addEventListener('submit', e => {
  e.preventDefault();
  let bad = null;
  for (const f of form.elements) {
    if (!f.name) continue;
    const ok = f.checkValidity() && f.value.trim() !== '';
    f.setAttribute('aria-invalid', ok ? 'false' : 'true');
    if (!ok && !bad) bad = f;
  }
  if (bad) { err.textContent = bad.name === 'email' ? 'Please enter a valid email address.' : 'Please fill in your ' + bad.name + '.'; bad.focus(); return; }
  err.textContent = '';
  const d = new FormData(form);
  const body = `${d.get('message')}\n\n— ${d.get('name')} (${d.get('email')})`;
  window.location.href = `mailto:ernestwemegah@gmail.com?subject=${encodeURIComponent('Project enquiry from ' + d.get('name'))}&body=${encodeURIComponent(body)}`;
  err.style.color = '#22D3EE';
  err.textContent = 'Opening your email app… If nothing opens, write to ernestwemegah@gmail.com.';
});

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const hasGSAP = typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined';
const loader = document.getElementById('loader');

if (reduce || !hasGSAP) {
  loader.remove();
  document.documentElement.classList.add('no-motion');
} else {
  gsap.registerPlugin(ScrollTrigger);

  // ---------- Smooth scroll ----------
  let lenis = null;
  if (typeof Lenis !== 'undefined') {
    lenis = new Lenis({ duration: 1.15, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }
  document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href'); const el = id === '#top' ? document.body : document.querySelector(id);
    if (!el) return; e.preventDefault();
    lenis ? lenis.scrollTo(el, { offset: id === '#top' ? 0 : -10, duration: 1.4 }) : el.scrollIntoView({ behavior: 'smooth' });
  }));

  // ---------- Split headings into words ----------
  document.querySelectorAll('.split').forEach(h => {
    h.innerHTML = h.textContent.trim().split(/\s+/).map(w => `<span class="w"><span>${esc(w)}</span></span>`).join(' ');
  });

  // ---------- Initial hidden states (set by JS so no-JS visitors see everything) ----------
  gsap.set('.hero__hi span, .hero__name .line', { yPercent: 110 });
  gsap.set('.hero .fade-in', { autoAlpha: 0, y: 30 });
  gsap.set('#heroCard', { autoAlpha: 0, rotationY: -35, rotationX: 18, z: -500 });
  gsap.set('#heroBadge', { autoAlpha: 0, x: -40 });
  gsap.set('#nav', { yPercent: -150 });

  // ---------- Preloader ----------
  const imgs = [...document.images].filter(i => !i.loading || i.loading !== 'lazy');
  let done = 0; const total = Math.max(imgs.length, 1);
  const counter = { v: 0 };
  const num = document.getElementById('loadNum'), bar = document.getElementById('loadBar');
  const show = v => { num.textContent = Math.round(v); bar.style.width = v + '%'; };
  const step = () => { done++; gsap.to(counter, { v: (done / total) * 100, duration: .4, ease: 'power2.out', onUpdate: () => show(counter.v), onComplete: done >= total ? finish : null }); };
  let finished = false;
  function finish() {
    if (finished) return; finished = true;
    gsap.timeline()
      .to(counter, { v: 100, duration: .3, onUpdate: () => show(counter.v) })
      .to(loader, { yPercent: -100, duration: .9, ease: 'expo.inOut' })
      .add(intro, '-=.35')
      .add(() => { loader.remove(); lenis && lenis.start(); ScrollTrigger.refresh(); });
  }
  imgs.forEach(i => (i.complete ? step() : (i.addEventListener('load', step, { once: true }), i.addEventListener('error', step, { once: true }))));
  if (!imgs.length) finish();
  setTimeout(finish, 4500); // never block the page on a slow image

  // ---------- Hero intro (plays once) ----------
  function intro() {
    return gsap.timeline({ defaults: { ease: 'expo.out' } })
      .to('#nav', { yPercent: 0, duration: 1 }, 0)
      .to('.hero__hi span', { yPercent: 0, duration: 1 }, .05)
      .to('.hero__name .line', { yPercent: 0, duration: 1.2, stagger: .1 }, .12)
      .to('#heroCard', { autoAlpha: 1, rotationY: 0, rotationX: 0, z: 0, duration: 1.8 }, .15)
      .to('.hero .fade-in', { autoAlpha: 1, y: 0, duration: 1, stagger: .1 }, .5)
      .to('#heroBadge', { autoAlpha: 1, x: 0, duration: 1 }, .9);
  }

  // ---------- Hero: scroll away in 3D (scrubbed) ----------
  gsap.set(['#heroStage', '#glassStage'], { transformPerspective: 1400, transformStyle: 'preserve-3d' });
  gsap.timeline({ scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: 1 } })
    .to('#heroStage', { rotationX: 28, rotationZ: -4, z: -260, yPercent: -12, autoAlpha: .15, ease: 'none' }, 0)
    .to('.hero__copy', { yPercent: -18, autoAlpha: .1, ease: 'none' }, 0);

  // Mouse tilt on the hero card (quickTo keeps it smooth, no jitter)
  const fine = matchMedia('(pointer:fine)').matches;
  if (fine) {
    const card = document.getElementById('heroCard');
    const rx = gsap.quickTo(card, 'rotationX', { duration: .8, ease: 'power3.out' });
    const ry = gsap.quickTo(card, 'rotationY', { duration: .8, ease: 'power3.out' });
    document.getElementById('hero').addEventListener('pointermove', e => {
      const px = e.clientX / innerWidth - .5, py = e.clientY / innerHeight - .5;
      ry(px * 18); rx(-py * 14);
      card.style.setProperty('--mx', (px + .5) * 100 + '%'); card.style.setProperty('--my', (py + .5) * 100 + '%');
    });
  }

  // ---------- Reveals: play ONCE, never hide again ----------
  document.querySelectorAll('.split').forEach(h => gsap.from(h.querySelectorAll('.w>span'), {
    yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: .06,
    scrollTrigger: { trigger: h, start: 'top 85%', once: true }
  }));
  gsap.set('.fade-up', { autoAlpha: 0, y: 40 });
  ScrollTrigger.batch('.fade-up', {
    start: 'top 88%', once: true,
    onEnter: els => gsap.to(els, { autoAlpha: 1, y: 0, duration: .9, ease: 'power3.out', stagger: .08, overwrite: true })
  });

  // ---------- Work: banner parallax + pinned 3D rail ----------
  gsap.fromTo('#workBg', { yPercent: -8, scale: 1.15 }, { yPercent: 8, scale: 1, ease: 'none', scrollTrigger: { trigger: '.work__banner', start: 'top bottom', end: 'bottom top', scrub: true } });

  const mm = gsap.matchMedia();
  mm.add('(min-width: 861px)', () => {
    const cards = gsap.utils.toArray('.pcard');
    const dist = () => track.scrollWidth - innerWidth;
    const slide = gsap.to(track, { x: () => -dist(), ease: 'none',
      scrollTrigger: { trigger: '#rail', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1,
        onUpdate: s => { const n = PROJECTS.length; document.getElementById('railNow').textContent = String(Math.min(n, Math.floor(s.progress * (n - .001)) + 1)).padStart(2, '0'); } } });
    cards.forEach(c => gsap.fromTo(c, { rotationY: -32, z: -160, autoAlpha: .45 }, { rotationY: 0, z: 0, autoAlpha: 1, ease: 'none',
      scrollTrigger: { trigger: c, containerAnimation: slide, start: 'left 100%', end: 'left 55%', scrub: true } }));
  });
  mm.add('(max-width: 860px)', () => {
    gsap.utils.toArray('.pcard').forEach(c => gsap.from(c, { autoAlpha: 0, y: 60, rotationX: 18, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: c, start: 'top 90%', once: true } }));
  });

  // ---------- About: depth parallax + timeline progress ----------
  gsap.fromTo('#aboutFull', { y: 80, rotationY: 14, rotationZ: 3 }, { y: -40, rotationY: -6, rotationZ: -1, ease: 'none', scrollTrigger: { trigger: '.about', start: 'top bottom', end: 'bottom top', scrub: 1 } });
  gsap.fromTo('#aboutPortrait', { y: 160, scale: .7 }, { y: -60, scale: 1, ease: 'none', scrollTrigger: { trigger: '.about', start: 'top bottom', end: 'center top', scrub: 1 } });
  const tl = document.getElementById('tlLine');
  ScrollTrigger.create({ trigger: '#timeline', start: 'top 75%', end: 'bottom 55%', scrub: true, onUpdate: s => tl.style.setProperty('--p', s.progress.toFixed(3)) });

  // ---------- Connect: glass card rises into place, then follows the pointer ----------
  gsap.fromTo('#glassStage', { rotationX: 55, y: 160, z: -200, autoAlpha: 0 }, { rotationX: 0, y: 0, z: 0, autoAlpha: 1, ease: 'none', scrollTrigger: { trigger: '.connect', start: 'top 85%', end: 'top 20%', scrub: 1 } });
  gsap.fromTo('#connectBg', { scale: 1.2 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.connect', start: 'top bottom', end: 'bottom top', scrub: true } });
  if (fine) {
    const g = document.getElementById('glass');
    const gx = gsap.quickTo(g, 'rotationY', { duration: .9, ease: 'power3.out' });
    const gy = gsap.quickTo(g, 'rotationX', { duration: .9, ease: 'power3.out' });
    const area = document.getElementById('connect');
    area.addEventListener('pointermove', e => {
      const r = g.getBoundingClientRect();
      const px = (e.clientX - (r.left + r.width / 2)) / innerWidth, py = (e.clientY - (r.top + r.height / 2)) / innerHeight;
      gx(px * 22); gy(-py * 18);
      g.style.setProperty('--gx', ((e.clientX - r.left) / r.width * 100) + '%'); g.style.setProperty('--gy', ((e.clientY - r.top) / r.height * 100) + '%');
    });
    area.addEventListener('pointerleave', () => { gx(0); gy(0); });
  }

  // ---------- Contact: the Enter key tilts up into view ----------
  gsap.fromTo('#keyImg', { rotationX: 40, rotationZ: -6, scale: .82, y: 120, transformPerspective: 1200 }, { rotationX: 0, rotationZ: 0, scale: 1, y: 0, ease: 'none', scrollTrigger: { trigger: '#keyStage', start: 'top 95%', end: 'center 55%', scrub: 1 } });
  const sendBtn = form.querySelector('button');
  sendBtn.addEventListener('pointerenter', () => gsap.to('#keyImg', { scale: .96, y: 8, duration: .25, ease: 'power2.out' }));
  sendBtn.addEventListener('pointerleave', () => gsap.to('#keyImg', { scale: 1, y: 0, duration: .5, ease: 'elastic.out(1,.5)' }));

  // ---------- Nav: hide on scroll down, show on scroll up, highlight section ----------
  const nav = document.getElementById('nav');
  ScrollTrigger.create({ start: 'top -120', end: 'max', onUpdate: s => nav.classList.toggle('is-hidden', s.direction === 1 && s.scroll() > 400) });
  ['work','about','connect','contact'].forEach(id => ScrollTrigger.create({ trigger: '#' + id, start: 'top 50%', end: 'bottom 50%',
    onToggle: s => document.querySelectorAll('.nav__links a').forEach(a => a.classList.toggle('is-active', s.isActive && a.getAttribute('href') === '#' + id)) }));
  gsap.to('#progress', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: .3 } });

  // ---------- Magnetic buttons ----------
  if (fine) document.querySelectorAll('.magnetic').forEach(b => {
    const x = gsap.quickTo(b, 'x', { duration: .5, ease: 'elastic.out(1,.4)' }), y = gsap.quickTo(b, 'y', { duration: .5, ease: 'elastic.out(1,.4)' });
    b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * .3); y((e.clientY - r.top - r.height / 2) * .3); });
    b.addEventListener('pointerleave', () => { x(0); y(0); });
  });

  addEventListener('load', () => ScrollTrigger.refresh());
}

// ---------- Hero 3D scene: a glowing network shield ----------
if (typeof THREE !== 'undefined' && !reduce) {
  const canvas = document.getElementById('gl');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, .1, 100); camera.position.set(0, 0, 9);
  const group = new THREE.Group(); scene.add(group);

  const ico = new THREE.IcosahedronGeometry(2.6, 1);
  const wire = new THREE.LineSegments(new THREE.WireframeGeometry(ico), new THREE.LineBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: .35 }));
  group.add(wire);
  const nodes = new THREE.Points(ico, new THREE.PointsMaterial({ color: 0x9ff3ff, size: .09, transparent: true, opacity: .95 }));
  group.add(nodes);
  const inner = new THREE.Mesh(new THREE.IcosahedronGeometry(1.5, 0), new THREE.MeshBasicMaterial({ color: 0xf5a524, wireframe: true, transparent: true, opacity: .35 }));
  group.add(inner);

  const N = 1400, pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { const r = 6 + Math.random() * 14, t = Math.random() * Math.PI * 2, p = Math.acos(2 * Math.random() - 1);
    pos[i*3] = r * Math.sin(p) * Math.cos(t); pos[i*3+1] = r * Math.sin(p) * Math.sin(t) * .6; pos[i*3+2] = r * Math.cos(p) - 6; }
  const dustGeo = new THREE.BufferGeometry(); dustGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: 0x5b7aa6, size: .035, transparent: true, opacity: .8 }));
  scene.add(dust);

  const size = () => { const w = canvas.clientWidth, h = canvas.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    group.position.x = w > 860 ? 3.6 : 0; group.position.y = w > 860 ? 0 : -1.5; };
  size(); new ResizeObserver(size).observe(canvas);

  let mx = 0, my = 0, scrollP = 0, visible = true;
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; });
  if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.create({ trigger: '#hero', start: 'top top', end: 'bottom top', onUpdate: s => scrollP = s.progress });
  new IntersectionObserver(([e]) => visible = e.isIntersecting).observe(canvas);

  const clock = new THREE.Clock();
  (function frame() {
    requestAnimationFrame(frame);
    if (!visible) return;
    const t = clock.getElapsedTime();
    group.rotation.y = t * .18 + mx * .6 + scrollP * 2.2;
    group.rotation.x = Math.sin(t * .3) * .12 + my * .4 + scrollP * .8;
    inner.rotation.y = -t * .35; inner.rotation.z = t * .2;
    group.scale.setScalar(1 + Math.sin(t * 1.2) * .015 + scrollP * .35);
    dust.rotation.y = t * .02 + mx * .15; dust.rotation.x = my * .08;
    camera.position.z = 9 - scrollP * 3;
    renderer.render(scene, camera);
  })();
}
}
