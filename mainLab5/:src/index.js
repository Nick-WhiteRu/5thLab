/**
 * @fileoverview index.js — Главный модуль приложения FinTrack.
 * Инициализирует обработчики событий и связывает модули transactions.js и ui.js.
 * @module index
 */

import {
  addTransaction,
  removeTransaction,
  getTransactionById,
  calculateTotal,
} from './transactions.js';

import {
  appendTransactionRow,
  removeTransactionRow,
  updateTotalDisplay,
  showTransactionDetail,
  highlightRow,
  showFieldError,
  clearFieldError,
} from './ui.js';
 
// ─── DOM-ссылки ──────────────────────────────────────────────────────────────
const form        = /** @type {HTMLFormElement}    */ (document.getElementById('transaction-form'));
const amountInput = /** @type {HTMLInputElement}   */ (document.getElementById('amount'));
const categoryEl  = /** @type {HTMLSelectElement}  */ (document.getElementById('category'));
const descInput   = /** @type {HTMLInputElement}   */ (document.getElementById('description'));
const table       = /** @type {HTMLTableElement}   */ (document.getElementById('transactions-table'));
 
const errAmount   = /** @type {HTMLElement} */ (document.getElementById('err-amount'));
const errCategory = /** @type {HTMLElement} */ (document.getElementById('err-category'));
const errDesc     = /** @type {HTMLElement} */ (document.getElementById('err-description'));
 
// ─── Валидация ───────────────────────────────────────────────────────────────
 
/**
 * Валидирует поля формы добавления транзакции.
 * Проверяет: заполненность суммы, её числовое значение (не 0),
 * выбор категории, заполненность описания.
 *
 * @returns {boolean} `true` — форма валидна, `false` — есть ошибки.
 */
function validateForm() {
  let valid = true;
 
  // Сброс предыдущих ошибок
  clearFieldError(amountInput, errAmount);
  clearFieldError(categoryEl,  errCategory);
  clearFieldError(descInput,   errDesc);
 
  // Проверка суммы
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
 
  // Проверка категории
  if (!categoryEl.value) {
    showFieldError(categoryEl, errCategory, 'Выберите категорию.');
    valid = false;
  }
 
  // Проверка описания
  if (descInput.value.trim().length < 3) {
    showFieldError(descInput, errDesc, 'Описание должно содержать не менее 3 символов.');
    valid = false;
  }
 
  return valid;
}
 
// ─── Обработчик: добавление транзакции ───────────────────────────────────────
 
/**
 * Обрабатывает отправку формы: валидирует данные, создаёт транзакцию,
 * обновляет таблицу и баланс, сбрасывает форму.
 *
 * @param {SubmitEvent} event - Событие отправки формы.
 * @returns {void}
 */
function handleFormSubmit(event) {
  event.preventDefault();
 
  if (!validateForm()) return;
 
  const transaction = addTransaction({
    amount:      amountInput.value,
    category:    categoryEl.value,
    description: descInput.value,
  });
 
  appendTransactionRow(transaction);
  updateTotalDisplay(calculateTotal());
  form.reset();
}
 
// ─── Обработчик: клики по таблице (делегирование) ────────────────────────────
 
/**
 * Обрабатывает клики по таблице транзакций через делегирование событий.
 *
 * — Клик по кнопке «Удалить» (.btn-delete): удаляет транзакцию из данных и из DOM.
 * — Клик по строке таблицы (tr[data-id]): показывает детали транзакции.
 *
 * @param {MouseEvent} event - Событие клика мыши.
 * @returns {void}
 */
function handleTableClick(event) {
  const target = /** @type {HTMLElement} */ (event.target);
 
  // ── Удаление ──────────────────────────────────────────────────────────────
  const deleteBtn = target.closest('.btn-delete');
  if (deleteBtn) {
    // Остановить всплытие, чтобы не сработал обработчик строки
    event.stopPropagation();
    const id = /** @type {HTMLElement} */ (deleteBtn).dataset.id;
    removeTransaction(id);
    removeTransactionRow(id);
    updateTotalDisplay(calculateTotal());
    return;
  }
 
  // ── Показ деталей ─────────────────────────────────────────────────────────
  const row = target.closest('tr[data-id]');
  if (row) {
    const id = /** @type {HTMLElement} */ (row).dataset.id;
    const transaction = getTransactionById(id);
    if (transaction) {
      highlightRow(id);
      showTransactionDetail(transaction);
    }
  }
}
 
// ─── Инициализация ───────────────────────────────────────────────────────────
 
/**
 * Инициализирует приложение: навешивает обработчики событий.
 * Вызывается один раз при загрузке страницы.
 *
 * @returns {void}
 */
function init() {
  form.addEventListener('submit', handleFormSubmit);
  table.addEventListener('click', handleTableClick);
}
 
init();