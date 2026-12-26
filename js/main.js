const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Marquees: repeat items until each half is wider than the screen, so wide monitors never see a gap
document.querySelectorAll('.marquee-track').forEach((t) => {
  const base = t.innerHTML;
  let guard = 0;
  while (t.scrollWidth < Math.max(innerWidth, 2560) && guard++ < 6) t.innerHTML += base;
  t.innerHTML += t.innerHTML;
});

// Hero: rotating last line
const rots = [...document.querySelectorAll('.rot')];
if (rots.length && !reduce) {
  let cur = 0;
  setInterval(() => {
    const prev = rots[cur];
    prev.classList.remove('on'); prev.classList.add('out');
    setTimeout(() => prev.classList.remove('out'), 900);
    cur = (cur + 1) % rots.length;
    rots[cur].classList.add('on');
  }, 2600);
}

// Nav: solid on scroll, dark variant over dark sections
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

// Hero chat: messages arrive one by one, then loop
const stage = document.getElementById('stage');
if (stage && !reduce) {
  stage.classList.add('seq');
  const typing = stage.querySelector('.typing');
  const times = { 1: 900, 2: 1600, 3: 2900, 4: 4400, 5: 5800 };
  const play = () => {
    stage.querySelectorAll('[data-step]').forEach((el) => el.classList.remove('on'));
    typing.classList.remove('done');
    Object.entries(times).forEach(([n, t]) => setTimeout(() => {
      stage.querySelectorAll(`[data-step="${n}"]`).forEach((el) => el.classList.add('on'));
      if (n === '3') typing.classList.add('done');
    }, t));
    setTimeout(play, 12000);
  };
  play();
}

// Homepage video: poster until play, then the native player takes over
const videoBox = document.getElementById('videoBox');
const vsl = videoBox?.querySelector('.vsl');
if (videoBox && vsl) {
  videoBox.addEventListener('click', () => {
    if (videoBox.classList.contains('is-playing')) return;
    videoBox.classList.add('is-playing');
    vsl.controls = true;
    vsl.play();
  });
}

// Services: on desktop one card at a time, advancing every 3 seconds
const track = document.getElementById('systemTrack');
if (track) {
  const vp = track.parentElement;
  const bar = document.getElementById('sysProgress');
  const cards = [...track.querySelectorAll('.sys-card')];
  const wide = matchMedia('(min-width: 981px)');
  let i = 0, timer = null, visible = false, held = false;
  const show = (n) => {
    i = n;
    const c = cards[i];
    track.style.transform = `translateX(${vp.clientWidth / 2 - (c.offsetLeft + c.offsetWidth / 2)}px)`;
    bar.style.width = `${((i + 1) / cards.length) * 100}%`;
  };
  const sync = () => {
    clearInterval(timer);
    timer = null;
    if (!wide.matches) { track.style.transform = ''; return; }
    show(i);
    if (visible && !held && !reduce) timer = setInterval(() => show((i + 1) % cards.length), 3000);
  };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); }, { threshold: 0.4 }).observe(vp);
  addEventListener('resize', sync);
  // Tabbing to a link makes the browser scroll this box, which would push the cards off-centre
  vp.addEventListener('scroll', () => { if (wide.matches) vp.scrollLeft = 0; });
  // Side buttons: move one card, then auto-play counts its 3 seconds again
  vp.querySelectorAll('.sys-arrow').forEach((b) => b.addEventListener('click', () => {
    i = (i + Number(b.dataset.dir) + cards.length) % cards.length;
    sync();
  }));
  // Hold still while someone is on a card with the keyboard
  const hold = (on) => { held = on; sync(); };
  vp.addEventListener('focusin', (e) => {
    const n = cards.indexOf(e.target.closest('.sys-card'));
    if (n < 0 || !e.target.matches(':focus-visible')) return;
    i = n;
    hold(true);
  });
  vp.addEventListener('focusout', () => hold(false));
  sync();
}

// Homepage mini booking: pick a date and time, then continue to the audit form
(() => {
  const cal = document.getElementById('bkCal');
  if (!cal) return;
  const slots = [...document.querySelectorAll('#bkSlots button')];
  const book = document.getElementById('bkBook');
  const note = document.getElementById('bkNoteText');
  const month = document.getElementById('bkMonth');
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const monday = new Date(today); monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));
  let day = null, time = null;
  cal.innerHTML = ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d) => `<span class="dow">${d}</span>`).join('');
  for (let i = 0; i < 14; i++) {
    const d = new Date(monday); d.setDate(monday.getDate() + i);
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = d.getDate();
    b.disabled = d < today || d.getDay() === 0;
    if (d.getTime() === today.getTime()) b.classList.add('today');
    b.setAttribute('aria-label', d.toDateString());
    b.addEventListener('click', () => { day = d; closePast(); cal.querySelectorAll('button').forEach((x) => x.classList.toggle('sel', x === b)); update(); });
    cal.appendChild(b);
  }
  // Times that have already passed today cannot be picked
  function closePast() {
    const now = new Date();
    slots.forEach((b) => {
      const [h, m] = b.dataset.t.split(':');
      const at = new Date(day); at.setHours(+h, +m);
      b.disabled = at <= now;
      if (b.disabled && time === b.dataset.t) { time = null; b.classList.remove('sel'); }
    });
  }
  const first = new Date(monday), last = new Date(monday); last.setDate(monday.getDate() + 13);
  const mName = (d) => d.toLocaleDateString(undefined, { month: 'long' });
  month.textContent = mName(first) === mName(last) ? `${mName(first)} ${first.getFullYear()}` : `${mName(first)} – ${mName(last)} ${last.getFullYear()}`;
  slots.forEach((b) => b.addEventListener('click', () => { time = b.dataset.t; slots.forEach((x) => x.classList.toggle('sel', x === b)); update(); }));
  function update() {
    if (day && time) {
      const label = `${day.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })}, ${slots.find((s) => s.dataset.t === time).textContent}`;
      note.textContent = `${label} selected. Confirm it after a few quick questions.`;
      book.textContent = `Book ${label}`;
      book.classList.add('ready');
      const y = day.getFullYear(), m = String(day.getMonth() + 1).padStart(2, '0'), dd = String(day.getDate()).padStart(2, '0');
      try { localStorage.setItem('genleads-audit-pref', JSON.stringify({ date: `${y}-${m}-${dd}`, time, label })); } catch {}
    } else {
      book.textContent = 'Book now';
      book.classList.remove('ready');
      note.textContent = day ? 'Now pick a time.' : 'Pick a date and time. Reminders are sent on WhatsApp.';
    }
  }
})();
