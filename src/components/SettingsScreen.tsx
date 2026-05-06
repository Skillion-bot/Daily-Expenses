/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ChevronRight, Download, Globe, LogOut, Moon, RefreshCw, Smartphone, Wallet } from 'lucide-react';
import React from 'react';
import { useApp } from '../AppContext';
import { useAuth } from '../AuthContext';
import { CURRENCIES } from '../types';
import { cn } from '../App';

const SettingsScreen: React.FC = () => {
  const { settings, updateSettings, resetData, transactions } = useApp();
  const { logout, user } = useAuth();

  const handleExport = () => {
    const dataStr = JSON.stringify(transactions, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
    const exportFileDefaultName = 'spendwise_history.json';

    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const handleReset = () => {
    if (confirm('Are you absolutely sure? This will permanently delete all your transactions and budgets.')) {
      resetData();
    }
  };

  return (
    <div className="space-y-8 pb-10">
      <header className="px-2">
        <h1 className="text-3xl font-bold text-white tracking-tight">System</h1>
        <p className="text-sm text-text-muted font-medium">Configure your vault settings</p>
      </header>

      <section className="space-y-4">
        <label className="text-[10px] font-bold text-text-dim uppercase tracking-[2px] px-4">Local Preferences</label>
        <div className="bg-card-dark rounded-[32px] border border-border-dark shadow-xl overflow-hidden">
          <div className="p-5 flex items-center justify-between border-b border-border-dark hover:bg-card-hover transition-colors">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-bg-dark text-accent rounded-xl flex items-center justify-center">
                <Globe size={18} />
              </div>
              <span className="font-bold text-text-main tracking-tight">Local Currency</span>
            </div>
            <select
              value={settings.currency}
              onChange={(e) => updateSettings({ currency: e.target.value })}
              className="bg-bg-dark text-text-main rounded-xl px-4 py-2 text-xs font-bold border border-border-dark outline-none cursor-pointer"
            >
              {CURRENCIES.map(curr => (
                <option key={curr.code} value={curr.symbol} className="bg-bg-dark">{curr.code} ({curr.symbol})</option>
              ))}
            </select>
          </div>

          <div className="p-5 flex items-center justify-between border-b border-border-dark hover:bg-card-hover transition-colors">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-bg-dark text-success rounded-xl flex items-center justify-center">
                <Wallet size={18} />
              </div>
              <span className="font-bold text-text-main tracking-tight">Monthly Goal</span>
            </div>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-text-dim">$</span>
              <input
                type="number"
                value={settings.monthlyBudget}
                onChange={(e) => updateSettings({ monthlyBudget: Number(e.target.value) })}
                className="w-28 text-right bg-bg-dark text-white rounded-xl pl-6 pr-4 py-2 text-xs font-bold border border-border-dark outline-none focus:border-accent"
              />
            </div>
          </div>

          <div className="p-5 flex items-center justify-between hover:bg-card-hover transition-colors">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-bg-dark text-text-dim rounded-xl flex items-center justify-center">
                <Moon size={18} />
              </div>
              <span className="font-bold text-text-main tracking-tight">Dark Mode</span>
            </div>
            <button
              onClick={() => updateSettings({ darkMode: !settings.darkMode })}
              className={cn(
                "w-12 h-6 rounded-full transition-all relative flex items-center px-1 shadow-inner",
                settings.darkMode ? "bg-accent" : "bg-bg-dark border border-border-dark"
              )}
            >
              <div className={cn(
                "w-4 h-4 rounded-full transition-all shadow-md",
                settings.darkMode ? "translate-x-6 bg-white" : "translate-x-0 bg-text-dim"
              )} />
            </button>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <label className="text-[10px] font-bold text-text-dim uppercase tracking-[2px] px-4">Identity</label>
        <div className="bg-card-dark rounded-[32px] border border-border-dark shadow-xl overflow-hidden">
          <button 
            onClick={logout}
            className="w-full p-5 flex items-center justify-between hover:bg-accent/10 active:bg-accent/20 transition-all text-left group"
          >
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-accent/10 text-accent rounded-xl flex items-center justify-center">
                <LogOut size={18} />
              </div>
              <div>
                <span className="font-bold text-text-main tracking-tight block">Seal Vault</span>
                <span className="text-[10px] text-text-dim uppercase tracking-widest font-bold">Logged in as {user?.displayName || user?.email || 'Authenticated User'}</span>
              </div>
            </div>
            <ChevronRight size={18} className="text-accent/40" />
          </button>
        </div>
      </section>

      <section className="space-y-4">
        <label className="text-[10px] font-bold text-text-dim uppercase tracking-[2px] px-4">Maintenance</label>
        <div className="bg-card-dark rounded-[32px] border border-border-dark shadow-xl overflow-hidden">
          <button 
            onClick={handleExport}
            className="w-full p-5 flex items-center justify-between border-b border-border-dark hover:bg-card-hover active:bg-accent/5 transition-all text-left"
          >
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-success/10 text-success rounded-xl flex items-center justify-center">
                <Download size={18} />
              </div>
              <span className="font-bold text-text-main tracking-tight">Vault Export</span>
            </div>
            <ChevronRight size={18} className="text-text-dim" />
          </button>

          <button 
            onClick={handleReset}
            className="w-full p-5 flex items-center justify-between hover:bg-danger/10 active:bg-danger/20 transition-all text-left group"
          >
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-danger/10 text-danger rounded-xl flex items-center justify-center group-hover:rotate-45 transition-transform">
                <RefreshCw size={18} />
              </div>
              <span className="font-bold text-danger tracking-tight">Factory Reset</span>
            </div>
            <ChevronRight size={18} className="text-danger/40" />
          </button>
        </div>
      </section>

      <section className="space-y-4">
        <div className="bg-card-dark rounded-[32px] p-8 border border-border-dark text-center space-y-3">
          <div className="flex justify-center gap-4 mb-4">
            <Smartphone size={24} className="text-border-dark" />
            <div className="w-[1px] h-6 bg-border-dark" />
            <Wallet size={24} className="text-border-dark" />
          </div>
          <p className="text-xs font-bold text-white uppercase tracking-[4px]">SpendWise X</p>
          <p className="text-[10px] text-text-dim font-bold uppercase tracking-widest leading-relaxed">
            v2.0.0 • Production Build • Firebase Cloud Sync
          </p>
          <p className="text-[10px] text-text-dim/40 max-w-[200px] mx-auto leading-relaxed pt-2">
            Your vault is securely synchronized using Firebase and protected by hardened security rules.
          </p>
        </div>
      </section>
    </div>
  );
};

export default SettingsScreen;
