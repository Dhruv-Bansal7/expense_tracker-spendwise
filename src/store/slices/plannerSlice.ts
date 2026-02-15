import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { doc, setDoc } from 'firebase/firestore';
import { expenseService } from '@services/expenseService';
import { notificationService } from '@services/notificationService';
import { plannerService } from '@services/plannerService';
import { db } from '@services/firebase';
import { AutoPayItem, Expense, PaymentReminder, WalletBalances } from '../../types';
import { setWalletLocal } from './settingsSlice';
import type { RootState } from '@store/index';

interface PlannerState {
  reminders: PaymentReminder[];
  autopays: AutoPayItem[];
  loading: boolean;
}

const initialState: PlannerState = {
  reminders: [],
  autopays: [],
  loading: false
};

const addMonthsIso = (isoDate: string, months = 1) => {
  const d = new Date(isoDate);
  d.setMonth(d.getMonth() + months);
  return d.toISOString();
};

const walletKey = (mode: Expense['paymentMode']): keyof WalletBalances => {
  if (mode === 'Cash') return 'cash';
  if (mode === 'Card') return 'credit';
  return 'bank';
};

export const fetchPlannerData = createAsyncThunk(
  'planner/fetch',
  async (userId: string) => {
    const [reminders, autopays] = await Promise.all([
      plannerService.getRemindersByUser(userId),
      plannerService.getAutoPaysByUser(userId)
    ]);
    return { reminders, autopays };
  }
);

export const createPaymentReminder = createAsyncThunk(
  'planner/create-reminder',
  async (payload: Omit<PaymentReminder, 'id' | 'createdAt' | 'notificationId'>) => {
    const canNotify = await notificationService.ensurePermissions();
    const due = new Date(payload.dueDate);
    const oneDayBefore = new Date(due.getTime() - 24 * 60 * 60 * 1000);
    const notificationId = canNotify
      ? await notificationService.scheduleReminder({
          title: `Payment due tomorrow: ${payload.title}`,
          body: payload.amount ? `Amount: ${payload.amount}` : 'Upcoming payment reminder',
          triggerDate: oneDayBefore
        })
      : undefined;

    const id = await plannerService.addReminder({ ...payload, notificationId });
    return {
      ...payload,
      id,
      notificationId,
      createdAt: new Date().toISOString()
    } as PaymentReminder;
  }
);

export const deletePaymentReminder = createAsyncThunk(
  'planner/delete-reminder',
  async ({
    userId,
    id,
    notificationId
  }: {
    userId: string;
    id: string;
    notificationId?: string;
  }) => {
    await notificationService.cancelReminder(notificationId);
    await plannerService.deleteReminder(userId, id);
    return id;
  }
);

export const createAutoPay = createAsyncThunk(
  'planner/create-autopay',
  async (payload: Omit<AutoPayItem, 'id' | 'createdAt'>) => {
    const id = await plannerService.addAutoPay(payload);
    return { ...payload, id, createdAt: new Date().toISOString() } as AutoPayItem;
  }
);

export const toggleAutoPay = createAsyncThunk(
  'planner/toggle-autopay',
  async ({
    userId,
    id,
    isActive
  }: {
    userId: string;
    id: string;
    isActive: boolean;
  }) => {
    await plannerService.updateAutoPay(userId, id, { isActive });
    return { id, isActive };
  }
);

export const deleteAutoPay = createAsyncThunk(
  'planner/delete-autopay',
  async ({ userId, id }: { userId: string; id: string }) => {
    await plannerService.deleteAutoPay(userId, id);
    return id;
  }
);

export const processDueAutoPays = createAsyncThunk<
  { processed: number; updatedWallet?: WalletBalances },
  string,
  { state: RootState }
>('planner/process-due', async (userId, thunkApi) => {
  const state = thunkApi.getState();
  const autopays = await plannerService.getAutoPaysByUser(userId);
  let wallet = { ...state.settings.wallet };
  let processed = 0;
  const now = new Date();

  for (const item of autopays) {
    if (!item.isActive) continue;
    const due = new Date(item.nextRunDate);
    if (due.getTime() > now.getTime()) continue;

    const source = walletKey(item.paymentMode);
    if ((wallet[source] ?? 0) < item.amount) continue;

    const payload: Omit<Expense, 'id' | 'createdAt'> = {
      userId,
      amount: item.amount,
      category: item.category,
      paymentMode: item.paymentMode,
      date: now.toISOString(),
      time: now.toISOString(),
      notes: `[AutoPay] ${item.title}${item.note ? ` - ${item.note}` : ''}`
    };
    await expenseService.addExpense(payload);

    wallet[source] = Number((wallet[source] - item.amount).toFixed(2));
    processed += 1;

    if (item.frequency === 'once') {
      await plannerService.updateAutoPay(userId, item.id, {
        isActive: false,
        lastRunAt: now.toISOString()
      });
    } else {
      await plannerService.updateAutoPay(userId, item.id, {
        nextRunDate: addMonthsIso(item.nextRunDate, 1),
        lastRunAt: now.toISOString()
      });
    }
  }

  if (processed > 0) {
    await setDoc(doc(db, 'users', userId), { wallet }, { merge: true });
    thunkApi.dispatch(setWalletLocal(wallet));
  }

  return {
    processed,
    updatedWallet: processed > 0 ? wallet : undefined
  };
});

const plannerSlice = createSlice({
  name: 'planner',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchPlannerData.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchPlannerData.fulfilled, (state, action) => {
        state.loading = false;
        state.reminders = action.payload.reminders.sort((a, b) =>
          a.dueDate.localeCompare(b.dueDate)
        );
        state.autopays = action.payload.autopays.sort((a, b) =>
          a.nextRunDate.localeCompare(b.nextRunDate)
        );
      })
      .addCase(fetchPlannerData.rejected, (state) => {
        state.loading = false;
      })
      .addCase(createPaymentReminder.fulfilled, (state, action) => {
        state.reminders.unshift(action.payload);
      })
      .addCase(deletePaymentReminder.fulfilled, (state, action) => {
        state.reminders = state.reminders.filter((r) => r.id !== action.payload);
      })
      .addCase(createAutoPay.fulfilled, (state, action) => {
        state.autopays.unshift(action.payload);
      })
      .addCase(toggleAutoPay.fulfilled, (state, action) => {
        const item = state.autopays.find((a) => a.id === action.payload.id);
        if (item) item.isActive = action.payload.isActive;
      })
      .addCase(deleteAutoPay.fulfilled, (state, action) => {
        state.autopays = state.autopays.filter((a) => a.id !== action.payload);
      });
  }
});

export default plannerSlice.reducer;
