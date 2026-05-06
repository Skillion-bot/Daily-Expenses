/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ArrowDownLeft, ArrowUpRight, Wallet } from 'lucide-react';
import React, { useMemo } from 'react';
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis } from 'recharts';
import { useApp } from '../AppContext';
import { CATEGORIES } from '../types';
import { format, subDays } from 'date-fns';
import { cn } from '../App';

interface DashboardProps {
  onAction: () => void;
  onEdit: (id: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ onAction, onEdit }) => {
  const { transactions, settings } = useApp();

  const stats = useMemo(() => {
    let income = 0;
    let expense = 0;
    
    transactions.forEach(t => {
      if (t.type === 'income') income += t.amount;
      else expense += t.amount;
    });

    return {
      income,
      expense,
      balance: income - expense
    };
  }, [transactions]);

  const recentTransactions = useMemo(() => {
    return transactions.slice(0, 5);
  }, [transactions]);

  // Generate chart data for last 7 days
  const chartData = useMemo(() => {
    const data = [];
    for (let i = 6; i >= 0; i--) {
      const date = subDays(new Date(), i);
      const dateStr = format(date, 'yyyy-MM-dd');
      
      const dayTotal = transactions
        .filter(t => t.date === dateStr && t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);
      
      data.push({
        name: format(date, 'EEE'),
        amount: dayTotal
      });
    }
    return data;
  }, [transactions]);

  return (
    <div className="space-y-6">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-xs font-bold text-text-dim uppercase tracking-widest">Available Balance</h1>
          <p className="text-4xl font-mono text-success mt-1">
            {settings.currency}{stats.balance.toLocaleString()}
          </p>
        </div>
        <div className="w-12 h-12 bg-card-dark rounded-full flex items-center justify-center border border-border-dark shadow-lg">
          <Wallet className="text-text-main" size={24} />
        </div>
      </header>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-card-dark p-4 rounded-3xl border border-border-dark shadow-xl card-shadow">
          <div className="flex items-center gap-2 mb-2">
            <span className="p-1.5 bg-success/10 text-success rounded-full">
              <ArrowDownLeft size={16} />
            </span>
            <span className="text-[10px] font-bold text-text-muted uppercase tracking-widest">Income</span>
          </div>
          <p className="text-xl font-bold text-success">
            {settings.currency}{stats.income.toLocaleString()}
          </p>
        </div>
        <div className="bg-card-dark p-4 rounded-3xl border border-border-dark shadow-xl card-shadow">
          <div className="flex items-center gap-2 mb-2">
            <span className="p-1.5 bg-danger/10 text-danger rounded-full">
              <ArrowUpRight size={16} />
            </span>
            <span className="text-[10px] font-bold text-text-muted uppercase tracking-widest">Spending</span>
          </div>
          <p className="text-xl font-bold text-danger">
            {settings.currency}{stats.expense.toLocaleString()}
          </p>
        </div>
      </div>

      <div className="bg-card-dark p-6 rounded-[32px] border border-border-dark shadow-xl card-shadow h-48 relative overflow-hidden">
        <h3 className="text-[10px] font-bold text-text-dim uppercase tracking-widest absolute top-6 left-6 z-10">Last 7 Days</h3>
        <div className="absolute inset-x-0 bottom-0 top-12">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366F1" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#6366F1" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis 
                dataKey="name" 
                hide 
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1C1F26', 
                  borderRadius: '16px', 
                  border: '1px solid #334155', 
                  boxShadow: '0 10px 25px rgba(0,0,0,0.4)',
                  color: '#E2E8F0'
                }}
                labelStyle={{ color: '#E2E8F0', fontWeight: 'bold' }}
              />
              <Area 
                type="monotone" 
                dataKey="amount" 
                stroke="#6366F1" 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#colorAmount)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <section>
        <div className="flex justify-between items-center mb-4 px-2">
          <h2 className="text-sm font-bold text-text-muted uppercase tracking-widest">Recent Activity</h2>
          <button onClick={() => onAction()} className="text-xs font-bold text-accent uppercase tracking-wider hover:underline">View All</button>
        </div>
        
        <div className="space-y-3">
          {recentTransactions.length > 0 ? (
            recentTransactions.map(t => {
              const category = CATEGORIES[t.categoryId];
              return (
                <button
                  key={t.id}
                  onClick={() => onEdit(t.id)}
                  className="w-full flex items-center justify-between p-4 bg-card-dark rounded-3xl border border-border-dark shadow-sm hover:bg-card-hover transition-colors group"
                >
                  <div className="flex items-center gap-4">
                    <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center text-white text-xl shadow-inner", category.color)}>
                      {category.icon}
                    </div>
                    <div className="text-left">
                      <p className="font-bold text-text-main tracking-tight group-hover:text-white transition-colors">{category.name}</p>
                      <p className="text-[10px] uppercase font-bold tracking-widest text-text-dim">{format(new Date(t.date), 'MMM d, yyyy')}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={cn(
                      "font-bold text-lg font-mono",
                      t.type === 'income' ? "text-success" : "text-danger"
                    )}>
                      {t.type === 'income' ? '+' : '-'}{settings.currency}{t.amount.toLocaleString()}
                    </p>
                    <p className="text-[10px] text-text-dim uppercase tracking-widest font-mono">
                      {t.accountId.replace('_', ' ')}
                    </p>
                  </div>
                </button>
              );
            })
          ) : (
            <div className="text-center py-12 px-6 bg-card-dark rounded-[32px] border-2 border-dashed border-border-dark">
              <p className="text-text-muted font-medium italic opacity-50">No activity yet. Your journey begins with the first record.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
