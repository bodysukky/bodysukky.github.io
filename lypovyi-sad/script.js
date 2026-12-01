const FLOORS = 12;           // floor 1 is commercial, 2–12 residential
const fmt = n => Math.round(n).toLocaleString('uk-UA');

// Same layout on every residential floor; coordinates are in the 600×400 plan viewBox.
const UNITS = [
  { n: 1, rooms: 1, area: 42.3, x: 20, y: 20, w: 160, h: 160 },
  { n: 2, rooms: 2, area: 64.8, x: 180, y: 20, w: 200, h: 160 },
  { n: 3, rooms: 3, area: 86.1, x: 380, y: 20, w: 200, h: 160 },
  { n: 4, rooms: 1, area: 38.4, x: 20, y: 220, w: 140, h: 160 },
  { n: 5, rooms: 2, area: 58.9, x: 160, y: 220, w: 190, h: 160 },
  { n: 6, rooms: 3, area: 92.0, x: 350, y: 220, w: 230, h: 160 },
];
const STATUS = { free: 'Вільна', reserved: 'Бронь', sold: 'Продана' };
const ROOMS = { 1: '1-кімнатна', 2: '2-кімнатна', 3: '3-кімнатна' };

// Deterministic pseudo-random status so the demo looks the same on every visit.
function statusOf(floor, unit) {
  const r = Math.sin(floor * 12.9898 + unit * 78.233) * 43758.5453 % 1;
  const v = Math.abs(r) - (floor > 8 ? 0.15 : 0);  // upper floors sell faster
  return v < 0.35 ? 'sold' : v < 0.5 ? 'reserved' : 'free';
}
const pricePerM2 = floor => 45600 + (floor - 2) * 700;
const flatNo = (floor, unit) => (floor - 2) * 6 + unit;

let floor = 7;
let roomsFilter = 0;
let selected = null;

/* ---------- Hero windows ---------- */
const heroWin = document.getElementById('heroWindows');
let wins = '';
for (let r = 0; r < 10; r++) for (let c = 0; c < 6; c++) {
  if (Math.sin(r * 7 + c * 3) > 0.1) wins += `<rect x="${845 + c * 62}" y="${145 + r * 40}" width="36" height="22"/>`;
}
heroWin.innerHTML = wins;

