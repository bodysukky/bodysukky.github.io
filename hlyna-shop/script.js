/* ---------- Data ---------- */
const CATEGORIES = { all: 'Усе', mug: 'Чашки', bowl: 'Миски', plate: 'Тарілки', vase: 'Вази', jug: 'Глечики' };
const SINGULAR = { mug: 'Чашка', bowl: 'Миска', plate: 'Тарілка', vase: 'Ваза', jug: 'Глечик' };

const PRODUCTS = [
  { id: 1, name: 'Чашка «Ранок»', cat: 'mug', price: 520, pop: 98, isNew: false, body: '#e9dccb', glaze: '#7a9a8a', vol: '300 мл', size: '9 × 8 см' },
  { id: 2, name: 'Чашка «Вугілля»', cat: 'mug', price: 560, pop: 90, isNew: true, body: '#3b3532', glaze: '#c9b8a3', vol: '350 мл', size: '10 × 9 см' },
  { id: 3, name: 'Чашка «Теракота»', cat: 'mug', price: 480, pop: 85, isNew: false, body: '#c06a3f', glaze: '#f1e4d0', vol: '250 мл', size: '8 × 8 см' },
  { id: 4, name: 'Миска «Море»', cat: 'bowl', price: 690, pop: 94, isNew: false, body: '#efe6d8', glaze: '#3f6f8a', vol: '600 мл', size: 'Ø 15 см' },
  { id: 5, name: 'Миска «Мох»', cat: 'bowl', price: 640, pop: 70, isNew: true, body: '#d9cdbb', glaze: '#6b7b4a', vol: '500 мл', size: 'Ø 14 см' },
  { id: 6, name: 'Тарілка «Пісок»', cat: 'plate', price: 750, pop: 88, isNew: false, body: '#eadcc5', glaze: '#b9915f', vol: '—', size: 'Ø 26 см' },
  { id: 7, name: 'Тарілка «Ніч»', cat: 'plate', price: 790, pop: 76, isNew: true, body: '#2f3340', glaze: '#8fa3c9', vol: '—', size: 'Ø 26 см' },
  { id: 8, name: 'Десертна «Пудра»', cat: 'plate', price: 450, pop: 66, isNew: false, body: '#f2e2dc', glaze: '#d49a90', vol: '—', size: 'Ø 19 см' },
  { id: 9, name: 'Ваза «Хвиля»', cat: 'vase', price: 1450, pop: 92, isNew: false, body: '#e5d8c6', glaze: '#4d7a74', vol: '1 л', size: '24 × 12 см' },
  { id: 10, name: 'Ваза «Глек»', cat: 'vase', price: 1680, pop: 60, isNew: true, body: '#b4673f', glaze: '#2e2522', vol: '1.4 л', size: '28 × 14 см' },
  { id: 11, name: 'Глечик «Молоко»', cat: 'jug', price: 980, pop: 80, isNew: false, body: '#f3ede3', glaze: '#c7b49a', vol: '800 мл', size: '18 × 13 см' },
  { id: 12, name: 'Глечик «Слива»', cat: 'jug', price: 1050, pop: 72, isNew: true, body: '#5a3a4a', glaze: '#d9b3c2', vol: '800 мл', size: '18 × 13 см' },
];

const DESCRIPTIONS = {
  mug: 'Зручна ручка, товсті стінки довше тримають тепло. Глазур трохи стікає до низу — у кожної чашки свій малюнок.',
  bowl: 'Глибока миска для сніданків, супів і салатів. Зовні — матова глина, всередині — гладка глазур.',
  plate: 'Плоска тарілка з легким бортиком. Гарно виглядає і на щоденному столі, і на святковому.',
  vase: 'Ваза для живих і сухих квітів. Внутрішня поверхня глазурована — вода не протікає.',
  jug: 'Глечик для молока, води чи соусів. Носик не капає — перевірили на сотні наливань.',
};

const FREE_SHIPPING = 1500;
const DELIVERY_PRICE = { np: 80, courier: 150, pickup: 0 };
const fmt = n => n.toLocaleString('uk-UA') + ' ₴';

