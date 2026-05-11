/**
 * @fileoverview transactions.js — Модуль управления массивом транзакций.
 * Реализует CRUD-операции над in-memory хранилищем транзакций.
 * @module transactions
 */

import { generateId } from './utils.js';

/**
 * @typedef {Object} Transaction
 * @property {string}  id          - Уникальный идентификатор транзакции.
 * @property {Date}    date        - Дата и время создания транзакции.
 * @property {number}  amount      - Сумма транзакции (положительная — доход, отрицательная — расход).
 * @property {string}  category    - Категория транзакции (например, «Зарплата», «Продукты»).
 * @property {string}  description - Полное текстовое описание транзакции.
 */

/**
 * Внутреннее хранилище транзакций.
 * Используйте функции модуля вместо прямого обращения к массиву.
 *
 * @type {Transaction[]}
 */
const transactions = [];

/**
 * Добавляет новую транзакцию в хранилище.
 *
 * @param {object} data                - Данные транзакции из формы.
 * @param {number} data.amount         - Сумма транзакции.
 * @param {string} data.category       - Категория транзакции.
 * @param {string} data.description    - Описание транзакции.
 * @returns {Transaction} Созданный объект транзакции с присвоенным ID и датой.
 */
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

/**
 * Удаляет транзакцию из хранилища по идентификатору.
 *
 * @param {string} id - Уникальный идентификатор транзакции для удаления.
 * @returns {boolean} `true` — транзакция найдена и удалена, `false` — не найдена.
 */
export function removeTransaction(id) {
  const index = transactions.findIndex((t) => t.id === id);
  if (index === -1) return false;
  transactions.splice(index, 1);
  return true;
}

/**
 * Возвращает транзакцию по идентификатору.
 *
 * @param {string} id - Уникальный идентификатор транзакции.
 * @returns {Transaction|undefined} Объект транзакции или `undefined`, если не найден.
 */
export function getTransactionById(id) {
  return transactions.find((t) => t.id === id);
}

/**
 * Возвращает копию всего массива транзакций (иммутабельный снимок).
 *
 * @returns {Transaction[]} Массив всех транзакций.
 */
export function getAllTransactions() {
  return [...transactions];
}

/**
 * Вычисляет общую сумму всех транзакций в хранилище.
 *
 * @returns {number} Сумма всех транзакций (может быть отрицательной).
 */
export function calculateTotal() {
  return transactions.reduce((sum, t) => sum + t.amount, 0);
}
