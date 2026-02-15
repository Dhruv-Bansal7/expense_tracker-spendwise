import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  updateDoc,
  where
} from 'firebase/firestore';
import { db } from './firebase';
import { Expense } from '../types';

const expensesCollection = collection(db, 'expenses');

const stripUndefined = <T extends Record<string, any>>(obj: T): Partial<T> => {
  const cleaned: Record<string, any> = {};
  Object.entries(obj).forEach(([key, value]) => {
    if (value !== undefined) cleaned[key] = value;
  });
  return cleaned as Partial<T>;
};

export const expenseService = {
  async addExpense(payload: Omit<Expense, 'id' | 'createdAt'>) {
    const docRef = await addDoc(
      expensesCollection,
      stripUndefined({
        ...payload,
        createdAt: new Date().toISOString()
      })
    );
    return docRef.id;
  },

  async getExpensesByUser(userId: string): Promise<Expense[]> {
    const q = query(expensesCollection, where('userId', '==', userId));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Expense, 'id'>) }));
  },

  async updateExpense(id: string, payload: Partial<Expense>) {
    await updateDoc(doc(db, 'expenses', id), stripUndefined(payload));
  },

  async deleteExpense(id: string) {
    await deleteDoc(doc(db, 'expenses', id));
  }
};
