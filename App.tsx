import React, { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Provider } from 'react-redux';
import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import RootNavigator from '@navigation/RootNavigator';
import { store } from '@store/index';
import { useAppDispatch, useAppSelector } from '@store/hooks';
import { listenToAuthState } from '@store/slices/authSlice';
import { fetchExpenses } from '@store/slices/expenseSlice';
import { fetchPlannerData, processDueAutoPays } from '@store/slices/plannerSlice';
import { fetchUserSettings } from '@store/slices/settingsSlice';
import { ThemeProvider } from '@styles/ThemeProvider';

const Bootstrap = () => {
  const dispatch = useAppDispatch();
  const user = useAppSelector((s: { auth: { user: any } }) => s.auth.user);

  useEffect(() => {
    const unsubscribe = dispatch(listenToAuthState());
    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, [dispatch]);

  useEffect(() => {
    if (user?.uid) {
      dispatch(fetchUserSettings(user.uid)).then(() => {
        dispatch(fetchPlannerData(user.uid));
        dispatch(processDueAutoPays(user.uid)).then(() => {
          dispatch(fetchExpenses(user.uid));
          dispatch(fetchPlannerData(user.uid));
        });
      });
    }
  }, [dispatch, user?.uid]);

  return <RootNavigator />;
};

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Provider store={store}>
        <ThemeProvider>
          <NavigationContainer>
            <StatusBar style="auto" />
            <Bootstrap />
          </NavigationContainer>
        </ThemeProvider>
      </Provider>
    </GestureHandlerRootView>
  );
}
