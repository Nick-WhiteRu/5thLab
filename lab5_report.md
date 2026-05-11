# Лабораторная работа №5
## Разработка интерактивного веб-приложения FinTrack на JavaScript: DOM, события и модули ES6

---

## Цель работы

Освоить практические навыки работы с DOM-деревом средствами JavaScript: выборку и манипуляцию элементами, обработку событий с делегированием, динамическое создание HTML-элементов, а также реализацию модульной архитектуры приложения с использованием ES6-модулей.

---

## Теоретическая часть

### Модули ES6 (`import` / `export`)

Стандарт ES6 ввёл нативную систему модулей, позволяющую разбивать код на изолированные файлы с явным объявлением зависимостей.

```js
// Именованный экспорт
export function generateId() { … }

// Импорт из модуля
import { generateId } from './utils.js';
```

Модуль подключается к HTML с атрибутом `type="module"`:

```html
<script type="module" src="index.js"></script>
```

**Ключевые свойства модулей:**
- собственная область видимости (нет утечки в `window`);
- строгий режим (`use strict`) по умолчанию;
- однократная загрузка и кэширование;
- статические `import`/`export` — граф зависимостей строится до выполнения кода.

### DOM-манипуляции

**Document Object Model (DOM)** — объектное представление HTML-документа. JavaScript взаимодействует с ним через `document`.

| Метод | Описание |
|---|---|
| `document.getElementById(id)` | Найти элемент по `id` |
| `document.querySelector(selector)` | Первый элемент по CSS-селектору |
| `document.querySelectorAll(selector)` | Все совпадающие элементы (NodeList) |
| `element.closest(selector)` | Ближайший предок, совпадающий с селектором |
| `document.createElement(tag)` | Создать новый DOM-элемент |
| `parent.appendChild(child)` | Добавить дочерний элемент |
| `element.remove()` | Удалить элемент из DOM |
| `element.innerHTML` | Установить/получить HTML-содержимое |
| `element.textContent` | Установить/получить текстовое содержимое |
| `element.style.property` | Изменить inline-стиль |
| `element.classList.add/remove/toggle` | Управление CSS-классами |
| `element.dataset.key` | Чтение `data-*` атрибутов |

### Обработка событий и делегирование

**Делегирование событий** — техника, при которой один обработчик навешивается на родительский элемент и перехватывает события от вложенных элементов через механизм всплытия (`bubbling`).

```js
// Вместо N обработчиков на каждой строке — один на tbody:
table.addEventListener('click', (event) => {
  const btn = event.target.closest('.btn-delete');
  if (btn) { /* удаление */ }

  const row = event.target.closest('tr[data-id]');
  if (row) { /* показ деталей */ }
});
```

**Преимущества делегирования:**
- работает для динамически добавляемых элементов;
- меньше памяти (один обработчик вместо множества);
- упрощает архитектуру кода.

### Валидация форм

JavaScript позволяет реализовать кастомную валидацию без использования нативных браузерных подсказок (`novalidate` на `<form>`). Это даёт полный контроль над UX ошибок.

---

## Описание проекта

**FinTrack** — одностраничное (SPA) веб-приложение для учёта личных финансов. Реализовано на чистом JavaScript без фреймворков, с модульной архитектурой ES6.

### Структура проекта

```
FinTrack/
├── index.html          ← Разметка; точка входа
├── style.css           ← Тёмная дизайн-система
└── src/
    ├── index.js        ← Главный модуль: инициализация и обработчики событий
    ├── transactions.js ← Бизнес-логика: CRUD над массивом транзакций
    ├── ui.js           ← DOM-слой: рендеринг таблицы, деталей, баланса
    └── utils.js        ← Утилиты: генерация ID, форматирование дат и сумм
```

### Граф зависимостей модулей

