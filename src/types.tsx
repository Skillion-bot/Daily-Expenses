/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BookOpen, Coffee, Home, Landmark, PlusCircle, Settings, ShoppingBag, Smartphone, TrendingDown, TrendingUp, Truck, Utensils } from 'lucide-react';
import React from 'react';

export type TransactionType = 'expense' | 'income';

export type CategoryId = 
  | 'food' 
  | 'transport' 
  | 'bills' 
  | 'shopping' 
  | 'health' 
  | 'education' 
  | 'entertainment' 
  | 'salary' 
  | 'other';

export interface Category {
  id: CategoryId;
  name: string;
  icon: React.ReactNode;
  color: string;
}

export type AccountId = 'cash' | 'bank' | 'mobile_money';

export interface Account {
  id: AccountId;
  name: string;
  icon: React.ReactNode;
}

export interface Transaction {
  id: string;
  amount: number;
  type: TransactionType;
  categoryId: CategoryId;
  accountId: AccountId;
  date: string;
  note?: string;
}

export interface Budget {
  categoryId: CategoryId;
  limit: number;
}

export interface AppSettings {
  currency: string;
  darkMode: boolean;
  monthlyBudget: number;
}

export const CATEGORIES: Record<CategoryId, Category> = {
  food: { id: 'food', name: 'Food', icon: <Utensils size={18} />, color: 'bg-orange-500' },
  transport: { id: 'transport', name: 'Transport', icon: <Truck size={18} />, color: 'bg-blue-500' },
  bills: { id: 'bills', name: 'Bills', icon: <Smartphone size={18} />, color: 'bg-purple-500' },
  shopping: { id: 'shopping', name: 'Shopping', icon: <ShoppingBag size={18} />, color: 'bg-pink-500' },
  health: { id: 'health', name: 'Health', icon: <PlusCircle size={18} />, color: 'bg-red-500' },
  education: { id: 'education', name: 'Education', icon: <BookOpen size={18} />, color: 'bg-indigo-500' },
  entertainment: { id: 'entertainment', name: 'Entertainment', icon: <Coffee size={18} />, color: 'bg-yellow-500' },
  salary: { id: 'salary', name: 'Salary', icon: <TrendingUp size={18} />, color: 'bg-green-500' },
  other: { id: 'other', name: 'Other', icon: <TrendingDown size={18} />, color: 'bg-slate-400' },
};

export const ACCOUNTS: Record<AccountId, Account> = {
  cash: { id: 'cash', name: 'Cash', icon: <Landmark size={18} /> },
  bank: { id: 'bank', name: 'Bank', icon: <Landmark size={18} /> },
  mobile_money: { id: 'mobile_money', name: 'Mobile Money', icon: <Smartphone size={18} /> },
};

export const CURRENCIES = [
  { code: 'GHS', symbol: 'GH₵' },
  { code: 'USD', symbol: '$' },
  { code: 'EUR', symbol: '€' },
  { code: 'GBP', symbol: '£' },
  { code: 'NGN', symbol: '₦' },
];
