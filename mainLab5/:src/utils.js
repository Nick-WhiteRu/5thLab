/**
 * @fileoverview utils.js — Вспомогательные утилиты для FinTrack.
 * Содержит генерацию уникальных ID и форматирование дат.
 * @module utils
 */

/**
 * Генерирует уникальный идентификатор транзакции.
 * Формат: «txn-» + временная метка + случайный суффикс из 5 символов.
 *
 * @returns {string} Уникальный строковый идентификатор, например «txn-1715900000000-a3f7k».
 */
export function generateId() {
  const timestamp = Date.now();
  const random = Math.random().toString(36).slice(2, 7);
  return `txn-${timestamp}-${random}`;
}

/**
 * Форматирует объект Date в строку «ДД.ММ.ГГГГ ЧЧ:ММ» для отображения в таблице.
 *
 * @param {Date} date - Дата для форматирования.
 * @returns {string} Отформатированная строка даты и времени.
 *
 * @example
 * formatDate(new Date('2026-05-10T14:30:00'));
 * // → '10.05.2026 14:30'
 */
export function formatDate(date) {
  const pad = (n) => String(n).padStart(2, '0');
  return (
    `${pad(date.getDate())}.${pad(date.getMonth() + 1)}.${date.getFullYear()} ` +
    `${pad(date.getHours())}:${pad(date.getMinutes())}`
  );
}

/**
 * Возвращает первые N слов строки (краткое описание для таблицы).
 *
 * @param {string} text  - Исходный текст описания.
 * @param {number} [n=4] - Количество слов, которые нужно извлечь.
 * @returns {string} Строка из первых N слов с «…» если текст был обрезан.
 *
 * @example
 * shortDescription('Покупка продуктов в супермаркете Kaufland');
 * // → 'Покупка продуктов в супермаркете…'
 */
export function shortDescription(text, n = 4) {
  const words = text.trim().split(/\s+/);
  if (words.length <= n) return text;
  return words.slice(0, n).join(' ') + '…';
}

/**
 * Форматирует число как денежную сумму с двумя знаками после запятой и символом валюты.
 *
 * @param {number} amount - Числовое значение суммы.
 * @param {string} [currency='MDL'] - Код валюты.
 * @returns {string} Форматированная строка, например «+1 250.00 MDL» или «-300.50 MDL».
 */
export function formatAmount(amount, currency = 'MDL') {
  const sign = amount >= 0 ? '+' : '';
  return `${sign}${amount.toFixed(2)} ${currency}`;
}
