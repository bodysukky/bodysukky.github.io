const fmt = n => Math.round(n).toLocaleString('uk-UA') + ' ₴';

/* ---------- Cars & services ---------- */
// k = price multiplier for the brand class, ev = electric car
const CARS = {
  'Toyota':     { k: 1.0,  models: ['Corolla', 'Camry', 'RAV4', 'Land Cruiser Prado'] },
  'Volkswagen': { k: 1.05, models: ['Golf', 'Passat', 'Tiguan', 'Touareg'] },
  'Skoda':      { k: 1.0,  models: ['Fabia', 'Octavia', 'Superb', 'Kodiaq'] },
  'Hyundai':    { k: 0.95, models: ['i30', 'Elantra', 'Tucson', 'Santa Fe'] },
  'BMW':        { k: 1.4,  models: ['3 Series', '5 Series', 'X3', 'X5'] },
  'Mercedes-Benz': { k: 1.45, models: ['C-Class', 'E-Class', 'GLC', 'GLE'] },
  'Tesla':      { k: 1.3,  ev: true, models: ['Model 3', 'Model Y', 'Model S'] },
};
// Big SUVs cost a bit more to service
const BIG = ['Land Cruiser Prado', 'Touareg', 'Kodiaq', 'Santa Fe', 'X5', 'GLE', 'Model S'];

const SERVICES = [
  { id: 'oil', name: 'Заміна мастила та фільтра', price: 650, min: 40, noEv: true },
  { id: 'diag', name: 'Комп\'ютерна діагностика', price: 700, min: 40 },
  { id: 'brakes', name: 'Заміна гальмівних колодок (вісь)', price: 900, min: 60 },
  { id: 'align', name: 'Розвал-сходження 3D', price: 850, min: 50 },
  { id: 'tires', name: 'Шиномонтаж (4 колеса)', price: 1000, min: 45 },
  { id: 'ac', name: 'Заправка кондиціонера', price: 1200, min: 50 },
  { id: 'susp', name: 'Діагностика ходової', price: 500, min: 30 },
];

const brandEl = document.getElementById('brand');
const modelEl = document.getElementById('model');
const yearEl = document.getElementById('year');
const servicesEl = document.getElementById('services');
const picked = new Set(['diag']);

brandEl.innerHTML = Object.keys(CARS).map(b => `<option>${b}</option>`).join('');
const thisYear = new Date().getFullYear();
yearEl.innerHTML = Array.from({ length: 20 }, (_, i) => `<option>${thisYear - i}</option>`).join('');
yearEl.value = String(thisYear - 5);

function fillModels() {
  modelEl.innerHTML = CARS[brandEl.value].models.map(m => `<option>${m}</option>`).join('');
}

function multiplier() {
  const car = CARS[brandEl.value];
  let k = car.k;
  if (BIG.includes(modelEl.value)) k *= 1.15;
  if (thisYear - +yearEl.value > 12) k *= 1.1;   // older cars: stuck bolts, extra time
  return k;
}

function renderServices() {
  const ev = CARS[brandEl.value].ev;
  if (ev) picked.delete('oil');
  const k = multiplier();
  servicesEl.innerHTML = SERVICES.map(s => {
    const off = ev && s.noEv;
    return `<label class="svc${off ? ' is-off' : ''}">
      <input type="checkbox" value="${s.id}" ${picked.has(s.id) ? 'checked' : ''} ${off ? 'disabled' : ''}>
      <span class="svc__name">${s.name}${off ? '<small>Електромобілю не потрібна 😉</small>' : `<small>${s.min} хв</small>`}</span>
      <b>${off ? '—' : fmt(s.price * k)}</b>
    </label>`;
  }).join('');

  const older = thisYear - +yearEl.value > 12;
  document.getElementById('carNote').textContent =
    ev ? 'Для електромобілів — окремий підйомник і сертифікований майстер.' :
    older ? 'Для авто старше 12 років закладаємо +10% часу: заржавілі болти — не міф.' :
    BIG.includes(modelEl.value) ? 'Великий позашляховик: ціни трохи вищі через розмір вузлів.' : '';
  renderBill();
}

function renderBill() {
  const k = multiplier();
  const chosen = SERVICES.filter(s => picked.has(s.id));
  document.getElementById('billCar').textContent = `${brandEl.value} ${modelEl.value}, ${yearEl.value}`;
  document.getElementById('billList').innerHTML = chosen.length
    ? chosen.map(s => `<li><span>${s.name}</span><span>${fmt(s.price * k)}</span></li>`).join('')
    : '<li class="bill__empty">Оберіть хоча б одну послугу</li>';
  const total = chosen.reduce((sum, s) => sum + s.price * k, 0);
  const minutes = Math.round(chosen.reduce((sum, s) => sum + s.min, 0) * (thisYear - +yearEl.value > 12 ? 1.1 : 1));
  document.getElementById('billTotal').textContent = fmt(total);
  document.getElementById('billTime').textContent = minutes ? `${Math.floor(minutes / 60) ? Math.floor(minutes / 60) + ' год ' : ''}${minutes % 60} хв` : '—';
  document.getElementById('toBook').disabled = !chosen.length;
}

