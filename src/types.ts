export type ExpenseCategory =
  | 'Food'
  | 'Travel'
  | 'Rent'
  | 'Shopping'
  | 'Bills'
  | 'Entertainment'
  | 'Health'
  | 'Others';

export type PaymentMode = 'UPI' | 'Cash' | 'Card' | 'NetBanking';

export interface Expense {
  id: string;
  userId: string;
  amount: number;
  category: ExpenseCategory;
  paymentMode: PaymentMode;
  date: string;
  time: string;
  latitude?: number;
  longitude?: number;
  locationName?: string;
  notes?: string;
  imageUrl?: string;
  createdAt: string;
}

export interface AuthUser {
  uid: string;
  email: string | null;
  displayName: string | null;
}

export interface WalletBalances {
  cash: number;
  bank: number;
  credit: number;
}

export interface UserProfile {
  name: string;
  phone: string;
  createdAt?: string;
}

export interface PaymentReminder {
  id: string;
  userId: string;
  title: string;
  amount?: number;
  dueDate: string;
  note?: string;
  notificationId?: string;
  createdAt: string;
}

export interface AutoPayItem {
  id: string;
  userId: string;
  title: string;
  amount: number;
  category: ExpenseCategory;
  paymentMode: PaymentMode;
  nextRunDate: string;
  frequency: 'once' | 'monthly';
  isActive: boolean;
  note?: string;
  createdAt: string;
  lastRunAt?: string;
}