/* ---------- SVG illustrations of each piece ---------- */
function art({ cat, body, glaze }, uid) {
  const g = `g${uid}`;
  const defs = `<defs>
    <linearGradient id="${g}" x1="0" x2="1"><stop offset="0" stop-color="${body}" stop-opacity=".75"/><stop offset=".35" stop-color="${body}"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></linearGradient>
    <linearGradient id="${g}s" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".25"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".2"/></linearGradient>
  </defs>`;
  const shadow = '<ellipse cx="100" cy="176" rx="62" ry="8" fill="#000" opacity=".12"/>';
  const shapes = {
    mug: `${shadow}
      <path d="M140 80 C172 76 174 128 138 130" fill="none" stroke="${body}" stroke-width="12" stroke-linecap="round"/>
      <path d="M56 58 L144 58 L140 162 Q100 176 60 162 Z" fill="${body}"/>
      <path d="M56 58 L144 58 L143 92 Q128 104 118 92 Q104 108 90 94 Q74 106 57 92 Z" fill="${glaze}"/>
      <path d="M56 58 L144 58 L140 162 Q100 176 60 162 Z" fill="url(#${g}s)"/>
      <ellipse cx="100" cy="58" rx="44" ry="9" fill="${glaze}"/><ellipse cx="100" cy="59" rx="38" ry="6" fill="#000" opacity=".18"/>`,
    bowl: `${shadow}
      <path d="M30 86 Q34 166 100 168 Q166 166 170 86 Z" fill="${body}"/>
      <path d="M30 86 Q32 112 40 124 Q60 116 76 126 Q96 114 116 126 Q138 114 160 124 Q168 112 170 86 Z" fill="${glaze}"/>
      <path d="M30 86 Q34 166 100 168 Q166 166 170 86 Z" fill="url(#${g}s)"/>
      <ellipse cx="100" cy="86" rx="70" ry="16" fill="${glaze}"/><ellipse cx="100" cy="88" rx="62" ry="11" fill="#000" opacity=".15"/>`,
    plate: `<ellipse cx="100" cy="132" rx="84" ry="24" fill="#000" opacity=".1"/>
      <ellipse cx="100" cy="122" rx="84" ry="30" fill="${body}"/>
      <ellipse cx="100" cy="118" rx="82" ry="28" fill="${glaze}"/>
      <ellipse cx="100" cy="120" rx="58" ry="18" fill="#000" opacity=".1"/>
      <ellipse cx="100" cy="118" rx="82" ry="28" fill="url(#${g}s)"/>`,
    vase: `${shadow}
      <path d="M82 30 L118 30 L116 46 Q154 76 150 120 Q146 166 100 170 Q54 166 50 120 Q46 76 84 46 Z" fill="${body}"/>
      <path d="M82 30 L118 30 L116 46 Q138 62 146 84 Q128 96 118 84 Q102 100 88 86 Q72 98 54 86 Q62 62 84 46 Z" fill="${glaze}"/>
      <path d="M82 30 L118 30 L116 46 Q154 76 150 120 Q146 166 100 170 Q54 166 50 120 Q46 76 84 46 Z" fill="url(#${g}s)"/>
      <ellipse cx="100" cy="30" rx="18" ry="4" fill="#000" opacity=".3"/>`,
    jug: `${shadow}
      <path d="M142 70 C176 74 170 132 132 136" fill="none" stroke="${body}" stroke-width="11" stroke-linecap="round"/>
      <path d="M58 44 L64 40 L140 40 Q134 80 146 120 Q150 166 100 170 Q50 166 54 120 Q66 80 60 56 Z" fill="${body}"/>
      <path d="M58 44 L64 40 L140 40 Q136 60 138 80 Q122 92 108 80 Q92 94 80 82 Q70 92 62 82 Q64 66 60 56 Z" fill="${glaze}"/>
      <path d="M58 44 L64 40 L140 40 Q134 80 146 120 Q150 166 100 170 Q50 166 54 120 Q66 80 60 56 Z" fill="url(#${g}s)"/>
      <ellipse cx="102" cy="40" rx="38" ry="5" fill="#000" opacity=".2"/>`,
  };
  return `<svg viewBox="0 0 200 200" role="img" aria-hidden="true">${defs}${shapes[cat]}</svg>`;
}

