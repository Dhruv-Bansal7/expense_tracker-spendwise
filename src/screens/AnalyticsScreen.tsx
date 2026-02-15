import * as React from 'react';
import { Dimensions, ScrollView, StyleSheet, Text } from 'react-native';
import { BarChart, LineChart, PieChart } from 'react-native-chart-kit';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppSelector } from '@store/hooks';
import { categoryDistribution, dailyTrend, topCategory, weeklyComparison } from '@utils/calculations';
import GlassCard from '@components/GlassCard';
import ScreenHero from '@components/ScreenHero';
import { useTheme } from '@styles/ThemeProvider';

const width = Dimensions.get('window').width - 36;

const AnalyticsScreen = () => {
  const expenses = useAppSelector((s: { expense: { expenses: any; }; }) => s.expense.expenses);
  const { palette } = useTheme();
  const dist = categoryDistribution(expenses);
  const trend = dailyTrend(expenses);
  const weeklyDiff = weeklyComparison(expenses);
  const highest = topCategory(expenses);
  const pieData = Object.keys(dist).map((k, idx) => ({
    name: k,
    population: dist[k],
    color: ['#0ea5e9', '#22c55e', '#f97316', '#f43f5e', '#a855f7', '#06b6d4', '#84cc16', '#64748b'][idx % 8],
    legendFontColor: palette.text,
    legendFontSize: 12
  }));
  const values = Object.values(dist);
  const labels = Object.keys(dist);

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: palette.background }]} edges={['top']}>
      <ScrollView style={[styles.container, { backgroundColor: palette.background }]} contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: 16 }}>
        <ScreenHero
          title="Analytics"
          subtitle="Understand trends and optimize your spending"
          icon="analytics-outline"
        />
      {!!pieData.length && (
        <PieChart
          data={pieData}
          width={width}
          height={220}
          chartConfig={{ color: () => palette.text }}
          accessor="population"
          backgroundColor="transparent"
          paddingLeft="8"
          absolute
        />
      )}
      {!!values.length && (
        <BarChart
          data={{ labels, datasets: [{ data: values }] }}
          width={width}
          height={240}
          yAxisLabel=""
          yAxisSuffix=""
          chartConfig={{
            backgroundColor: palette.background,
            backgroundGradientFrom: palette.background,
            backgroundGradientTo: palette.background,
            color: () => palette.secondary,
            labelColor: () => palette.subtext,
            decimalPlaces: 0
          }}
          style={styles.chart}
        />
      )}
      {!!trend.data.length && (
        <LineChart
          data={{ labels: trend.labels, datasets: [{ data: trend.data }] }}
          width={width}
          height={220}
          chartConfig={{
            backgroundColor: palette.background,
            backgroundGradientFrom: palette.background,
            backgroundGradientTo: palette.background,
            color: () => palette.primary,
            labelColor: () => palette.subtext
          }}
          bezier
          style={styles.chart}
        />
      )}
        <GlassCard style={{ marginTop: 10 }}>
          <Text style={{ color: palette.text, fontWeight: '700' }}>Weekly Summary</Text>
          <Text style={{ color: palette.text, marginTop: 6 }}>Highest category: {highest}</Text>
          <Text style={{ color: palette.text }}>Week-over-week: {weeklyDiff.toFixed(1)}%</Text>
          <Text style={{ color: palette.text }}>Savings tip: Set a daily cap for your top category.</Text>
        </GlassCard>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  container: { flex: 1 },
  chart: { borderRadius: 16, marginVertical: 10 }
});

export default AnalyticsScreen;
