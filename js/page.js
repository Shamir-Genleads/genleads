// Shared behaviour for inner pages (service, about, contact, legal)
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

const nav = document.getElementById('nav');
const updateNav = () => {
  nav.classList.toggle('scrolled', scrollY > 20);
  nav.style.pointerEvents = 'none';
  const el = document.elementFromPoint(innerWidth / 2, 80);
  nav.style.pointerEvents = '';
  nav.classList.toggle('on-dark', !!(el && el.closest('.dark')));
};
let navQueued = false;
addEventListener('scroll', () => {
  if (navQueued) return;
  navQueued = true;
  requestAnimationFrame(() => { navQueued = false; updateNav(); });
}, { passive: true });
updateNav();

// Rotating headline line
const rots = [...document.querySelectorAll('.rot')];
if (rots.length > 1 && !reduce) {
  let cur = 0;
  setInterval(() => {
    const prev = rots[cur];
    prev.classList.remove('on'); prev.classList.add('out');
    setTimeout(() => prev.classList.remove('out'), 900);
    cur = (cur + 1) % rots.length;
    rots[cur].classList.add('on');
  }, 2600);
}
