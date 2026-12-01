const MENU = [
  { id: 'soups', title: 'Перші страви', items: [
    { id: 1, name: 'Борщ полтавський', desc: 'З галушками, сметаною та пампушками з часником', price: 165, weight: '400 г', emoji: '🍲', bg: '#f3c6b8', tag: 'Хіт' },
    { id: 2, name: 'Юшка з білих грибів', desc: 'Карпатські гриби, домашня локшина', price: 175, weight: '350 г', emoji: '🍜', bg: '#ead9b8' },
    { id: 3, name: 'Зелений борщ', desc: 'Щавель, яйце, молода картопля', price: 145, weight: '400 г', emoji: '🥣', bg: '#cfe0b4' },
  ]},
  { id: 'main', title: 'З печі', items: [
    { id: 4, name: 'Вареники з картоплею', desc: 'Шкварки, засмажка, сметана', price: 155, weight: '300 г', emoji: '🥟', bg: '#f1e1c4', tag: 'Хіт' },
    { id: 5, name: 'Качка з яблуками', desc: 'Пів качки, печена 4 години', price: 420, weight: '550 г', emoji: '🍗', bg: '#f0caa6' },
    { id: 6, name: 'Деруни з грибами', desc: 'Вершковий соус, кріп', price: 185, weight: '320 г', emoji: '🥞', bg: '#efd9a9' },
    { id: 7, name: 'Печеня в горщику', desc: 'Телятина, овочі, сир', price: 265, weight: '400 г', emoji: '🥘', bg: '#e8c3a5', tag: 'Новинка' },
  ]},
  { id: 'bread', title: 'Хліб і закуски', items: [
    { id: 8, name: 'Паляниця з печі', desc: 'На заквасці, ціла', price: 75, weight: '500 г', emoji: '🍞', bg: '#efd5ad' },
    { id: 9, name: 'Сало з часником', desc: 'Три види, гірчиця, цибуля', price: 145, weight: '200 г', emoji: '🥓', bg: '#f2d0c8' },
    { id: 10, name: 'Соління', desc: 'Огірки, помідори, капуста', price: 110, weight: '300 г', emoji: '🥒', bg: '#d6e3bf' },
  ]},
  { id: 'dessert', title: 'Десерти й напої', items: [
    { id: 11, name: 'Сирники', desc: 'З вишневим варенням', price: 135, weight: '220 г', emoji: '🥮', bg: '#f4dfc0' },
    { id: 12, name: 'Узвар', desc: 'Сушені груші та яблука, 0,5 л', price: 60, weight: '500 мл', emoji: '🫖', bg: '#ecd1b2' },
    { id: 13, name: 'Медовик', desc: 'Гречаний мед, сметанний крем', price: 125, weight: '160 г', emoji: '🍰', bg: '#f6e2b8' },
  ]},
];
const ALL = MENU.flatMap(c => c.items);
const FREE_FROM = 900;
const MIN_ORDER = 350;
const fmt = n => Math.round(n).toLocaleString('uk-UA') + ' ₴';

const cart = new Map();
let promo = false;

/* ---------- Render menu ---------- */
const cats = document.getElementById('cats');
cats.innerHTML = MENU.map((c, i) => `<a href="#cat-${c.id}" class="${i === 0 ? 'is-active' : ''}" data-cat="${c.id}">${c.title}</a>`).join('');
document.getElementById('menuList').innerHTML = MENU.map(c => `
  <section class="cat" id="cat-${c.id}">
    <h3 class="cat__title">${c.title}</h3>
    <div class="dishes">${c.items.map(d => `
      <article class="dish">
        <div class="dish__plate" style="--bg:${d.bg}"><span>${d.emoji}</span>${d.tag ? `<em>${d.tag}</em>` : ''}</div>
        <div class="dish__body">
          <h4>${d.name}</h4>
          <p>${d.desc}</p>
          <div class="dish__foot">
            <div><b>${fmt(d.price)}</b><small>${d.weight}</small></div>
            <div class="dish__ctrl" data-id="${d.id}"></div>
          </div>
        </div>
      </article>`).join('')}
    </div>
  </section>`).join('');

function renderControls() {
  document.querySelectorAll('.dish__ctrl').forEach(el => {
    const id = +el.dataset.id;
    const q = cart.get(id) || 0;
    el.innerHTML = q
      ? `<div class="stepper"><button data-dec="${id}" aria-label="Менше">−</button><span>${q}</span><button data-inc="${id}" aria-label="Більше">+</button></div>`
      : `<button class="add" data-inc="${id}" aria-label="Додати">+</button>`;
  });
}

document.addEventListener('click', e => {
  const inc = e.target.closest('[data-inc]');
  const dec = e.target.closest('[data-dec]');
  if (!inc && !dec) return;
  const id = +(inc || dec).dataset[inc ? 'inc' : 'dec'];
  const q = (cart.get(id) || 0) + (inc ? 1 : -1);
  q > 0 ? cart.set(id, Math.min(q, 20)) : cart.delete(id);
  update();
});

