import { Platform } from 'react-native';
// @ts-ignore
import { parseExpenseFromSms, ParsedSms } from '@utils/smsParser';

const loadSmsModule = async () => {
  try {
    const mod = await import('react-native-get-sms-android');
    return (mod as any)?.default ?? mod;
  } catch {
    return null;
  }
};

export const smsService = {
  async readRecentBankSms(limit = 25): Promise<ParsedSms[]> {
    if (Platform.OS !== 'android') return [];
    const SmsAndroid = await loadSmsModule();
    if (!SmsAndroid || !SmsAndroid.list) return [];

    return new Promise((resolve) => {
      const filter = {
        box: 'inbox',
        maxCount: limit,
        address: ''
      };

      SmsAndroid.list(
        JSON.stringify(filter),
        () => resolve([]),
        (_count: number, smsList: string) => {
          try {
            const list = JSON.parse(smsList) as Array<{ body: string }>;
            const parsed = list
              .map((s) => parseExpenseFromSms(s.body))
              .filter((p): p is ParsedSms => Boolean(p));
            resolve(parsed);
          } catch {
            resolve([]);
          }
        }
      );
    });
  }
};
