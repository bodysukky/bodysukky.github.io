const fmt = n => Math.round(n).toLocaleString('uk-UA') + ' ₴';
const DAY = 86400000;

const ROOMS = [
  { id: 'chalet', name: 'Шале для двох', price: 3200, max: 2, size: 28, perks: ['Камін', 'Панорамне вікно', 'Тераса'], hue: 28 },
  { id: 'family', name: 'Сімейне шале', price: 4600, max: 4, size: 46, perks: ['2 спальні', 'Кухня', 'Мангал'], hue: 140 },
  { id: 'aframe', name: 'А-фрейм під зорями', price: 3900, max: 3, size: 34, perks: ['Скляний дах', 'Ванна з видом', 'Сауна'], hue: 210 },
];

/* ---------- Hero: trees + parallax ---------- */
const trees = document.getElementById('trees');
let t = '';
for (let i = 0; i < 46; i++) {
  const x = i * 32 + (i % 3) * 7;
  const h = 70 + (i * 37 % 60);
  const base = 640 + (i * 13 % 30);
  t += `<path d="M${x} ${base} L${x + 18} ${base - h} L${x + 36} ${base}Z"/>`;
}
trees.innerHTML = t;
const layers = document.querySelectorAll('[data-depth]');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!reduced) {
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (y > 900) return;
    layers.forEach(l => { l.style.transform = `translateY(${y * l.dataset.depth}px)`; });
  }, { passive: true });
}
const header = document.getElementById('header');
const onScroll = () => header.classList.toggle('is-solid', window.scrollY > 60);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* ---------- Room cards ---------- */
function roomArt(r) {
  return `<svg viewBox="0 0 300 200" aria-hidden="true">
    <rect width="300" height="200" fill="hsl(${r.hue} 30% 88%)"/>
    <path d="M0 150 L70 90 L130 130 L200 70 L300 140 V200 H0Z" fill="hsl(${r.hue} 18% 62%)"/>
    ${r.id === 'aframe'
      ? '<path d="M110 175 L150 95 L190 175Z" fill="#7a4a2a"/><path d="M128 175 L150 132 L172 175Z" fill="#f6d79c"/>'
      : `<rect x="105" y="118" width="${r.id === 'family' ? 110 : 90}" height="57" fill="#7a4a2a"/><path d="M95 120 L${r.id === 'family' ? 160 : 150} 88 L${r.id === 'family' ? 225 : 205} 120Z" fill="#4e2f1b"/><rect x="122" y="135" width="22" height="20" fill="#f6d79c"/><rect x="155" y="135" width="22" height="20" fill="#f6d79c"/>`}
    <g fill="#2f4a3a"><path d="M30 178 L45 130 L60 178Z"/><path d="M240 178 L258 120 L276 178Z"/><path d="M60 180 L70 150 L80 180Z"/></g>
    <rect y="176" width="300" height="24" fill="#2f4a3a"/>
  </svg>`;
}
document.getElementById('roomCards').innerHTML = ROOMS.map(r => `
  <article class="room">
    <div class="room__art">${roomArt(r)}</div>
    <div class="room__body">
      <h3>${r.name}</h3>
      <p class="room__meta">${r.size} м² · до ${r.max} гостей</p>
      <ul>${r.perks.map(p => `<li>${p}</li>`).join('')}</ul>
      <div class="room__foot"><span>від <b>${fmt(r.price)}</b> / ніч</span><button class="btn btn--ghost btn--small" data-room="${r.id}">Обрати</button></div>
    </div>
  </article>`).join('');

/* ---------- Booking state ---------- */
const today = new Date(); today.setHours(0, 0, 0, 0);
let viewMonth = new Date(today.getFullYear(), today.getMonth(), 1);
let checkIn = null, checkOut = null;
let guests = 2;
const roomSelect = document.getElementById('roomSelect');
roomSelect.innerHTML = ROOMS.map(r => `<option value="${r.id}">${r.name} — ${fmt(r.price)}</option>`).join('');

