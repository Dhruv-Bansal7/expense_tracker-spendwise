import * as React from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppSelector } from '@store/hooks';
import { useTheme } from '@styles/ThemeProvider';
import ScreenHero from '@components/ScreenHero';
import { Expense } from '../types';

const MapScreen = () => {
  const { palette } = useTheme();
  const expenses = useAppSelector((s: { expense: { expenses: any; }; }) => s.expense.expenses) as Expense[];
  const points = expenses.filter((e) => e.latitude && e.longitude);
  const spendByLocation = Object.entries(
    points.reduce<Record<string, number>>((acc, e) => {
      const key = e.locationName || 'Unknown';
      acc[key] = (acc[key] ?? 0) + e.amount;
      return acc;
    }, {})
  );

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: palette.background }]} edges={['top']}>
      <View style={[styles.container, { backgroundColor: palette.background }]}>
        <View style={{ paddingHorizontal: 18 }}>
          <ScreenHero
            title="Expense Map"
            subtitle="See where your money is being spent"
            icon="map-outline"
          />
        </View>
        <MapView
          style={styles.map}
          initialRegion={{
            latitude: points[0]?.latitude ?? 28.6139,
            longitude: points[0]?.longitude ?? 77.209,
            latitudeDelta: 0.08,
            longitudeDelta: 0.08
          }}
        >
          {points.map((p) => (
            <Marker
              key={p.id}
              coordinate={{ latitude: p.latitude!, longitude: p.longitude! }}
              title={p.locationName || p.category}
              description={`Amount: ${p.amount}`}
            />
          ))}
        </MapView>
        <View style={[styles.summary, { backgroundColor: palette.card, borderColor: palette.border }]}>
          <Text style={[styles.summaryTitle, { color: palette.text }]}>Spend by location</Text>
          <FlatList
            data={spendByLocation}
            keyExtractor={(item) => item[0]}
            renderItem={({ item }) => (
              <Text style={{ color: palette.text }}>
                {item[0]}: {item[1].toFixed(2)}
              </Text>
            )}
            style={{ maxHeight: 120 }}
          />
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  container: { flex: 1, paddingTop: 12 },
  map: { flex: 1 },
  summary: {
    borderWidth: 1,
    borderRadius: 14,
    marginHorizontal: 18,
    marginVertical: 10,
    padding: 12
  },
  summaryTitle: { fontWeight: '700', marginBottom: 6 }
});

export default MapScreen;
