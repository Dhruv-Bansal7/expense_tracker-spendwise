import * as React from 'react';
import { useState } from 'react';
import { Alert, Image, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
// @ts-ignore
import DateTimePicker from '@react-native-community/datetimepicker';
// @ts-ignore
import * as ImagePicker from 'expo-image-picker';
// @ts-ignore
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppDispatch, useAppSelector } from '@store/hooks';
import { createExpense } from '@store/slices/expenseSlice';
import { deductWalletByExpense } from '@store/slices/settingsSlice';
import AppInput from '@components/AppInput';
import AppButton from '@components/AppButton';
import ScreenHero from '@components/ScreenHero';
import { ExpenseCategory, PaymentMode } from '../types';
import { locationService } from '@services/locationService';
import { useTheme } from '@styles/ThemeProvider';

const categories: ExpenseCategory[] = [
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

const AddExpenseScreen = () => {
  const navigation = useNavigation<any>();
  const dispatch = useAppDispatch();
  const user = useAppSelector((s: { auth: { user: any; }; }) => s.auth.user);
  const wallet = useAppSelector((s: { settings: { wallet: { cash: number; bank: number; credit: number } } }) => s.settings.wallet);
  const { palette } = useTheme();
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('Food');
  const [paymentMode, setPaymentMode] = useState<PaymentMode>('UPI');
  const [date, setDate] = useState(new Date());
  const [time, setTime] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [notes, setNotes] = useState('');
  const [locationName, setLocationName] = useState('');
  const [latitude, setLatitude] = useState<number | undefined>();
  const [longitude, setLongitude] = useState<number | undefined>();
  const [imageUri, setImageUri] = useState<string | undefined>();
  const [saving, setSaving] = useState(false);

  const captureLocation = async () => {
    const loc = await locationService.getCurrentLocation();
    if (!loc) return Alert.alert('Permission denied', 'Location permission is required.');
    setLatitude(loc.latitude);
    setLongitude(loc.longitude);
    setLocationName(loc.address ?? 'Current location');
  };

  const pickImage = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return;
    const image = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.35,
      base64: true
    });
    if (!image.canceled) {
      const asset = image.assets[0];
      const dataUri = asset.base64 ? `data:image/jpeg;base64,${asset.base64}` : asset.uri;
      setImageUri(dataUri);
    }
  };

  const captureBillPhoto = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permission needed', 'Camera permission is required to capture bill images.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      quality: 0.35,
      base64: true
    });
    if (!result.canceled) {
      const asset = result.assets[0];
      const dataUri = asset.base64 ? `data:image/jpeg;base64,${asset.base64}` : asset.uri;
      setImageUri(dataUri);
    }
  };

  const saveExpense = async () => {
    if (!user?.uid) return;
    const numericAmount = Number(amount);
    if (!numericAmount || numericAmount <= 0) return Alert.alert('Invalid', 'Enter valid amount');

    const source = paymentMode === 'Cash' ? 'cash' : paymentMode === 'Card' ? 'credit' : 'bank';
    if ((wallet[source] ?? 0) < numericAmount) {
      return Alert.alert('Insufficient balance', `Not enough ${source} balance for this expense.`);
    }

    setSaving(true);
    try {
      if (imageUri && imageUri.length > 900000) {
        return Alert.alert(
          'Image too large',
          'Please crop more. Firestore document size is limited (about 1 MB).'
        );
      }

      await dispatch(
        createExpense({
          userId: user.uid,
          amount: numericAmount,
          category,
          paymentMode,
          date: date.toISOString(),
          time: time.toISOString(),
          latitude,
          longitude,
          locationName,
          notes,
          imageUrl: imageUri
        })
      ).unwrap();
      await dispatch(
        deductWalletByExpense({
          userId: user.uid,
          paymentMode,
          amount: numericAmount
        })
      ).unwrap();
      Alert.alert('Saved', 'Expense added successfully');
      setAmount('');
      setNotes('');
      setImageUri(undefined);
      navigation.navigate('Dashboard');
    } catch (e: any) {
      Alert.alert('Save failed', e?.message ?? 'Could not save expense. Check Firebase rules/network.');
    } finally {
      setSaving(false);
    }
  };

  const onDateChange = (_: any, selected?: Date) => {
    if (Platform.OS === 'android') setShowDatePicker(false);
    if (selected) setDate(selected);
  };

  const onTimeChange = (_: any, selected?: Date) => {
    if (Platform.OS === 'android') setShowTimePicker(false);
    if (selected) setTime(selected);
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: palette.background }]} edges={['top']}>
      <ScrollView style={[styles.container, { backgroundColor: palette.background }]} contentContainerStyle={styles.content}>
        <ScreenHero
          title="Add Expense"
          subtitle="Capture every spending detail in seconds"
          icon="add-circle-outline"
        />
        <AppInput label="Amount" value={amount} onChangeText={setAmount} keyboardType="numeric" />
        <Text style={[styles.label, { color: palette.subtext }]}>Category</Text>
        <View style={styles.rowWrap}>
          {categories.map((c) => (
            <Pressable
              key={c}
              onPress={() => setCategory(c)}
              style={[styles.chip, { backgroundColor: category === c ? palette.primary : palette.card, borderColor: palette.border }]}
            >
              <Text style={{ color: category === c ? 'white' : palette.text }}>{c}</Text>
            </Pressable>
          ))}
        </View>
        <Text style={[styles.label, { color: palette.subtext }]}>Payment Mode</Text>
        <View style={styles.rowWrap}>
          {paymentModes.map((p) => (
            <Pressable
              key={p}
              onPress={() => setPaymentMode(p)}
              style={[styles.chip, { backgroundColor: paymentMode === p ? palette.secondary : palette.card, borderColor: palette.border }]}
            >
              <Text style={{ color: paymentMode === p ? 'white' : palette.text }}>{p}</Text>
            </Pressable>
          ))}
        </View>
        <Text style={[styles.label, { color: palette.subtext }]}>Date</Text>
        <AppButton
          title={`Select Date: ${date.toLocaleDateString()}`}
          onPress={() => setShowDatePicker(true)}
          variant="secondary"
          style={{ marginBottom: 8 }}
        />
        {showDatePicker && (
          <DateTimePicker
            value={date}
            mode="date"
            display={Platform.OS === 'ios' ? 'inline' : 'default'}
            onChange={onDateChange}
          />
        )}
        <Text style={[styles.label, { color: palette.subtext }]}>Time</Text>
        <AppButton
          title={`Select Time: ${time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`}
          onPress={() => setShowTimePicker(true)}
          variant="secondary"
          style={{ marginBottom: 8 }}
        />
        {showTimePicker && (
          <DateTimePicker
            value={time}
            mode="time"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={onTimeChange}
          />
        )}
        <AppInput label="Location" value={locationName} onChangeText={setLocationName} placeholder="Auto or manual" />
        <AppButton title="Capture Current Location" onPress={captureLocation} />
        <AppInput label="Notes" value={notes} onChangeText={setNotes} multiline />
        <AppButton title="Capture Bill Photo" onPress={captureBillPhoto} style={{ marginBottom: 10 }} variant="secondary" />
        <AppButton title="Upload From Gallery" onPress={pickImage} style={{ marginBottom: 10 }} variant="secondary" />
        {!!imageUri && <Image source={{ uri: imageUri }} style={styles.image} />}
        {!!imageUri && (
          <AppButton
            title="Remove Image"
            onPress={() => setImageUri(undefined)}
            style={{ marginBottom: 10 }}
            variant="danger"
          />
        )}
        <AppButton title={saving ? 'Saving...' : 'Save Expense'} onPress={saveExpense} disabled={saving} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  container: { flex: 1 },
  content: { paddingHorizontal: 18, paddingBottom: 80 },
  label: { marginBottom: 8, marginTop: 8, fontWeight: '600' },
  rowWrap: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 6, gap: 8 },
  chip: { borderWidth: 1, borderRadius: 999, paddingVertical: 8, paddingHorizontal: 12 },
  image: { width: '100%', height: 180, borderRadius: 12, marginBottom: 8 }
});

export default AddExpenseScreen;
