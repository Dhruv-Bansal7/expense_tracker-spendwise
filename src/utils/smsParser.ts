import { ExpenseCategory } from '../types';

export interface ParsedSms {
  amount: number;
  merchant?: string;
  category: ExpenseCategory;
}

const merchantCategoryMap: Record<string, ExpenseCategory> = {
  swiggy: 'Food',
  zomato: 'Food',
  uber: 'Travel',
  ola: 'Travel',
  netflix: 'Entertainment',
  pharmacy: 'Health'
};

// Regex-based extraction from transaction SMS body
export const parseExpenseFromSms = (message: string): ParsedSms | null => {
  const amountRegex = /(inr|rs\.?|₹)\s?(\d+(?:,\d{3})*(?:\.\d{1,2})?)/i;
  const amountMatch = message.match(amountRegex);
  if (!amountMatch) return null;

  const amount = Number(amountMatch[2].replace(/,/g, ''));
  if (Number.isNaN(amount) || amount <= 0) return null;

  const lower = message.toLowerCase();
  const merchant = lower.match(/(?:at|to)\s([a-z0-9\s\-.]{2,30})/i)?.[1]?.trim();
  const keyword = Object.keys(merchantCategoryMap).find((k) => lower.includes(k));

  return {
    amount,
    merchant,
    category: keyword ? merchantCategoryMap[keyword] : 'Others'
  };
};
