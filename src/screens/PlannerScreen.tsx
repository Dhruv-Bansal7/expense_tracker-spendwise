import * as React from 'react';
import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View
} from 'react-native';
// @ts-ignore
import DateTimePicker from '@react-native-community/datetimepicker';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppButton from '@components/AppButton';
import AppInput from '@components/AppInput';
import GlassCard from '@components/GlassCard';
import ScreenHero from '@components/ScreenHero';
import { useAppDispatch, useAppSelector } from '@store/hooks';
import {
  createAutoPay,
  createPaymentReminder,
  deleteAutoPay,
  deletePaymentReminder,
  fetchPlannerData,
  processDueAutoPays,
  toggleAutoPay
} from '@store/slices/plannerSlice';
import { notificationService } from '@services/notificationService';
import { ExpenseCategory, PaymentMode } from '../types';
import { useTheme } from '@styles/ThemeProvider';

const categoryOptions: ExpenseCategory[] = [
  'Food',
  'Travel',
  'Rent',
  'Shopping',
  'Bills',
  'Entertainment',
  'Health',
  'Others'
];
const paymentModes: PaymentMode[] = ['UPI', 'Cash', 'Card', 'NetBanking'];

const PlannerScreen = () => {
  const dispatch = useAppDispatch();
  const { palette } = useTheme();
  const user = useAppSelector((s: { auth: { user: any } }) => s.auth.user);
  const reminders = useAppSelector((s: { planner: { reminders: any[] } }) => s.planner.reminders);
  const autopays = useAppSelector((s: { planner: { autopays: any[] } }) => s.planner.autopays);

  const [reminderTitle, setReminderTitle] = useState('');
  const [reminderAmount, setReminderAmount] = useState('');
  const [reminderDueDate, setReminderDueDate] = useState(new Date());
  const [showReminderDatePicker, setShowReminderDatePicker] = useState(false);

  const [autoPayTitle, setAutoPayTitle] = useState('');
  const [autoPayAmount, setAutoPayAmount] = useState('');
  const [autoPayCategory, setAutoPayCategory] = useState<ExpenseCategory>('Bills');
  const [autoPayPaymentMode, setAutoPayPaymentMode] = useState<PaymentMode>('UPI');
  const [autoPayNextDate, setAutoPayNextDate] = useState(new Date());
  const [showAutoPayDatePicker, setShowAutoPayDatePicker] = useState(false);
  const [autoPayFrequency, setAutoPayFrequency] = useState<'once' | 'monthly'>('monthly');
  const [notificationsSupported, setNotificationsSupported] = useState<boolean>(true);

  useEffect(() => {
    if (user?.uid) {
      dispatch(fetchPlannerData(user.uid));
      dispatch(processDueAutoPays(user.uid)).then(() => {
        dispatch(fetchPlannerData(user.uid));
      });
    }
  }, [dispatch, user?.uid]);

  useEffect(() => {
    notificationService.isSupported().then(setNotificationsSupported);
  }, []);

  const sortedReminders = useMemo(
    () => [...reminders].sort((a, b) => a.dueDate.localeCompare(b.dueDate)),
    [reminders]
  );
  const sortedAutoPays = useMemo(
    () => [...autopays].sort((a, b) => a.nextRunDate.localeCompare(b.nextRunDate)),
    [autopays]
  );

  const addReminder = async () => {
    if (!user?.uid) return;
    if (!reminderTitle.trim()) return Alert.alert('Required', 'Reminder title is required');
    const amount = reminderAmount ? Number(reminderAmount) : undefined;
    if (reminderAmount && (!amount || amount <= 0)) return Alert.alert('Invalid', 'Enter valid amount');

    try {
      await dispatch(
        createPaymentReminder({
          userId: user.uid,
          title: reminderTitle.trim(),
          amount,
          dueDate: reminderDueDate.toISOString()
        })
      ).unwrap();
      setReminderTitle('');
      setReminderAmount('');
      setReminderDueDate(new Date());
      Alert.alert('Added', 'Reminder scheduled. You will be notified one day before.');
    } catch (e: any) {
      Alert.alert('Failed', e?.message ?? 'Could not create reminder');
    }
  };

  const addAutoPayItem = async () => {
    if (!user?.uid) return;
    const amount = Number(autoPayAmount);
    if (!autoPayTitle.trim() || !amount || amount <= 0) {
      return Alert.alert('Invalid', 'Autopay title and valid amount are required');
    }
    try {
      await dispatch(
        createAutoPay({
          userId: user.uid,
          title: autoPayTitle.trim(),
          amount,
          category: autoPayCategory,
          paymentMode: autoPayPaymentMode,
          nextRunDate: autoPayNextDate.toISOString(),
          frequency: autoPayFrequency,
          isActive: true
        })
      ).unwrap();
      setAutoPayTitle('');
      setAutoPayAmount('');
      setAutoPayNextDate(new Date());
      setAutoPayCategory('Bills');
      setAutoPayPaymentMode('UPI');
      setAutoPayFrequency('monthly');
      Alert.alert('Added', 'Autopay created in timeline');
    } catch (e: any) {
      Alert.alert('Failed', e?.message ?? 'Could not create autopay');
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: palette.background }]}>
      <ScrollView
        style={[styles.container, { backgroundColor: palette.background }]}
        contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: 16 }}
      >
        <ScreenHero
          title="Planner"
          subtitle="Payment reminders and autopay timeline"
          icon="calendar-outline"
        />
        {!notificationsSupported && (
          <GlassCard style={{ marginBottom: 12 }}>
            <Text style={{ color: palette.subtext }}>
              Reminder notifications are limited in Expo Go. Use a development build/APK for full alerts.
            </Text>
          </GlassCard>
        )}

        <GlassCard style={{ marginBottom: 12 }}>
          <Text style={[styles.sectionTitle, { color: palette.text }]}>Payment Reminders</Text>
          <AppInput label="Title" value={reminderTitle} onChangeText={setReminderTitle} placeholder="Rent due" />
          <AppInput
            label="Amount (optional)"
            value={reminderAmount}
            onChangeText={setReminderAmount}
            keyboardType="numeric"
          />
          <AppButton
            title={`Due Date: ${reminderDueDate.toLocaleDateString()}`}
            onPress={() => setShowReminderDatePicker(true)}
            variant="secondary"
            style={{ marginBottom: 8 }}
          />
          {showReminderDatePicker && (
            <DateTimePicker
              value={reminderDueDate}
              mode="date"
              display={Platform.OS === 'ios' ? 'inline' : 'default'}
              onChange={(_, d) => {
                if (Platform.OS === 'android') setShowReminderDatePicker(false);
                if (d) setReminderDueDate(d);
              }}
            />
          )}
          <AppButton title="Add Reminder" onPress={addReminder} />
        </GlassCard>

        <FlatList
          data={sortedReminders}
          keyExtractor={(item) => item.id}
          scrollEnabled={false}
          renderItem={({ item }) => (
            <GlassCard>
              <Text style={[styles.itemTitle, { color: palette.text }]}>{item.title}</Text>
              <Text style={{ color: palette.subtext }}>
                Due: {new Date(item.dueDate).toLocaleDateString()}
                {item.amount ? ` • Amount: ${item.amount}` : ''}
              </Text>
              <AppButton
                title="Delete Reminder"
                onPress={() =>
                  user?.uid &&
                  dispatch(
                    deletePaymentReminder({
                      userId: user.uid,
                      id: item.id,
                      notificationId: item.notificationId
                    })
                  )
                }
                variant="danger"
                style={{ marginTop: 8 }}
              />
            </GlassCard>
          )}
          ListEmptyComponent={
            <Text style={[styles.empty, { color: palette.subtext }]}>No reminders yet</Text>
          }
        />

        <GlassCard style={{ marginTop: 12, marginBottom: 12 }}>
          <Text style={[styles.sectionTitle, { color: palette.text }]}>Autopay Timeline</Text>
          <AppInput label="Title" value={autoPayTitle} onChangeText={setAutoPayTitle} placeholder="Netflix" />
          <AppInput
            label="Amount"
            value={autoPayAmount}
            onChangeText={setAutoPayAmount}
            keyboardType="numeric"
          />
          <Text style={[styles.label, { color: palette.subtext }]}>Category</Text>
          <View style={styles.rowWrap}>
            {categoryOptions.map((c) => (
              <Pressable
                key={c}
                onPress={() => setAutoPayCategory(c)}
                style={[
                  styles.chip,
                  {
                    borderColor: palette.border,
                    backgroundColor: autoPayCategory === c ? palette.primary : palette.card
                  }
                ]}
              >
                <Text style={{ color: autoPayCategory === c ? 'white' : palette.text }}>{c}</Text>
              </Pressable>
            ))}
          </View>

          <Text style={[styles.label, { color: palette.subtext }]}>Payment Source</Text>
          <View style={styles.rowWrap}>
            {paymentModes.map((m) => (
              <Pressable
                key={m}
                onPress={() => setAutoPayPaymentMode(m)}
                style={[
                  styles.chip,
                  {
                    borderColor: palette.border,
                    backgroundColor: autoPayPaymentMode === m ? palette.secondary : palette.card
                  }
                ]}
              >
                <Text style={{ color: autoPayPaymentMode === m ? 'white' : palette.text }}>{m}</Text>
              </Pressable>
            ))}
          </View>

          <Text style={[styles.label, { color: palette.subtext }]}>Frequency</Text>
          <View style={styles.rowWrap}>
            {(['once', 'monthly'] as const).map((f) => (
              <Pressable
                key={f}
                onPress={() => setAutoPayFrequency(f)}
                style={[
                  styles.chip,
                  {
                    borderColor: palette.border,
                    backgroundColor: autoPayFrequency === f ? palette.primary : palette.card
                  }
                ]}
              >
                <Text style={{ color: autoPayFrequency === f ? 'white' : palette.text }}>
                  {f === 'once' ? 'One-time' : 'Monthly'}
                </Text>
              </Pressable>
            ))}
          </View>

          <AppButton
            title={`Next Date: ${autoPayNextDate.toLocaleDateString()}`}
            onPress={() => setShowAutoPayDatePicker(true)}
            variant="secondary"
            style={{ marginBottom: 8 }}
          />
          {showAutoPayDatePicker && (
            <DateTimePicker
              value={autoPayNextDate}
              mode="date"
              display={Platform.OS === 'ios' ? 'inline' : 'default'}
              onChange={(_, d) => {
                if (Platform.OS === 'android') setShowAutoPayDatePicker(false);
                if (d) setAutoPayNextDate(d);
              }}
            />
          )}
          <AppButton title="Add Autopay" onPress={addAutoPayItem} />
        </GlassCard>

        <FlatList
          data={sortedAutoPays}
          keyExtractor={(item) => item.id}
          scrollEnabled={false}
          renderItem={({ item }) => (
            <GlassCard>
              <Text style={[styles.itemTitle, { color: palette.text }]}>{item.title}</Text>
              <Text style={{ color: palette.subtext }}>
                {item.amount} • {item.category} • {item.paymentMode}
              </Text>
              <Text style={{ color: palette.subtext }}>
                Next: {new Date(item.nextRunDate).toLocaleDateString()} •{' '}
                {item.frequency === 'once' ? 'One-time' : 'Monthly'}
              </Text>
              <View style={[styles.toggleRow, { marginTop: 8 }]}>
                <Text style={{ color: palette.text }}>Active</Text>
                <Switch
                  value={item.isActive}
                  onValueChange={(v) =>
                    user?.uid &&
                    dispatch(toggleAutoPay({ userId: user.uid, id: item.id, isActive: v }))
                  }
                />
              </View>
              <AppButton
                title="Delete Autopay"
                onPress={() =>
                  user?.uid && dispatch(deleteAutoPay({ userId: user.uid, id: item.id }))
                }
                variant="danger"
                style={{ marginTop: 8 }}
              />
            </GlassCard>
          )}
          ListEmptyComponent={
            <Text style={[styles.empty, { color: palette.subtext }]}>No autopay items yet</Text>
          }
        />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  container: { flex: 1 },
  sectionTitle: { fontSize: 16, fontWeight: '700', marginBottom: 8 },
  itemTitle: { fontWeight: '700', fontSize: 16, marginBottom: 4 },
  empty: { textAlign: 'center', marginVertical: 8 },
  label: { marginTop: 8, marginBottom: 6, fontWeight: '600' },
  rowWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8 },
  chip: { borderWidth: 1, borderRadius: 999, paddingVertical: 8, paddingHorizontal: 12 },
  toggleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }
});

export default PlannerScreen;
