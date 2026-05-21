/* ===========================================
   script.js — АптекаПро: Информационная система
   Vanilla JavaScript (ES6+), без фреймворков
   =========================================== */

/* ===========================================
   СЕКЦИЯ 1: ДАННЫЕ (MOCK DATA)
   Массив объектов — имитация базы данных склада.
   Каждый объект описывает один препарат.
   =========================================== */
const inventory = [
  {
    id: 'MED-001',
    name: 'Ибупрофен',
    category: 'НПВС',
    stock: 45,
    price: 87.50,
    expiry: '2026-08-15'
  },
  {
    id: 'MED-002',
    name: 'Парацетамол',
    category: 'Анальгетик',
    stock: 7,            // Меньше 10 — должен выделиться красным
    price: 42.00,
    expiry: '2025-12-31'
  },
  {
    id: 'MED-003',
    name: 'Аспирин',
    category: 'НПВС',
    stock: 120,
    price: 55.00,
    expiry: '2027-03-01'
  },
  {
    id: 'MED-004',
    name: 'Амоксициллин',
    category: 'Антибиотик',
    stock: 3,            // Критически мало
    price: 215.00,
    expiry: '2025-11-20'
  },
  {
    id: 'MED-005',
    name: 'Лоратадин',
    category: 'Антигистамин',
    stock: 32,
    price: 135.00,
    expiry: '2026-06-30'
  },
  {
    id: 'MED-006',
    name: 'Омепразол',
    category: 'Гастроэнтерология',
    stock: 8,            // Меньше 10 — красный
    price: 178.00,
    expiry: '2026-01-15'
  },
  {
    id: 'MED-007',
    name: 'Валидол',
    category: 'Кардиология',
    stock: 55,
    price: 28.50,
    expiry: '2027-09-10'
  }
];

/* ===========================================
   ДАННЫЕ: ИСТОРИЯ ПОСЛЕДНИХ ПРОДАЖ
   Используется для таблицы на Дашборде.
   =========================================== */
const recentSales = [
  { time: '09:14', drug: 'Ибупрофен',   qty: 2, total: 175.00 },
  { time: '09:41', drug: 'Парацетамол', qty: 1, total: 42.00  },
  { time: '10:02', drug: 'Аспирин',     qty: 3, total: 165.00 },
  { time: '10:30', drug: 'Лоратадин',   qty: 1, total: 135.00 },
  { time: '11:05', drug: 'Омепразол',   qty: 2, total: 356.00 }
];

/* ===========================================
   ДАННЫЕ: СОСТОЯНИЕ КОРЗИНЫ
   Массив объектов — товары, добавленные на кассе.
   { drug: объект из inventory, qty: количество }
   =========================================== */
let cart = [];

/* ===========================================
   ДАННЫЕ: СЧЁТЧИКИ СТАТИСТИКИ
   Начальные значения для Дашборда
   =========================================== */
let stats = {
  revenue:  1248.50, // Выручка за день в рублях
  sold:     18,      // Продано единиц товара
  receipts: 9        // Количество выбитых чеков
};

/* ===========================================
   СЕКЦИЯ 2: ИНИЦИАЛИЗАЦИЯ И ЗАПУСК
   Всё начинается здесь, когда DOM загружен
   =========================================== */

// DOMContentLoaded — ждём полной загрузки HTML-документа
// Только после этого начинаем работу с элементами страницы
document.addEventListener('DOMContentLoaded', () => {

  // Запускаем все инициализирующие функции по очереди
  initClock();          // Запускаем часы в шапке
  initNavigation();     // Инициализируем навигацию сайдбара
  renderDashboard();    // Отрисовываем данные на Дашборде
  renderWarehouse();    // Заполняем таблицу склада
  initCashier();        // Инициализируем кассу
  initModal();          // Инициализируем модальное окно склада

});

/* ===========================================
   СЕКЦИЯ 3: ЧАСЫ В ШАПКЕ
   Обновляет дату и время каждую секунду
   =========================================== */
function initClock() {
  // Получаем элемент шапки, куда будем выводить дату
  const dateEl = document.getElementById('topbar-date');

  // Функция форматирования даты и времени
  function updateTime() {
    const now = new Date(); // Текущий момент времени

    // Форматируем дату: "16 мая 2025"
    const dateStr = now.toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });

    // Форматируем время: "14:32:05"
    const timeStr = now.toLocaleTimeString('ru-RU');

    // Вставляем строку в DOM
    dateEl.textContent = `${dateStr} · ${timeStr}`;
  }

  updateTime(); // Сразу показываем время, не ждём секунду

  // setInterval вызывает функцию каждые 1000 мс (1 секунду)
  setInterval(updateTime, 1000);
}

