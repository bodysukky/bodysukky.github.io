// Header shadow on scroll
const header = document.querySelector('.header');
const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 10);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Mobile menu
const burger = document.getElementById('burger');
const nav = document.getElementById('nav');
burger.addEventListener('click', () => {
  const open = nav.classList.toggle('is-open');
  burger.setAttribute('aria-expanded', open);
});
nav.querySelectorAll('a').forEach(link =>
  link.addEventListener('click', () => {
    nav.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
  })
);

// Menu tabs
const tabs = document.querySelectorAll('.tab');
const panels = document.querySelectorAll('.menu__panel');
tabs.forEach(tab =>
  tab.addEventListener('click', () => {
    tabs.forEach(t => t.classList.toggle('is-active', t === tab));
    panels.forEach(p => p.classList.toggle('is-active', p.dataset.panel === tab.dataset.tab));
  })
);

// Toast
const toast = document.getElementById('toast');
let toastTimer;
function showToast(text) {
  toast.textContent = text;
  toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2400);
}

// Add to cart (demo)
let cartCount = 0;
document.querySelectorAll('.add').forEach(btn =>
  btn.addEventListener('click', () => {
    cartCount++;
    showToast(`«${btn.dataset.name}» у кошику · всього: ${cartCount}`);
  })
);

// Booking form validation
const form = document.getElementById('booking');
const msg = document.getElementById('formMsg');
const dateInput = form.elements.date;
dateInput.min = new Date().toISOString().split('T')[0];

form.addEventListener('submit', e => {
  e.preventDefault();
  let valid = true;
  ['name', 'phone', 'date'].forEach(field => {
    const input = form.elements[field];
    let ok = input.value.trim() !== '';
    if (field === 'phone') ok = /^\+?[\d\s()-]{10,}$/.test(input.value.trim());
    input.classList.toggle('is-invalid', !ok);
    if (!ok) valid = false;
  });

  if (!valid) {
    msg.textContent = 'Перевірте, будь ласка, виділені поля.';
    msg.className = 'form__msg err';
    return;
  }
  msg.textContent = `Дякуємо, ${form.elements.name.value.trim()}! Ми зателефонуємо для підтвердження.`;
  msg.className = 'form__msg ok';
  form.reset();
});

// Reveal on scroll
const observer = new IntersectionObserver(
  entries => entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    }
  }),
  { threshold: 0.15 }
);
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
