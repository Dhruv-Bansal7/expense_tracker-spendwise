import { useMemo, useState } from 'react';
import * as React from 'react';
import { Alert, FlatList, Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
// @ts-ignore
import DateTimePicker from '@react-native-community/datetimepicker';
// @ts-ignore
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Swipeable } from 'react-native-gesture-handler';
import { useAppDispatch, useAppSelector } from '@store/hooks';
import { editExpense, fetchExpenses, hydrateExpensesFromCache, removeExpense } from '@store/slices/expenseSlice';
import ExpenseItem from '@components/ExpenseItem';
import AppInput from '@components/AppInput';
import AppButton from '@components/AppButton';
import GlassCard from '@components/GlassCard';
import ScreenHero from '@components/ScreenHero';
import { useTheme } from '@styles/ThemeProvider';
import { ExpenseCategory } from '../types';

const categoryOptions: Array<'All' | ExpenseCategory> = [
  'All',
  'Food',
  'Travel',
  'Rent',
  'Shopping',
  'Bills',
  'Entertainment',
  'Health',
  'Others'
];

const HistoryScreen = () => {
  const dispatch = useAppDispatch();
  const user = useAppSelector((s: { auth: { user: any; }; }) => s.auth.user);
  const currency = useAppSelector((s: { settings: { currency: any; }; }) => s.settings.currency);
  const expenses = useAppSelector((s: { expense: { expenses: any; }; }) => s.expense.expenses);
  const { palette } = useTheme();

  const [categoryFilter, setCategoryFilter] = useState<'All' | ExpenseCategory>('All');
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editAmount, setEditAmount] = useState('');
  const [editNotes, setEditNotes] = useState('');

  useFocusEffect(
    React.useCallback(() => {
      if (user?.uid) {
        dispatch(hydrateExpensesFromCache(user.uid));
        dispatch(fetchExpenses(user.uid));
      }
    }, [dispatch, user?.uid])
  );

  const filtered = useMemo(
    () =>
      expenses.filter((e: { category: string; date: string | number | Date; }) => {
        const catPass = categoryFilter === 'All' || e.category === categoryFilter;
        const expenseTime = new Date(e.date).getTime();
        const startPass = !startDate || expenseTime >= startDate.getTime();
        const endPass = !endDate || expenseTime <= endDate.getTime() + 24 * 60 * 60 * 1000 - 1;
        return catPass && startPass && endPass;
      }),
    [categoryFilter, startDate, endDate, expenses]
  );

  const openEdit = (id: string, amount: number, notes?: string) => {
    setEditingId(id);
    setEditAmount(String(amount));
    setEditNotes(notes ?? '');
  };

  const saveEdit = async () => {
    if (!editingId) return;
    const numericAmount = Number(editAmount);
    if (!numericAmount || numericAmount <= 0) return Alert.alert('Invalid', 'Amount is required');
    await dispatch(editExpense({ id: editingId, payload: { amount: numericAmount, notes: editNotes } }));
    setEditingId(null);
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: palette.background }]} edges={['top']}>
      <View style={[styles.container, { backgroundColor: palette.background }]}>
        <ScreenHero
          title="History"
          subtitle="Review and manage your past expenses"
          icon="time-outline"
        />

        <GlassCard style={styles.filterCard}>
          <Text style={[styles.filterTitle, { color: palette.text }]}>Filters</Text>
          <Text style={[styles.filterLabel, { color: palette.subtext }]}>Category</Text>
          <View style={styles.categoryRow}>
            {categoryOptions.map((cat) => (
              <Pressable
                key={cat}
                onPress={() => setCategoryFilter(cat)}
                style={[
                  styles.chip,
                  {
                    borderColor: palette.border,
                    backgroundColor: categoryFilter === cat ? palette.primary : palette.card
                  }
                ]}
              >
                <Text style={{ color: categoryFilter === cat ? 'white' : palette.text }}>{cat}</Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.dateRow}>
            <AppButton
              title={`From: ${startDate ? startDate.toLocaleDateString() : 'Any'}`}
              onPress={() => setShowStartDatePicker(true)}
              variant="secondary"
              style={{ flex: 1 }}
            />
            <AppButton
              title={`To: ${endDate ? endDate.toLocaleDateString() : 'Any'}`}
              onPress={() => setShowEndDatePicker(true)}
              variant="secondary"
              style={{ flex: 1 }}
            />
          </View>

          {showStartDatePicker && (
            <DateTimePicker
              value={startDate ?? new Date()}
              mode="date"
              display={Platform.OS === 'ios' ? 'inline' : 'default'}
              onChange={(_: any, d: React.SetStateAction<Date | null>) => {
                if (Platform.OS === 'android') setShowStartDatePicker(false);
                if (d) setStartDate(d);
              }}
            />
          )}
          {showEndDatePicker && (
            <DateTimePicker
              value={endDate ?? new Date()}
              mode="date"
              display={Platform.OS === 'ios' ? 'inline' : 'default'}
              onChange={(_: any, d: React.SetStateAction<Date | null>) => {
                if (Platform.OS === 'android') setShowEndDatePicker(false);
                if (d) setEndDate(d);
              }}
            />
          )}

          <AppButton
            title="Clear Filters"
            onPress={() => {
              setCategoryFilter('All');
              setStartDate(null);
              setEndDate(null);
            }}
            variant="secondary"
            style={{ marginTop: 8 }}
          />
        </GlassCard>

        <Text style={{ marginBottom: 8, color: palette.subtext }}>
          Showing {filtered.length} of {expenses.length} expenses
        </Text>

        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: 16 }}
          renderItem={({ item }) => (
            <Swipeable
              renderRightActions={() => (
                <View style={{ justifyContent: 'center', paddingHorizontal: 10 }}>
                  <AppButton title="Delete" onPress={() => dispatch(removeExpense(item.id))} variant="danger" />
                </View>
              )}
            >
              <ExpenseItem
                item={item}
                currency={currency}
                onEdit={() => openEdit(item.id, item.amount, item.notes)}
                onDelete={async () => {
                  await dispatch(removeExpense(item.id));
                }}
              />
            </Swipeable>
          )}
        />

        <Modal visible={!!editingId} transparent animationType="slide">
          <View style={styles.modalBackdrop}>
            <View style={[styles.modalCard, { backgroundColor: palette.background }]}>
              <Text style={[styles.modalTitle, { color: palette.text }]}>Edit Expense</Text>
              <AppInput label="Amount" value={editAmount} onChangeText={setEditAmount} keyboardType="numeric" />
              <AppInput label="Notes" value={editNotes} onChangeText={setEditNotes} multiline />
              <AppButton title="Save Changes" onPress={saveEdit} />
              <AppButton title="Cancel" onPress={() => setEditingId(null)} variant="danger" style={{ marginTop: 8 }} />
            </View>
          </View>
        </Modal>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  container: { flex: 1, paddingHorizontal: 18, paddingBottom: 12 },
  filterCard: { marginBottom: 12 },
  filterTitle: { fontWeight: '700', fontSize: 16, marginBottom: 8 },
  filterLabel: { marginBottom: 6 },
  categoryRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 10 },
  chip: { borderWidth: 1, borderRadius: 999, paddingVertical: 8, paddingHorizontal: 12 },
  dateRow: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modalCard: { borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 16 },
  modalTitle: { fontSize: 18, fontWeight: '700', marginBottom: 8 }
});

export default HistoryScreen;