/* ===========================================
   СЕКЦИЯ 4: НАВИГАЦИЯ (ПЕРЕКЛЮЧЕНИЕ СТРАНИЦ)
   Логика: при клике на пункт меню:
   1) Убираем класс active у всех пунктов меню
   2) Добавляем active кликнутому пункту
   3) Скрываем все страницы (убираем active у .page)
   4) Показываем нужную страницу (добавляем active)
   =========================================== */
function initNavigation() {
  // Получаем все пункты навигации в сайдбаре
  const navItems = document.querySelectorAll('.nav-item');

  // Элемент заголовка страницы в шапке
  const pageTitleEl = document.getElementById('page-title');

  // Словарь: data-page → человекочитаемый заголовок
  const pageTitles = {
    dashboard: 'Дашборд',
    cashier:   'Касса',
    warehouse: 'Склад'
  };

  // Проходим по каждому пункту меню и вешаем обработчик клика
  navItems.forEach(item => {

    // Функция-обработчик выполняется при клике на пункт меню
    item.addEventListener('click', () => {

      // Получаем название целевой страницы из data-атрибута
      // <li data-page="dashboard"> → pageId = "dashboard"
      const pageId = item.getAttribute('data-page');

      // ШАГ 1: Снимаем класс active со всех пунктов навигации
      navItems.forEach(nav => nav.classList.remove('active'));

      // ШАГ 2: Добавляем active кликнутому пункту
      item.classList.add('active');

      // ШАГ 3: Скрываем все страницы
      // querySelectorAll возвращает NodeList всех элементов с классом .page
      document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
      });

      // ШАГ 4: Показываем нужную страницу по ID
      // page-dashboard, page-cashier, page-warehouse
      document.getElementById(`page-${pageId}`).classList.add('active');

      // ШАГ 5: Обновляем заголовок в шапке
      pageTitleEl.textContent = pageTitles[pageId] || pageId;
    });
  });
}

/* ===========================================
   СЕКЦИЯ 5: РЕНДЕРИНГ ДАШБОРДА
   Заполняем карточки статистики и таблицу продаж
   =========================================== */
function renderDashboard() {

  // --- Карточки статистики ---

  // Подсчитываем количество товаров с остатком < 10
  // Array.filter создаёт новый массив из элементов, прошедших проверку
  // .length — длина отфильтрованного массива = количество таких товаров
  const lowStockCount = inventory.filter(drug => drug.stock < 10).length;

  // Вставляем значения в соответствующие элементы DOM
  document.getElementById('stat-revenue').textContent =
    stats.revenue.toLocaleString('ru-RU') + ' ₽'; // Форматируем число с пробелами-разделителями

  document.getElementById('stat-sold').textContent = stats.sold;

  document.getElementById('stat-receipts').textContent = stats.receipts;

  document.getElementById('stat-low').textContent = lowStockCount;

  // --- Таблица последних продаж ---

  const salesBody = document.getElementById('recent-sales-body');
  salesBody.innerHTML = ''; // Очищаем перед заполнением

  // Перебираем массив recentSales и создаём строку таблицы для каждой продажи
  recentSales.forEach(sale => {
    const tr = document.createElement('tr'); // Создаём элемент <tr>

    // Заполняем строку HTML-содержимым
    // template literals (`) позволяют встраивать переменные через ${}
    tr.innerHTML = `
      <td>${sale.time}</td>
      <td>${sale.drug}</td>
      <td>${sale.qty} шт.</td>
      <td><strong>${sale.total.toFixed(2)} ₽</strong></td>
    `;

    // Добавляем строку в тело таблицы
    salesBody.appendChild(tr);
  });
}

/* ===========================================
   СЕКЦИЯ 6: РЕНДЕРИНГ ТАБЛИЦЫ СКЛАДА
   Динамически создаём строки из массива inventory
   =========================================== */
