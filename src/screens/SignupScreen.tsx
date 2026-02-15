import  { useState } from 'react';
import * as React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { useAppDispatch, useAppSelector } from '@store/hooks';
import { signup } from '@store/slices/authSlice';
import AppInput from '@components/AppInput';
import AppButton from '@components/AppButton';
import { useTheme } from '@styles/ThemeProvider';

const SignupScreen = () => {
  const dispatch = useAppDispatch();
  const { loading } = useAppSelector((s: { auth: any; }) => s.auth);
  const { palette } = useTheme();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const onSubmit = async () => {
    if (!name || !email || password.length < 6) return;
    await dispatch(signup({ name, email, password }));
  };

  return (
    <View style={[styles.container, { backgroundColor: palette.background }]}>
      <Text style={[styles.title, { color: palette.text }]}>Create Account</Text>
      <AppInput label="Name" value={name} onChangeText={setName} />
      <AppInput label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" />
      <AppInput label="Password" value={password} onChangeText={setPassword} secureTextEntry />
      {loading ? <ActivityIndicator /> : <AppButton title="Signup" onPress={onSubmit} />}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, justifyContent: 'center' },
  title: { fontSize: 28, fontWeight: '700', marginBottom: 20 }
});

export default SignupScreen;
