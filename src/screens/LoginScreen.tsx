import { useState } from 'react';
import * as React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
// @ts-ignore
import { useNavigation } from '@react-navigation/native';
import { useAppDispatch, useAppSelector } from '@store/hooks';
import { login } from '@store/slices/authSlice';
import AppInput from '@components/AppInput';
import AppButton from '@components/AppButton';
import { useTheme } from '@styles/ThemeProvider';

const LoginScreen = () => {
  const navigation = useNavigation<any>();
  const dispatch = useAppDispatch();
  const { loading } = useAppSelector((s: { auth: any; }) => s.auth);
  const { palette } = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const onSubmit = async () => {
    if (!email || !password) return;
    await dispatch(login({ email, password }));
  };

  return (
    <View style={[styles.container, { backgroundColor: palette.background }]}>
      <Text style={[styles.title, { color: palette.text }]}>SpendWise</Text>
      <Text style={[styles.subtitle, { color: palette.subtext }]}>Track smarter, save faster.</Text>
      <AppInput label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" />
      <AppInput label="Password" value={password} onChangeText={setPassword} secureTextEntry />
      {loading ? <ActivityIndicator /> : <AppButton title="Login" onPress={onSubmit} />}
      <AppButton
        title="Create account"
        onPress={() => navigation.navigate('Signup')}
        style={{ marginTop: 10 }}
        variant="secondary"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, justifyContent: 'center' },
  title: { fontSize: 34, fontWeight: '800', marginBottom: 4 },
  subtitle: { marginBottom: 20 }
});

export default LoginScreen;
