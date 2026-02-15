// @ts-ignore
import * as FileSystem from 'expo-file-system';
// @ts-ignore
import * as Sharing from 'expo-sharing';
import { Expense } from '../types';

export const exportExpensesToCsv = async (expenses: Expense[]) => {
  const header = 'amount,category,paymentMode,date,time,locationName,notes\n';
  const rows = expenses
    .map(
      (e) =>
        `${e.amount},${e.category},${e.paymentMode},${e.date},${e.time},"${e.locationName ?? ''}","${e.notes ?? ''}"`
    )
    .join('\n');
  const csv = header + rows;
  const baseDir = FileSystem.cacheDirectory ?? FileSystem.documentDirectory;
  if (!baseDir) {
    throw new Error('No writable directory available for CSV export');
  }
  const uri = baseDir + 'spendwise-expenses.csv';
  await FileSystem.writeAsStringAsync(uri, csv, { encoding: 'utf8' as any });
  const canShare = await Sharing.isAvailableAsync();
  if (canShare) {
    await Sharing.shareAsync(uri, {
      mimeType: 'text/csv',
      dialogTitle: 'Export SpendWise CSV',
      UTI: 'public.comma-separated-values-text'
    });
  }
  return uri;
};