/* ---------- Hero shelf ---------- */
document.getElementById('heroShelf').innerHTML =
  [PRODUCTS[8], PRODUCTS[0], PRODUCTS[3], PRODUCTS[11]].map((p, i) => `<div class="shelf-item s${i}">${art(p, 'h' + i)}</div>`).join('');

/* ---------- Catalog ---------- */
const state = { cat: 'all', sort: 'popular', query: '' };
const grid = document.getElementById('grid');
const chips = document.getElementById('chips');

chips.innerHTML = Object.entries(CATEGORIES)
  .map(([key, label]) => `<button class="chip${key === 'all' ? ' is-active' : ''}" data-cat="${key}">${label}</button>`).join('');

chips.addEventListener('click', e => {
  const btn = e.target.closest('.chip');
  if (!btn) return;
  state.cat = btn.dataset.cat;
  chips.querySelectorAll('.chip').forEach(c => c.classList.toggle('is-active', c === btn));
  renderGrid();
});
document.getElementById('sort').addEventListener('change', e => { state.sort = e.target.value; renderGrid(); });
document.getElementById('search').addEventListener('input', e => { state.query = e.target.value.trim().toLowerCase(); renderGrid(); });

function visibleProducts() {
  const sorters = {
    popular: (a, b) => b.pop - a.pop,
    cheap: (a, b) => a.price - b.price,
    expensive: (a, b) => b.price - a.price,
    new: (a, b) => b.isNew - a.isNew || b.pop - a.pop,
  };
  return PRODUCTS
    .filter(p => state.cat === 'all' || p.cat === state.cat)
    .filter(p => !state.query || p.name.toLowerCase().includes(state.query))
    .sort(sorters[state.sort]);
}

function renderGrid() {
  const list = visibleProducts();
  grid.innerHTML = list.map(p => `
    <article class="card" data-id="${p.id}">
      <button class="card__art" data-open="${p.id}" aria-label="Детальніше: ${p.name}">
        ${p.isNew ? '<span class="badge">Новинка</span>' : ''}
        ${art(p, p.id)}
      </button>
      <div class="card__info">
        <div><h3>${p.name}</h3><p>${SINGULAR[p.cat]} · ${p.size}</p></div>
        <b>${fmt(p.price)}</b>
      </div>
      <button class="card__add" data-add="${p.id}">У кошик</button>
    </article>`).join('');
  document.getElementById('count').textContent = `${list.length} ${plural(list.length, ['виріб', 'вироби', 'виробів'])}`;
  document.getElementById('empty').hidden = list.length > 0;
}

function plural(n, [one, few, many]) {
  const m10 = n % 10, m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
  return many;
}

grid.addEventListener('click', e => {
  const add = e.target.closest('[data-add]');
  const open = e.target.closest('[data-open]');
  if (add) addToCart(+add.dataset.add, 1);
  else if (open) openProduct(+open.dataset.open);
});

/* ---------- Overlays ---------- */
let lastFocus = null;
function openOverlay(el) {
  lastFocus = document.activeElement;
  el.hidden = false;
  document.body.style.overflow = 'hidden';
  el.querySelector('[data-close]')?.focus();
}
function closeOverlay(el) {
  el.hidden = true;
  if (document.querySelectorAll('.overlay:not([hidden])').length === 0) document.body.style.overflow = '';
  lastFocus?.focus();
}
document.querySelectorAll('.overlay').forEach(o => {
  o.addEventListener('click', e => { if (e.target === o || e.target.closest('[data-close]')) closeOverlay(o); });
});
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  const open = [...document.querySelectorAll('.overlay:not([hidden])')].pop();
  if (open) closeOverlay(open);
});