```
index.js
 ├── transactions.js  (addTransaction, removeTransaction, getTransactionById, calculateTotal)
 ├── ui.js            (appendTransactionRow, removeTransactionRow, updateTotalDisplay, …)
 └── utils.js ← также импортируется в transactions.js и ui.js
```

---

## Практическая часть

### Модуль `utils.js` — вспомогательные функции

Содержит три чистые функции без побочных эффектов, переиспользуемые в других модулях.

```js
// Генерация уникального ID: «txn-» + временная метка + случайный суффикс
export function generateId() {
  const timestamp = Date.now();
  const random = Math.random().toString(36).slice(2, 7);
  return `txn-${timestamp}-${random}`;
}

// Форматирование даты: DD.MM.YYYY HH:MM
export function formatDate(date) {
  const pad = (n) => String(n).padStart(2, '0');
  return (
    `${pad(date.getDate())}.${pad(date.getMonth() + 1)}.${date.getFullYear()} ` +
    `${pad(date.getHours())}:${pad(date.getMinutes())}`
  );
}

// Первые N слов описания (по умолчанию 4)
export function shortDescription(text, n = 4) {
  const words = text.trim().split(/\s+/);
  if (words.length <= n) return text;
  return words.slice(0, n).join(' ') + '…';
}

// Форматирование суммы со знаком и кодом валюты
export function formatAmount(amount, currency = 'MDL') {
  const sign = amount >= 0 ? '+' : '';
  return `${sign}${amount.toFixed(2)} ${currency}`;
}
```

| Функция | Принимает | Возвращает |
|---|---|---|
| `generateId()` | — | `"txn-1715900000000-a3f7k"` |
| `formatDate(date)` | `Date` | `"10.05.2026 14:30"` |
| `shortDescription(text, n)` | `string`, `number` | обрезанная строка с `…` |
| `formatAmount(amount, currency)` | `number`, `string` | `"+1 250.00 MDL"` |

---

### Модуль `transactions.js` — управление данными

Реализует in-memory хранилище транзакций в виде приватного массива `transactions`. Внешний код работает исключительно через экспортируемые функции — это паттерн **инкапсуляции** без использования классов.

```js
import { generateId } from './utils.js';

// Приватный массив — недоступен снаружи модуля
const transactions = [];

// CREATE — добавить транзакцию
export function addTransaction({ amount, category, description }) {
  const transaction = {
    id: generateId(),
    date: new Date(),
    amount: parseFloat(amount),
    category,
    description: description.trim(),
  };
  transactions.push(transaction);
  return transaction;
}

// DELETE — удалить по ID
export function removeTransaction(id) {
  const index = transactions.findIndex((t) => t.id === id);
  if (index === -1) return false;
  transactions.splice(index, 1);
  return true;
}

// READ one — найти по ID
export function getTransactionById(id) {
  return transactions.find((t) => t.id === id);
}

// READ all — иммутабельный снимок массива
export function getAllTransactions() {
  return [...transactions];
}

// AGGREGATE — общий баланс
export function calculateTotal() {
  return transactions.reduce((sum, t) => sum + t.amount, 0);
}
```

**Ключевые приёмы:**
- `splice(index, 1)` — удаление одного элемента по индексу;
- `[...transactions]` — поверхностная копия массива для защиты от внешних мутаций;
- `reduce()` — накопление суммы в одном проходе.

---

### Модуль `ui.js` — DOM-слой

Отвечает исключительно за отрисовку: создание строк таблицы, показ деталей и обновление баланса. Бизнес-логика в этот модуль не проникает.

#### 3.1 Создание строки таблицы

```js
export function createTransactionRow(transaction) {
  const { id, date, amount, category, description } = transaction;

  const tr = document.createElement('tr');   // создаём DOM-элемент
  tr.dataset.id = id;                        // data-id для последующей выборки
  tr.classList.add(amount >= 0 ? 'income' : 'expense');

  tr.innerHTML = `
    <td class="date-cell">${formatDate(date)}</td>
    <td><span class="cat-badge">${category}</span></td>
    <td class="desc-cell">${shortDescription(description)}</td>
    <td class="amount-cell">${formatAmount(amount)}</td>
    <td><button class="btn-delete" data-id="${id}">✕</button></td>
  `;

  return tr;
}
```

