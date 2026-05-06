/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
  collection, 
  doc, 
  setDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  onSnapshot, 
  query, 
  orderBy, 
  serverTimestamp, 
  writeBatch,
  getDocs
} from 'firebase/firestore';
import { AppSettings, Budget, Transaction } from './types';
import { useAuth } from './AuthContext';
import { db, auth } from './firebase';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

interface AppContextType {
  transactions: Transaction[];
  addTransaction: (t: Omit<Transaction, 'id'>) => Promise<void>;
  updateTransaction: (t: Transaction) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  settings: AppSettings;
  updateSettings: (s: Partial<AppSettings>) => Promise<void>;
  budgets: Budget[];
  updateBudget: (b: Budget) => Promise<void>;
  resetData: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const DEFAULT_SETTINGS: AppSettings = {
  currency: 'GH₵',
  darkMode: false,
  monthlyBudget: 1000,
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated || !user) {
      setTransactions([]);
      setSettings(DEFAULT_SETTINGS);
      setBudgets([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const userId = user.uid;

    // Listen to Settings
    const settingsRef = doc(db, 'users', userId);
    const unsubSettings = onSnapshot(settingsRef, (docSnap) => {
      if (docSnap.exists()) {
        setSettings(docSnap.data() as AppSettings);
      } else {
        // Initialize settings if they don't exist
        setDoc(settingsRef, {
          ...DEFAULT_SETTINGS,
          updatedAt: serverTimestamp()
        }).catch(err => handleFirestoreError(err, OperationType.WRITE, `users/${userId}`));
      }
    }, (err) => handleFirestoreError(err, OperationType.GET, `users/${userId}`));

    // Listen to Transactions
    const transQuery = query(
      collection(db, 'users', userId, 'transactions'), 
      orderBy('date', 'desc'),
      orderBy('createdAt', 'desc')
    );
    const unsubTrans = onSnapshot(transQuery, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        ...doc.data(),
        id: doc.id
      })) as Transaction[];
      setTransactions(data);
      setLoading(false);
    }, (err) => handleFirestoreError(err, OperationType.LIST, `users/${userId}/transactions`));

    // Listen to Budgets
    const budgetRef = collection(db, 'users', userId, 'budgets');
    const unsubBudgets = onSnapshot(budgetRef, (snapshot) => {
      const data = snapshot.docs.map(doc => doc.data() as Budget);
      setBudgets(data);
    }, (err) => handleFirestoreError(err, OperationType.LIST, `users/${userId}/budgets`));

    return () => {
      unsubSettings();
      unsubTrans();
      unsubBudgets();
    };
  }, [isAuthenticated, user]);

  const addTransaction = async (t: Omit<Transaction, 'id'>) => {
    if (!user) return;
    const path = `users/${user.uid}/transactions`;
    try {
      await addDoc(collection(db, path), {
        ...t,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
  };

  const updateTransaction = async (t: Transaction) => {
    if (!user) return;
    const path = `users/${user.uid}/transactions/${t.id}`;
    try {
      const { id, ...data } = t;
      await updateDoc(doc(db, path), {
        ...data,
        updatedAt: serverTimestamp()
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const deleteTransaction = async (id: string) => {
    if (!user) return;
    const path = `users/${user.uid}/transactions/${id}`;
    try {
      await deleteDoc(doc(db, path));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  };

  const updateSettings = async (s: Partial<AppSettings>) => {
    if (!user) return;
    const path = `users/${user.uid}`;
    try {
      await updateDoc(doc(db, path), {
        ...s,
        updatedAt: serverTimestamp()
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const updateBudget = async (b: Budget) => {
    if (!user) return;
    const path = `users/${user.uid}/budgets/${b.categoryId}`;
    try {
      await setDoc(doc(db, path), {
        ...b,
        updatedAt: serverTimestamp()
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  };

  const resetData = async () => {
    if (!user) return;
    const userId = user.uid;
    try {
      const batch = writeBatch(db);
      
      // Delete all transactions
      const transSnap = await getDocs(collection(db, 'users', userId, 'transactions'));
      transSnap.forEach(d => batch.delete(d.ref));

      // Delete all budgets
      const budgetSnap = await getDocs(collection(db, 'users', userId, 'budgets'));
      budgetSnap.forEach(d => batch.delete(d.ref));

      // Reset settings
      batch.update(doc(db, 'users', userId), {
        ...DEFAULT_SETTINGS,
        updatedAt: serverTimestamp()
      });

      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${userId} (reset)`);
    }
  };

  if ((authLoading || loading) && isAuthenticated) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-bg-dark text-accent gap-6">
        <div className="w-16 h-16 border-4 border-accent/20 border-t-accent rounded-full animate-spin" />
        <p className="text-[10px] font-bold uppercase tracking-[4px] animate-pulse">Decrypting Vault...</p>
      </div>
    );
  }

  return (
    <AppContext.Provider
      value={{
        transactions,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        settings,
        updateSettings,
        budgets,
        updateBudget,
        resetData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};
