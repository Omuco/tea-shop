const products = [
  {id: 1, type: 'shu', typeName: 'Шу пуэр', name: 'Мэнхай Гун Тин', region: 'Юньнань', temp: 95, price: 650, img: 'puer-shu.webp'},
  {id: 2, type: 'sheng', typeName: 'Шэн пуэр', name: 'И У Чжэн Шань', region: 'Юньнань', temp: 90, price: 1200, img: 'puer-sheng.webp'},
  {id: 3, type: 'wuyi', typeName: 'Уишаньский улун', name: 'Да Хун Пао', region: 'Уишань', temp: 95, price: 900, img: 'oolong-dhp.webp'},
  {id: 4, type: 'light', typeName: 'Светлый улун', name: 'Те Гуань Инь', region: 'Аньси', temp: 90, price: 750, img: 'oolong-tgy.webp'},
  {id: 5, type: 'red', typeName: 'Красный чай', name: 'Дянь Хун', region: 'Юньнань', temp: 90, price: 500, img: 'red-dian.webp'},
  {id: 6, type: 'red', typeName: 'Красный чай', name: 'Чжэн Шань Сяо Чжун', region: 'Уишань', temp: 90, price: 1100, img: 'red-zheng.webp'},
  {id: 7, type: 'green', typeName: 'Зелёный чай', name: 'Лунцзин', region: 'Ханчжоу', temp: 80, price: 850, img: 'green-lj.webp'},
  {id: 8, type: 'green', typeName: 'Зелёный чай', name: 'Би Ло Чунь', region: 'Цзянсу', temp: 75, price: 950, img: 'green-blc.webp'},
  {id: 9, type: 'white', typeName: 'Белый чай', name: 'Бай Му Дань', region: 'Фуцзянь', temp: 85, price: 700, img: 'white-bmd.webp'},
  {id: 10, type: 'guangdong', typeName: 'Гуандунский улун', name: 'Фэн Хуан Дань Цун', region: 'Чаочжоу', temp: 92, price: 1000, img: 'guangdong-dc.webp'}
];
const cart = new Map();
let activeType = 'all';

const grid = document.querySelector('#grid');
const emptyMsg = document.querySelector('#empty');
const searchInput = document.querySelector('#search');
const cartList = document.querySelector('#cartList');
const cartEmpty = document.querySelector('#cartEmpty');
const cartTotal = document.querySelector('#cartTotal');
const cartCount = document.querySelector('#cartCount');
const clearBtn = document.querySelector('#clearCart');
const priceFor = (p, g) => Math.round(p.price * g / 50);
const fmt = n => n.toLocaleString('ru-RU') + ' ₽';

function makeEl(tag, cls, text) {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (text) el.textContent = text;
  return el;
}

function renderCatalog() {
  const q = searchInput.value.trim().toLowerCase();
  grid.replaceChildren();
  const list = products.filter(p => (activeType === 'all' || p.type === activeType) && p.name.toLowerCase().includes(q));
  list.forEach(p => {
    const li = makeEl('li', 'card');
    const img = document.createElement('img');
    img.src = 'assets/images/' + p.img;
    img.alt = 'Упаковка чая ' + p.name;
    img.loading = 'lazy';
    const body = makeEl('div', 'card__body');
    const foot = makeEl('div', 'card__foot');
    const btn = makeEl('button', 'btn btn--small', 'В корзину');
    btn.type = 'button';
    btn.dataset.id = p.id;
    const weight = document.createElement('select');
    weight.className = 'weight';
    weight.setAttribute('aria-label', 'Вес пачки ' + p.name);
    [25, 50, 100].forEach(g => {
      const opt = new Option(g + ' г', g, false, g === 50);
      weight.append(opt);
    });
    const price = makeEl('strong', 'card__price', fmt(p.price));
    foot.append(price, weight, btn);
    body.append(makeEl('p', 'card__type', p.typeName), makeEl('h3', 'card__title', p.name),
      makeEl('p', 'card__meta', p.region + ', вода ' + p.temp + ' °C'), foot);
    li.append(img, body);
    grid.append(li);
  });
  emptyMsg.classList.toggle('hidden', list.length > 0);
}

