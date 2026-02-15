import * as React from 'react';
// @ts-ignore
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
// @ts-ignore
import { Ionicons } from '@expo/vector-icons';
import DashboardScreen from '@screens/DashboardScreen';
import AddExpenseScreen from '@screens/AddExpenseScreen';
import HistoryScreen from '@screens/HistoryScreen';
import PlannerScreen from '@screens/PlannerScreen';
import AnalyticsScreen from '@screens/AnalyticsScreen';
import MapScreen from '@screens/MapScreen';
import SettingsScreen from '@screens/SettingsScreen';
import { MainTabParamList } from './types';
import { useTheme } from '@styles/ThemeProvider';

const Tab = createBottomTabNavigator<MainTabParamList>();

const iconMap: Record<keyof MainTabParamList, keyof typeof Ionicons.glyphMap> = {
  Dashboard: 'home-outline',
  AddExpense: 'add-circle-outline',
  History: 'time-outline',
  Planner: 'calendar-outline',
  Analytics: 'analytics-outline',
  Map: 'map-outline',
  Settings: 'settings-outline'
};

const MainTabs = () => {
  const { palette } = useTheme();

  return (
    <Tab.Navigator
      screenOptions={({ route }: { route: { name: keyof MainTabParamList } }) => ({
        headerShown: false,
        tabBarActiveTintColor: palette.primary,
        tabBarStyle: {
          backgroundColor: palette.card,
          borderTopColor: palette.border,
          borderTopWidth: 1,
          height: 64,
          paddingBottom: 6,
          paddingTop: 6
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        tabBarIcon: ({ color, size }: { color: string; size: number }) => (
          <Ionicons name={iconMap[route.name as keyof MainTabParamList]} size={size} color={color} />
        )
      })}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} />
      <Tab.Screen name="AddExpense" component={AddExpenseScreen} options={{ title: 'Add' }} />
      <Tab.Screen name="History" component={HistoryScreen} />
      <Tab.Screen name="Planner" component={PlannerScreen} />
      <Tab.Screen name="Analytics" component={AnalyticsScreen} />
      <Tab.Screen name="Map" component={MapScreen} />
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
};

export default MainTabs;
