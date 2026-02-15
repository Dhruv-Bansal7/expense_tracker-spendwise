import {
  User,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut
} from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from './firebase';
import { AuthUser } from '../types';

const mapAuthUser = (user: User): AuthUser => ({
  uid: user.uid,
  email: user.email,
  displayName: user.displayName
});

export const authService = {
  async signup(name: string, email: string, password: string) {
    const userCred = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCred.user;

    await setDoc(doc(db, 'users', user.uid), {
      uid: user.uid,
      name,
      email,
      phone: '',
      wallet: {
        cash: 0,
        bank: 0,
        credit: 0
      },
      createdAt: new Date().toISOString()
    });

    return mapAuthUser(user);
  },

  async login(email: string, password: string) {
    const userCred = await signInWithEmailAndPassword(auth, email, password);
    return mapAuthUser(userCred.user);
  },

  async logout() {
    await signOut(auth);
  }
};

export const toSerializableAuthUser = (user: User | null): AuthUser | null =>
  user ? mapAuthUser(user) : null;
