// @ts-ignore
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { expenseCacheService } from '@services/expenseCacheService';
import { expenseService } from '@services/expenseService';
import { Expense } from '../../types';
import type { RootState } from '@store/index';

interface ExpenseState {
  expenses: Expense[];
  loading: boolean;
  error: string | null;
}

const initialState: ExpenseState = {
  expenses: [],
  loading: false,
  error: null
};

export const fetchExpenses = createAsyncThunk('expense/fetch', async (userId: string) => {
  const cached = await expenseCacheService.getExpensesByUser(userId);
  try {
    const remote = await expenseService.getExpensesByUser(userId);
    await expenseCacheService.replaceUserExpenses(userId, remote);
    return remote;
  } catch {
    return cached;
  }
});

export const hydrateExpensesFromCache = createAsyncThunk(
  'expense/hydrate-cache',
  async (userId: string) => expenseCacheService.getExpensesByUser(userId)
);

export const createExpense = createAsyncThunk(
  'expense/create',
  async (payload: Omit<Expense, 'id' | 'createdAt'>) => {
    const id = await expenseService.addExpense(payload);
    const created = { ...payload, id, createdAt: new Date().toISOString() } as Expense;
    await expenseCacheService.upsertExpense(created);
    return created;
  }
);

export const editExpense = createAsyncThunk(
  'expense/edit',
  async ({ id, payload }: { id: string; payload: Partial<Expense> }) => {
    await expenseService.updateExpense(id, payload);
    return { id, payload };
  }
);

export const removeExpense = createAsyncThunk<string, string, { state: RootState }>(
  'expense/remove',
  async (id: string, thunkApi: { getState: () => { (): any; new(): any; expense: { (): any; new(): any; expenses: any[]; }; }; }) => {
    const current = thunkApi.getState().expense.expenses.find((e) => e.id === id);
    if (current) {
      await expenseCacheService.deleteExpense(current.userId, id);
    }
    await expenseService.deleteExpense(id);
    return id;
  }
);

export const clearCachedExpenses = createAsyncThunk(
  'expense/clear-cache',
  async (userId: string) => {
    await expenseCacheService.clearUser(userId);
  }
);

const expenseSlice = createSlice({
  name: 'expense',
  initialState,
  reducers: {
    clearExpenses(state: { expenses: never[]; }) {
      state.expenses = [];
    }
  },
  extraReducers: (builder: { addCase: (arg0: any, arg1: (state: any) => void) => { (): any; new(): any; addCase: { (arg0: any, arg1: (state: any, action: any) => void): { (): any; new(): any; addCase: { (arg0: any, arg1: (state: any, action: any) => void): { (): any; new(): any; addCase: { (arg0: any, arg1: (state: any, action: any) => void): { (): any; new(): any; addCase: { (arg0: any, arg1: (state: any, action: any) => void): { (): any; new(): any; addCase: { (arg0: any, arg1: (state: any, action: any) => void): { (): any; new(): any; addCase: { (arg0: any, arg1: (state: any, action: any) => void): void; new(): any; }; }; new(): any; }; }; new(): any; }; }; new(): any; }; }; new(): any; }; }; new(): any; }; }; }) => {
    builder
      .addCase(fetchExpenses.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchExpenses.fulfilled, (state, action) => {
        state.loading = false;
        state.expenses = action.payload.sort((a: { date: any; }, b: { date: string; }) => b.date.localeCompare(a.date));
      })
      .addCase(fetchExpenses.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? 'Failed to fetch expenses';
      })
      .addCase(hydrateExpensesFromCache.fulfilled, (state, action) => {
        if (action.payload.length) {
          state.expenses = action.payload.sort((a: { date: any; }, b: { date: string; }) => b.date.localeCompare(a.date));
        }
      })
      .addCase(createExpense.fulfilled, (state, action) => {
        state.expenses.unshift(action.payload);
      })
      .addCase(editExpense.fulfilled, (state, action) => {
        const idx = state.expenses.findIndex((e: { id: any; }) => e.id === action.payload.id);
        if (idx >= 0) {
          state.expenses[idx] = { ...state.expenses[idx], ...action.payload.payload };
        }
      })
      .addCase(removeExpense.fulfilled, (state, action) => {
        state.expenses = state.expenses.filter((e: { id: any; }) => e.id !== action.payload);
      });
  }
});

export const { clearExpenses } = expenseSlice.actions;
export default expenseSlice.reducer;
