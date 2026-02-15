import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from './firebase';
import { AutoPayItem, PaymentReminder } from '../types';

const userDocRef = (userId: string) => doc(db, 'users', userId);

const makeId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

const stripUndefined = <T extends Record<string, any>>(obj: T): Partial<T> => {
  const cleaned: Record<string, any> = {};
  Object.entries(obj).forEach(([k, v]) => {
    if (v !== undefined) cleaned[k] = v;
  });
  return cleaned as Partial<T>;
};

const readUserPlanner = async (userId: string) => {
  const snapshot = await getDoc(userDocRef(userId));
  const data = snapshot.exists() ? snapshot.data() : {};
  return {
    reminders: (data.paymentReminders as PaymentReminder[] | undefined) ?? [],
    autopays: (data.autopays as AutoPayItem[] | undefined) ?? []
  };
};

export const plannerService = {
  async getRemindersByUser(userId: string): Promise<PaymentReminder[]> {
    const { reminders } = await readUserPlanner(userId);
    return reminders;
  },

  async addReminder(payload: Omit<PaymentReminder, 'id' | 'createdAt'>) {
    const { reminders } = await readUserPlanner(payload.userId);
    const id = makeId();
    const next: PaymentReminder = {
      id,
      ...stripUndefined(payload),
      createdAt: new Date().toISOString()
    } as PaymentReminder;
    await setDoc(userDocRef(payload.userId), { paymentReminders: [next, ...reminders] }, { merge: true });
    return id;
  },

  async updateReminder(userId: string, id: string, payload: Partial<PaymentReminder>) {
    const { reminders } = await readUserPlanner(userId);
    const updated = reminders.map((r) => (r.id === id ? { ...r, ...stripUndefined(payload) } : r));
    await setDoc(userDocRef(userId), { paymentReminders: updated }, { merge: true });
  },

  async deleteReminder(userId: string, id: string) {
    const { reminders } = await readUserPlanner(userId);
    const updated = reminders.filter((r) => r.id !== id);
    await setDoc(userDocRef(userId), { paymentReminders: updated }, { merge: true });
  },

  async getAutoPaysByUser(userId: string): Promise<AutoPayItem[]> {
    const { autopays } = await readUserPlanner(userId);
    return autopays;
  },

  async addAutoPay(payload: Omit<AutoPayItem, 'id' | 'createdAt'>) {
    const { autopays } = await readUserPlanner(payload.userId);
    const id = makeId();
    const next: AutoPayItem = {
      id,
      ...stripUndefined(payload),
      createdAt: new Date().toISOString()
    } as AutoPayItem;
    await setDoc(userDocRef(payload.userId), { autopays: [next, ...autopays] }, { merge: true });
    return id;
  },

  async updateAutoPay(userId: string, id: string, payload: Partial<AutoPayItem>) {
    const { autopays } = await readUserPlanner(userId);
    const updated = autopays.map((a) => (a.id === id ? { ...a, ...stripUndefined(payload) } : a));
    await setDoc(userDocRef(userId), { autopays: updated }, { merge: true });
  },

  async deleteAutoPay(userId: string, id: string) {
    const { autopays } = await readUserPlanner(userId);
    const updated = autopays.filter((a) => a.id !== id);
    await setDoc(userDocRef(userId), { autopays: updated }, { merge: true });
  }
};
