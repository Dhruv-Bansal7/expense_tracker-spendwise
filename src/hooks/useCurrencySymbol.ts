import { useAppSelector } from '@store/hooks';
import { RootState } from '@store/index';

export const useCurrencySymbol = () => {
  const currency = useAppSelector((s: RootState) => s.settings.currency);
  if (currency === 'USD') return '$';
  if (currency === 'EUR') return 'EUR';
  return 'INR';
};