document.getElementById('roomCards').addEventListener('click', e => {
  const b = e.target.closest('[data-room]');
  if (!b) return;
  roomSelect.value = b.dataset.room;
  clampGuests();
  renderAll();
  document.getElementById('booking').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
});

const room = () => ROOMS.find(r => r.id === roomSelect.value);
const key = d => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

// Pseudo-random "already booked" nights, stable for a given room and date.
function isBusy(d) {
  const seed = d.getFullYear() * 400 + d.getMonth() * 31 + d.getDate() + roomSelect.selectedIndex * 97;
  return Math.abs(Math.sin(seed) * 10000) % 1 < 0.18;
}
const isWeekend = d => d.getDay() === 5 || d.getDay() === 6;   // Fri & Sat nights
// Winter holidays and summer are high season
const isHigh = d => (d.getMonth() === 11 && d.getDate() >= 24) || d.getMonth() === 0 && d.getDate() <= 10 || d.getMonth() === 6 || d.getMonth() === 7;
const nightPrice = d => room().price * (isWeekend(d) ? 1.2 : 1) * (isHigh(d) ? 1.3 : 1);

function rangeHasBusy(a, b) {
  for (let d = new Date(a); d < b; d = new Date(d.getTime() + DAY)) if (isBusy(d)) return true;
  return false;
}

/* ---------- Calendar ---------- */
const calendars = document.getElementById('calendars');
const WD = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд'];

function monthHTML(first) {
  const title = first.toLocaleDateString('uk-UA', { month: 'long', year: 'numeric' });
  const offset = (first.getDay() + 6) % 7;
  const days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  let cells = '<span></span>'.repeat(offset);
  for (let n = 1; n <= days; n++) {
    const d = new Date(first.getFullYear(), first.getMonth(), n);
    const past = d < today;
    const busy = !past && isBusy(d);
    const cls = ['day'];
    if (past) cls.push('is-past');
    if (busy) cls.push('is-busy');
    if (isWeekend(d)) cls.push('is-we');
    if (checkIn && key(d) === key(checkIn)) cls.push('is-start');
    if (checkOut && key(d) === key(checkOut)) cls.push('is-end');
    if (checkIn && checkOut && d > checkIn && d < checkOut) cls.push('is-in');
    if (+d === +today) cls.push('is-today');
    cells += `<button class="${cls.join(' ')}" data-date="${d.getTime()}" ${past ? 'disabled' : ''} aria-label="${d.toLocaleDateString('uk-UA', { day: 'numeric', month: 'long' })}${busy ? ', зайнято' : ''}">${n}</button>`;
  }
  return `<div class="month"><h3>${title}</h3><div class="grid">${WD.map(w => `<b>${w}</b>`).join('')}${cells}</div></div>`;
}

function renderCalendars() {
  const second = new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 1);
  calendars.innerHTML = monthHTML(viewMonth) + monthHTML(second);
  document.getElementById('prevMonth').disabled = viewMonth <= new Date(today.getFullYear(), today.getMonth(), 1);
}

calendars.addEventListener('click', e => {
  const btn = e.target.closest('.day');
  if (!btn || btn.disabled) return;
  const d = new Date(+btn.dataset.date);
  const msg = document.getElementById('bookMsg');
  msg.textContent = '';
  if (!checkIn || checkOut || d <= checkIn) {
    // start a new range; a busy night can't be the first night
    if (isBusy(d)) { msg.textContent = 'Ця ніч уже зайнята — оберіть іншу дату заїзду.'; msg.className = 'summary__msg err'; return; }
    checkIn = d; checkOut = null;
  } else {
    if (rangeHasBusy(checkIn, d)) { msg.textContent = 'У цьому проміжку є зайняті ночі. Спробуйте інші дати.'; msg.className = 'summary__msg err'; return; }
    checkOut = d;
  }
  renderAll();
});
document.getElementById('prevMonth').addEventListener('click', () => { viewMonth = new Date(viewMonth.getFullYear(), viewMonth.getMonth() - 1, 1); renderCalendars(); });
document.getElementById('nextMonth').addEventListener('click', () => { viewMonth = new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 1); renderCalendars(); });

