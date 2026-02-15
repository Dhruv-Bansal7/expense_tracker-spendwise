import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '@services/firebase';
import { PaymentMode, UserProfile, WalletBalances } from '../../types';
import type { RootState } from '@store/index';

interface SettingsState {
  darkMode: boolean;
  currency: 'INR' | 'USD' | 'EUR';
  smsDetectionEnabled: boolean;
  profile: UserProfile;
  wallet: WalletBalances;
  loadingProfile: boolean;
}

const defaultProfile: UserProfile = {
  name: '',
  phone: '',
  createdAt: ''
};

const defaultWallet: WalletBalances = {
  cash: 0,
  bank: 0,
  credit: 0
};

const initialState: SettingsState = {
  darkMode: false,
  currency: 'INR',
  smsDetectionEnabled: false,
  profile: defaultProfile,
  wallet: defaultWallet,
  loadingProfile: false
};

const walletKeyFromPaymentMode = (mode: PaymentMode): keyof WalletBalances => {
  if (mode === 'Cash') return 'cash';
  if (mode === 'Card') return 'credit';
  return 'bank';
};

export const fetchUserSettings = createAsyncThunk(
  'settings/fetch-user',
  async (userId: string) => {
    const snapshot = await getDoc(doc(db, 'users', userId));
    if (!snapshot.exists()) {
      return {
        profile: defaultProfile,
        wallet: defaultWallet
      };
    }

    const data = snapshot.data() as {
      name?: string;
      phone?: string;
      createdAt?: string;
      wallet?: WalletBalances;
    };

    return {
      profile: {
        name: data.name ?? '',
        phone: data.phone ?? '',
        createdAt: data.createdAt ?? ''
      },
      wallet: {
        cash: Number(data.wallet?.cash ?? 0),
        bank: Number(data.wallet?.bank ?? 0),
        credit: Number(data.wallet?.credit ?? 0)
      }
    };
  }
);

export const saveUserProfile = createAsyncThunk(
  'settings/save-profile',
  async ({ userId, profile }: { userId: string; profile: UserProfile }) => {
    await setDoc(
      doc(db, 'users', userId),
      {
        name: profile.name,
        phone: profile.phone
      },
      { merge: true }
    );
    return profile;
  }
);

export const saveWalletBalances = createAsyncThunk(
  'settings/save-wallet',
  async ({ userId, wallet }: { userId: string; wallet: WalletBalances }) => {
    await setDoc(doc(db, 'users', userId), { wallet }, { merge: true });
    return wallet;
  }
);

export const deductWalletByExpense = createAsyncThunk<
  WalletBalances,
  { userId: string; paymentMode: PaymentMode; amount: number },
  { state: RootState; rejectValue: string }
>(
  'settings/deduct-wallet',
  async ({ userId, paymentMode, amount }, thunkApi) => {
    const wallet = thunkApi.getState().settings.wallet;
    const key = walletKeyFromPaymentMode(paymentMode);
    const current = Number(wallet[key] ?? 0);
    if (current < amount) {
      return thunkApi.rejectWithValue(`Insufficient ${key} balance`);
    }

    const nextWallet: WalletBalances = {
      ...wallet,
      [key]: Number((current - amount).toFixed(2))
    };

    await setDoc(doc(db, 'users', userId), { wallet: nextWallet }, { merge: true });
    return nextWallet;
  }
);

const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    setDarkMode(state, action: PayloadAction<boolean>) {
      state.darkMode = action.payload;
    },
    setCurrency(state, action: PayloadAction<'INR' | 'USD' | 'EUR'>) {
      state.currency = action.payload;
    },
    setSmsDetectionEnabled(state, action: PayloadAction<boolean>) {
      state.smsDetectionEnabled = action.payload;
    },
    setWalletLocal(state, action: PayloadAction<WalletBalances>) {
      state.wallet = action.payload;
    },
    resetSettings() {
      return initialState;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUserSettings.pending, (state) => {
        state.loadingProfile = true;
      })
      .addCase(fetchUserSettings.fulfilled, (state, action) => {
        state.loadingProfile = false;
        state.profile = action.payload.profile;
        state.wallet = action.payload.wallet;
      })
      .addCase(fetchUserSettings.rejected, (state) => {
        state.loadingProfile = false;
      })
      .addCase(saveUserProfile.fulfilled, (state, action) => {
        state.profile = {
          ...state.profile,
          ...action.payload
        };
      })
      .addCase(saveWalletBalances.fulfilled, (state, action) => {
        state.wallet = action.payload;
      })
      .addCase(deductWalletByExpense.fulfilled, (state, action) => {
        state.wallet = action.payload;
      });
  }
});

export const {
  setDarkMode,
  setCurrency,
  setSmsDetectionEnabled,
  setWalletLocal,
  resetSettings
} = settingsSlice.actions;
export default settingsSlice.reducer;
