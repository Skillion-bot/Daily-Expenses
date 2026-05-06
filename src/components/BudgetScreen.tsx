/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import { useApp } from '../AppContext';
import { CATEGORIES, CategoryId } from '../types';
import { cn } from '../App';
import { format, startOfMonth, endOfMonth } from 'date-fns';

const BudgetScreen: React.FC = () => {
  const { transactions, settings, budgets, updateBudget } = useApp();

  const spendingByCategory = useMemo(() => {
    const start = startOfMonth(new Date());
    const end = endOfMonth(new Date());
    
    const totals: Record<CategoryId, number> = {
      food: 0,
      transport: 0,
      bills: 0,
      shopping: 0,
      health: 0,
      education: 0,
      entertainment: 0,
      salary: 0,
      other: 0,
    };

    transactions.forEach(t => {
      const tDate = new Date(t.date);
      if (t.type === 'expense' && tDate >= start && tDate <= end) {
        totals[t.categoryId] += t.amount;
      }
    });

    return totals;
  }, [transactions]);

  const totalMonthlySpending = Object.values(spendingByCategory).reduce<number>((acc, curr) => acc + (curr as number), 0);
  const budgetProgress = (totalMonthlySpending as number / settings.monthlyBudget) * 100;

  return (
    <div className="space-y-8">
      <header className="px-2">
        <h1 className="text-3xl font-bold text-white tracking-tight">Overview</h1>
        <p className="text-sm text-text-muted font-medium">{format(new Date(), 'MMMM d, yyyy')}</p>
      </header>

      <div className="bg-card-dark p-6 rounded-[32px] border border-border-dark shadow-xl card-shadow space-y-6">
        <div className="flex justify-between items-end">
          <div>
            <span className="text-[10px] font-bold text-text-dim uppercase tracking-[2px] block mb-2">Total Limit</span>
            <p className="text-3xl font-mono text-white">{settings.currency}{settings.monthlyBudget.toLocaleString()}</p>
          </div>
          <div className="text-right">
            <span className="text-[10px] font-bold text-text-dim uppercase tracking-[2px] block mb-2">Remaining</span>
            <p className={cn(
              "text-lg font-bold font-mono",
              settings.monthlyBudget - totalMonthlySpending >= 0 ? "text-accent" : "text-danger"
            )}>
              {settings.currency}{(settings.monthlyBudget - totalMonthlySpending).toLocaleString()}
            </p>
          </div>
        </div>
        
        <div className="space-y-3">
          <div className="h-2 w-full bg-bg-dark rounded-full overflow-hidden">
            <div 
              className={cn(
                "h-full transition-all duration-1000 rounded-full",
                budgetProgress > 100 ? "bg-danger shadow-[0_0_10px_rgba(248,113,113,0.4)]" : "bg-accent shadow-[0_0_10px_rgba(99,102,241,0.4)]"
              )}
              style={{ width: `${Math.min(budgetProgress, 100)}%` }}
            />
          </div>
          <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest">
            <span className="text-text-muted">{budgetProgress.toFixed(0)}% Utilized</span>
            <span className={cn(budgetProgress > 100 ? "text-danger" : "text-text-dim")}>
              {budgetProgress > 100 ? 'Limit Exceeded' : `${(100 - budgetProgress).toFixed(0)}% Available`}
            </span>
          </div>
        </div>
      </div>

      <section className="space-y-4">
        <div className="flex justify-between items-center px-2">
          <h2 className="text-sm font-bold text-text-muted uppercase tracking-widest tracking-tight">Category Budgets</h2>
        </div>
        <div className="space-y-4">
          {Object.values(CATEGORIES).filter(c => c.id !== 'salary').map(cat => {
            const spent = spendingByCategory[cat.id];
            const budgetObj = budgets.find(b => b.categoryId === cat.id);
            const limit = budgetObj?.limit || 0;
            const progress = limit > 0 ? (spent / limit) * 100 : 0;

            return (
              <div key={cat.id} className="bg-card-dark p-5 rounded-3xl border border-border-dark shadow-md space-y-5">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-4">
                    <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center text-white text-xl shadow-inner", cat.color)}>
                      {cat.icon}
                    </div>
                    <div>
                      <p className="font-bold text-text-main tracking-tight">{cat.name}</p>
                      <p className="text-[10px] font-bold text-text-dim uppercase tracking-wider">{settings.currency}{spent.toLocaleString()} / {limit > 0 ? `${settings.currency}${limit.toLocaleString()}` : 'No limit'}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-text-dim">$</span>
                      <input
                        type="number"
                        placeholder="Limit"
                        value={limit || ''}
                        onChange={(e) => updateBudget({ categoryId: cat.id, limit: Number(e.target.value) })}
                        className="w-24 text-right bg-bg-dark rounded-xl pl-6 pr-3 py-2.5 text-xs font-bold text-white border border-border-dark focus:border-accent outline-none transition-all placeholder:text-border-dark"
                      />
                    </div>
                  </div>
                </div>

                {limit > 0 && (
                  <div className="h-1.5 w-full bg-bg-dark rounded-full overflow-hidden">
                    <div 
                      className={cn(
                        "h-full transition-all duration-700 rounded-full",
                        progress > 100 ? "bg-danger" : "bg-accent/60"
                      )}
                      style={{ width: `${Math.min(progress, 100)}%` }}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default BudgetScreen;
