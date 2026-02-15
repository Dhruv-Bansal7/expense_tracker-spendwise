import { useEffect, useState } from 'react';
import * as React from 'react';
import { Alert, ScrollView, StyleSheet, Text, View, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppDispatch, useAppSelector } from '@store/hooks';
import { logout } from '@store/slices/authSlice';
import { clearCachedExpenses, clearExpenses, createExpense } from '@store/slices/expenseSlice';
import {
  deductWalletByExpense,
  fetchUserSettings,
  resetSettings,
  saveUserProfile,
  saveWalletBalances,
  setCurrency,
  setDarkMode,
  setSmsDetectionEnabled
} from '@store/slices/settingsSlice';
import AppButton from '@components/AppButton';
import AppInput from '@components/AppInput';
import GlassCard from '@components/GlassCard';
import ScreenHero from '@components/ScreenHero';
import { exportExpensesToCsv } from '@utils/csvExport';
import { smsService } from '@services/smsService';
import { useTheme } from '@styles/ThemeProvider';

const SettingsScreen = () => {
  const dispatch = useAppDispatch();
  const settings = useAppSelector((s: { settings: any }) => s.settings);
  const { darkMode, currency, smsDetectionEnabled, profile, wallet } = settings;
  const expenses = useAppSelector((s: { expense: { expenses: any } }) => s.expense.expenses);
  const user = useAppSelector((s: { auth: { user: any } }) => s.auth.user);
  const { palette } = useTheme();

  const [smsLoading, setSmsLoading] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingWallet, setSavingWallet] = useState(false);
  const [isEditingProfile, setIsEditingProfile] = useState(true);

  const [nameInput, setNameInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [cashInput, setCashInput] = useState('0');
  const [bankInput, setBankInput] = useState('0');
  const [creditInput, setCreditInput] = useState('0');

  useEffect(() => {
    if (user?.uid) {
      dispatch(fetchUserSettings(user.uid));
    }
  }, [dispatch, user?.uid]);

  useEffect(() => {
    setNameInput(profile?.name ?? '');
    setPhoneInput(profile?.phone ?? '');
    const hasProfileData = Boolean((profile?.name ?? '').trim() || (profile?.phone ?? '').trim());
    setIsEditingProfile(!hasProfileData);
  }, [profile?.name, profile?.phone]);

  useEffect(() => {
    setCashInput(String(wallet?.cash ?? 0));
    setBankInput(String(wallet?.bank ?? 0));
    setCreditInput(String(wallet?.credit ?? 0));
  }, [wallet?.cash, wallet?.bank, wallet?.credit]);

  const runSmsScan = async () => {
    setSmsLoading(true);
    const parsed = await smsService.readRecentBankSms(30);
    setSmsLoading(false);
    if (!parsed.length) {
      Alert.alert('SMS Scan', 'No transaction SMS detected.');
      return;
    }
    const first = parsed[0];
    Alert.alert(
      'Save detected expense?',
      `${first.category} - ${first.amount}${first.merchant ? ` at ${first.merchant}` : ''}`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Save',
          onPress: () => {
            if (!user?.uid) return;
            dispatch(
              createExpense({
                userId: user.uid,
                amount: first.amount,
                category: first.category,
                paymentMode: 'Card',
                date: new Date().toISOString(),
                time: new Date().toISOString(),
                locationName: first.merchant || 'From SMS',
                notes: 'Auto-detected from SMS'
              })
            );
            dispatch(
              deductWalletByExpense({
                userId: user.uid,
                paymentMode: 'Card',
                amount: first.amount
              })
            );
          }
        }
      ]
    );
  };

  const onSaveProfile = async () => {
    if (!user?.uid) return;
    setSavingProfile(true);
    try {
      await dispatch(
        saveUserProfile({
          userId: user.uid,
          profile: {
            name: nameInput.trim(),
            phone: phoneInput.trim(),
            createdAt: profile?.createdAt
          }
        })
      ).unwrap();
      Alert.alert('Success', 'Profile updated');
      setIsEditingProfile(false);
    } catch (e: any) {
      Alert.alert('Save failed', e?.message ?? 'Could not update profile');
    } finally {
      setSavingProfile(false);
    }
  };

  const onSaveWallet = async () => {
    if (!user?.uid) return;
    const cash = Number(cashInput);
    const bank = Number(bankInput);
    const credit = Number(creditInput);
    if ([cash, bank, credit].some((n) => Number.isNaN(n) || n < 0)) {
      return Alert.alert('Invalid values', 'Wallet balances must be valid non-negative numbers.');
    }
    setSavingWallet(true);
    try {
      await dispatch(
        saveWalletBalances({
          userId: user.uid,
          wallet: { cash, bank, credit }
        })
      ).unwrap();
      Alert.alert('Success', 'Wallet balances updated');
    } catch (e: any) {
      Alert.alert('Save failed', e?.message ?? 'Could not update wallet');
    } finally {
      setSavingWallet(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: palette.background }]} edges={['top']}>
      <ScrollView
        style={[styles.container, { backgroundColor: palette.background }]}
        contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: 16 }}
      >
        <ScreenHero
          title="Settings"
          subtitle="Customize preferences and manage your account"
          icon="settings-outline"
        />

        <GlassCard style={{ marginBottom: 12 }}>
          <Text style={[styles.subheading, { color: palette.text }]}>Profile</Text>
          {isEditingProfile ? (
            <>
              <AppInput label="Name" value={nameInput} onChangeText={setNameInput} />
              <AppInput label="Phone" value={phoneInput} onChangeText={setPhoneInput} keyboardType="numeric" />
              <Text style={[styles.detail, { color: palette.text }]}>Email: {user?.email ?? '-'}</Text>
              <Text style={[styles.detail, { color: palette.text }]}>UID: {user?.uid ?? '-'}</Text>
              <Text style={[styles.detail, { color: palette.subtext }]}>
                Joined: {profile?.createdAt ? new Date(profile.createdAt).toLocaleString() : '-'}
              </Text>
              <AppButton
                title={savingProfile ? 'Saving...' : 'Save Profile'}
                onPress={onSaveProfile}
                disabled={savingProfile}
              />
              <AppButton
                title="Cancel"
                variant="secondary"
                onPress={() => setIsEditingProfile(false)}
                style={{ marginTop: 8 }}
              />
            </>
          ) : (
            <>
              <Text style={[styles.detail, { color: palette.text }]}>Name: {profile?.name || '-'}</Text>
              <Text style={[styles.detail, { color: palette.text }]}>Phone: {profile?.phone || '-'}</Text>
              <Text style={[styles.detail, { color: palette.text }]}>Email: {user?.email ?? '-'}</Text>
              <Text style={[styles.detail, { color: palette.text }]}>UID: {user?.uid ?? '-'}</Text>
              <Text style={[styles.detail, { color: palette.subtext }]}>
                Joined: {profile?.createdAt ? new Date(profile.createdAt).toLocaleString() : '-'}
              </Text>
              <AppButton title="Edit Profile" onPress={() => setIsEditingProfile(true)} />
            </>
          )}
        </GlassCard>

        <GlassCard style={{ marginBottom: 12 }}>
          <Text style={[styles.subheading, { color: palette.text }]}>Wallet Balances</Text>
          <AppInput label="Cash Balance" value={cashInput} onChangeText={setCashInput} keyboardType="numeric" />
          <AppInput label="Account Balance" value={bankInput} onChangeText={setBankInput} keyboardType="numeric" />
          <AppInput label="Credit Card Balance" value={creditInput} onChangeText={setCreditInput} keyboardType="numeric" />
          <AppButton title={savingWallet ? 'Saving...' : 'Save Wallet'} onPress={onSaveWallet} disabled={savingWallet} />
        </GlassCard>

        <GlassCard style={{ marginBottom: 12 }}>
          <View style={styles.row}>
            <Text style={{ color: palette.text }}>Dark Mode</Text>
            <Switch value={darkMode} onValueChange={(v) => dispatch(setDarkMode(v))} />
          </View>
          <Text style={[styles.subheading, { color: palette.text }]}>Currency</Text>
          <View style={styles.currencyRow}>
            {(['INR', 'USD', 'EUR'] as const).map((c) => (
              <AppButton
                key={c}
                title={c}
                onPress={() => dispatch(setCurrency(c))}
                variant={currency === c ? 'primary' : 'secondary'}
                style={{ flex: 1 }}
              />
            ))}
          </View>
        </GlassCard>

        <GlassCard style={{ marginBottom: 12 }}>
          <View style={styles.row}>
            <Text style={{ color: palette.text }}>SMS Detection</Text>
            <Switch value={smsDetectionEnabled} onValueChange={(v) => dispatch(setSmsDetectionEnabled(v))} />
          </View>
          <AppButton
            title={smsLoading ? 'Scanning SMS...' : 'Scan Recent SMS'}
            onPress={runSmsScan}
            disabled={!smsDetectionEnabled || smsLoading}
          />
        </GlassCard>

        <GlassCard>
          <AppButton
            title="Export CSV"
            onPress={async () => {
              try {
                const uri = await exportExpensesToCsv(expenses);
                Alert.alert('CSV exported', uri || 'Done');
              } catch (e: any) {
                Alert.alert('Export failed', e?.message ?? 'Could not export CSV');
              }
            }}
          />
          <AppButton
            title="Reset Data"
            variant="danger"
            onPress={async () => {
              dispatch(clearExpenses());
              if (user?.uid) {
                await dispatch(clearCachedExpenses(user.uid));
              }
              dispatch(resetSettings());
              Alert.alert('Reset complete');
            }}
            style={{ marginTop: 10 }}
          />
          <AppButton title="Logout" onPress={() => dispatch(logout())} style={{ marginTop: 10 }} />
        </GlassCard>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  container: { flex: 1 },
  subheading: { fontSize: 16, fontWeight: '700', marginBottom: 8, marginTop: 2 },
  detail: { marginBottom: 6 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10
  },
  currencyRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10
  }
});

export default SettingsScreen;
