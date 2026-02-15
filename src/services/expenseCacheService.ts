import * as SQLite from 'expo-sqlite';
import { Expense } from '../types';

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

const getDb = async () => {
  if (!dbPromise) {
    dbPromise = SQLite.openDatabaseAsync('spendwise.db');
    const db = await dbPromise;
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS expenses_cache (
        id TEXT PRIMARY KEY NOT NULL,
        userId TEXT NOT NULL,
        date TEXT NOT NULL,
        payload TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_expenses_cache_user_date
      ON expenses_cache(userId, date DESC);
    `);
  }
  return dbPromise;
};

export const expenseCacheService = {
  async getExpensesByUser(userId: string): Promise<Expense[]> {
    try {
      const db = await getDb();
      const rows = await db.getAllAsync<{ payload: string }>(
        'SELECT payload FROM expenses_cache WHERE userId = ? ORDER BY date DESC',
        [userId]
      );
      return rows
        .map((r) => {
          try {
            return JSON.parse(r.payload) as Expense;
          } catch {
            return null;
          }
        })
        .filter((e): e is Expense => Boolean(e));
    } catch {
      return [];
    }
  },

  async replaceUserExpenses(userId: string, expenses: Expense[]) {
    const db = await getDb();
    await db.withTransactionAsync(async () => {
      await db.runAsync('DELETE FROM expenses_cache WHERE userId = ?', [userId]);
      for (const expense of expenses) {
        await db.runAsync(
          'INSERT OR REPLACE INTO expenses_cache (id, userId, date, payload) VALUES (?, ?, ?, ?)',
          [expense.id, userId, expense.date, JSON.stringify(expense)]
        );
      }
    });
  },

  async upsertExpense(expense: Expense) {
    try {
      const db = await getDb();
      await db.runAsync(
        'INSERT OR REPLACE INTO expenses_cache (id, userId, date, payload) VALUES (?, ?, ?, ?)',
        [expense.id, expense.userId, expense.date, JSON.stringify(expense)]
      );
    } catch {
      // no-op
    }
  },

  async deleteExpense(userId: string, expenseId: string) {
    try {
      const db = await getDb();
      await db.runAsync('DELETE FROM expenses_cache WHERE userId = ? AND id = ?', [userId, expenseId]);
    } catch {
      // no-op
    }
  },

  async clearUser(userId: string) {
    try {
      const db = await getDb();
      await db.runAsync('DELETE FROM expenses_cache WHERE userId = ?', [userId]);
    } catch {
      // no-op
    }
  }
};
