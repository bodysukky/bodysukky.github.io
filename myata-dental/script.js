const fmt = n => n.toLocaleString('uk-UA');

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

/* ---------- Price calculator ---------- */
const serviceInputs = document.querySelectorAll('#services-list input');
const totalEl = document.getElementById('total');
const listEl = document.getElementById('summaryList');
const installment = document.getElementById('installment');
const monthly = document.getElementById('monthly');

function updateCalc() {
  let total = 0;
  listEl.innerHTML = '';
  serviceInputs.forEach(input => {
    if (!input.checked) return;
    const price = +input.dataset.price;
    total += price;
    const name = input.closest('.service').querySelector('b').textContent;
    const li = document.createElement('li');
    li.innerHTML = `<span></span><span>${price ? fmt(price) + ' ₴' : 'безкоштовно'}</span>`;
    li.firstChild.textContent = name;
    listEl.appendChild(li);
  });
  totalEl.textContent = fmt(total);
  totalEl.classList.remove('bump');
  void totalEl.offsetWidth;
  totalEl.classList.add('bump');

  monthly.hidden = !installment.checked || total === 0;
  monthly.querySelector('b').textContent = fmt(Math.ceil(total / 6));
}
serviceInputs.forEach(i => i.addEventListener('change', updateCalc));
installment.addEventListener('change', updateCalc);
updateCalc();

/* ---------- Doctors slider ---------- */
const track = document.getElementById('doctorsTrack');
const step = () => track.querySelector('.doctor').offsetWidth + 20;
document.getElementById('next').addEventListener('click', () => track.scrollBy({ left: step() }));
document.getElementById('prev').addEventListener('click', () => track.scrollBy({ left: -step() }));

/* ---------- Booking ---------- */
const daysEl = document.getElementById('days');
const slotsEl = document.getElementById('slots');
const sDoctor = document.getElementById('sDoctor');
const sDate = document.getElementById('sDate');
const sTime = document.getElementById('sTime');
const doctorSelect = document.getElementById('doctorSelect');
const TIMES = ['09:00', '10:00', '11:30', '13:00', '14:00', '15:30', '16:30', '17:30', '18:00', '19:00', '19:30', '20:00'];

let chosenDate = null;
let chosenTime = null;

// Deterministic "busy" slots per date + doctor, so demo looks realistic
function isBusy(date, time, doctorIdx) {
  const seed = date.getDate() * 31 + date.getMonth() * 7 + TIMES.indexOf(time) * 13 + doctorIdx * 17;
  return (seed * 9301 + 49297) % 233280 / 233280 < 0.35;
}

function isPast(date, time) {
  const now = new Date();
  if (date.toDateString() !== now.toDateString()) return false;
  const [h, m] = time.split(':').map(Number);
  return h < now.getHours() || (h === now.getHours() && m <= now.getMinutes());
}

const hasFreeSlot = date =>
  TIMES.some(t => !isPast(date, t) && !isBusy(date, t, doctorSelect.selectedIndex));

function renderDays() {
  const today = new Date();
  let selected = false;
  for (let i = 0; i < 7; i++) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'day';
    const wd = i === 0 ? 'сьог.' : d.toLocaleDateString('uk-UA', { weekday: 'short' });
    btn.innerHTML = `<small>${wd}</small><b>${d.getDate()}</b>`;
    btn.addEventListener('click', () => selectDay(btn, d));
    daysEl.appendChild(btn);
    if (!selected && hasFreeSlot(d)) {
      selectDay(btn, d);
      selected = true;
    }
  }
}

function selectDay(btn, date) {
  daysEl.querySelectorAll('.day').forEach(b => b.classList.toggle('is-active', b === btn));
  chosenDate = date;
  sDate.textContent = date.toLocaleDateString('uk-UA', { weekday: 'long', day: 'numeric', month: 'long' });
  renderSlots();
}

function renderSlots() {
  slotsEl.innerHTML = '';
  chosenTime = null;
  sTime.textContent = '—';
  TIMES.forEach(time => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'slot';
    btn.textContent = time;
    btn.disabled = isPast(chosenDate, time) || isBusy(chosenDate, time, doctorSelect.selectedIndex);
    btn.addEventListener('click', () => {
      slotsEl.querySelectorAll('.slot').forEach(s => s.classList.toggle('is-active', s === btn));
      chosenTime = time;
      sTime.textContent = time;
    });
    slotsEl.appendChild(btn);
  });
}

doctorSelect.addEventListener('change', () => {
  sDoctor.textContent = doctorSelect.value;
  renderSlots();
});
renderDays();

const booker = document.getElementById('booker');
const bookMsg = document.getElementById('bookMsg');
booker.addEventListener('submit', e => {
  e.preventDefault();
  const name = booker.elements.name;
  const phone = booker.elements.phone;
  const nameOk = name.value.trim().length > 1;
  const phoneOk = /^\+?[\d\s()-]{10,}$/.test(phone.value.trim());
  name.classList.toggle('is-invalid', !nameOk);
  phone.classList.toggle('is-invalid', !phoneOk);

  let error = '';
  if (!chosenTime) error = 'Оберіть, будь ласка, вільний час.';
  else if (!nameOk || !phoneOk) error = 'Вкажіть ім\'я та коректний телефон.';

  if (error) {
    bookMsg.textContent = error;
    bookMsg.className = 'booker__msg err';
    return;
  }
  bookMsg.textContent = `Готово, ${name.value.trim()}! Чекаємо вас ${sDate.textContent} о ${chosenTime}. Надішлемо нагадування в SMS.`;
  bookMsg.className = 'booker__msg ok';
  slotsEl.querySelector('.slot.is-active').disabled = true;
  booker.elements.name.value = '';
  booker.elements.phone.value = '';
  chosenTime = null;
  sTime.textContent = '—';
});

/* ---------- FAQ: one open at a time ---------- */
const details = document.querySelectorAll('.faq details');
details.forEach(d => d.addEventListener('toggle', () => {
  if (d.open) details.forEach(o => o !== d && (o.open = false));
}));

/* ---------- Reveal ---------- */
const io = new IntersectionObserver(entries => entries.forEach(entry => {
  if (entry.isIntersecting) {
    entry.target.classList.add('is-visible');
    io.unobserve(entry.target);
  }
}), { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));