function renderCart() {
  cartList.replaceChildren();
  let total = 0, count = 0;
  cart.forEach((qty, key) => {
    const [id, grams] = key.split(':').map(Number);
    const p = products.find(item => item.id === id);
    const sum = priceFor(p, grams) * qty;
    total += sum;
    count += qty;
    const li = makeEl('li', 'cart__item');
    const del = makeEl('button', 'btn btn--small btn--ghost', 'Удалить');
    del.type = 'button';
    del.dataset.remove = key;
    li.append(makeEl('span', '', p.name + ', ' + grams + ' г × ' + qty + ' = ' + fmt(sum)), del);
    cartList.append(li);
  });
  cartTotal.textContent = fmt(total);
  cartCount.textContent = count;
  cartEmpty.classList.toggle('hidden', cart.size > 0);
  clearBtn.disabled = cart.size === 0;
}

function addToCart(id, grams) {
  const key = id + ':' + grams;
  cart.set(key, (cart.get(key) || 0) + 1);
  renderCart();
}

function setType(type) {
  activeType = type;
  document.querySelectorAll('#filters .btn').forEach(b => b.classList.toggle('active', b.dataset.type === type));
  renderCatalog();
}

document.querySelector('#filters').addEventListener('click', e => {
  const btn = e.target.closest('button');
  if (btn) setType(btn.dataset.type);
});
searchInput.addEventListener('input', renderCatalog);

grid.addEventListener('click', e => {
  const btn = e.target.closest('button');
  if (!btn) return;
  const grams = Number(btn.closest('.card__foot').querySelector('.weight').value);
  addToCart(Number(btn.dataset.id), grams);
});
grid.addEventListener('change', e => {
  if (!e.target.classList.contains('weight')) return;
  const foot = e.target.closest('.card__foot');
  const p = products.find(item => item.id === Number(foot.querySelector('button').dataset.id));
  foot.querySelector('.card__price').textContent = fmt(priceFor(p, Number(e.target.value)));
});

document.querySelector('#guideTable').addEventListener('click', e => {
  const btn = e.target.closest('button');
  if (btn) {
    searchInput.value = '';
    setType(btn.dataset.type);
    document.querySelector('#catalog').scrollIntoView({behavior: 'smooth'});
    return;
  }
  const row = e.target.closest('tbody tr');
  if (row) row.classList.toggle('selected');
});

cartList.addEventListener('click', e => {
  const btn = e.target.closest('button');
  if (!btn) return;
  const li = btn.closest('li');
  cart.delete(btn.dataset.remove);
  li.remove();
  renderCart();
});
clearBtn.addEventListener('click', () => {
  cart.clear();
  renderCart();
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && searchInput.value) {
    searchInput.value = '';
    renderCatalog();
  }
});

/* Форма */
const form = document.querySelector('#orderForm');
const msg = document.querySelector('#formMsg');
const submitBtn = document.querySelector('#submitBtn');

function getErrors() {
  const errors = [];
  const grams = Number(form.grams.value);
  if (form.name.value.trim().length < 2) errors.push('Введите имя, минимум 2 буквы.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.value.trim())) errors.push('Введите почту в формате name@example.com.');
  if (!(grams >= 50 && grams <= 500)) errors.push('Количество чая: от 50 до 500 г.');
  if (!form.agree.checked) errors.push('Подтвердите согласие на обработку данных.');
  return errors;
}

form.addEventListener('input', () => {
  const errors = getErrors();
  submitBtn.disabled = errors.length > 0;
  msg.textContent = errors[0] || '';
  msg.className = errors.length ? 'msg error' : 'msg';
});
form.addEventListener('submit', e => {
  e.preventDefault();
  const errors = getErrors();
  if (errors.length) {
    msg.textContent = errors[0];
    msg.className = 'msg error';
    return;
  }
  msg.textContent = 'Заказ принят, ' + form.name.value.trim() + '. Мы напишем на ' + form.email.value.trim() + '.';
  msg.className = 'msg success';
  form.reset();
  submitBtn.disabled = true;
  cart.clear();
  renderCart();
});

/* Тема */
const themeBtn = document.querySelector('#themeBtn');
function setTheme(light) {
  document.documentElement.classList.toggle('light', light);
  themeBtn.textContent = light ? 'Тёмная тема' : 'Светлая тема';
  try { localStorage.setItem('theme', light ? 'light' : 'dark'); } catch (err) { /* без сохранения */ }
}
themeBtn.addEventListener('click', () => setTheme(!document.documentElement.classList.contains('light')));
try { setTheme(localStorage.getItem('theme') === 'light'); } catch (err) { setTheme(false); }

renderCatalog();
renderCart();
