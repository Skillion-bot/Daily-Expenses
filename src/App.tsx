/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { clsx, type ClassValue } from 'clsx';
import { AnimatePresence, motion } from 'motion/react';
import React, { useState } from 'react';
import { twMerge } from 'tailwind-merge';
import { AppProvider } from './AppContext';
import { AuthProvider, useAuth } from './AuthContext';
import AuthScreen from './components/AuthScreen';
import Dashboard from './components/Dashboard';
import Transactions from './components/Transactions';
import AddTransaction from './components/AddTransaction';
import BudgetScreen from './components/BudgetScreen';
import SettingsScreen from './components/SettingsScreen';
import { Layout } from './components/Layout';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

type Screen = 'home' | 'transactions' | 'add' | 'budget' | 'settings';

function AppContent() {
  const { isAuthenticated } = useAuth();
  const [currentScreen, setCurrentScreen] = useState<Screen>('home');
  const [editingTransactionId, setEditingTransactionId] = useState<string | null>(null);

  if (!isAuthenticated) {
    return <AuthScreen />;
  }

  const handleEditTransaction = (id: string) => {
    setEditingTransactionId(id);
    setCurrentScreen('add');
  };

  const handleCloseAdd = () => {
    setEditingTransactionId(null);
    setCurrentScreen('home');
  };

  const renderScreen = () => {
    switch (currentScreen) {
      case 'home':
        return <Dashboard onAction={() => setCurrentScreen('add')} onEdit={handleEditTransaction} />;
      case 'transactions':
        return <Transactions onEdit={handleEditTransaction} />;
      case 'add':
        return <AddTransaction 
          editingId={editingTransactionId} 
          onClose={handleCloseAdd} 
        />;
      case 'budget':
        return <BudgetScreen />;
      case 'settings':
        return <SettingsScreen />;
      default:
        return <Dashboard onAction={() => setCurrentScreen('add')} onEdit={handleEditTransaction} />;
    }
  };

  return (
    <Layout currentScreen={currentScreen} onNavigate={setCurrentScreen}>
      <AnimatePresence mode="wait">
        <motion.div
          key={currentScreen}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
          className="pb-24 pt-4 px-4 max-w-lg mx-auto"
        >
          {renderScreen()}
        </motion.div>
      </AnimatePresence>
    </Layout>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <div className="min-h-screen bg-bg-dark text-text-main font-sans selection:bg-accent/20">
          <AppContent />
        </div>
      </AppProvider>
    </AuthProvider>
  );
}
