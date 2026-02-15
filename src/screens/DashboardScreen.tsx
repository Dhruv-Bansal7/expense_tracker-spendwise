import * as React from 'react';
import { useEffect } from 'react';
import { Animated, FlatList, RefreshControl, StyleSheet, Text, View, Dimensions } from 'react-native';
import { LineChart, PieChart } from 'react-native-chart-kit';
// @ts-ignore
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppDispatch, useAppSelector } from '@store/hooks';
import { fetchExpenses, hydrateExpensesFromCache } from '@store/slices/expenseSlice';
import { categoryDistribution, dailyTrend, getTotals } from '@utils/calculations';
import StatCard from '@components/StatCard';
import ExpenseItem from '@components/ExpenseItem';
import GlassCard from '@components/GlassCard';
import ScreenHero from '@components/ScreenHero';
import { useTheme } from '@styles/ThemeProvider';

const width = Dimensions.get('window').width - 36;

const DashboardScreen = () => {
  const fadeAnim = React.useRef(new Animated.Value(0)).current;
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((s: { auth: any; }) => s.auth);
  const { expenses, loading } = useAppSelector((s: { expense: any; }) => s.expense);
  const currency = useAppSelector((s: { settings: { currency: any; }; }) => s.settings.currency);
  const wallet = useAppSelector((s: { settings: { wallet: { cash: number; bank: number; credit: number } } }) => s.settings.wallet);
  const { palette } = useTheme();

  const reloadData = React.useCallback(() => {
    if (user?.uid) {
      dispatch(hydrateExpensesFromCache(user.uid));
      dispatch(fetchExpenses(user.uid));
    }
  }, [dispatch, user?.uid]);

  useEffect(() => {
    reloadData();
  }, [reloadData]);

  useFocusEffect(
    React.useCallback(() => {
      reloadData();
    }, [reloadData])
  );

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 450,
      useNativeDriver: true
    }).start();
  }, [fadeAnim]);

  const totals = getTotals(expenses);
  const trend = dailyTrend(expenses);
  const dist = categoryDistribution(expenses);

  const pieData = Object.keys(dist).map((k, idx) => ({
    name: k,
    amount: dist[k],
    color: ['#0ea5e9', '#22c55e', '#f97316', '#f43f5e', '#a855f7', '#06b6d4', '#84cc16', '#64748b'][idx % 8],
    legendFontColor: palette.text,
    legendFontSize: 12
  }));

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: palette.background }]} edges={['top']}>
      <Animated.ScrollView
        style={[styles.container, { backgroundColor: palette.background, opacity: fadeAnim }]}
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={reloadData} />}
      >
        <ScreenHero
          title="Dashboard"
          subtitle="Track your spending with clear daily insights"
          icon="grid-outline"
        />

        <View style={styles.rowWrap}>
          <StatCard title="Today" amount={totals.today} currency={currency} />
          <StatCard title="Week" amount={totals.weekly} currency={currency} />
          <StatCard title="Month" amount={totals.monthly} currency={currency} />
          <StatCard title="Year" amount={totals.yearly} currency={currency} />
        </View>

        <GlassCard style={styles.walletCard}>
          <Text style={[styles.walletTitle, { color: palette.text }]}>Available Balances</Text>
          <View style={styles.walletRow}>
            <Text style={[styles.walletLabel, { color: palette.subtext }]}>Cash</Text>
            <Text style={[styles.walletValue, { color: palette.text }]}>{currency} {wallet.cash.toFixed(2)}</Text>
          </View>
          <View style={styles.walletRow}>
            <Text style={[styles.walletLabel, { color: palette.subtext }]}>Account</Text>
            <Text style={[styles.walletValue, { color: palette.text }]}>{currency} {wallet.bank.toFixed(2)}</Text>
          </View>
          <View style={styles.walletRow}>
            <Text style={[styles.walletLabel, { color: palette.subtext }]}>Credit Card</Text>
            <Text style={[styles.walletValue, { color: palette.text }]}>{currency} {wallet.credit.toFixed(2)}</Text>
          </View>
        </GlassCard>
        {!!pieData.length && (
          <PieChart
            data={pieData}
            width={width}
            height={220}
            chartConfig={{ color: () => palette.text }}
            accessor="amount"
            backgroundColor="transparent"
            paddingLeft="8"
            absolute
          />
        )}
        {!!trend.data.length && (
          <LineChart
            data={{ labels: trend.labels, datasets: [{ data: trend.data }] }}
            width={width}
            height={220}
            yAxisSuffix=""
            chartConfig={{
              backgroundColor: palette.background,
              backgroundGradientFrom: palette.background,
              backgroundGradientTo: palette.background,
              decimalPlaces: 0,
              color: () => palette.primary,
              labelColor: () => palette.subtext
            }}
            bezier
            style={styles.chart}
          />
        )}
        <Text style={[styles.subheading, { color: palette.text }]}>Recent Transactions</Text>
        <FlatList
          data={expenses.slice(0, 5)}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <ExpenseItem item={item} currency={currency} />}
          scrollEnabled={false}
        />
      </Animated.ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  container: { flex: 1 },
  content: { paddingHorizontal: 18, paddingBottom: 16 },
  subheading: { fontSize: 18, fontWeight: '700', marginVertical: 10 },
  rowWrap: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  chart: { borderRadius: 16, marginVertical: 10 },
  walletCard: { marginTop: 2, marginBottom: 8 },
  walletTitle: { fontSize: 16, fontWeight: '700', marginBottom: 8 },
  walletRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  walletLabel: { fontSize: 13 },
  walletValue: { fontSize: 14, fontWeight: '700' }
});

export default DashboardScreen;
