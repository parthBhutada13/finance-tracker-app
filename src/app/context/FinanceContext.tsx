import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";

export type TransactionType = "income" | "expense";

export type Category =
  | "Food"
  | "Transport"
  | "Academic"
  | "Entertainment"
  | "Health"
  | "Shopping"
  | "Utilities"
  | "Salary"
  | "Allowance"
  | "Part-time"
  | "Scholarship"
  | "Other";

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  category: Category;
  description: string;
  date: string; // ISO string
}

export interface Budget {
  category: Category;
  limit: number;
}

export interface SavingsGoal {
  id: string;
  name: string;
  target: number;
  current: number;
  deadline: string;
  icon: string;
}

interface FinanceContextType {
  transactions: Transaction[];
  budgets: Budget[];
  goals: SavingsGoal[];
  addTransaction: (t: Omit<Transaction, "id">) => void;
  updateTransaction: (t: Transaction) => void;
  deleteTransaction: (id: string) => void;
  setBudgetLimit: (category: Category, limit: number) => void;
  addGoal: (g: Omit<SavingsGoal, "id">) => void;
  updateGoal: (g: SavingsGoal) => void;
  deleteGoal: (id: string) => void;
  totalIncome: number;
  totalExpenses: number;
  balance: number;
  getExpensesByCategory: () => Record<string, number>;
  getMonthlyData: () => { month: string; income: number; expenses: number }[];
  getPrediction: () => number;
  getCategorySpent: (category: Category) => number;
  getBudgetAlerts: () => { category: Category; spent: number; limit: number }[];
}

const FinanceContext = createContext<FinanceContextType | undefined>(undefined);

const INITIAL_TRANSACTIONS: Transaction[] = [
  { id: "1", type: "income", amount: 8000, category: "Allowance", description: "Monthly allowance from parents", date: "2026-03-01" },
  { id: "2", type: "income", amount: 3500, category: "Part-time", description: "Tutoring income", date: "2026-03-10" },
  { id: "3", type: "expense", amount: 1200, category: "Food", description: "Canteen meals & groceries", date: "2026-03-05" },
  { id: "4", type: "expense", amount: 400, category: "Transport", description: "Bus pass & auto rides", date: "2026-03-06" },
  { id: "5", type: "expense", amount: 650, category: "Academic", description: "Textbooks and stationery", date: "2026-03-07" },
  { id: "6", type: "expense", amount: 500, category: "Entertainment", description: "Netflix & weekend outing", date: "2026-03-12" },
  { id: "7", type: "expense", amount: 300, category: "Health", description: "Pharmacy and gym", date: "2026-03-14" },
  { id: "8", type: "expense", amount: 750, category: "Shopping", description: "Clothes & accessories", date: "2026-03-16" },
  { id: "9", type: "income", amount: 7500, category: "Allowance", description: "April allowance", date: "2026-04-01" },
  { id: "10", type: "expense", amount: 980, category: "Food", description: "Dining out & delivery", date: "2026-04-03" },
  { id: "11", type: "expense", amount: 350, category: "Transport", description: "Uber rides", date: "2026-04-04" },
  { id: "12", type: "expense", amount: 800, category: "Academic", description: "Online course fees", date: "2026-04-05" },
  { id: "13", type: "expense", amount: 420, category: "Entertainment", description: "Movie tickets & OTT", date: "2026-04-08" },
  { id: "14", type: "income", amount: 3000, category: "Part-time", description: "Freelance design work", date: "2026-04-10" },
  { id: "15", type: "expense", amount: 200, category: "Utilities", description: "Mobile recharge", date: "2026-04-11" },
];

const INITIAL_BUDGETS: Budget[] = [
  { category: "Food", limit: 1500 },
  { category: "Transport", limit: 600 },
  { category: "Academic", limit: 1000 },
  { category: "Entertainment", limit: 500 },
  { category: "Health", limit: 400 },
  { category: "Shopping", limit: 800 },
  { category: "Utilities", limit: 300 },
];