/* ---------- Guests ---------- */
function clampGuests() { guests = Math.min(guests, room().max); }
document.getElementById('gMinus').addEventListener('click', () => { guests = Math.max(1, guests - 1); renderSummary(); });
document.getElementById('gPlus').addEventListener('click', () => { guests = Math.min(room().max, guests + 1); renderSummary(); });
roomSelect.addEventListener('change', () => {
  clampGuests();
  if (checkIn && (isBusy(checkIn) || (checkOut && rangeHasBusy(checkIn, checkOut)))) { checkIn = checkOut = null; }
  renderAll();
});
['chan', 'transfer'].forEach(id => document.getElementById(id).addEventListener('change', renderSummary));

/* ---------- Summary ---------- */
const short = d => d.toLocaleDateString('uk-UA', { day: 'numeric', month: 'short', weekday: 'short' });
function renderSummary() {
  document.getElementById('guests').textContent = guests;
  document.getElementById('gPlus').disabled = guests >= room().max;
  document.getElementById('inDate').textContent = checkIn ? short(checkIn) : '—';
  document.getElementById('outDate').textContent = checkOut ? short(checkOut) : '—';
  const bd = document.getElementById('breakdown');
  const btn = document.getElementById('bookBtn');

  if (!checkIn || !checkOut) {
    bd.innerHTML = `<p class="muted">${checkIn ? 'Тепер оберіть дату виїзду.' : 'Оберіть дати заїзду та виїзду в календарі.'}</p>`;
    btn.disabled = true;
    btn.textContent = 'Забронювати';
    return;
  }
  const nights = Math.round((checkOut - checkIn) / DAY);
  let regular = 0, weekend = 0, high = 0;
  let sum = 0;
  for (let d = new Date(checkIn); d < checkOut; d = new Date(d.getTime() + DAY)) {
    sum += nightPrice(d);
    isWeekend(d) ? weekend++ : regular++;
    if (isHigh(d)) high++;
  }
  const discount = nights >= 5 ? sum * 0.1 : 0;
  const extras = (document.getElementById('chan').checked ? 1500 : 0) + (document.getElementById('transfer').checked ? 900 : 0);
  const total = sum - discount + extras;
  const tooShort = nights < 2;

  bd.innerHTML = `
    <div><span>${nights} ${nights === 1 ? 'ніч' : nights < 5 ? 'ночі' : 'ночей'}${weekend ? ` (з них ${weekend} у вихідні)` : ''}</span><span>${fmt(sum)}</span></div>
    ${high ? `<div class="note"><span>Високий сезон: ${high} ${high === 1 ? 'ніч' : 'ночі'} +30%</span></div>` : ''}
    ${discount ? `<div class="good"><span>Знижка за 5+ ночей −10%</span><span>−${fmt(discount)}</span></div>` : `<div class="note"><span>Від 5 ночей — знижка 10%</span></div>`}
    ${extras ? `<div><span>Додаткові послуги</span><span>${fmt(extras)}</span></div>` : ''}
    <div class="total"><span>Разом</span><span>${fmt(total)}</span></div>`;
  btn.disabled = tooShort;
  btn.textContent = tooShort ? 'Мінімум 2 ночі' : `Забронювати за ${fmt(total)}`;
}

document.getElementById('bookBtn').addEventListener('click', () => {
  const msg = document.getElementById('bookMsg');
  msg.textContent = `Бронь на «${room().name}», ${short(checkIn)} — ${short(checkOut)}, ${guests} гост. прийнято (демо). Підтвердження прийде на пошту.`;
  msg.className = 'summary__msg ok';
});

function renderAll() { renderCalendars(); renderSummary(); }
renderAll();