/* ---------- Facade ---------- */
const facade = document.getElementById('facade');
function freeCount(f) {
  return UNITS.filter(u => statusOf(f, u.n) === 'free' && (!roomsFilter || u.rooms === roomsFilter)).length;
}
function renderFacade() {
  const h = 38, top = 40;
  let svg = `<path d="M20 ${top} L110 6 L200 ${top}Z" fill="#16302a"/>`;
  for (let f = FLOORS; f >= 1; f--) {
    const y = top + (FLOORS - f) * h;
    const residential = f >= 2;
    const free = residential ? freeCount(f) : 0;
    svg += `<g class="floor${f === floor ? ' is-active' : ''}${residential ? '' : ' floor--shop'}" data-floor="${f}" ${residential ? `role="option" tabindex="0" aria-selected="${f === floor}" aria-label="Поверх ${f}, вільних квартир: ${free}"` : ''}>
      <rect x="20" y="${y}" width="180" height="${h}" class="floor__bg"/>
      ${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${30 + i * 28}" y="${y + 9}" width="18" height="20" class="floor__win"/>`).join('')}
      <text x="12" y="${y + 24}" text-anchor="end" class="floor__num">${f}</text>
      ${residential ? `<text x="208" y="${y + 24}" class="floor__free">${free || '—'}</text>` : ''}
    </g>`;
  }
  svg += `<rect x="0" y="${top + FLOORS * h}" width="220" height="8" fill="#16302a"/>`;
  facade.innerHTML = svg;
  document.getElementById('floorNum').textContent = floor;
}
facade.addEventListener('click', e => {
  const g = e.target.closest('.floor:not(.floor--shop)');
  if (g) setFloor(+g.dataset.floor);
});
facade.addEventListener('keydown', e => {
  const g = e.target.closest('.floor');
  if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); setFloor(+g.dataset.floor); }
});
document.getElementById('floorUp').addEventListener('click', () => setFloor(Math.min(FLOORS, floor + 1)));
document.getElementById('floorDown').addEventListener('click', () => setFloor(Math.max(2, floor - 1)));

function setFloor(f) {
  floor = f;
  selected = null;
  renderAll();
}

/* ---------- Plan ---------- */
const plan = document.getElementById('plan');
function renderPlan() {
  let svg = `<rect x="10" y="10" width="580" height="380" fill="#fff" stroke="#1f3b33" stroke-width="6"/>
    <rect x="20" y="180" width="560" height="40" fill="#f1ece3"/>
    <rect x="270" y="186" width="60" height="28" fill="#d8cfbf"/><text x="300" y="205" text-anchor="middle" class="plan__lift">ліфт</text>`;
  for (const u of UNITS) {
    const st = statusOf(floor, u.n);
    const dim = roomsFilter && u.rooms !== roomsFilter;
    const cls = `unit unit--${st}${dim ? ' is-dim' : ''}${selected === u.n ? ' is-selected' : ''}`;
    svg += `<g class="${cls}" data-unit="${u.n}" ${st !== 'sold' && !dim ? 'tabindex="0" role="button"' : ''} aria-label="Квартира ${flatNo(floor, u.n)}, ${ROOMS[u.rooms]}, ${u.area} м², ${STATUS[st]}">
      <rect x="${u.x}" y="${u.y}" width="${u.w}" height="${u.h}"/>
      <text x="${u.x + u.w / 2}" y="${u.y + u.h / 2 - 6}" text-anchor="middle" class="unit__rooms">${u.rooms}к</text>
      <text x="${u.x + u.w / 2}" y="${u.y + u.h / 2 + 18}" text-anchor="middle" class="unit__area">${u.area} м²</text>
    </g>`;
  }
  plan.innerHTML = svg;
}
function pick(e) {
  const g = e.target.closest('.unit');
  if (!g || g.classList.contains('is-dim')) return;
  selected = +g.dataset.unit;
  renderPlan();
  renderFlat();
}
plan.addEventListener('click', pick);
plan.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(e); } });

/* ---------- Flat card ---------- */
const flatEl = document.getElementById('flat');
function renderFlat() {
  if (!selected) {
    flatEl.innerHTML = '<p class="flat__hint">Натисніть на квартиру на плані, щоб побачити деталі.</p>';
    return;
  }
  const u = UNITS.find(x => x.n === selected);
  const st = statusOf(floor, u.n);
  const ppm = pricePerM2(floor);
  flatEl.innerHTML = `
    <span class="flat__status flat__status--${st}">${STATUS[st]}</span>
    <h3>Квартира №${flatNo(floor, u.n)}</h3>
    <p class="flat__type">${ROOMS[u.rooms]} · ${floor} поверх</p>
    <dl>
      <div><dt>Площа</dt><dd>${u.area} м²</dd></div>
      <div><dt>Ціна за м²</dt><dd>${fmt(ppm)} ₴</dd></div>
      <div><dt>Стеля</dt><dd>3,0 м</dd></div>
      <div><dt>Вікна</dt><dd>${u.y < 100 ? 'у двір' : 'на вулицю'}</dd></div>
    </dl>
    <p class="flat__price">${st === 'sold' ? 'Продано' : fmt(u.area * ppm) + ' ₴'}</p>
    ${st === 'free' ? '<button class="btn btn--block" id="viewBtn">Записатися на перегляд</button>' :
      st === 'reserved' ? '<p class="flat__note">Квартира заброньована. Залиште контакти — повідомимо, якщо бронь зніметься.</p><button class="btn btn--ghost btn--block" id="viewBtn">Стати в чергу</button>' : ''}`;
  document.getElementById('viewBtn')?.addEventListener('click', () => openModal(u));
}

/* ---------- Room filter ---------- */
document.getElementById('roomFilter').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  roomsFilter = +b.dataset.rooms;
  document.querySelectorAll('#roomFilter button').forEach(x => x.classList.toggle('is-active', x === b));
  if (selected && roomsFilter && UNITS.find(u => u.n === selected).rooms !== roomsFilter) selected = null;
  renderAll();
});

function renderAll() { renderFacade(); renderPlan(); renderFlat(); }

/* ---------- Modal ---------- */
const modal = document.getElementById('modal');
const viewForm = document.getElementById('viewForm');
function openModal(u) {
  document.getElementById('modalFlat').textContent = `Квартира №${flatNo(floor, u.n)} · ${ROOMS[u.rooms]} · ${u.area} м²`;
  document.getElementById('modalMsg').textContent = '';
  modal.hidden = false;
  viewForm.elements.name.focus();
}
const closeModal = () => { modal.hidden = true; };
document.getElementById('modalClose').addEventListener('click', closeModal);
modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
viewForm.addEventListener('submit', e => {
  e.preventDefault();
  const nameOk = viewForm.elements.name.value.trim().length > 1;
  const phoneOk = /^\+?[\d\s()-]{10,}$/.test(viewForm.elements.phone.value.trim());
  viewForm.elements.name.classList.toggle('is-invalid', !nameOk);
  viewForm.elements.phone.classList.toggle('is-invalid', !phoneOk);
  if (!nameOk || !phoneOk) return;
  document.getElementById('modalMsg').textContent = 'Дякуємо! Менеджер зателефонує, щоб узгодити час перегляду.';
  viewForm.reset();
});

renderAll();