Строка создаётся через `createElement` + `innerHTML`, что позволяет за один шаг задать и структуру, и содержимое. `data-id` — мост между DOM и массивом данных.

#### 3.2 Добавление и удаление строки

```js
// Добавить строку и скрыть заглушку
export function appendTransactionRow(transaction) {
  hideEmptyRow();
  const row = createTransactionRow(transaction);
  tbody.appendChild(row);   // вставка в конец tbody
}

// Удалить строку по ID
export function removeTransactionRow(id) {
  const row = tbody.querySelector(`tr[data-id="${id}"]`);
  if (row) row.remove();   // прямое удаление из DOM

  if (activeRowId === id) {
    activeRowId = null;
    showDetailPlaceholder();
  }

  const rows = tbody.querySelectorAll('tr[data-id]');
  if (rows.length === 0) showEmptyRow();   // показать заглушку
}
```

#### 3.3 Обновление баланса

```js
export function updateTotalDisplay(total) {
  totalDisplay.textContent = formatAmount(total);
  totalDisplay.style.color = total >= 0
    ? 'var(--accent)'   // зелёный при положительном балансе
    : 'var(--danger)';  // красный при отрицательном
}
```

Цвет переключается программно через `style.color` — без перезагрузки страницы.

#### 3.4 Подсветка активной строки

```js
export function highlightRow(id) {
  if (activeRowId) {
    const prev = tbody.querySelector(`tr[data-id="${activeRowId}"]`);
    if (prev) prev.classList.remove('active-row');
  }
  const next = tbody.querySelector(`tr[data-id="${id}"]`);
  if (next) next.classList.add('active-row');
  activeRowId = id;
}
```

Модуль хранит `activeRowId` — внутреннее состояние, аналог «выделенного элемента».

#### 3.5 Ошибки формы

```js
export function showFieldError(field, errEl, message) {
  field.classList.add('invalid');    // CSS-класс для красной рамки
  errEl.textContent = message;       // текст ошибки под полем
}

export function clearFieldError(field, errEl) {
  field.classList.remove('invalid');
  errEl.textContent = '';
}
```

---

### Главный модуль `index.js` — инициализация и события

#### 4.1 Валидация формы

```js
function validateForm() {
  let valid = true;

  // Сброс предыдущих ошибок
  clearFieldError(amountInput, errAmount);
  clearFieldError(categoryEl,  errCategory);
  clearFieldError(descInput,   errDesc);

  const rawAmount = amountInput.value.trim();
  if (rawAmount === '') {
    showFieldError(amountInput, errAmount, 'Введите сумму транзакции.');
    valid = false;
  } else if (isNaN(Number(rawAmount))) {
    showFieldError(amountInput, errAmount, 'Сумма должна быть числом.');
    valid = false;
  } else if (Number(rawAmount) === 0) {
    showFieldError(amountInput, errAmount, 'Сумма не может быть равна нулю.');
    valid = false;
  }

  if (!categoryEl.value) {
    showFieldError(categoryEl, errCategory, 'Выберите категорию.');
    valid = false;
  }

  if (descInput.value.trim().length < 3) {
    showFieldError(descInput, errDesc, 'Описание должно содержать не менее 3 символов.');
    valid = false;
  }

  return valid;
}
```

Валидация проверяет все поля за один вызов, накапливает ошибки и возвращает булев результат. Форма имеет атрибут `novalidate`, чтобы отключить браузерные всплывающие окна.

#### 4.2 Обработчик отправки формы

