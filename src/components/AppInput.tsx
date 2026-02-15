import * as React from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { useTheme } from '@styles/ThemeProvider';

interface Props {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
  keyboardType?: 'default' | 'numeric' | 'email-address';
  secureTextEntry?: boolean;
  multiline?: boolean;
}

const AppInput = ({ label, multiline, ...props }: Props) => {
  const { palette } = useTheme();
  return (
    <View style={styles.wrap}>
      <Text style={[styles.label, { color: palette.subtext }]}>{label}</Text>
      <TextInput
        {...props}
        multiline={multiline}
        style={[
          styles.input,
          multiline && styles.multi,
          { color: palette.text, borderColor: palette.border, backgroundColor: palette.card }
        ]}
        placeholderTextColor={palette.subtext}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: { marginBottom: 14 },
  label: { marginBottom: 6, fontWeight: '600' },
  input: {
    borderWidth: 1,
    borderRadius: 14,
    height: 50,
    paddingHorizontal: 14
  },
  multi: {
    height: 96,
    textAlignVertical: 'top',
    paddingTop: 10
  }
});

export default AppInput;