/* ---------- Product modal ---------- */
const pm = document.getElementById('productModal');
let pmProduct = null, pmQty = 1;
function openProduct(id) {
  pmProduct = PRODUCTS.find(p => p.id === id);
  pmQty = 1;
  document.getElementById('pmArt').innerHTML = art(pmProduct, 'm');
  document.getElementById('pmCat').textContent = CATEGORIES[pmProduct.cat];
  document.getElementById('pmTitle').textContent = pmProduct.name;
  document.getElementById('pmPrice').textContent = fmt(pmProduct.price);
  document.getElementById('pmDesc').textContent = DESCRIPTIONS[pmProduct.cat];
  document.getElementById('pmSpecs').innerHTML =
    `<div><dt>Розмір</dt><dd>${pmProduct.size}</dd></div><div><dt>Об'єм</dt><dd>${pmProduct.vol}</dd></div><div><dt>Матеріал</dt><dd>Кам'яна маса, глазур</dd></div>`;
  document.getElementById('pmQty').textContent = pmQty;
  openOverlay(pm);
}
pm.querySelectorAll('[data-q]').forEach(b => b.addEventListener('click', () => {
  pmQty = Math.max(1, Math.min(10, pmQty + +b.dataset.q));
  document.getElementById('pmQty').textContent = pmQty;
}));
document.getElementById('pmAdd').addEventListener('click', () => {
  addToCart(pmProduct.id, pmQty);
  closeOverlay(pm);
});

/* ---------- Cart (persisted in localStorage) ---------- */
const STORAGE_KEY = 'hlyna-cart';
let cart = loadCart();
function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
    return Object.fromEntries(Object.entries(saved).filter(([id, q]) => PRODUCTS.some(p => p.id === +id) && q > 0));
  } catch { return {}; }
}
const saveCart = () => localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
const cartItems = () => Object.entries(cart).map(([id, qty]) => ({ ...PRODUCTS.find(p => p.id === +id), qty }));
const cartSum = () => cartItems().reduce((s, i) => s + i.price * i.qty, 0);

function addToCart(id, qty) {
  cart[id] = Math.min(10, (cart[id] || 0) + qty);
  saveCart();
  renderCart();
  const btn = document.getElementById('cartOpen');
  btn.classList.remove('bump'); void btn.offsetWidth; btn.classList.add('bump');
  toast(`«${PRODUCTS.find(p => p.id === id).name}» у кошику`);
}

function renderCart() {
  const items = cartItems();
  const sum = cartSum();
  const count = items.reduce((s, i) => s + i.qty, 0);
  document.getElementById('cartCount').textContent = count;
  document.getElementById('cartCount').hidden = count === 0;
  document.getElementById('cartList').innerHTML = items.map(i => `
    <li class="cart-item">
      <div class="cart-item__art">${art(i, 'c' + i.id)}</div>
      <div class="cart-item__info"><b>${i.name}</b><span>${fmt(i.price)}</span>
        <div class="qty qty--sm"><button data-dec="${i.id}" aria-label="Менше">−</button><span>${i.qty}</span><button data-inc="${i.id}" aria-label="Більше">+</button></div>
      </div>
      <button class="cart-item__remove" data-remove="${i.id}" aria-label="Видалити ${i.name}">×</button>
    </li>`).join('');
  document.getElementById('cartEmpty').hidden = items.length > 0;
  document.getElementById('cartFoot').hidden = items.length === 0;
  document.getElementById('cartTotal').textContent = fmt(sum);
  const left = FREE_SHIPPING - sum;
  document.getElementById('shipText').innerHTML = left > 0
    ? `До безкоштовної доставки залишилось <b>${fmt(left)}</b>`
    : '🎉 Доставка безкоштовна!';
  document.getElementById('shipBar').style.width = Math.min(100, sum / FREE_SHIPPING * 100) + '%';
}