function renderWarehouse() {
  const tbody = document.getElementById('warehouse-body');
  tbody.innerHTML = ''; // Очищаем тело таблицы перед перерисовкой

  // Если массив пуст — показываем сообщение
  if (inventory.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7" class="table-empty">Склад пуст. Добавьте первый препарат.</td>
      </tr>
    `;
    return; // Выходим из функции, дальше выполнять нечего
  }

  // Перебираем каждый препарат в массиве inventory
  inventory.forEach(drug => {
    const tr = document.createElement('tr'); // Создаём новую строку таблицы

    // Определяем класс для остатка:
    // если stock < 10 — добавляем класс low-stock (красный цвет)
    // иначе — класс пустой (без дополнительного стиля)
    const stockClass = drug.stock < 10 ? 'low-stock' : '';

    // Форматируем дату срока годности
    const expiryDate = new Date(drug.expiry);
    const formattedExpiry = expiryDate.toLocaleDateString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });

    // Заполняем все ячейки строки
    tr.innerHTML = `
      <td><span class="id-badge">${drug.id}</span></td>
      <td><strong>${drug.name}</strong></td>
      <td><span class="badge">${drug.category}</span></td>
      <td class="${stockClass}">${drug.stock} шт.</td>
      <td>${drug.price.toFixed(2)} ₽</td>
      <td>${formattedExpiry}</td>
      <td>
        <button class="btn btn-ghost btn-sm"
          onclick="editDrug('${drug.id}')">Ред.</button>
      </td>
    `;

    // Добавляем готовую строку в тело таблицы
    tbody.appendChild(tr);
  });
}

/* ===========================================
   СЕКЦИЯ 7: КАССА — ПОИСК И КОРЗИНА
   =========================================== */
function initCashier() {
  initSearch();     // Инициализируем поле поиска
  renderCart();     // Отрисовываем (пустую) корзину
  initCheckout();   // Инициализируем кнопку пробития чека
  initClearCart();  // Инициализируем кнопку очистки корзины
}

/* ---- 7.1 Поиск препаратов ---- */
function initSearch() {
  const input = document.getElementById('drug-search-input');
  const resultsList = document.getElementById('search-results');

  // Событие 'input' срабатывает каждый раз при изменении текста в поле
  input.addEventListener('input', () => {
    const query = input.value.trim().toLowerCase(); // Приводим к нижнему регистру
    resultsList.innerHTML = ''; // Очищаем предыдущие результаты

    // Если строка поиска пуста — ничего не показываем
    if (query.length === 0) return;

    // Фильтруем массив inventory: ищем препараты, в названии которых есть query
    // String.includes проверяет вхождение подстроки
    const matches = inventory.filter(drug =>
      drug.name.toLowerCase().includes(query)
    );

    // Если ничего не найдено — показываем сообщение
    if (matches.length === 0) {
      resultsList.innerHTML = `
        <li style="padding:12px; color: var(--color-text-muted); text-align:center;">
          Препарат не найден
        </li>
      `;
      return;
    }

    // Для каждого найденного препарата создаём элемент списка
    matches.forEach(drug => {
      const li = document.createElement('li');
      li.className = 'search-result-item';

      li.innerHTML = `
        <div>
          <div class="result-name">${drug.name}</div>
          <div class="result-meta">${drug.category} · В наличии: ${drug.stock} шт.</div>
        </div>
        <div class="result-price">${drug.price.toFixed(2)} ₽</div>
      `;

      // Обработчик клика: добавляем препарат в корзину
      li.addEventListener('click', () => {
        addToCart(drug);          // Добавляем препарат
        input.value = '';         // Очищаем поле поиска
        resultsList.innerHTML = ''; // Очищаем результаты
      });

      resultsList.appendChild(li); // Добавляем элемент в список результатов
    });
  });
}

/* ---- 7.2 Добавление в корзину ---- */
function addToCart(drug) {
  // Проверяем: есть ли этот препарат уже в корзине?
  // Array.find возвращает первый элемент, для которого callback вернул true
  const existingItem = cart.find(item => item.drug.id === drug.id);

  if (existingItem) {
    // Препарат уже в корзине — увеличиваем количество
    existingItem.qty++;
  } else {
    // Препарата нет в корзине — добавляем новый объект
    cart.push({ drug: drug, qty: 1 });
  }

  renderCart(); // Перерисовываем корзину после изменений
  showToast(`«${drug.name}» добавлен в корзину`); // Показываем уведомление
}

/* ---- 7.3 Рендеринг корзины ---- */
function renderCart() {
  const cartBody = document.getElementById('cart-body');
  const emptyMsg = document.getElementById('empty-cart-msg');
  const totalEl  = document.getElementById('cart-total');
  const cartTable = cartBody.closest('table'); // Ближайшая родительская таблица

  cartBody.innerHTML = ''; // Очищаем тело таблицы корзины

  // Если корзина пуста — показываем сообщение и скрываем таблицу
  if (cart.length === 0) {
    emptyMsg.style.display = 'block';    // Показываем «Корзина пуста»
    cartTable.style.display = 'none';    // Скрываем таблицу
    totalEl.textContent = '0.00 ₽';     // Обнуляем итог
    return;
  }

  // Корзина не пуста — скрываем сообщение, показываем таблицу
  emptyMsg.style.display = 'none';
  cartTable.style.display = 'table';

  let total = 0; // Переменная для накопления итоговой суммы

  // Перебираем каждый элемент корзины и создаём строку таблицы
  cart.forEach((item, index) => {
    const lineTotal = item.drug.price * item.qty; // Сумма по строке
    total += lineTotal; // Добавляем к общей сумме

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>${item.drug.name}</strong></td>
      <td>${item.drug.price.toFixed(2)} ₽</td>
      <td>
        <!-- Кнопки изменения количества -->
        <div class="qty-controls">
          <button class="qty-btn" onclick="changeQty(${index}, -1)">−</button>
          <span class="qty-value">${item.qty}</span>
          <button class="qty-btn" onclick="changeQty(${index}, +1)">+</button>
        </div>
      </td>
      <td><strong>${lineTotal.toFixed(2)} ₽</strong></td>
      <td>
        <!-- Кнопка удаления позиции из корзины -->
        <button class="btn-remove" onclick="removeFromCart(${index})" title="Удалить">✕</button>
      </td>
    `;

    cartBody.appendChild(tr);
  });

  // Обновляем итоговую сумму в DOM
  totalEl.textContent = total.toFixed(2) + ' ₽';
}

