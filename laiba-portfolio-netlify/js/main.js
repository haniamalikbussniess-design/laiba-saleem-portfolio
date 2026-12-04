(() => {
  'use strict';

  // ---- Contact settings (edit these) ----
  // Contact email shown on the page and used as the fallback.
  const CONTACT_EMAIL = 'hania.malik.bussniess@gmail.com';
  // To really deliver messages, paste a form-service endpoint here
  // (e.g. a Formspree URL like https://formspree.io/f/xxxxxxx).
  // If left empty, the form opens the visitor's email app instead.
  const FORM_ENDPOINT = '';

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  $('#year').textContent = new Date().getFullYear();
  const mailLink = $('#emailLink');
  mailLink.href = 'mailto:' + CONTACT_EMAIL;
  mailLink.textContent = CONTACT_EMAIL;

  // ---- Nav ----
  const nav = $('#nav'), burger = $('#burger'), menu = $('#menu');
  const onScroll = () => nav.classList.toggle('scrolled', scrollY > 10);
  onScroll(); addEventListener('scroll', onScroll, { passive: true });
  burger.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    burger.setAttribute('aria-expanded', open);
  });
  $$('a', menu).forEach(a => a.addEventListener('click', () => {
    menu.classList.remove('open'); burger.setAttribute('aria-expanded', 'false');
  }));

  // ---- Active link + reveal ----
  const links = $$('.menu a:not(.btn)');
  const secObs = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach(s => secObs.observe(s));

  const revObs = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); revObs.unobserve(e.target); }
  }), { threshold: .12 });
  $$('.reveal').forEach((el, i) => { el.style.transitionDelay = (i % 4) * 80 + 'ms'; revObs.observe(el); });

  // ---- Form ----
  const form = $('#form'), status = $('#status');
  const rules = {
    name: v => v.trim().length >= 2 || 'Please enter your name (at least 2 characters).',
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || 'Please enter a valid email address.',
    message: v => v.trim().length >= 10 || 'Please write at least 10 characters.'
  };
  const check = el => {
    const res = rules[el.name](el.value), field = el.closest('.field');
    field.classList.toggle('invalid', res !== true);
    $('.err', field).textContent = res === true ? '' : res;
    return res === true;
  };
  const fields = ['name', 'email', 'message'].map(n => form.elements[n]);
  fields.forEach(el => {
    el.addEventListener('blur', () => check(el));
    el.addEventListener('input', () => el.closest('.field').classList.contains('invalid') && check(el));
  });

  form.addEventListener('submit', async e => {
    e.preventDefault();
    status.className = 'status'; status.textContent = '';
    const valid = fields.map(check).every(Boolean);
    if (!valid) { fields.find(el => el.closest('.field').classList.contains('invalid')).focus(); return; }
    if (form.elements.website.value) return; // honeypot (spam bots)

    const data = Object.fromEntries(fields.map(el => [el.name, el.value.trim()]));
    const btn = $('button', form); btn.disabled = true;
    try {
      if (FORM_ENDPOINT) {
        const r = await fetch(FORM_ENDPOINT, {
          method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(data)
        });
        if (!r.ok) throw new Error('send failed');
        status.textContent = 'Thank you! Your message has been sent. I will get back to you soon.';
      } else {
        const body = `${data.message}\n\nFrom: ${data.name} (${data.email})`;
        location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Portfolio inquiry from ' + data.name)}&body=${encodeURIComponent(body)}`;
        status.textContent = 'Thank you! Your email app is opening so you can send this message.';
      }
      status.classList.add('ok'); form.reset();
    } catch {
      status.textContent = 'Sorry, something went wrong. Please email me directly at ' + CONTACT_EMAIL + '.';
      status.classList.add('bad');
    } finally { btn.disabled = false; }
  });
})();
