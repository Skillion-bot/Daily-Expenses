/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ArrowLeft, ChevronDown, Save, X } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useApp } from '../AppContext';
import { ACCOUNTS, AccountId, CATEGORIES, CategoryId, Transaction, TransactionType } from '../types';
import { format } from 'date-fns';
import { cn } from '../App';

interface AddTransactionProps {
  editingId?: string | null;
  onClose: () => void;
}

const AddTransaction: React.FC<AddTransactionProps> = ({ editingId, onClose }) => {
  const { addTransaction, updateTransaction, transactions } = useApp();
  
  const [type, setType] = useState<TransactionType>('expense');
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState<CategoryId>('food');
  const [accountId, setAccountId] = useState<AccountId>('cash');
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [note, setNote] = useState('');

  useEffect(() => {
    if (editingId) {
      const t = transactions.find(item => item.id === editingId);
      if (t) {
        setType(t.type);
        setAmount(t.amount.toString());
        setCategoryId(t.categoryId);
        setAccountId(t.accountId);
        setDate(t.date);
        setNote(t.note || '');
      }
    }
  }, [editingId, transactions]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || isNaN(Number(amount))) return;

    const data: Transaction = {
      id: editingId || Date.now().toString(),
      amount: Number(amount),
      type,
      categoryId,
      accountId,
      date,
      note,
    };

    if (editingId) updateTransaction(data);
    else addTransaction(data);
    
    onClose();
  };

  return (
    <div className="space-y-8">
      <header className="flex items-center gap-4 px-2">
        <button onClick={onClose} className="p-3 bg-card-dark border border-border-dark rounded-2xl text-text-dim hover:text-white transition-colors">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-3xl font-bold text-white tracking-tight">
          {editingId ? 'Edit Activity' : 'Add Activity'}
        </h1>
      </header>

      <form onSubmit={handleSubmit} className="space-y-10">
        <div className="flex bg-card-dark p-1 rounded-2xl border border-border-dark">
          <button
            type="button"
            onClick={() => setType('expense')}
            className={cn(
              "flex-1 py-3 rounded-xl text-[10px] uppercase font-bold tracking-widest transition-all",
              type === 'expense' ? "bg-card-hover text-danger shadow-inner" : "text-text-dim"
            )}
          >
            Expense
          </button>
          <button
            type="button"
            onClick={() => setType('income')}
            className={cn(
              "flex-1 py-3 rounded-xl text-[10px] uppercase font-bold tracking-widest transition-all",
              type === 'income' ? "bg-card-hover text-success shadow-inner" : "text-text-dim"
            )}
          >
            Income
          </button>
        </div>

        <div className="text-center group">
          <span className="text-[10px] font-bold text-text-dim uppercase tracking-[3px] block mb-2 opacity-60">Amount Details</span>
          <div className="relative inline-block">
            <span className="absolute -left-10 top-1/2 -translate-y-1/2 text-3xl font-light text-text-dim">$</span>
            <input
              type="number"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="text-7xl font-mono text-white bg-transparent text-center outline-none w-64 placeholder:text-border-dark selection:bg-accent/30"
              autoFocus
              step="any"
            />
          </div>
        </div>

        <div className="space-y-6">
          <section className="space-y-3">
            <label className="text-[10px] font-bold text-text-dim uppercase tracking-widest px-2">Choose Category</label>
            <div className="grid grid-cols-3 gap-3">
              {Object.values(CATEGORIES).map(cat => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategoryId(cat.id)}
                  className={cn(
                    "flex flex-col items-center justify-center p-4 rounded-3xl border transition-all gap-3",
                    categoryId === cat.id 
                      ? "bg-card-hover border-accent text-white ring-4 ring-accent/10" 
                      : "bg-card-dark border-border-dark text-text-dim hover:border-text-dim/30"
                  )}
                >
                  <div className={cn(
                    "w-10 h-10 rounded-xl flex items-center justify-center shadow-lg transition-transform",
                    categoryId === cat.id ? cat.color : "bg-bg-dark"
                  )}>
                    {cat.icon}
                  </div>
                  <span className="text-[9px] font-bold uppercase tracking-widest">{cat.name}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="space-y-3">
            <label className="text-[10px] font-bold text-text-dim uppercase tracking-widest px-2">Timeline & Destination</label>
            <div className="grid grid-cols-2 gap-4">
              <div className="relative">
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full p-4 bg-card-dark rounded-2xl border border-border-dark text-text-main text-sm font-bold uppercase tracking-wider outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent"
                />
              </div>
              <div className="relative">
                <select
                  value={accountId}
                  onChange={(e) => setAccountId(e.target.value as AccountId)}
                  className="w-full p-4 bg-card-dark rounded-2xl border border-border-dark text-text-main text-sm font-bold uppercase tracking-wider outline-none appearance-none focus:ring-2 focus:ring-accent/20 focus:border-accent"
                >
                  {Object.values(ACCOUNTS).map(acc => (
                    <option key={acc.id} value={acc.id} className="bg-card-dark">{acc.name}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-text-dim pointer-events-none" size={16} />
              </div>
            </div>
          </section>

          <section className="space-y-3">
            <label className="text-[10px] font-bold text-text-dim uppercase tracking-widest px-2">Attached Note</label>
            <textarea
              placeholder="What was this for?"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full p-5 bg-card-dark rounded-[24px] border border-border-dark text-text-main text-sm font-medium outline-none h-28 focus:ring-2 focus:ring-accent/20 focus:border-accent resize-none placeholder:text-text-dim/50"
            />
          </section>
        </div>

        <button
          type="submit"
          className="w-full bg-accent text-white font-bold py-5 rounded-3xl shadow-2xl shadow-accent/20 flex items-center justify-center gap-4 active:scale-[0.98] transition-transform disabled:opacity-40 disabled:cursor-not-allowed group"
          disabled={!amount}
        >
          <Save size={20} className="group-hover:scale-110 transition-transform" />
          <span className="uppercase tracking-[2px]">Confirm {editingId ? 'Update' : 'Entry'}</span>
        </button>
      </form>
    </div>
  );
};

export default AddTransaction;
