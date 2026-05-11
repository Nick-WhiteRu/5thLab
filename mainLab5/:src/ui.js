/**
 * @fileoverview ui.js — Модуль работы с DOM: отрисовка таблицы, деталей, баланса.
 * Все функции работают исключительно с DOM-элементами; бизнес-логика — в transactions.js.
 * @module ui
 */

import { formatDate, formatAmount, shortDescription } from './utils.js';

// ─── DOM-ссылки ────────────────────────────────────────────────────────────
const tbody         = /** @type {HTMLTableSectionElement} */ (document.getElementById('transactions-body'));
const totalDisplay  = /** @type {HTMLElement}             */ (document.getElementById('total-display'));
const detailCard    = /** @type {HTMLElement}             */ (document.getElementById('detail-card'));
const detailContent = /** @type {HTMLElement}             */ (document.getElementById('detail-content'));
const emptyRowId    = 'empty-row';

// Идентификатор активной строки (для подсветки)
let activeRowId = null;

// ─── Таблица ────────────────────────────────────────────────────────────────

/**
 * Создаёт HTML-строку таблицы `<tr>` для переданной транзакции.
 * Строка окрашивается в зелёный цвет при положительной сумме, в красный — при отрицательной.
 * В колонке «Описание» отображаются первые 4 слова описания.
 *
 * @param {import('./transactions.js').Transaction} transaction - Объект транзакции.
 * @returns {HTMLTableRowElement} Готовый DOM-элемент строки таблицы.
 */
export function createTransactionRow(transaction) {
  const { id, date, amount, category, description } = transaction;

  const tr = document.createElement('tr');
  tr.dataset.id = id;
  tr.classList.add(amount >= 0 ? 'income' : 'expense');

  tr.innerHTML = `
    <td class="date-cell">${formatDate(date)}</td>
    <td><span class="cat-badge">${category}</span></td>
    <td class="desc-cell">${shortDescription(description)}</td>
    <td class="amount-cell">${formatAmount(amount)}</td>
    <td><button class="btn-delete" data-id="${id}" title="Удалить транзакцию">✕</button></td>
  `;

  return tr;
}

/**
 * Добавляет строку транзакции в таблицу и скрывает заглушку «Транзакций пока нет».
 *
 * @param {import('./transactions.js').Transaction} transaction - Объект транзакции.
 * @returns {void}
 */
export function appendTransactionRow(transaction) {
  hideEmptyRow();
  const row = createTransactionRow(transaction);
  tbody.appendChild(row);
}

/**
 * Удаляет строку таблицы с указанным идентификатором транзакции.
 * Если строк больше не осталось — показывает заглушку.
 *
 * @param {string} id - Идентификатор транзакции, строку которой нужно удалить.
 * @returns {void}
 */
export function removeTransactionRow(id) {
  const row = tbody.querySelector(`tr[data-id="${id}"]`);
  if (row) row.remove();

  // Сбросить детали, если удаляем активную транзакцию
  if (activeRowId === id) {
    activeRowId = null;
    showDetailPlaceholder();
  }

  // Показать заглушку при пустой таблице
  const rows = tbody.querySelectorAll('tr[data-id]');
  if (rows.length === 0) showEmptyRow();
}

/**
 * Подсвечивает выбранную строку таблицы (снимает подсветку с предыдущей).
 *
 * @param {string} id - Идентификатор транзакции соответствующей строки.
 * @returns {void}
 */
export function highlightRow(id) {
  // Снять с предыдущей
  if (activeRowId) {
    const prev = tbody.querySelector(`tr[data-id="${activeRowId}"]`);
    if (prev) prev.classList.remove('active-row');
  }
  // Применить к новой
  const next = tbody.querySelector(`tr[data-id="${id}"]`);
  if (next) next.classList.add('active-row');
  activeRowId = id;
}

// ─── Строка-заглушка ────────────────────────────────────────────────────────

