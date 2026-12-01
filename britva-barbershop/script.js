/*
 * Telegram integration.
 * A bot token must never live in front-end code (anyone could read it and spam the chat).
 * Requests go through a tiny serverless proxy instead — see telegram-worker.js.
 * Leave TELEGRAM_ENDPOINT empty to run in demo mode (shows a preview of the message).
 */
const TELEGRAM_ENDPOINT = '';

// Mobile menu
const burger = document.getElementById('burger');
const nav = document.getElementById('nav');
burger.addEventListener('click', () => {
  const open = nav.classList.toggle('is-open');
  burger.setAttribute('aria-expanded', open);
});
nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  nav.classList.remove('is-open');
  burger.setAttribute('aria-expanded', 'false');
}));

// Before / after slider
const compare = document.getElementById('compare');
document.getElementById('compareRange').addEventListener('input', e => {
  compare.style.setProperty('--pos', e.target.value + '%');
});

// Booking form
const form = document.getElementById('bookingForm');
const msg = document.getElementById('formMsg');
const submitBtn = form.querySelector('button[type="submit"]');
const pad = n => String(n).padStart(2, '0');
const today = new Date();
form.elements.date.min = `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`;

function validate() {
  const rules = {
    service: v => v !== '',
    date: v => v !== '',
    time: v => v !== '',
    name: v => v.trim().length > 1,
    phone: v => /^\+?[\d\s()-]{10,}$/.test(v.trim()),
  };
  let ok = true;
  for (const [field, test] of Object.entries(rules)) {
    const el = form.elements[field];
    const valid = test(el.value);
    el.classList.toggle('is-invalid', !valid);
    if (!valid) ok = false;
  }
  return ok;
}

function buildMessage(data) {
  const date = new Date(data.date).toLocaleDateString('uk-UA', { weekday: 'short', day: 'numeric', month: 'long' });
  return [
    '✂️ Новий запис',
    '',
    `👤 ${data.name}`,
    `📞 ${data.phone}`,
    `💈 ${data.service}`,
    `🧔 Майстер: ${data.master}`,
    `🗓 ${date}, ${data.time}`,
  ].join('\n');
}

async function sendToTelegram(text) {
  const res = await fetch(TELEGRAM_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  });
  if (!res.ok) throw new Error('send failed');
}

const modal = document.getElementById('tgModal');
const closeModal = () => { modal.hidden = true; };
document.getElementById('tgClose').addEventListener('click', closeModal);
modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

form.addEventListener('submit', async e => {
  e.preventDefault();
  if (!validate()) {
    msg.textContent = 'Заповніть, будь ласка, виділені поля.';
    msg.className = 'form__msg err';
    return;
  }
  const data = Object.fromEntries(new FormData(form));
  const text = buildMessage(data);

  if (!TELEGRAM_ENDPOINT) {
    document.getElementById('tgMsg').textContent = text;
    modal.hidden = false;
    msg.textContent = `Дякуємо, ${data.name.trim()}! Заявку прийнято (демо).`;
    msg.className = 'form__msg ok';
    form.reset();
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = 'Надсилаємо…';
  try {
    await sendToTelegram(text);
    msg.textContent = `Дякуємо, ${data.name.trim()}! Адміністратор зв'яжеться з вами.`;
    msg.className = 'form__msg ok';
    form.reset();
  } catch {
    msg.textContent = 'Не вдалося надіслати. Зателефонуйте нам, будь ласка.';
    msg.className = 'form__msg err';
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Надіслати заявку';
  }
});

// Reveal on scroll
const io = new IntersectionObserver(entries => entries.forEach(entry => {
  if (entry.isIntersecting) { entry.target.classList.add('is-visible'); io.unobserve(entry.target); }
}), { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));
