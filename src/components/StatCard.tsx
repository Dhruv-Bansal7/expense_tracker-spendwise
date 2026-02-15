import * as React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@styles/ThemeProvider';

interface Props {
  title: string;
  amount: number;
  currency: string;
}

const StatCard = ({ title, amount, currency }: Props) => {
  const { palette } = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
      <Text style={[styles.label, { color: palette.subtext }]}>{title}</Text>
      <Text style={[styles.value, { color: palette.text }]}>
        {currency} {amount.toFixed(2)}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 14,
    minWidth: '48%',
    marginBottom: 12,
    shadowColor: '#0f172a',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2
  },
  label: {
    fontSize: 12,
    marginBottom: 6
  },
  value: {
    fontWeight: '700',
    fontSize: 18
  }
});

export default StatCard;