```js
function handleFormSubmit(event) {
  event.preventDefault();       // отменить стандартную отправку

  if (!validateForm()) return;  // стоп при ошибках

  const transaction = addTransaction({
    amount:      amountInput.value,
    category:    categoryEl.value,
    description: descInput.value,
  });

  appendTransactionRow(transaction);   // обновить DOM
  updateTotalDisplay(calculateTotal()); // обновить баланс
  form.reset();                         // очистить форму
}
```

#### 4.3 Делегирование событий на таблице

```js
function handleTableClick(event) {
  const target = event.target;

  // Сценарий 1: клик по кнопке удаления
  const deleteBtn = target.closest('.btn-delete');
  if (deleteBtn) {
    event.stopPropagation();          // не всплывать к обработчику строки
    const id = deleteBtn.dataset.id;
    removeTransaction(id);            // удалить из данных
    removeTransactionRow(id);         // удалить из DOM
    updateTotalDisplay(calculateTotal());
    return;
  }

  // Сценарий 2: клик по строке таблицы
  const row = target.closest('tr[data-id]');
  if (row) {
    const id = row.dataset.id;
    const transaction = getTransactionById(id);
    if (transaction) {
      highlightRow(id);
      showTransactionDetail(transaction);
    }
  }
}
```

Один обработчик на `<table>` обслуживает клики по динамически создаваемым строкам и кнопкам. `event.target.closest()` позволяет точно определить, на какой логический элемент пришёлся клик, независимо от реальной вложенности DOM.

#### 4.4 Инициализация

```js
function init() {
  form.addEventListener('submit', handleFormSubmit);
  table.addEventListener('click', handleTableClick);
}

init();
```

Два события запускают всё приложение. DOM-ссылки собраны один раз при загрузке страницы.

---

## Тестирование приложения

### Добавление транзакции

| Шаг | Действие | Результат |
|---|---|---|
| 1 | Ввести сумму `-500`, категорию «Продукты», описание «Kaufland» | Строка добавлена в таблицу, баланс обновлён |
| 2 | Попытаться добавить транзакцию с пустой суммой | Показана ошибка «Введите сумму транзакции.» |
| 3 | Ввести сумму `0` | Показана ошибка «Сумма не может быть равна нулю.» |
| 4 | Не выбрать категорию | Показана ошибка «Выберите категорию.» |
| 5 | Описание из 1 символа | Показана ошибка «не менее 3 символов» |

### Таблица транзакций

| Шаг | Действие | Результат |
|---|---|---|
| 1 | Добавить несколько транзакций (доход и расход) | Строки окрашены: зелёные (доход) / красные (расход) |
| 2 | Нажать на строку | Блок «Детали» обновлён, строка подсвечена рамкой |
| 3 | Нажать «✕» | Строка удалена, баланс пересчитан |
| 4 | Удалить все транзакции | Появляется заглушка «Транзакций пока нет» |

---

## Сравнение подходов к обработке событий

| Подход | Описание | Применение |
|---|---|---|
| Прямое навешивание | `row.addEventListener(…)` на каждый элемент | Статические наборы элементов |
| Делегирование | Один обработчик на родителе | Динамически создаваемые элементы |

В FinTrack применяется делегирование, так как строки таблицы добавляются во время работы приложения, а не присутствуют в исходном HTML.

---

## Вывод

В ходе лабораторной работы были изучены и применены на практике:

- организация кода в ES6-модули с явным `import`/`export`;
- выборка DOM-элементов методами `getElementById`, `querySelector`, `querySelectorAll`, `closest`;
- динамическое создание элементов через `createElement` и их вставка через `appendChild`;
- изменение содержимого DOM посредством `innerHTML`, `textContent`, `style` и `classList`;
- обработка событий формы (`submit`) и делегирование кликов на таблице;
- остановка всплытия событий через `stopPropagation`;
- реализация клиентской валидации с кастомным отображением ошибок;
- разделение ответственности: данные (`transactions.js`), отображение (`ui.js`), утилиты (`utils.js`), координация (`index.js`).

---

## Ответы на контрольные вопросы

