const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const photos = [...document.querySelectorAll('.photo')];
let scheduled = false;
function paint() {
  scheduled = false;
  if (reduced.matches) return;
  for (const photo of photos) {
    const box = photo.getBoundingClientRect();
    if (box.bottom < 0 || box.top > innerHeight) continue;
    const t = Math.min(1, Math.max(0, (innerHeight - box.top) / (innerHeight + box.height)));
    photo.style.setProperty('--shift', ((t - .5) * 10) + '%');
    photo.style.setProperty('--zoom', 1.12 + t * .10);
    photo.style.setProperty('--yaw', ((t - .5) * 5) + 'deg');
  }
}
function schedule() {
  if (!scheduled) { scheduled = true; requestAnimationFrame(paint); }
}
window.addEventListener('scroll', schedule, {passive:true});
window.addEventListener('resize', schedule);
reduced.addEventListener('change', schedule);
document.querySelector('details').addEventListener('toggle', schedule);
for (const card of document.querySelectorAll('[data-project]')) {
  const link = window.projectLinks?.[card.dataset.project];
  if (link && /^https?:\/\//i.test(link)) {
    card.href = link;
    card.setAttribute('aria-label', 'Visit ' + card.querySelector('h3').textContent);
  }
}
schedule();
