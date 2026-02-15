import {
  format,
  isSameDay,
  isSameMonth,
  isSameWeek,
  isSameYear,
  parseISO,
  subWeeks
} from 'date-fns';
import { Expense } from '../types';

const sumBy = (expenses: Expense[]) => expenses.reduce((acc, e) => acc + Number(e.amount || 0), 0);

export const getTotals = (expenses: Expense[]) => {
  const now = new Date();
  const today = sumBy(expenses.filter((e) => isSameDay(parseISO(e.date), now)));
  const weekly = sumBy(expenses.filter((e) => isSameWeek(parseISO(e.date), now)));
  const monthly = sumBy(expenses.filter((e) => isSameMonth(parseISO(e.date), now)));
  const yearly = sumBy(expenses.filter((e) => isSameYear(parseISO(e.date), now)));
  return { today, weekly, monthly, yearly };
};

export const categoryDistribution = (expenses: Expense[]) => {
  const grouped: Record<string, number> = {};
  expenses.forEach((e) => {
    grouped[e.category] = (grouped[e.category] ?? 0) + e.amount;
  });
  return grouped;
};

export const weeklyComparison = (expenses: Expense[]) => {
  const now = new Date();
  const lastWeek = subWeeks(now, 1);
  const current = sumBy(expenses.filter((e) => isSameWeek(parseISO(e.date), now)));
  const previous = sumBy(expenses.filter((e) => isSameWeek(parseISO(e.date), lastWeek)));
  if (previous === 0) return 100;
  return ((current - previous) / previous) * 100;
};

export const topCategory = (expenses: Expense[]) => {
  const dist = categoryDistribution(expenses);
  return Object.entries(dist).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'Others';
};

export const dailyTrend = (expenses: Expense[]) => {
  const byDay: Record<string, number> = {};
  expenses.forEach((e) => {
    const day = format(parseISO(e.date), 'MM-dd');
    byDay[day] = (byDay[day] ?? 0) + e.amount;
  });
  const labels = Object.keys(byDay).slice(-7);
  const data = labels.map((l) => byDay[l]);
  return { labels, data };
};
