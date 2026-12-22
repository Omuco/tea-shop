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

const cart = [];
let activeType = 'all';

const $ = selector => document.querySelector(selector);
const rub = n => n.toLocaleString('ru-RU') + ' ₽';
const priceFor = (p, grams) => Math.round(p.price * grams / 50);
const findProduct = id => products.find(p => p.id === Number(id));
const weights = '<option value="25">25 г</option><option value="50" selected>50 г</option><option value="100">100 г</option>';


function renderCatalog() {
  const query = $('#search').value.toLowerCase();
  const list = products.filter(p =>
    (activeType === 'all' || p.type === activeType) && p.name.toLowerCase().includes(query));

  $('#grid').innerHTML = list.map(p => `
    <li class="card">
      <img src="assets/images/${p.img}" alt="Упаковка чая ${p.name}" loading="lazy">
      <div class="card__body">
        <p class="card__type">${p.typeName}</p>
        <h3 class="card__title">${p.name}</h3>
        <p class="card__meta">${p.region}, вода ${p.temp} °C</p>
        <div class="card__foot" data-id="${p.id}">
          <strong class="card__price">${rub(p.price)}</strong>
          <select class="weight" aria-label="Вес пачки ${p.name}">${weights}</select>
          <button class="btn btn--small" type="button">В корзину</button>
        </div>
      </div>
    </li>`).join('');

  $('#empty').classList.toggle('hidden', list.length > 0);
}

function setType(type) {
  activeType = type;
  document.querySelectorAll('#filters button').forEach(b => b.classList.toggle('active', b.dataset.type === type));
  renderCatalog();
}

$('#filters').addEventListener('click', e => {
  if (e.target.dataset.type) setType(e.target.dataset.type);
});
$('#search').addEventListener('input', renderCatalog);

$('#grid').addEventListener('change', e => {
  const foot = e.target.closest('.card__foot');
  const p = findProduct(foot.dataset.id);
  foot.querySelector('.card__price').textContent = rub(priceFor(p, e.target.value));
});

$('#grid').addEventListener('click', e => {
  if (e.target.tagName !== 'BUTTON') return;
  const foot = e.target.closest('.card__foot');
  const p = findProduct(foot.dataset.id);
  const grams = Number(foot.querySelector('select').value);
  addToCart({name: p.name, grams: grams, sum: priceFor(p, grams)});
});


function addToCart(item) {
  cart.push(item);

  const li = document.createElement('li');
  li.className = 'cart__item';
  const text = document.createElement('span');
  text.textContent = item.name + ', ' + item.grams + ' г — ' + rub(item.sum);
  const del = document.createElement('button');
  del.className = 'btn btn--small btn--ghost';
  del.type = 'button';
  del.textContent = 'Удалить';
  del.addEventListener('click', () => {
    cart.splice(cart.indexOf(item), 1);
    li.remove();
    updateCart();
  });
  li.append(text, del);
  $('#cartList').append(li);
  updateCart();
}

function updateCart() {
  const total = cart.reduce((sum, item) => sum + item.sum, 0);
  $('#cartTotal').textContent = rub(total);
  $('#cartCount').textContent = cart.length;
  $('#cartEmpty').classList.toggle('hidden', cart.length > 0);
  $('#clearCart').disabled = cart.length === 0;
}

function clearCart() {
  cart.splice(0);
  $('#cartList').innerHTML = '';
  updateCart();
}
$('#clearCart').addEventListener('click', clearCart);


$('#guideTable').addEventListener('click', e => {
  if (e.target.dataset.type) {
    $('#search').value = '';
    setType(e.target.dataset.type);
    $('#catalog').scrollIntoView({behavior: 'smooth'});
  } else {
    const row = e.target.closest('tbody tr');
    if (row) row.classList.toggle('selected');
  }
});


document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    $('#search').value = '';
    renderCatalog();
  }
});


const form = $('#orderForm');
form.addEventListener('input', () => {
  const wrong = form.querySelector(':invalid');
  $('#submitBtn').disabled = form.checkValidity() === false;
  $('#formMsg').textContent = wrong ? wrong.validationMessage : '';
  $('#formMsg').className = wrong ? 'msg error' : 'msg';
});
form.addEventListener('submit', e => {
  e.preventDefault();
  $('#formMsg').textContent = 'Заказ принят, ' + form.elements.name.value + '. Мы напишем на ' + form.elements.email.value + '.';
  $('#formMsg').className = 'msg success';
  form.reset();
  $('#submitBtn').disabled = true;
  clearCart();
});


renderCatalog();
updateCart();


function setTheme(light) {
  document.documentElement.classList.toggle('light', light);
  $('#themeBtn').textContent = light ? 'Тёмная тема' : 'Светлая тема';
  localStorage.setItem('theme', light ? 'light' : 'dark');
}
$('#themeBtn').addEventListener('click', () => setTheme(!document.documentElement.classList.contains('light')));
setTheme(localStorage.getItem('theme') === 'light');
