/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Home, History, PlusSquare, PieChart, Settings } from 'lucide-react';
import React from 'react';
import { cn } from '../App';

type Screen = 'home' | 'transactions' | 'add' | 'budget' | 'settings';

interface LayoutProps {
  children: React.ReactNode;
  currentScreen: Screen;
  onNavigate: (screen: Screen) => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, currentScreen, onNavigate }) => {
  const navItems = [
    { id: 'home', icon: <Home size={24} />, label: 'Home' },
    { id: 'transactions', icon: <History size={24} />, label: 'Activity' },
    { id: 'add', icon: <PlusSquare size={24} />, label: 'Add', primary: true },
    { id: 'budget', icon: <PieChart size={24} />, label: 'Budget' },
    { id: 'settings', icon: <Settings size={24} />, label: 'Plan' },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      <main className="flex-1 overflow-y-auto w-full">
        {children}
      </main>
      
      <nav className="fixed bottom-0 left-0 right-0 bg-card-dark border-t border-border-dark px-6 pb-6 pt-3 flex justify-between items-center z-50 shadow-[0_-4px_20px_rgba(0,0,0,0.2)]">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onNavigate(item.id as Screen)}
            className={cn(
              "flex flex-col items-center justify-center transition-all duration-200",
              item.primary 
                ? "bg-accent text-white p-3 rounded-2xl -mt-8 shadow-lg shadow-accent/20 active:scale-95" 
                : "text-text-dim active:scale-90",
              !item.primary && currentScreen === item.id && "text-accent"
            )}
          >
            {item.icon}
            {!item.primary && (
              <span className="text-[10px] font-bold mt-1 uppercase tracking-wider">
                {item.label}
              </span>
            )}
          </button>
        ))}
      </nav>
    </div>
  );
};