document.getElementById('cartList').addEventListener('click', e => {
  const t = e.target.closest('button');
  if (!t) return;
  const id = t.dataset.inc || t.dataset.dec || t.dataset.remove;
  if (t.dataset.inc) cart[id] = Math.min(10, cart[id] + 1);
  if (t.dataset.dec) cart[id] -= 1;
  if (t.dataset.remove || cart[id] <= 0) delete cart[id];
  saveCart();
  renderCart();
});

const cartEl = document.getElementById('cart');
document.getElementById('cartOpen').addEventListener('click', () => openOverlay(cartEl));

/* ---------- Checkout ---------- */
const co = document.getElementById('checkout');
const coForm = document.getElementById('coForm');
const stepEls = coForm.querySelectorAll('.co-step');
const stepDots = document.querySelectorAll('#steps li');
const coMsg = document.getElementById('coMsg');
let step = 0;

document.getElementById('checkoutOpen').addEventListener('click', () => {
  closeOverlay(cartEl);
  step = 0;
  coForm.hidden = false;
  document.getElementById('coSuccess').hidden = true;
  showStep();
  openOverlay(co);
});

function showStep() {
  stepEls.forEach((s, i) => s.classList.toggle('is-active', i === step));
  stepDots.forEach((d, i) => { d.classList.toggle('is-active', i === step); d.classList.toggle('is-done', i < step); });
  document.getElementById('coBack').style.visibility = step === 0 ? 'hidden' : 'visible';
  document.getElementById('coNext').textContent = step === 2 ? 'Підтвердити замовлення' : 'Далі';
  coMsg.textContent = '';
  if (step === 2) renderSummary();
}

coForm.addEventListener('change', e => {
  if (e.target.name === 'delivery') {
    coForm.elements.address.closest('label').hidden = e.target.value === 'pickup';
  }
});

function validStep() {
  const checks = {
    0: { name: v => v.trim().length > 2, phone: v => /^\+?[\d\s()-]{10,}$/.test(v.trim()), email: v => /^\S+@\S+\.\S+$/.test(v.trim()) },
    1: { address: v => coForm.elements.delivery.value === 'pickup' || v.trim().length > 3 },
    2: {},
  }[step];
  let ok = true;
  for (const [name, test] of Object.entries(checks)) {
    const el = coForm.elements[name];
    const valid = test(el.value);
    el.classList.toggle('is-invalid', !valid);
    if (!valid) ok = false;
  }
  if (!ok) coMsg.textContent = 'Перевірте виділені поля.';
  return ok;
}

function deliveryCost() {
  const sum = cartSum();
  const type = coForm.elements.delivery.value;
  return sum >= FREE_SHIPPING && type === 'np' ? 0 : DELIVERY_PRICE[type];
}

function renderSummary() {
  const sum = cartSum();
  const ship = deliveryCost();
  document.getElementById('coSummary').innerHTML = `
    ${cartItems().map(i => `<div><span>${i.name} × ${i.qty}</span><span>${fmt(i.price * i.qty)}</span></div>`).join('')}
    <div><span>Доставка</span><span>${ship ? fmt(ship) : 'безкоштовно'}</span></div>
    <div class="summary__total"><span>До сплати</span><span>${fmt(sum + ship)}</span></div>`;
}

document.getElementById('coBack').addEventListener('click', () => { step--; showStep(); });
coForm.addEventListener('submit', e => {
  e.preventDefault();
  if (!validStep()) return;
  if (step < 2) { step++; showStep(); return; }
  const orderNo = 'ГЛ-' + String(Date.now()).slice(-6);
  const total = cartSum() + deliveryCost();
  document.getElementById('successText').textContent =
    `Замовлення ${orderNo} на суму ${fmt(total)} прийнято. Деталі надішлемо на ${coForm.elements.email.value.trim()}.`;
  coForm.hidden = true;
  document.getElementById('coSuccess').hidden = false;
  cart = {};
  saveCart();
  renderCart();
  coForm.reset();
  coForm.elements.address.closest('label').hidden = false;
});

/* ---------- Toast ---------- */
const toastEl = document.getElementById('toast');
let toastTimer;
function toast(text) {
  toastEl.textContent = text;
  toastEl.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2200);
}

renderGrid();
renderCart();
