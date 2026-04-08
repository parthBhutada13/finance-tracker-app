import { useState } from "react";
import { useFinance, Category } from "../context/FinanceContext";
import { Edit2, Check, X, TrendingDown, AlertTriangle, CheckCircle, Lightbulb } from "lucide-react";
import { toast } from "sonner";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, Legend
} from "recharts";

const CATEGORY_ICONS: Record<string, string> = {
  Food: "🍽️", Transport: "🚌", Academic: "📚", Entertainment: "🎮",
  Health: "💊", Shopping: "🛍️", Utilities: "⚡", Other: "📦",
};

const EXPENSE_CATEGORIES: Category[] = ["Food", "Transport", "Academic", "Entertainment", "Health", "Shopping", "Utilities"];

export default function Budget() {
  const { budgets, setBudgetLimit, getCategorySpent, getExpensesByCategory } = useFinance();
  const [editCat, setEditCat] = useState<Category | null>(null);
  const [editVal, setEditVal] = useState("");

  const expByCategory = getExpensesByCategory();

  const budgetData = EXPENSE_CATEGORIES.map(cat => {
    const budget = budgets.find(b => b.category === cat);
    const limit = budget?.limit || 0;
    const spent = getCategorySpent(cat);
    const pct = limit > 0 ? Math.min((spent / limit) * 100, 100) : 0;
    const status = pct >= 100 ? "over" : pct >= 80 ? "warning" : "ok";
    return { cat, limit, spent, pct, status };
  });

  const totalBudget = budgetData.reduce((s, b) => s + b.limit, 0);
  const totalSpent = budgetData.reduce((s, b) => s + b.spent, 0);
  const overBudget = budgetData.filter(b => b.status === "over").length;

  const handleSave = (cat: Category) => {
    const val = Number(editVal);
    if (isNaN(val) || val <= 0) { toast.error("Enter a valid limit"); return; }
    setBudgetLimit(cat, val);
    setEditCat(null);
    toast.success(`Budget for ${cat} updated to ₹${val.toLocaleString()}`);
  };

  // Smart recommendations based on spending
  const recommendations = budgetData
    .filter(b => b.spent > 0 && b.limit > 0)
    .map(b => {
      const allTimeSpent = expByCategory[b.cat] || 0;
      const suggested = Math.ceil(allTimeSpent * 1.1 / 100) * 100;
      return { ...b, suggested };
    })
    .filter(b => Math.abs(b.suggested - b.limit) > 100);

  const chartData = budgetData.map(b => ({
    category: b.cat,
    Budget: b.limit,
    Spent: b.spent,
  }));

  const getBarColor = (status: string) => {
    if (status === "over") return "#ef4444";
    if (status === "warning") return "#f59e0b";
    return "#6366f1";
  };

  return (
    <div className="p-4 md:p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-gray-900">Budget Planner</h1>
        <p className="text-sm text-gray-500 mt-0.5">Set & track your monthly spending limits</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-indigo-600 rounded-2xl p-4 text-white">
          <p className="text-xs text-indigo-200 mb-1">Total Budget</p>
          <p className="text-xl font-bold">₹{totalBudget.toLocaleString()}</p>
          <p className="text-xs text-indigo-200 mt-1">This month</p>
        </div>
        <div className={`rounded-2xl p-4 border ${totalSpent > totalBudget ? "bg-red-50 border-red-100" : "bg-white border-gray-100"}`}>
          <p className="text-xs text-gray-500 mb-1">Total Spent</p>
          <p className={`text-xl font-bold ${totalSpent > totalBudget ? "text-red-600" : "text-gray-800"}`}>
            ₹{totalSpent.toLocaleString()}
          </p>
          <p className="text-xs text-gray-400 mt-1">
            {totalBudget > 0 ? `${Math.round((totalSpent / totalBudget) * 100)}% of budget` : "No limit set"}
          </p>
        </div>
        <div className={`rounded-2xl p-4 border ${overBudget > 0 ? "bg-amber-50 border-amber-100" : "bg-green-50 border-green-100"}`}>
          <p className="text-xs text-gray-500 mb-1">Over Budget</p>
          <p className={`text-xl font-bold ${overBudget > 0 ? "text-amber-600" : "text-green-600"}`}>{overBudget}</p>
          <p className="text-xs text-gray-400 mt-1">{overBudget === 0 ? "All within limits!" : "categories"}</p>
        </div>
      </div>

      {/* Bar chart comparison */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5">
        <h2 className="text-sm font-semibold text-gray-800 mb-4">Budget vs Actual Spending</h2>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="category" tick={{ fontSize: 11, fill: "#9ca3af" }} />
            <YAxis tick={{ fontSize: 11, fill: "#9ca3af" }} tickFormatter={v => `₹${v / 1000}k`} />
            <Tooltip formatter={(v: number) => `₹${v.toLocaleString()}`} />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Bar dataKey="Budget" fill="#e0e7ff" radius={[4, 4, 0, 0]} />
            <Bar dataKey="Spent" radius={[4, 4, 0, 0]}>
              {chartData.map((entry, i) => {
                const d = budgetData[i];
                return <Cell key={i} fill={getBarColor(d?.status || "ok")} />;
              })}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Category budget cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {budgetData.map(({ cat, limit, spent, pct, status }) => (
          <div key={cat} className={`bg-white rounded-2xl border p-4 ${status === "over" ? "border-red-200" : status === "warning" ? "border-amber-200" : "border-gray-100"}`}>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-lg">
                {CATEGORY_ICONS[cat] || "📦"}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold text-gray-800">{cat}</p>
                  {status === "over" && <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full flex items-center gap-1"><AlertTriangle className="w-3 h-3" />Over</span>}
                  {status === "warning" && <span className="text-xs bg-amber-100 text-amber-600 px-2 py-0.5 rounded-full">Near limit</span>}
                  {status === "ok" && spent > 0 && <span className="text-xs bg-green-100 text-green-600 px-2 py-0.5 rounded-full flex items-center gap-1"><CheckCircle className="w-3 h-3" />On track</span>}
                </div>
                <p className="text-xs text-gray-400 mt-0.5">
                  ₹{spent.toLocaleString()} / {limit > 0 ? `₹${limit.toLocaleString()}` : "No limit"}
                </p>
              </div>
              {/* Edit */}
              {editCat === cat ? (
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    value={editVal}
                    onChange={e => setEditVal(e.target.value)}
                    className="w-20 border border-gray-200 rounded-lg px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    autoFocus
                    onKeyDown={e => e.key === "Enter" && handleSave(cat)}
                  />
                  <button onClick={() => handleSave(cat)} className="p-1.5 bg-indigo-600 text-white rounded-lg">
                    <Check className="w-3 h-3" />
                  </button>
                  <button onClick={() => setEditCat(null)} className="p-1.5 bg-gray-100 rounded-lg">
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => { setEditCat(cat); setEditVal(String(limit)); }}
                  className="p-2 rounded-lg hover:bg-indigo-50 text-gray-400 hover:text-indigo-600 transition-colors"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Progress bar */}
            <div className="w-full bg-gray-100 rounded-full h-2 mb-1">
              <div
                className={`h-2 rounded-full transition-all duration-500 ${status === "over" ? "bg-red-500" : status === "warning" ? "bg-amber-400" : "bg-indigo-500"}`}
                style={{ width: `${pct}%` }}
              />
            </div>
            <div className="flex justify-between">
              <p className="text-xs text-gray-400">{pct.toFixed(0)}% used</p>
              <p className="text-xs text-gray-400">
                {limit > 0 ? (limit - spent > 0 ? `₹${(limit - spent).toLocaleString()} left` : `₹${(spent - limit).toLocaleString()} over`) : "Set a limit"}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Smart recommendations */}
      {recommendations.length > 0 && (
        <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <Lightbulb className="w-5 h-5 text-indigo-500" />
            <h2 className="text-sm font-semibold text-indigo-800">Smart Budget Recommendations</h2>
          </div>
          <div className="space-y-3">
            {recommendations.slice(0, 3).map(r => (
              <div key={r.cat} className="bg-white rounded-xl px-4 py-3 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-800">{CATEGORY_ICONS[r.cat]} {r.cat}</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Based on your spending pattern, suggest ₹{r.suggested.toLocaleString()}/mo
                  </p>
                </div>
                <button
                  onClick={() => { setBudgetLimit(r.cat, r.suggested); toast.success(`Budget updated to ₹${r.suggested.toLocaleString()}`); }}
                  className="text-xs bg-indigo-600 text-white px-3 py-1.5 rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  Apply
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
