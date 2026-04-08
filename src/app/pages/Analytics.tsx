import { useState } from "react";
import { useFinance } from "../context/FinanceContext";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, LineChart, Line, ReferenceLine
} from "recharts";
import { TrendingUp, TrendingDown, Lightbulb, AlertTriangle, CheckCircle, ArrowUpRight } from "lucide-react";

const CATEGORY_COLORS: Record<string, string> = {
  Food: "#6366f1", Transport: "#3b82f6", Academic: "#8b5cf6",
  Entertainment: "#f59e0b", Health: "#10b981", Shopping: "#ef4444",
  Utilities: "#06b6d4", Other: "#6b7280",
  Allowance: "#22c55e", "Part-time": "#f97316", Scholarship: "#a855f7", Salary: "#14b8a6",
};

const CATEGORY_ICONS: Record<string, string> = {
  Food: "🍽️", Transport: "🚌", Academic: "📚", Entertainment: "🎮",
  Health: "💊", Shopping: "🛍️", Utilities: "⚡", Other: "📦",
  Allowance: "💰", "Part-time": "💼", Scholarship: "🎓", Salary: "🏦",
};

type Period = "all" | "3m" | "6m";

export default function Analytics() {
  const { transactions, getExpensesByCategory, getMonthlyData, getPrediction, totalExpenses, totalIncome } = useFinance();
  const [period, setPeriod] = useState<Period>("all");

  const prediction = getPrediction();
  const expByCategory = getExpensesByCategory();
  const monthlyData = getMonthlyData();

  // Filter based on period
  const now = new Date();
  const filteredTx = transactions.filter(t => {
    if (period === "all") return true;
    const d = new Date(t.date);
    const monthsBack = period === "3m" ? 3 : 6;
    const cutoff = new Date(now.getFullYear(), now.getMonth() - monthsBack, 1);
    return d >= cutoff;
  });

  const filteredExpByCategory: Record<string, number> = {};
  filteredTx.filter(t => t.type === "expense").forEach(t => {
    filteredExpByCategory[t.category] = (filteredExpByCategory[t.category] || 0) + t.amount;
  });

  const pieData = Object.entries(filteredExpByCategory)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 7);

  const totalFilteredExpense = pieData.reduce((s, d) => s + d.value, 0);

  // Bar chart data per category
  const barData = Object.entries(filteredExpByCategory)
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);

  // Monthly prediction line - extend with predicted month
  const predMonthlyData = [...monthlyData];
  if (monthlyData.length > 0) {
    const last = monthlyData[monthlyData.length - 1];
    const [month, year] = last.month.split(" ");
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const mIdx = months.indexOf(month);
    const nextIdx = (mIdx + 1) % 12;
    const nextYear = nextIdx === 0 ? parseInt(year) + 1 : parseInt(year);
    predMonthlyData.push({
      month: `${months[nextIdx]} ${nextYear}`,
      income: 0,
      expenses: prediction,
    });
  }

  // Spending insights
  const sortedCats = Object.entries(filteredExpByCategory).sort((a, b) => b[1] - a[1]);
  const topCategory = sortedCats[0];
  const leastCategory = sortedCats[sortedCats.length - 1];
  const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpenses) / totalIncome * 100).toFixed(1) : "0";

  const insights = [
    {
      type: topCategory && (topCategory[1] / totalFilteredExpense) > 0.3 ? "warning" : "info",
      icon: topCategory && (topCategory[1] / totalFilteredExpense) > 0.3 ? AlertTriangle : TrendingUp,
      label: "Highest Spending",
      value: topCategory ? `${CATEGORY_ICONS[topCategory[0]]} ${topCategory[0]}` : "N/A",
      detail: topCategory ? `₹${topCategory[1].toLocaleString()} (${((topCategory[1] / totalFilteredExpense) * 100).toFixed(0)}%)` : "",
      color: topCategory && (topCategory[1] / totalFilteredExpense) > 0.3 ? "bg-amber-50 border-amber-100" : "bg-blue-50 border-blue-100",
      iconColor: topCategory && (topCategory[1] / totalFilteredExpense) > 0.3 ? "text-amber-500" : "text-blue-500",
    },
    {
      type: "good",
      icon: CheckCircle,
      label: "Savings Rate",
      value: `${savingsRate}%`,
      detail: Number(savingsRate) >= 20 ? "Great saving habit!" : "Try to save more",
      color: Number(savingsRate) >= 20 ? "bg-green-50 border-green-100" : "bg-red-50 border-red-100",
      iconColor: Number(savingsRate) >= 20 ? "text-green-500" : "text-red-500",
    },
    {
      type: "prediction",
      icon: ArrowUpRight,
      label: "Next Month Est.",
      value: `₹${prediction.toLocaleString()}`,
      detail: "Predicted expenses",
      color: "bg-purple-50 border-purple-100",
      iconColor: "text-purple-500",
    },
  ];

  // Smart recommendations
  const recommendations: { icon: string; text: string; type: "save" | "warn" | "tip" }[] = [];

  if (topCategory && (topCategory[1] / totalFilteredExpense) > 0.35) {
    recommendations.push({
      icon: "⚠️",
      text: `Your ${topCategory[0]} spending is very high (${((topCategory[1] / totalFilteredExpense) * 100).toFixed(0)}% of total). Try reducing it by 10-15%.`,
      type: "warn",
    });
  }
  if (filteredExpByCategory["Entertainment"] && (filteredExpByCategory["Entertainment"] / totalFilteredExpense) > 0.15) {
    recommendations.push({
      icon: "🎮",
      text: "Entertainment spending exceeds 15% of your expenses. Consider setting a monthly limit.",
      type: "warn",
    });
  }
  if (Number(savingsRate) < 10) {
    recommendations.push({
      icon: "💡",
      text: "Your savings rate is below 10%. Try the 50/30/20 rule: 50% needs, 30% wants, 20% savings.",
      type: "tip",
    });
  }
  if (filteredExpByCategory["Food"] && filteredExpByCategory["Academic"]) {
    const ratio = filteredExpByCategory["Food"] / filteredExpByCategory["Academic"];
    if (ratio > 3) {
      recommendations.push({
        icon: "📚",
        text: `You spend ${ratio.toFixed(1)}x more on Food than Academic. Balance is key for student growth.`,
        type: "tip",
      });
    }
  }
  if (Number(savingsRate) >= 25) {
    recommendations.push({
      icon: "🎉",
      text: `Excellent! You're saving ${savingsRate}% of your income. Keep it up and consider investing surplus funds.`,
      type: "save",
    });
  }
  if (recommendations.length === 0) {
    recommendations.push({
      icon: "✅",
      text: "Your spending looks balanced! Keep tracking regularly to maintain good financial habits.",
      type: "save",
    });
  }

  return (
    <div className="p-4 md:p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Spending Analytics</h1>
          <p className="text-sm text-gray-500 mt-0.5">Understand your financial behavior</p>
        </div>
        {/* Period selector */}
        <div className="flex bg-gray-100 rounded-xl p-1 gap-1">
          {(["all", "3m", "6m"] as Period[]).map(p => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${period === p ? "bg-white shadow text-indigo-600" : "text-gray-500 hover:text-gray-700"}`}
            >
              {p === "all" ? "All Time" : p === "3m" ? "3 Months" : "6 Months"}
            </button>
          ))}
        </div>
      </div>

      {/* Insight cards */}
      <div className="grid grid-cols-3 gap-4">
        {insights.map(({ icon: Icon, label, value, detail, color, iconColor }) => (
          <div key={label} className={`rounded-2xl border p-4 ${color}`}>
            <div className="flex items-center gap-2 mb-2">
              <Icon className={`w-4 h-4 ${iconColor}`} />
              <p className="text-xs text-gray-500">{label}</p>
            </div>
            <p className="text-base font-bold text-gray-900">{value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{detail}</p>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pie chart */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <h2 className="text-sm font-semibold text-gray-800 mb-4">Expense Distribution</h2>
          {pieData.length === 0 ? (
            <div className="text-center py-12 text-gray-400 text-sm">No expense data for this period</div>
          ) : (
            <>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    dataKey="value"
                    paddingAngle={3}
                  >
                    {pieData.map((entry) => (
                      <Cell key={entry.name} fill={CATEGORY_COLORS[entry.name] || "#6b7280"} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v: number) => `₹${v.toLocaleString()}`} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 mt-2">
                {pieData.map(d => (
                  <div key={d.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: CATEGORY_COLORS[d.name] || "#6b7280" }} />
                      <span className="text-xs text-gray-600">{CATEGORY_ICONS[d.name] || "📦"} {d.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-400">{totalFilteredExpense > 0 ? ((d.value / totalFilteredExpense) * 100).toFixed(0) : 0}%</span>
                      <span className="text-xs font-medium text-gray-800">₹{d.value.toLocaleString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Bar chart */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <h2 className="text-sm font-semibold text-gray-800 mb-4">Category Comparison</h2>
          {barData.length === 0 ? (
            <div className="text-center py-12 text-gray-400 text-sm">No data for this period</div>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={barData} layout="vertical" margin={{ top: 0, right: 10, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: "#9ca3af" }} tickFormatter={v => `₹${v / 1000}k`} />
                <YAxis type="category" dataKey="category" tick={{ fontSize: 11, fill: "#6b7280" }} width={80} />
                <Tooltip formatter={(v: number) => `₹${v.toLocaleString()}`} />
                <Bar dataKey="amount" radius={[0, 6, 6, 0]}>
                  {barData.map((entry) => (
                    <Cell key={entry.category} fill={CATEGORY_COLORS[entry.category] || "#6366f1"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Monthly trend + prediction */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-gray-800">Monthly Trend & Prediction</h2>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-indigo-500" />
            <span className="text-xs text-gray-500">Income</span>
            <div className="w-3 h-3 rounded-full bg-red-400" />
            <span className="text-xs text-gray-500">Expenses</span>
            <div className="w-3 h-3 rounded-full bg-purple-400" />
            <span className="text-xs text-gray-500">Predicted</span>
          </div>
        </div>
        {predMonthlyData.length === 0 ? (
          <div className="text-center py-12 text-gray-400 text-sm">No monthly data available</div>
        ) : (
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={predMonthlyData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#9ca3af" }} />
              <YAxis tick={{ fontSize: 11, fill: "#9ca3af" }} tickFormatter={v => `₹${v / 1000}k`} />
              <Tooltip formatter={(v: number) => `₹${v.toLocaleString()}`} />
              <ReferenceLine
                x={predMonthlyData[predMonthlyData.length - 1]?.month}
                stroke="#a855f7"
                strokeDasharray="5 5"
                label={{ value: "Predicted", position: "top", fontSize: 10, fill: "#a855f7" }}
              />
              <Line type="monotone" dataKey="income" name="Income" stroke="#6366f1" strokeWidth={2} dot={{ r: 4 }} />
              <Line type="monotone" dataKey="expenses" name="Expenses" stroke="#ef4444" strokeWidth={2} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        )}
        <div className="mt-3 p-3 bg-purple-50 rounded-xl">
          <p className="text-xs text-purple-700">
            <span className="font-semibold">📊 Prediction:</span> Based on your spending history, estimated expenses for next month are <span className="font-semibold">₹{prediction.toLocaleString()}</span>. Plan accordingly!
          </p>
        </div>
      </div>

      {/* Smart Insights & Recommendations */}
      <div className="bg-gradient-to-br from-indigo-50 to-purple-50 border border-indigo-100 rounded-2xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <Lightbulb className="w-5 h-5 text-indigo-500" />
          <h2 className="text-sm font-semibold text-indigo-800">AI-Powered Spending Insights</h2>
        </div>
        <div className="space-y-3">
          {recommendations.map((r, i) => (
            <div
              key={i}
              className={`flex items-start gap-3 bg-white rounded-xl px-4 py-3 border ${r.type === "warn" ? "border-amber-100" : r.type === "save" ? "border-green-100" : "border-blue-100"}`}
            >
              <span className="text-lg shrink-0 mt-0.5">{r.icon}</span>
              <p className="text-sm text-gray-700 leading-relaxed">{r.text}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Spending behavior breakdown */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5">
        <h2 className="text-sm font-semibold text-gray-800 mb-4">Behavior Analysis</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: "Total Transactions", value: filteredTx.length, icon: "📋", color: "bg-blue-50 text-blue-700" },
            { label: "Avg. per Transaction", value: `₹${filteredTx.filter(t => t.type === "expense").length > 0 ? Math.round(filteredTx.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0) / filteredTx.filter(t => t.type === "expense").length).toLocaleString() : 0}`, icon: "📊", color: "bg-purple-50 text-purple-700" },
            { label: "Expense Categories", value: Object.keys(filteredExpByCategory).length, icon: "🏷️", color: "bg-amber-50 text-amber-700" },
            { label: "Income vs Expense", value: `${totalIncome > 0 ? ((totalExpenses / totalIncome) * 100).toFixed(0) : 0}%`, icon: "⚖️", color: "bg-green-50 text-green-700" },
          ].map(card => (
            <div key={card.label} className={`rounded-xl p-4 ${card.color.split(" ")[0]}`}>
              <div className="text-2xl mb-2">{card.icon}</div>
              <p className={`text-lg font-bold ${card.color.split(" ")[1]}`}>{card.value}</p>
              <p className="text-xs text-gray-500 mt-0.5">{card.label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
