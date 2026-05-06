/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Search, SlidersHorizontal, Trash2 } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { useApp } from '../AppContext';
import { CATEGORIES, CategoryId } from '../types';
import { format } from 'date-fns';
import { cn } from '../App';

interface TransactionsProps {
  onEdit: (id: string) => void;
}

const Transactions: React.FC<TransactionsProps> = ({ onEdit }) => {
  const { transactions, settings, deleteTransaction } = useApp();
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<CategoryId | 'all'>('all');

  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      const category = CATEGORIES[t.categoryId];
      const matchesSearch = category.name.toLowerCase().includes(search.toLowerCase()) || 
                             (t.note?.toLowerCase().includes(search.toLowerCase()));
      const matchesCategory = activeCategory === 'all' || t.categoryId === activeCategory;
      return matchesSearch && matchesCategory;
    });
  }, [transactions, search, activeCategory]);

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-6">
        <h1 className="text-3xl font-bold text-white px-2 tracking-tight">History</h1>
        
        <div className="relative">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-text-dim" size={18} />
          <input
            type="text"
            placeholder="Search notes or categories..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-14 pr-6 py-4 bg-card-dark rounded-3xl border border-border-dark shadow-xl text-text-main placeholder:text-text-dim outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition-all"
          />
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-hide">
          <button
            onClick={() => setActiveCategory('all')}
            className={cn(
              "px-5 py-3 rounded-2xl text-[10px] font-bold uppercase tracking-widest transition-all",
              activeCategory === 'all' 
                ? "bg-accent text-white shadow-lg shadow-accent/20" 
                : "bg-card-dark text-text-dim border border-border-dark"
            )}
          >
            All Activity
          </button>
          {Object.values(CATEGORIES).map(cat => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={cn(
                "px-5 py-3 rounded-2xl text-[10px] font-bold uppercase tracking-widest transition-all flex items-center gap-3",
                activeCategory === cat.id 
                  ? "bg-accent text-white shadow-lg shadow-accent/20" 
                  : "bg-card-dark text-text-dim border border-border-dark"
              )}
            >
              <span className={cn(
                "w-4 h-4 flex items-center justify-center", 
                activeCategory === cat.id ? "text-white" : "text-text-dim"
              )}>
                {cat.icon}
              </span>
              {cat.name}
            </button>
          ))}
        </div>
      </header>

      <div className="space-y-4">
        {filteredTransactions.length > 0 ? (
          filteredTransactions.map((t, idx) => {
            const category = CATEGORIES[t.categoryId];
            const date = new Date(t.date);
            const isFirstOfDate = idx === 0 || format(new Date(filteredTransactions[idx-1].date), 'yyyy-MM-dd') !== t.date;

            return (
              <div key={t.id} className="space-y-3">
                {isFirstOfDate && (
                  <p className="text-[10px] font-bold text-text-dim uppercase tracking-[3px] px-4 mt-8 first:mt-0">
                    {format(date, 'EEEE, d MMM')}
                  </p>
                )}
                <div className="group relative overflow-hidden bg-card-dark rounded-3xl border border-border-dark shadow-md p-4 flex items-center justify-between hover:bg-card-hover transition-colors">
                  <div className="flex items-center gap-4">
                    <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center text-white text-lg shadow-inner", category.color)}>
                      {category.icon}
                    </div>
                    <div>
                      <p className="font-bold text-text-main group-hover:text-white transition-colors">{category.name}</p>
                      {t.note && <p className="text-xs text-text-muted line-clamp-1">{t.note}</p>}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4">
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
                    <div className="flex items-center gap-1">
                      <button 
                        onClick={() => onEdit(t.id)}
                        className="p-2 text-text-dim hover:text-accent transition-colors"
                      >
                        <SlidersHorizontal size={18} />
                      </button>
                      <button 
                        onClick={() => {
                          if (confirm('Delete this transaction?')) deleteTransaction(t.id);
                        }}
                        className="p-2 text-text-dim hover:text-danger transition-colors"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="text-center py-20 bg-card-dark rounded-[40px] border border-border-dark">
            <div className="inline-flex p-8 bg-bg-dark rounded-full text-border-dark mb-6">
              <Search size={48} />
            </div>
            <h3 className="text-xl font-bold text-white tracking-tight">No Transactions Found</h3>
            <p className="text-text-muted mt-2 max-w-[240px] mx-auto text-sm leading-relaxed">
              We couldn't find any results matching your current filters.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Transactions;