const INITIAL_GOALS: SavingsGoal[] = [
  { id: "g1", name: "New Laptop", target: 50000, current: 15000, deadline: "2026-12-31", icon: "💻" },
  { id: "g2", name: "Vacation Trip", target: 20000, current: 8500, deadline: "2026-09-30", icon: "✈️" },
  { id: "g3", name: "Emergency Fund", target: 30000, current: 12000, deadline: "2027-03-31", icon: "🏦" },
];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function FinanceProvider({ children }: { children: ReactNode }) {
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const stored = localStorage.getItem("pft_transactions");
    return stored ? JSON.parse(stored) : INITIAL_TRANSACTIONS;
  });
  const [budgets, setBudgets] = useState<Budget[]>(() => {
    const stored = localStorage.getItem("pft_budgets");
    return stored ? JSON.parse(stored) : INITIAL_BUDGETS;
  });
  const [goals, setGoals] = useState<SavingsGoal[]>(() => {
    const stored = localStorage.getItem("pft_goals");
    return stored ? JSON.parse(stored) : INITIAL_GOALS;
  });

  useEffect(() => { localStorage.setItem("pft_transactions", JSON.stringify(transactions)); }, [transactions]);
  useEffect(() => { localStorage.setItem("pft_budgets", JSON.stringify(budgets)); }, [budgets]);
  useEffect(() => { localStorage.setItem("pft_goals", JSON.stringify(goals)); }, [goals]);

  const addTransaction = (t: Omit<Transaction, "id">) => {
    const newT: Transaction = { ...t, id: Date.now().toString() };
    setTransactions(prev => [newT, ...prev]);
  };
  const updateTransaction = (t: Transaction) => {
    setTransactions(prev => prev.map(x => x.id === t.id ? t : x));
  };
  const deleteTransaction = (id: string) => {
    setTransactions(prev => prev.filter(x => x.id !== id));
  };

  const setBudgetLimit = (category: Category, limit: number) => {
    setBudgets(prev => {
      const exists = prev.find(b => b.category === category);
      if (exists) return prev.map(b => b.category === category ? { ...b, limit } : b);
      return [...prev, { category, limit }];
    });
  };

  const addGoal = (g: Omit<SavingsGoal, "id">) => {
    setGoals(prev => [...prev, { ...g, id: Date.now().toString() }]);
  };
  const updateGoal = (g: SavingsGoal) => {
    setGoals(prev => prev.map(x => x.id === g.id ? g : x));
  };
  const deleteGoal = (id: string) => {
    setGoals(prev => prev.filter(x => x.id !== id));
  };

  const totalIncome = transactions.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0);
  const totalExpenses = transactions.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0);
  const balance = totalIncome - totalExpenses;

  const getExpensesByCategory = () => {
    const map: Record<string, number> = {};
    transactions.filter(t => t.type === "expense").forEach(t => {
      map[t.category] = (map[t.category] || 0) + t.amount;
    });
    return map;
  };

  const getMonthlyData = () => {
    const map: Record<string, { income: number; expenses: number }> = {};
    transactions.forEach(t => {
      const d = new Date(t.date);
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      if (!map[key]) map[key] = { income: 0, expenses: 0 };
      if (t.type === "income") map[key].income += t.amount;
      else map[key].expenses += t.amount;
    });
    return Object.entries(map)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, val]) => {
        const [year, month] = key.split("-").map(Number);
        return { month: `${MONTHS[month]} ${year}`, ...val };
      });
  };

  const getPrediction = () => {
    const monthly = getMonthlyData();
    if (monthly.length === 0) return 0;
    const avg = monthly.reduce((s, m) => s + m.expenses, 0) / monthly.length;
    // Simple linear trend: if last month > avg, slight upward correction
    const last = monthly[monthly.length - 1]?.expenses || avg;
    return Math.round((avg * 0.6 + last * 0.4) * 1.05);
  };

  const getCategorySpent = (category: Category) => {
    // Current month
    const now = new Date();
    return transactions
      .filter(t => t.type === "expense" && t.category === category)
      .filter(t => {
        const d = new Date(t.date);
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      })
      .reduce((s, t) => s + t.amount, 0);
  };

  const getBudgetAlerts = () => {
    return budgets
      .map(b => ({ category: b.category, spent: getCategorySpent(b.category), limit: b.limit }))
      .filter(b => b.spent >= b.limit * 0.8);
  };

  return (
    <FinanceContext.Provider value={{
      transactions, budgets, goals,
      addTransaction, updateTransaction, deleteTransaction,
      setBudgetLimit, addGoal, updateGoal, deleteGoal,
      totalIncome, totalExpenses, balance,
      getExpensesByCategory, getMonthlyData, getPrediction,
      getCategorySpent, getBudgetAlerts,
    }}>
      {children}
    </FinanceContext.Provider>
  );
}

export function useFinance() {
  const ctx = useContext(FinanceContext);
  if (!ctx) throw new Error("useFinance must be used inside FinanceProvider");
  return ctx;
}
