import { useState } from "react";
import { useNavigate } from "react-router";
import { useFinance } from "../context/FinanceContext";
import {
  TrendingUp, TrendingDown, Wallet, AlertTriangle,
  ArrowRight, Plus, Target, Bell
} from "lucide-react";
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Legend
} from "recharts";
import { toast } from "sonner";

const CATEGORY_COLORS: Record<string, string> = {
  Food: "#6366f1", Transport: "#3b82f6", Academic: "#8b5cf6",
  Entertainment: "#f59e0b", Health: "#10b981", Shopping: "#ef4444",
  Utilities: "#06b6d4", Other: "#6b7280",
};

const CATEGORY_ICONS: Record<string, string> = {
  Food: "🍽️", Transport: "🚌", Academic: "📚",
  Entertainment: "🎮", Health: "💊", Shopping: "🛍️",
  Utilities: "⚡", Other: "📦",
};

export default function Dashboard() {
  const {
    transactions, totalIncome, totalExpenses, balance,
    getExpensesByCategory, getMonthlyData, getPrediction, getBudgetAlerts
  } = useFinance();
  const navigate = useNavigate();
  const alerts = getBudgetAlerts();
  const prediction = getPrediction();
  const expByCategory = getExpensesByCategory();
  const monthlyData = getMonthlyData();

  const pieData = Object.entries(expByCategory)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 6);

  const recentTx = transactions.slice(0, 6);

  const summaryCards = [
    {
      label: "Total Balance",
      value: `₹${balance.toLocaleString()}`,
      icon: Wallet,
      color: "bg-indigo-600",
      textColor: "text-white",
      sub: "All time",
      change: null,
    },
    {
      label: "Total Income",
      value: `₹${totalIncome.toLocaleString()}`,
      icon: TrendingUp,
      color: "bg-green-50",
      textColor: "text-gray-800",
      iconColor: "text-green-600",
      cardBorder: "border-green-100",
      sub: "All transactions",
      change: "+12%",
      changeColor: "text-green-600",
    },
    {
      label: "Total Expenses",
      value: `₹${totalExpenses.toLocaleString()}`,
      icon: TrendingDown,
      color: "bg-red-50",
      textColor: "text-gray-800",
      iconColor: "text-red-500",
      cardBorder: "border-red-100",
      sub: "All transactions",
      change: "+5%",
      changeColor: "text-red-500",
    },
    {
      label: "Next Month Est.",
      value: `₹${prediction.toLocaleString()}`,
      icon: AlertTriangle,
      color: "bg-amber-50",
      textColor: "text-gray-800",
      iconColor: "text-amber-500",
      cardBorder: "border-amber-100",
      sub: "Predicted expenses",
      change: null,
    },
  ];

  return (
    <div className="p-4 md:p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-0.5">April 2026 • Student Finance Overview</p>
        </div>
        <button
          onClick={() => navigate("/transactions")}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">Add Transaction</span>
        </button>
      </div>

      {/* Budget alerts */}
      {alerts.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <Bell className="w-4 h-4 text-amber-500" />
            <p className="text-sm font-semibold text-amber-800">Budget Alerts</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {alerts.map(a => (
              <span key={a.category} className="inline-flex items-center gap-1 bg-amber-100 text-amber-800 text-xs px-3 py-1 rounded-full">
                <AlertTriangle className="w-3 h-3" />
                {a.category}: ₹{a.spent} / ₹{a.limit}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {summaryCards.map((card, i) => (
          <div
            key={card.label}
            className={`rounded-2xl p-4 ${i === 0 ? card.color : `bg-white border ${card.cardBorder || "border-gray-100"}`}`}
          >
            <div className="flex items-center justify-between mb-3">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${i === 0 ? "bg-white/20" : "bg-gray-100"}`}>
                <card.icon className={`w-4 h-4 ${i === 0 ? "text-white" : card.iconColor || "text-gray-600"}`} />
              </div>
              {card.change && (
                <span className={`text-xs font-medium ${card.changeColor}`}>{card.change}</span>
              )}
            </div>
            <p className={`text-xs ${i === 0 ? "text-indigo-200" : "text-gray-500"} mb-1`}>{card.label}</p>
            <p className={`text-xl font-bold ${i === 0 ? "text-white" : card.textColor}`}>{card.value}</p>
            <p className={`text-xs mt-1 ${i === 0 ? "text-indigo-200" : "text-gray-400"}`}>{card.sub}</p>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly trend chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-gray-800">Income vs Expenses</h2>
            <span className="text-xs text-gray-400">Monthly trend</span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={monthlyData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="income" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="expenses" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#9ca3af" }} />
              <YAxis tick={{ fontSize: 11, fill: "#9ca3af" }} tickFormatter={v => `₹${v / 1000}k`} />
              <Tooltip formatter={(v: number) => `₹${v.toLocaleString()}`} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Area type="monotone" dataKey="income" name="Income" stroke="#6366f1" strokeWidth={2} fill="url(#income)" />
              <Area type="monotone" dataKey="expenses" name="Expenses" stroke="#ef4444" strokeWidth={2} fill="url(#expenses)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Pie chart */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-gray-800">Expense Breakdown</h2>
          </div>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={40} outerRadius={70} dataKey="value" paddingAngle={3}>
                {pieData.map((entry, i) => (
                  <Cell key={entry.name} fill={CATEGORY_COLORS[entry.name] || "#6b7280"} />
                ))}
              </Pie>
              <Tooltip formatter={(v: number) => `₹${v.toLocaleString()}`} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1.5 mt-2">
            {pieData.slice(0, 4).map(d => (
              <div key={d.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: CATEGORY_COLORS[d.name] || "#6b7280" }} />
                  <span className="text-xs text-gray-600">{CATEGORY_ICONS[d.name] || "📦"} {d.name}</span>
                </div>
                <span className="text-xs font-medium text-gray-800">₹{d.value.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-gray-800">Recent Transactions</h2>
          <button
            onClick={() => navigate("/transactions")}
            className="flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-800 font-medium"
          >
            View all <ArrowRight className="w-3 h-3" />
          </button>
        </div>
        <div className="space-y-2">
          {recentTx.map(tx => (
            <div key={tx.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors">
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center text-base shrink-0"
                style={{ backgroundColor: CATEGORY_COLORS[tx.category] + "20" }}
              >
                {CATEGORY_ICONS[tx.category] || "📦"}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-800 truncate">{tx.description}</p>
                <p className="text-xs text-gray-400">{tx.category} · {new Date(tx.date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</p>
              </div>
              <p className={`text-sm font-semibold shrink-0 ${tx.type === "income" ? "text-green-600" : "text-red-500"}`}>
                {tx.type === "income" ? "+" : "-"}₹{tx.amount.toLocaleString()}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
