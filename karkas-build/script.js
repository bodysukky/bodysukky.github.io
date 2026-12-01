const fmt = n => Math.round(n).toLocaleString('uk-UA');

/* ---------- Renovation calculator ---------- */
const form = document.getElementById('calc-form');
const areaInput = document.getElementById('area');
const TYPE_NAMES = { 2500: 'Косметичний', 5200: 'Капітальний', 8900: 'Дизайнерський' };
const WEEKS_PER_10M2 = { 2500: 0.9, 5200: 1.6, 8900: 2.2 };
let lastEstimate = null;

function calculate() {
  const area = +areaInput.value;
  const rate = +form.elements.type.value;
  const homeK = +form.elements.home.value;
  document.getElementById('areaOut').textContent = area;
  areaInput.style.setProperty('--fill', ((area - 20) / 230 * 100) + '%');

  const base = area * rate * homeK;
  const extras = [...form.querySelectorAll('[name="extra"]:checked')].map(ch => ({
    name: ch.nextElementSibling.textContent,
    cost: ch.dataset.per === 'm2' ? +ch.value * area : +ch.value,
  }));
  const extrasSum = extras.reduce((s, e) => s + e.cost, 0);
  const total = base + extrasSum;

  const weeks = Math.max(2, Math.round(area / 10 * WEEKS_PER_10M2[rate] + extras.length * 0.5));
  document.getElementById('total').textContent = fmt(total);
  document.getElementById('term').textContent = `${weeks} тиж.`;
  document.getElementById('perM2').textContent = `${fmt(total / area)} ₴`;

  // Breakdown bars
  const parts = [{ name: `${TYPE_NAMES[rate]} ремонт`, cost: base }, ...extras];
  document.getElementById('bars').innerHTML = parts.map(p => `
    <div class="bar"><div class="bar__top"><span>${p.name}</span><span>${fmt(p.cost)} ₴</span></div>
    <div class="bar__track"><i style="width:${(p.cost / total * 100).toFixed(1)}%"></i></div></div>`).join('');

  lastEstimate = { area, type: TYPE_NAMES[rate], total, weeks };
}
form.addEventListener('input', calculate);
calculate();

document.getElementById('calcCta').addEventListener('click', () => {
  const e = lastEstimate;
  document.getElementById('contactCalc').innerHTML =
    `Ваш розрахунок: <b>${e.type.toLowerCase()} ремонт, ${e.area} м²</b> — орієнтовно <b>${fmt(e.total)} ₴</b>, ${e.weeks} тижнів. Ми додамо його до заявки.`;
});

/* ---------- Projects ---------- */
const PROJECTS = [
  { cat: 'flat', title: 'ЖК «Сонячний»', meta: 'Капітальний · 78 м²', weeks: 10, hue: 38, rooms: [[0,0,6,5],[6,0,4,3],[6,3,4,2],[0,5,4,3],[4,5,6,3]] },
  { cat: 'house', title: 'Будинок у Підгородному', meta: 'Під ключ · 186 м²', weeks: 34, hue: 200, rooms: [[0,0,5,4],[5,0,5,4],[0,4,3,4],[3,4,4,4],[7,4,3,4]] },
  { cat: 'biz', title: 'Кав\'ярня «Обсмажка»', meta: 'Комерція · 64 м²', weeks: 7, hue: 18, rooms: [[0,0,7,8],[7,0,3,4],[7,4,3,4]] },
  { cat: 'flat', title: 'Квартира на Набережній', meta: 'Дизайнерський · 112 м²', weeks: 16, hue: 160, rooms: [[0,0,4,4],[4,0,6,4],[0,4,6,4],[6,4,4,2],[6,6,4,2]] },
  { cat: 'biz', title: 'Офіс IT-компанії', meta: 'Комерція · 340 м²', weeks: 12, hue: 250, rooms: [[0,0,10,4],[0,4,3,4],[3,4,3,4],[6,4,4,4]] },
  { cat: 'house', title: 'Таунхаус «Липки»', meta: 'Капітальний · 140 м²', weeks: 18, hue: 95, rooms: [[0,0,10,3],[0,3,5,5],[5,3,5,5]] },
];
const CAT = { flat: 'Квартира', house: 'Будинок', biz: 'Комерція' };

// Tiny floor-plan drawing used as a "photo" placeholder for each project
function plan(p) {
  const cells = p.rooms.map(([x, y, w, h], i) =>
    `<rect x="${x * 30 + 10}" y="${y * 30 + 10}" width="${w * 30}" height="${h * 30}" fill="hsl(${p.hue} 40% ${88 - i * 5}%)" stroke="#1b1b1b" stroke-width="4"/>`).join('');
  return `<svg viewBox="0 0 320 260" aria-hidden="true"><rect width="320" height="260" fill="hsl(${p.hue} 30% 95%)"/>${cells}
    <path d="M${p.rooms[0][0] * 30 + 40} ${p.rooms[0][1] * 30 + 10} a26 26 0 0 1 26 26" fill="none" stroke="#1b1b1b" stroke-width="2"/></svg>`;
}

const grid = document.getElementById('projectGrid');
function renderProjects(filter = 'all') {
  grid.innerHTML = PROJECTS.filter(p => filter === 'all' || p.cat === filter).map(p => `
    <article class="project">
      <div class="project__img">${plan(p)}<span class="project__cat">${CAT[p.cat]}</span></div>
      <div class="project__body"><h3>${p.title}</h3><p>${p.meta}</p><span class="project__weeks">${p.weeks} тижнів</span></div>
    </article>`).join('');
}
document.getElementById('filters').addEventListener('click', e => {
  const btn = e.target.closest('button');
  if (!btn) return;
  document.querySelectorAll('#filters button').forEach(b => b.classList.toggle('is-active', b === btn));
  renderProjects(btn.dataset.f);
});
renderProjects();

/* ---------- Lead form ---------- */
document.getElementById('leadForm').addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target;
  const nameOk = f.name.value.trim().length > 1;
  const phoneOk = /^\+?[\d\s()-]{10,}$/.test(f.phone.value.trim());
  f.name.classList.toggle('is-invalid', !nameOk);
  f.phone.classList.toggle('is-invalid', !phoneOk);
  const msg = document.getElementById('leadMsg');
  if (!nameOk || !phoneOk) { msg.textContent = 'Вкажіть ім\'я та номер телефону.'; return; }
  msg.textContent = `Дякуємо, ${f.name.value.trim()}! Інженер зателефонує, щоб узгодити час заміру.`;
  f.reset();
});
