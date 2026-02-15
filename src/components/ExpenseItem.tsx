import * as React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { Expense } from '../types';
import GlassCard from './GlassCard';
import AppButton from './AppButton';
import { useTheme } from '@styles/ThemeProvider';

interface Props {
  item: Expense;
  currency: string;
  onEdit?: () => void;
  onDelete?: () => void;
}

const ExpenseItem = ({ item, currency, onEdit, onDelete }: Props) => {
  const { palette } = useTheme();

  return (
    <GlassCard style={styles.card}>
      <View style={styles.row}>
        <Text style={[styles.title, { color: palette.text }]}>{item.category}</Text>
        <Text style={[styles.amount, { color: palette.primary }]}>
          {currency} {item.amount.toFixed(2)}
        </Text>
      </View>
      <Text style={{ color: palette.subtext }}>
        {new Date(item.date).toLocaleDateString()} | {item.paymentMode}
      </Text>
      {!!item.locationName && <Text style={{ color: palette.subtext }}>{item.locationName}</Text>}
      {!!item.notes && <Text style={{ color: palette.text, marginTop: 6 }}>{item.notes}</Text>}
      {!!item.imageUrl && (
        <Image source={{ uri: item.imageUrl }} style={styles.billImage} resizeMode="cover" />
      )}
      {(onEdit || onDelete) && (
        <View style={styles.actions}>
          {onEdit && <AppButton title="Edit" onPress={onEdit} style={{ marginBottom: 8 }} variant="secondary" />}
          {onDelete && <AppButton title="Delete" onPress={onDelete} variant="danger" />}
        </View>
      )}
    </GlassCard>
  );
};

const styles = StyleSheet.create({
  card: { marginBottom: 12 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8
  },
  title: {
    fontWeight: '700',
    fontSize: 16
  },
  amount: {
    fontWeight: '700'
  },
  actions: {
    marginTop: 10
  },
  billImage: {
    width: '100%',
    height: 140,
    borderRadius: 10,
    marginTop: 8
  }
});

export default ExpenseItem;
