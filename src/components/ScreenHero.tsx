import * as React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@styles/ThemeProvider';

interface Props {
  title: string;
  subtitle: string;
  icon?: keyof typeof Ionicons.glyphMap;
}

const ScreenHero = ({ title, subtitle, icon = 'sparkles-outline' }: Props) => {
  const { palette, isDark } = useTheme();

  const gradientColors = isDark
    ? ['#10203f', '#0b152f']
    : ['#0ea5e9', '#0284c7'];

  return (
    <LinearGradient
      colors={gradientColors}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.hero}
    >
      <View style={styles.row}>
        <View style={styles.iconWrap}>
          <Ionicons name={icon} size={18} color="#ffffff" />
        </View>
        <Text style={styles.title}>{title}</Text>
      </View>
      <Text style={styles.subtitle}>{subtitle}</Text>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  hero: {
    borderRadius: 22,
    paddingHorizontal: 18,
    paddingVertical: 16,
    marginBottom: 14
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  iconWrap: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.22)'
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#ffffff'
  },
  subtitle: {
    marginTop: 4,
    color: 'rgba(255,255,255,0.92)',
    fontSize: 13
  }
});

export default ScreenHero;