/* ---- 7.4 Изменение количества в корзине ---- */
// index — позиция товара в массиве cart
// delta — изменение: +1 (добавить) или -1 (убрать)
function changeQty(index, delta) {
  cart[index].qty += delta; // Изменяем количество

  // Если количество стало 0 или меньше — удаляем товар из корзины
  if (cart[index].qty <= 0) {
    cart.splice(index, 1); // splice(index, 1) удаляет 1 элемент начиная с index
  }

  renderCart(); // Перерисовываем корзину
}

/* ---- 7.5 Удаление позиции из корзины ---- */
function removeFromCart(index) {
  const name = cart[index].drug.name; // Запоминаем название перед удалением
  cart.splice(index, 1);              // Удаляем элемент из массива
  renderCart();                       // Перерисовываем корзину
  showToast(`«${name}» удалён из корзины`);
}

/* ---- 7.6 Очистка всей корзины ---- */
function initClearCart() {
  document.getElementById('clear-cart-btn').addEventListener('click', () => {
    if (cart.length === 0) return; // Нечего очищать
    cart = [];         // Обнуляем массив корзины
    renderCart();      // Перерисовываем пустую корзину
    showToast('Корзина очищена');
  });
}

/* ---- 7.7 Пробитие чека ---- */
function initCheckout() {
  document.getElementById('checkout-btn').addEventListener('click', () => {
    if (cart.length === 0) {
      showToast('Корзина пуста — нечего пробивать');
      return;
    }

    // Считаем итоговую сумму чека
    const total = cart.reduce((sum, item) => sum + item.drug.price * item.qty, 0);
    // Array.reduce: накапливает сумму, обходя каждый элемент

    // Считаем общее количество проданных единиц
    const soldUnits = cart.reduce((sum, item) => sum + item.qty, 0);

    // Обновляем статистику Дашборда
    stats.revenue  += total;      // Добавляем к дневной выручке
    stats.sold     += soldUnits;  // Добавляем проданные единицы
    stats.receipts += 1;          // Увеличиваем счётчик чеков

    renderDashboard(); // Обновляем Дашборд с новыми данными

    // Очищаем корзину после оплаты
    cart = [];
    renderCart();

    showToast(`Чек пробит на ${total.toFixed(2)} ₽`);
  });
}

/* ===========================================
   СЕКЦИЯ 8: МОДАЛЬНОЕ ОКНО СКЛАДА
   =========================================== */
