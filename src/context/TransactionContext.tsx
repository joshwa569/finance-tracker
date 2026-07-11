import React, { createContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  amount: number;
  category: string;
  type: TransactionType;
  date: string;
  description?: string;
}

interface TransactionContextType {
  transactions: Transaction[];
  addTransaction: (t: Omit<Transaction, 'id'>) => void;
  deleteTransaction: (id: string) => void;
  loading: boolean;
  initialBalance: number;
  setInitialBalance: (val: number) => void;
  budget: number;
  setBudget: (val: number) => void;
}

export const TransactionContext = createContext<TransactionContextType>({
  transactions: [],
  addTransaction: () => {},
  deleteTransaction: () => {},
  loading: true,
  initialBalance: 0,
  setInitialBalance: () => {},
  budget: 0,
  setBudget: () => {},
});

export const TransactionProvider = ({ children }: { children: ReactNode }) => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [initialBalance, setInitialBalanceState] = useState<number>(0);
  const [budget, setBudgetState] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const storedTx = await AsyncStorage.getItem('@transactions');
      if (storedTx) setTransactions(JSON.parse(storedTx));

      const storedBalance = await AsyncStorage.getItem('@initialBalance');
      if (storedBalance) setInitialBalanceState(parseFloat(storedBalance));

      const storedBudget = await AsyncStorage.getItem('@budget');
      if (storedBudget) setBudgetState(parseFloat(storedBudget));
    } catch (e) {
      console.error('Failed to load data', e);
    } finally {
      setLoading(false);
    }
  };

  const saveTransactions = async (newTransactions: Transaction[]) => {
    try {
      await AsyncStorage.setItem('@transactions', JSON.stringify(newTransactions));
    } catch (e) {
      console.error('Failed to save transactions', e);
    }
  };

  const addTransaction = (t: Omit<Transaction, 'id'>) => {
    const newTx: Transaction = { ...t, id: Date.now().toString() };
    const updated = [newTx, ...transactions];
    setTransactions(updated);
    saveTransactions(updated);
  };

  const deleteTransaction = (id: string) => {
    const updated = transactions.filter(t => t.id !== id);
    setTransactions(updated);
    saveTransactions(updated);
  };

  const setInitialBalance = async (val: number) => {
    setInitialBalanceState(val);
    await AsyncStorage.setItem('@initialBalance', val.toString());
  };

  const setBudget = async (val: number) => {
    setBudgetState(val);
    await AsyncStorage.setItem('@budget', val.toString());
  };

  return (
    <TransactionContext.Provider value={{ 
      transactions, addTransaction, deleteTransaction, loading,
      initialBalance, setInitialBalance, budget, setBudget
    }}>
      {children}
    </TransactionContext.Provider>
  );
};