/**
 * Скрывает строку-заглушку «Транзакций пока нет».
 * @returns {void}
 */
function hideEmptyRow() {
  const row = document.getElementById(emptyRowId);
  if (row) row.style.display = 'none';
}

/**
 * Показывает строку-заглушку «Транзакций пока нет».
 * @returns {void}
 */
function showEmptyRow() {
  let row = document.getElementById(emptyRowId);
  if (!row) {
    row = document.createElement('tr');
    row.id = emptyRowId;
    row.className = 'empty-row';
    row.innerHTML = '<td colspan="5">Транзакций пока нет. Добавьте первую!</td>';
    tbody.appendChild(row);
  }
  row.style.display = '';
}

// ─── Баланс ─────────────────────────────────────────────────────────────────

/**
 * Обновляет отображение общего баланса на странице.
 * Цвет суммы меняется: зелёный — при положительном балансе, красный — при отрицательном.
 *
 * @param {number} total - Итоговый баланс для отображения.
 * @returns {void}
 */
export function updateTotalDisplay(total) {
  totalDisplay.textContent = formatAmount(total);
  totalDisplay.style.color = total >= 0
    ? 'var(--accent)'
    : 'var(--danger)';
}

// ─── Детали транзакции ───────────────────────────────────────────────────────

/**
 * Отображает подробную информацию о транзакции в блоке деталей под таблицей.
 * Вызывается при нажатии на строку таблицы.
 *
 * @param {import('./transactions.js').Transaction} transaction - Объект транзакции.
 * @returns {void}
 */
export function showTransactionDetail(transaction) {
  const { id, date, amount, category, description } = transaction;
  const amountClass = amount >= 0 ? 'income-tx' : 'expense-tx';

  detailContent.innerHTML = `
    <div class="detail-grid">
      <div class="detail-item">
        <span class="detail-label">ID</span>
        <span class="detail-value mono" style="font-size:.75rem;color:var(--muted)">${id}</span>
      </div>
      <div class="detail-item">
        <span class="detail-label">Дата и Время</span>
        <span class="detail-value mono">${formatDate(date)}</span>
      </div>
      <div class="detail-item">
        <span class="detail-label">Категория</span>
        <span class="detail-value">${category}</span>
      </div>
      <div class="detail-item">
        <span class="detail-label">Сумма</span>
       <span class="detail-value mono ${amountClass}">${formatAmount(amount)}</span>
      </div>
      <div class="detail-item full detail-desc-full">
        <span class="detail-label">Полное описание</span>
        <p style="margin-top:.4rem">${description || '—'}</p>
      </div>
    </div>
  `;

  // Плавная прокрутка к блоку деталей
  detailCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

/**
 * Показывает плейсхолдер в блоке деталей (сбрасывает предыдущий выбор).
 * @returns {void}
 */
export function showDetailPlaceholder() {
  detailContent.innerHTML = '<p class="detail-placeholder">Нажмите на строку таблицы, чтобы увидеть подробности</p>';
}

// ─── Ошибки формы ────────────────────────────────────────────────────────────

/**
 * Выводит сообщение об ошибке под полем формы и помечает поле как невалидное.
 *
 * @param {HTMLElement} field   - Поле ввода (input или select).
 * @param {HTMLElement} errEl   - Элемент `<span>` для вывода сообщения.
 * @param {string}      message - Текст ошибки.
 * @returns {void}
 */
export function showFieldError(field, errEl, message) {
  field.classList.add('invalid');
  errEl.textContent = message;
}

/**
 * Сбрасывает состояние ошибки для поля формы.
 *
 * @param {HTMLElement} field - Поле ввода (input или select).
 * @param {HTMLElement} errEl - Элемент `<span>` с сообщением ошибки.
 * @returns {void}
 */
export function clearFieldError(field, errEl) {
  field.classList.remove('invalid');
  errEl.textContent = '';
}