function initModal() {
  // Получаем все элементы, связанные с модальным окном
  const overlay       = document.getElementById('modal-overlay');
  const openBtn       = document.getElementById('add-drug-btn');
  const closeBtn      = document.getElementById('modal-close-btn');
  const cancelBtn     = document.getElementById('modal-cancel-btn');
  const saveBtn       = document.getElementById('modal-save-btn');

  // Открытие модального окна: клик по кнопке «Добавить препарат»
  openBtn.addEventListener('click', () => {
    clearModalForm();        // Очищаем форму перед открытием
    overlay.classList.add('active'); // Показываем подложку и окно
  });

  // Закрытие по кнопке X
  closeBtn.addEventListener('click', closeModal);

  // Закрытие по кнопке «Отмена»
  cancelBtn.addEventListener('click', closeModal);

  // Закрытие при клике на подложку (вне самого окна)
  overlay.addEventListener('click', (e) => {
    // e.target — элемент, по которому кликнули
    // Если кликнули именно по подложке (не по окну) — закрываем
    if (e.target === overlay) closeModal();
  });

  // Сохранение нового препарата
  saveBtn.addEventListener('click', saveDrug);
}

/* ---- 8.1 Закрытие модального окна ---- */
function closeModal() {
  document.getElementById('modal-overlay').classList.remove('active');
}

/* ---- 8.2 Очистка формы в модальном окне ---- */
function clearModalForm() {
  document.getElementById('modal-name').value     = '';
  document.getElementById('modal-category').value = '';
  document.getElementById('modal-stock').value    = '';
  document.getElementById('modal-price').value    = '';
  document.getElementById('modal-expiry').value   = '';
}

/* ---- 8.3 Сохранение нового препарата ---- */
function saveDrug() {
  // Считываем значения полей формы
  const name     = document.getElementById('modal-name').value.trim();
  const category = document.getElementById('modal-category').value.trim();
  const stock    = parseInt(document.getElementById('modal-stock').value, 10);
  const price    = parseFloat(document.getElementById('modal-price').value);
  const expiry   = document.getElementById('modal-expiry').value;

  // Валидация: проверяем что все поля заполнены корректно
  if (!name) {
    showToast('Введите название препарата');
    return;
  }
  if (!category) {
    showToast('Введите категорию');
    return;
  }
  if (isNaN(stock) || stock < 0) {
    showToast('Введите корректный остаток');
    return;
  }
  if (isNaN(price) || price <= 0) {
    showToast('Введите корректную цену');
    return;
  }
  if (!expiry) {
    showToast('Введите срок годности');
    return;
  }

  // Генерируем новый ID для препарата
  // Берём максимальный числовой ID + 1
  const nextIdNum = inventory.length + 1;
  const newId = `MED-${String(nextIdNum).padStart(3, '0')}`; // MED-008, MED-009...

  // Создаём новый объект препарата
  const newDrug = {
    id:       newId,
    name:     name,
    category: category,
    stock:    stock,
    price:    price,
    expiry:   expiry
  };

  // Добавляем новый препарат в массив inventory
  inventory.push(newDrug);

  renderWarehouse();  // Перерисовываем таблицу склада
  renderDashboard();  // Обновляем счётчик «заканчиваются» на дашборде
  closeModal();       // Закрываем модальное окно
  showToast(`Препарат «${name}» добавлен на склад`);
}

/* ---- 8.4 Редактирование препарата (заглушка) ---- */
// Вызывается из кнопки в таблице склада: onclick="editDrug('MED-001')"
function editDrug(drugId) {
  // Ищем препарат по ID в массиве inventory
  const drug = inventory.find(d => d.id === drugId);
  if (!drug) return;

  // Открываем модальное окно
  document.getElementById('modal-overlay').classList.add('active');

  // Заполняем поля формы данными выбранного препарата
  document.getElementById('modal-name').value     = drug.name;
  document.getElementById('modal-category').value = drug.category;
  document.getElementById('modal-stock').value    = drug.stock;
  document.getElementById('modal-price').value    = drug.price;
  document.getElementById('modal-expiry').value   = drug.expiry;

  showToast(`Редактирование: ${drug.name}`);
}

/* ===========================================
   СЕКЦИЯ 9: TOAST-УВЕДОМЛЕНИЯ
   Показывает временное уведомление внизу экрана
   =========================================== */

let toastTimer = null; // Хранит ID таймера (нужно для сброса)

function showToast(message) {
  const toast    = document.getElementById('toast');
  const msgEl    = document.getElementById('toast-message');

  // Если уже показывается уведомление — сбрасываем его таймер
  if (toastTimer) {
    clearTimeout(toastTimer);
    toast.classList.remove('visible');
  }

  msgEl.textContent = message;     // Устанавливаем текст уведомления
  toast.classList.add('visible');  // Показываем уведомление (opacity: 1)

  // Через 2.5 секунды автоматически скрываем уведомление
  toastTimer = setTimeout(() => {
    toast.classList.remove('visible'); // Скрываем (opacity: 0)
    toastTimer = null;
  }, 2500);
}