brandEl.addEventListener('change', () => { fillModels(); renderServices(); });
modelEl.addEventListener('change', renderServices);
yearEl.addEventListener('change', renderServices);
servicesEl.addEventListener('change', e => {
  if (e.target.type !== 'checkbox') return;
  e.target.checked ? picked.add(e.target.value) : picked.delete(e.target.value);
  renderBill();
});
fillModels();
renderServices();

document.getElementById('toBook').addEventListener('click', () => {
  const chosen = SERVICES.filter(s => picked.has(s.id)).map(s => s.name);
  document.getElementById('bookSummary').innerHTML = `<b>${document.getElementById('billCar').textContent}</b><br>${chosen.join(', ')}<br>Разом: <b>${document.getElementById('billTotal').textContent}</b>`;
  document.getElementById('book').scrollIntoView({ behavior: 'smooth' });
});

/* ---------- Repair status tracker (demo data) ---------- */
const STEPS = ['Прийнято', 'Діагностика', 'Запчастини', 'Ремонт', 'Готово'];
const ORDERS = {
  'ПС-1042': { car: 'Skoda Octavia · AA 1042 KX', master: 'Віталій', step: 3, eta: 'сьогодні до 18:00',
    log: ['09:12 — авто прийнято, пробіг 128 400 км', '10:05 — діагностика: зношені передні колодки та диски', '11:30 — запчастини погоджено, привезли зі складу', '12:10 — почали заміну гальм (фото надіслано в Telegram)'] },
  'ПС-2077': { car: 'Toyota RAV4 · KA 2077 BO', master: 'Сергій', step: 4, eta: 'можна забирати',
    log: ['08:40 — авто прийнято', '09:20 — ТО: мастило, фільтри, свічки', '11:00 — тест-драйв пройдено', '11:15 — авто помите й чекає на вас 🚗'] },
};

function renderStatus(no) {
  const box = document.getElementById('status');
  const o = ORDERS[no];
  if (!o) {
    box.innerHTML = `<p class="status__empty">Замовлення <b>${no.replace(/[<>&"]/g, '') || '—'}</b> не знайдено. Перевірте номер у SMS.</p>`;
    return;
  }
  box.innerHTML = `
    <div class="status__head"><div><span class="status__no">${no}</span><h3>${o.car}</h3></div><span class="status__badge${o.step === 4 ? ' is-done' : ''}">${STEPS[o.step]}</span></div>
    <ol class="steps">${STEPS.map((s, i) => `<li class="${i < o.step ? 'done' : i === o.step ? 'now' : ''}"><i></i><span>${s}</span></li>`).join('')}</ol>
    <div class="status__meta"><span>Майстер: <b>${o.master}</b></span><span>Готовність: <b>${o.eta}</b></span></div>
    <ul class="log">${o.log.map(l => `<li>${l}</li>`).join('')}</ul>`;
}
const orderInput = document.getElementById('orderNo');
document.getElementById('trackForm').addEventListener('submit', e => {
  e.preventDefault();
  const no = orderInput.value.trim().toUpperCase().replace(/^PS/, 'ПС').replace(/\s+/g, '');
  renderStatus(no.includes('-') ? no : no.replace(/^ПС/, 'ПС-'));
});
document.querySelectorAll('[data-demo]').forEach(b => b.addEventListener('click', () => {
  orderInput.value = b.dataset.demo;
  renderStatus(b.dataset.demo);
}));

/* ---------- Booking ---------- */
const bookForm = document.getElementById('bookForm');
const pad = n => String(n).padStart(2, '0');
const t = new Date();
bookForm.elements.date.min = `${t.getFullYear()}-${pad(t.getMonth() + 1)}-${pad(t.getDate())}`;
bookForm.addEventListener('submit', e => {
  e.preventDefault();
  const f = bookForm.elements;
  const checks = { date: f.date.value !== '', time: f.time.value !== '', name: f.name.value.trim().length > 1, phone: /^\+?[\d\s()-]{10,}$/.test(f.phone.value.trim()) };
  let ok = true;
  for (const [k, v] of Object.entries(checks)) { f[k].classList.toggle('is-invalid', !v); if (!v) ok = false; }
  const msg = document.getElementById('bookMsg');
  if (!ok) { msg.textContent = 'Заповніть виділені поля.'; msg.className = 'form__msg err'; return; }
  const no = 'ПС-' + (3000 + Math.floor(Math.random() * 6000));
  const date = new Date(f.date.value).toLocaleDateString('uk-UA', { day: 'numeric', month: 'long' });
  msg.innerHTML = `Записали на ${date}, ${f.time.value}. Номер замовлення: <b>${no}</b> — по ньому можна стежити за ремонтом.`;
  msg.className = 'form__msg ok';
  bookForm.reset();
});