**1. Каким образом можно получить доступ к элементу на веб-странице с помощью JavaScript?**

JavaScript предоставляет несколько методов для поиска элементов в DOM:

```js
// По атрибуту id — возвращает один элемент или null
const el = document.getElementById('total-display');

// По CSS-селектору — первое совпадение
const btn = document.querySelector('.btn-add');

// По CSS-селектору — все совпадения (NodeList)
const rows = document.querySelectorAll('tr[data-id]');

// Ближайший предок, совпадающий с селектором (снизу вверх)
const row = event.target.closest('tr[data-id]');
```

В проекте FinTrack DOM-ссылки собираются один раз в начале каждого модуля и хранятся в константах. Это предотвращает повторные обходы дерева и повышает производительность.

---

**2. Что такое делегирование событий и как оно используется для эффективного управления событиями на элементах DOM?**

Делегирование событий — техника, при которой обработчик навешивается на родительский элемент, а не на каждый дочерний по отдельности. Это работает благодаря механизму **всплытия (bubbling)**: событие, возникшее на дочернем элементе, поднимается по дереву к корню, проходя через каждого предка.

В FinTrack один обработчик на теге `<table>` обрабатывает клики по всем строкам и кнопкам — даже по тем, которые ещё не существовали в момент инициализации:

```js
table.addEventListener('click', (event) => {
  // Определяем, куда именно попал клик
  const deleteBtn = event.target.closest('.btn-delete');
  const row       = event.target.closest('tr[data-id]');

  if (deleteBtn) { /* удаление */ }
  else if (row)  { /* показ деталей */ }
});
```

`event.target` — элемент, на котором произошло событие; `event.currentTarget` — элемент, на котором висит обработчик. Метод `stopPropagation()` прерывает всплытие, чтобы клик по кнопке не сработал одновременно как клик по строке.

---

**3. Как можно изменить содержимое элемента DOM с помощью JavaScript после его выборки?**

Существует несколько способов в зависимости от задачи:

```js
const el = document.getElementById('total-display');

// Текстовое содержимое (безопасно — не парсит HTML)
el.textContent = '+1 250.00 MDL';

// HTML-содержимое (парсит и вставляет разметку)
el.innerHTML = '<strong>+1 250.00</strong> MDL';

// Атрибуты
el.style.color = 'var(--accent)';      // inline-стиль
el.classList.add('income-tx');         // добавить CSS-класс
el.classList.remove('expense-tx');     // удалить CSS-класс
el.setAttribute('data-id', 'txn-123'); // произвольный атрибут
```

В FinTrack `updateTotalDisplay` использует `textContent` для обновления баланса и `style.color` для динамической смены цвета. Блок деталей обновляется через `innerHTML`, что позволяет вставить целую сетку (`detail-grid`) за один раз.

---

**4. Как можно добавить новый элемент в DOM-дерево с помощью JavaScript?**

Алгоритм состоит из трёх шагов: создать → настроить → вставить.

```js
// 1. Создать элемент
const tr = document.createElement('tr');

// 2. Настроить: классы, атрибуты, содержимое
tr.classList.add('income');
tr.dataset.id = 'txn-123';
tr.innerHTML = `
  <td class="date-cell">10.05.2026 14:30</td>
  <td>💼 Зарплата</td>
  <td class="amount-cell">+5 000.00 MDL</td>
`;

// 3. Вставить в DOM
const tbody = document.getElementById('transactions-body');
tbody.appendChild(tr);       // в конец
// tbody.prepend(tr);         // в начало
// tbody.insertBefore(tr, referenceNode); // перед конкретным элементом
```

В FinTrack каждая новая транзакция проходит этот путь: `createTransactionRow()` создаёт и настраивает `<tr>`, `appendTransactionRow()` вставляет его в `<tbody>` через `appendChild`. Удаление выполняется симметрично: `element.remove()` удаляет элемент прямо из дерева без ссылки на родителя.