/* ---------- Category scrollspy ---------- */
const catLinks = [...cats.querySelectorAll('a')];
const spy = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (!en.isIntersecting) return;
    const id = en.target.id.replace('cat-', '');
    catLinks.forEach(a => a.classList.toggle('is-active', a.dataset.cat === id));
  });
}, { rootMargin: '-45% 0px -50% 0px' });
document.querySelectorAll('.cat').forEach(s => spy.observe(s));

/* ---------- Totals ---------- */
const zoneEl = document.getElementById('zone');
function totals() {
  const dishes = [...cart].reduce((s, [id, q]) => s + ALL.find(d => d.id === id).price * q, 0);
  const discount = promo ? Math.round(dishes * 0.1) : 0;
  const [zonePrice, minutes] = zoneEl.value.split('|').map(Number);
  const delivery = dishes - discount >= FREE_FROM ? 0 : zonePrice;
  return { dishes, discount, delivery, total: dishes - discount + delivery, minutes, count: [...cart.values()].reduce((a, b) => a + b, 0) };
}

function update() {
  renderControls();
  const t = totals();
  const bar = document.getElementById('cartbar');
  bar.hidden = t.count === 0;
  document.getElementById('barCount').textContent = t.count;
  document.getElementById('barTotal').textContent = fmt(t.total);

  document.getElementById('lines').innerHTML = [...cart].map(([id, q]) => {
    const d = ALL.find(x => x.id === id);
    return `<li><span class="lines__emoji" style="--bg:${d.bg}">${d.emoji}</span><span class="lines__name">${d.name}<small>${fmt(d.price)}</small></span>
      <div class="stepper stepper--sm"><button data-dec="${id}" aria-label="Менше">−</button><span>${q}</span><button data-inc="${id}" aria-label="Більше">+</button></div></li>`;
  }).join('') || '<li class="lines__empty">Кошик порожній</li>';

  document.getElementById('sDishes').textContent = fmt(t.dishes);
  document.getElementById('discountRow').hidden = !promo;
  document.getElementById('sDiscount').textContent = '−' + fmt(t.discount);
  document.getElementById('sDelivery').textContent = t.delivery ? fmt(t.delivery) : 'безкоштовно';
  document.getElementById('sTotal').textContent = fmt(t.total);

  const left = FREE_FROM - (t.dishes - t.discount);
  document.getElementById('freeText').innerHTML = left > 0 ? `Ще <b>${fmt(left)}</b> — і доставка безкоштовна` : '🎉 Доставка безкоштовна';
  document.getElementById('freeBar').style.width = Math.min(100, (t.dishes - t.discount) / FREE_FROM * 100) + '%';

  const arrive = new Date(Date.now() + t.minutes * 60000);
  document.getElementById('eta').textContent = `Орієнтовно о ${arrive.toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' })}`;

  const btn = document.getElementById('placeOrder');
  const short = t.dishes < MIN_ORDER;
  btn.disabled = short || t.count === 0;
  btn.textContent = short && t.count ? `Мінімальне замовлення ${fmt(MIN_ORDER)}` : `Замовити за ${fmt(t.total)}`;
}
zoneEl.addEventListener('change', update);

/* ---------- Promo ---------- */
document.getElementById('promoApply').addEventListener('click', () => {
  const code = document.getElementById('promo').value.trim().toUpperCase();
  const msg = document.getElementById('promoMsg');
  if (code === 'ПІЧ10' || code === 'PICH10') {
    promo = true;
    msg.innerHTML = '✓ Промокод застосовано: −10%';
    msg.className = 'promo__msg ok';
  } else {
    promo = false;
    msg.textContent = 'Такого промокоду немає';
    msg.className = 'promo__msg err';
  }
  update();
});

/* ---------- Panel ---------- */
const order = document.getElementById('order');
document.getElementById('cartbar').addEventListener('click', () => {
  order.hidden = false;
  document.body.classList.add('panel-open');
});
const closePanel = () => { order.hidden = true; document.body.classList.remove('panel-open'); };
order.addEventListener('click', e => { if (e.target === order || e.target.closest('[data-close]')) closePanel(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !order.hidden) closePanel(); });

document.getElementById('orderForm').addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target;
  const pickup = zoneEl.value.startsWith('0|');
  const phoneOk = /^\+?[\d\s()-]{10,}$/.test(f.phone.value.trim());
  const addrOk = pickup || f.address.value.trim().length > 4;
  f.phone.classList.toggle('is-invalid', !phoneOk);
  f.address.classList.toggle('is-invalid', !addrOk);
  const msg = document.getElementById('orderMsg');
  if (!phoneOk || !addrOk) { msg.textContent = 'Вкажіть телефон та адресу доставки.'; msg.className = 'order__msg err'; return; }
  const t = totals();
  msg.textContent = `Замовлення прийнято! ${document.getElementById('eta').textContent.toLowerCase()} — ${fmt(t.total)}. Чекайте на дзвінок.`;
  msg.className = 'order__msg ok';
  cart.clear();
  f.reset();
  update();
});

update();
