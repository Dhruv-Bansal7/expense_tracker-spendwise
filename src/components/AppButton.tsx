import * as React from 'react';
import { Pressable, StyleSheet, Text, ViewStyle } from 'react-native';
import { useTheme } from '@styles/ThemeProvider';

interface Props {
  title: string;
  onPress: () => void;
  style?: ViewStyle;
  variant?: 'primary' | 'danger' | 'secondary';
  disabled?: boolean;
}

const AppButton = ({ title, onPress, style, variant = 'primary', disabled }: Props) => {
  const { palette } = useTheme();
  const bg =
    variant === 'danger'
      ? palette.danger
      : variant === 'secondary'
      ? palette.secondary
      : palette.primary;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.btn,
        { backgroundColor: bg, opacity: disabled ? 0.6 : pressed ? 0.8 : 1 },
        style
      ]}
    >
      <Text style={styles.text}>{title}</Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  btn: {
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center'
  },
  text: {
    color: 'white',
    fontWeight: '700'
  }
});

export default AppButton;
