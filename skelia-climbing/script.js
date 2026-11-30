// Mobile menu
const burger = document.getElementById('burger');
const nav = document.getElementById('nav');
burger.addEventListener('click', () => {
  const open = nav.classList.toggle('is-open');
  burger.setAttribute('aria-expanded', open);
});
nav.querySelectorAll('a').forEach(a =>
  a.addEventListener('click', () => {
    nav.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
  })
);

// Open / closed status (8:00–23:00)
(() => {
  const pill = document.querySelector('.pill');
  const hour = new Date().getHours();
  if (hour < 8 || hour >= 23) {
    pill.querySelector('.dot').classList.add('is-closed');
    pill.lastChild.textContent = 'Зараз зачинено · відкриємось о 8:00';
  }
})();

// Animated counters
const counters = document.querySelectorAll('[data-count]');
const countObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    const target = +el.dataset.count;
    const start = performance.now();
    const duration = 1400;
    const tick = now => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased).toLocaleString('uk-UA');
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    countObserver.unobserve(el);
  });
}, { threshold: 0.5 });
counters.forEach(c => countObserver.observe(c));

// Schedule filters
const filters = document.querySelectorAll('.filter');
const rows = document.querySelectorAll('.row');
filters.forEach(btn =>
  btn.addEventListener('click', () => {
    filters.forEach(f => f.classList.toggle('is-active', f === btn));
    const type = btn.dataset.filter;
    rows.forEach(r => r.classList.toggle('is-hidden', type !== 'all' && r.dataset.type !== type));
  })
);

// Price toggle
const toggles = document.querySelectorAll('.toggle__btn');
toggles.forEach(btn =>
  btn.addEventListener('click', () => {
    const period = btn.dataset.period;
    toggles.forEach(t => t.classList.toggle('is-active', t === btn));
    document.querySelectorAll('.plan__price').forEach(price => {
      const num = price.querySelector('b');
      const label = price.querySelector('span');
      num.textContent = num.dataset[period];
      label.textContent = label.dataset[`${period}Label`];
      price.classList.remove('price-flip');
      void price.offsetWidth; // restart animation
      price.classList.add('price-flip');
    });
  })
);

// FAQ: keep only one open
const details = document.querySelectorAll('.faq details');
details.forEach(d =>
  d.addEventListener('toggle', () => {
    if (d.open) details.forEach(o => o !== d && (o.open = false));
  })
);

// Signup form
const form = document.getElementById('signupForm');
const msg = document.getElementById('signupMsg');
form.addEventListener('submit', e => {
  e.preventDefault();
  const name = form.elements.name;
  const phone = form.elements.phone;
  const nameOk = name.value.trim().length > 1;
  const phoneOk = /^\+?[\d\s()-]{10,}$/.test(phone.value.trim());
  name.classList.toggle('is-invalid', !nameOk);
  phone.classList.toggle('is-invalid', !phoneOk);
  if (!nameOk || !phoneOk) {
    msg.textContent = 'Вкажіть ім\'я та коректний номер телефону.';
    return;
  }
  msg.textContent = `Готово, ${name.value.trim()}! Передзвонимо протягом 15 хвилин.`;
  form.reset();
});

// Reveal on scroll
const revealObserver = new IntersectionObserver(entries =>
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    }
  }), { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));
