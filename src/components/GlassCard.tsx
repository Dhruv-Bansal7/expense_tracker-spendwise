import * as React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
// @ts-ignore
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '@styles/ThemeProvider';

interface Props {
  children: React.ReactNode;
  style?: ViewStyle;
}

const GlassCard = ({ children, style }: Props) => {
  const { palette, isDark } = useTheme();
  const colors = isDark
    ? [palette.card, 'rgba(20,30,55,0.9)']
    : ['#ffffff', '#f7fbff'];
  return (
    <LinearGradient
      colors={colors}
      style={[styles.card, { borderColor: palette.border }, style]}
    >
      <View>{children}</View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    padding: 14,
    borderRadius: 18,
    marginHorizontal: 2,
    marginVertical: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.09,
    shadowRadius: 9,
    elevation: 3
  }
});

export default GlassCard;
