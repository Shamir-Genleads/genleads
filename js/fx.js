// Phone and tablet menu
(() => {
  const nav = document.getElementById('nav');
  const btn = nav && nav.querySelector('.nav-toggle');
  if (!btn) return;
  const set = (open) => {
    nav.classList.toggle('menu-open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  btn.addEventListener('click', () => set(!nav.classList.contains('menu-open')));
  nav.querySelector('.nav-links').addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
  document.addEventListener('click', (e) => { if (!nav.contains(e.target)) set(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('menu-open')) { set(false); btn.focus(); }
  });
})();

// Footer signup: hands the email to WhatsApp so the request reaches a real inbox
(() => {
  const form = document.getElementById('newsForm');
  if (!form) return;
  const input = document.getElementById('newsEmail');
  const msg = document.getElementById('newsMsg');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!input.checkValidity() || !input.value.trim()) { msg.textContent = 'Enter a valid email address.'; input.focus(); return; }
    const email = input.value.trim();
    // Save the signup to the CRM too (fire and forget; WhatsApp still opens)
    fetch('https://n8n.genleadsagency.com/webhook/genleads-website-audit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, keepalive: true,
      body: JSON.stringify({ name: email, email, business: '', whatsapp: '', industry: '', problems: [], hasWebsite: '', site: '', adBudget: '', qualified: false, source: 'genleadsagency.com' + location.pathname, submittedAt: new Date().toISOString() }) }).catch(() => {});
    const text = encodeURIComponent(`Hi GenLeads, please add me to your updates: ${input.value.trim()}`);
    window.open(`https://wa.me/918667480588?text=${text}`, '_blank', 'noopener');
    msg.textContent = 'Opening WhatsApp to confirm your signup.';
  });
})();
