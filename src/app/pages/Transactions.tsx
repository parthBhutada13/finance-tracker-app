import { useState } from "react";
import { useFinance, Transaction, Category, TransactionType } from "../context/FinanceContext";
import { Plus, Search, Edit2, Trash2, X, Check, Filter } from "lucide-react";
import { toast } from "sonner";

const CATEGORIES_EXPENSE: Category[] = ["Food", "Transport", "Academic", "Entertainment", "Health", "Shopping", "Utilities", "Other"];
const CATEGORIES_INCOME: Category[] = ["Allowance", "Part-time", "Scholarship", "Salary", "Other"];

const CATEGORY_ICONS: Record<string, string> = {
  Food: "🍽️", Transport: "🚌", Academic: "📚", Entertainment: "🎮",
  Health: "💊", Shopping: "🛍️", Utilities: "⚡", Other: "📦",
  Allowance: "💰", "Part-time": "💼", Scholarship: "🎓", Salary: "🏦",
};

const CATEGORY_COLORS: Record<string, string> = {
  Food: "#6366f1", Transport: "#3b82f6", Academic: "#8b5cf6",
  Entertainment: "#f59e0b", Health: "#10b981", Shopping: "#ef4444",
  Utilities: "#06b6d4", Allowance: "#22c55e", "Part-time": "#f97316",
  Scholarship: "#a855f7", Salary: "#14b8a6", Other: "#6b7280",
};

interface FormState {
  type: TransactionType;
  amount: string;
  category: Category;
  description: string;
  date: string;
}

const defaultForm: FormState = {
  type: "expense",
  amount: "",
  category: "Food",
  description: "",
  date: new Date().toISOString().split("T")[0],
};

export default function Transactions() {
  const { transactions, addTransaction, updateTransaction, deleteTransaction } = useFinance();
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(defaultForm);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState<"all" | "income" | "expense">("all");
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const availableCategories = form.type === "income" ? CATEGORIES_INCOME : CATEGORIES_EXPENSE;

  const filtered = transactions.filter(t => {
    const matchSearch = t.description.toLowerCase().includes(search.toLowerCase()) ||
      t.category.toLowerCase().includes(search.toLowerCase());
    const matchType = filterType === "all" || t.type === filterType;
    const matchCat = filterCategory === "all" || t.category === filterCategory;
    return matchSearch && matchType && matchCat;
  });

  const openAdd = () => {
    setEditId(null);
    setForm(defaultForm);
    setShowForm(true);
  };

  const openEdit = (tx: Transaction) => {
    setEditId(tx.id);
    setForm({ type: tx.type, amount: String(tx.amount), category: tx.category, description: tx.description, date: tx.date });
    setShowForm(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.amount || isNaN(Number(form.amount)) || Number(form.amount) <= 0) {
      toast.error("Please enter a valid amount");
      return;
    }
    if (!form.description.trim()) {
      toast.error("Please enter a description");
      return;
    }
    const data = { type: form.type, amount: Number(form.amount), category: form.category, description: form.description, date: form.date };
    if (editId) {
      updateTransaction({ ...data, id: editId });
      toast.success("Transaction updated!");
    } else {
      addTransaction(data);
      toast.success(form.type === "income" ? "Income added!" : "Expense recorded!");
    }
    setShowForm(false);
    setEditId(null);
    setForm(defaultForm);
  };

  const handleDelete = (id: string) => {
    deleteTransaction(id);
    setDeleteConfirm(null);
    toast.success("Transaction deleted");
  };

  const allCats = [...new Set(transactions.map(t => t.category))];

  return (
    <div className="p-4 md:p-6 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Transactions</h1>
          <p className="text-sm text-gray-500 mt-0.5">{filtered.length} records found</p>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add</span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search transactions..."
            className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <div className="flex gap-2">
          <select
            value={filterType}
            onChange={e => setFilterType(e.target.value as any)}
            className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
          >
            <option value="all">All Types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
          <select
            value={filterCategory}
            onChange={e => setFilterCategory(e.target.value)}
            className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
          >
            <option value="all">All Categories</option>
            {allCats.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>

      {/* Type summary */}
      <div className="grid grid-cols-3 gap-3">
        {(["all", "income", "expense"] as const).map(type => (
          <button
            key={type}
            onClick={() => setFilterType(type)}
            className={`rounded-xl p-3 border text-center transition-all ${filterType === type
              ? type === "all" ? "bg-indigo-600 border-indigo-600 text-white"
                : type === "income" ? "bg-green-500 border-green-500 text-white"
                  : "bg-red-500 border-red-500 text-white"
              : "bg-white border-gray-100 text-gray-600 hover:border-gray-200"
              }`}
          >
            <p className="text-xs capitalize opacity-80">{type}</p>
            <p className="text-sm font-semibold mt-0.5">
              {type === "all"
                ? transactions.length
                : transactions.filter(t => t.type === type).length
              }
            </p>
          </button>
        ))}
      </div>

      {/* Transaction list */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <p className="text-4xl mb-3">📭</p>
            <p className="text-sm">No transactions found</p>
            <button onClick={openAdd} className="mt-3 text-indigo-600 text-sm font-medium hover:underline">Add your first transaction</button>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {filtered.map(tx => (
              <div key={tx.id} className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors group">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0"
                  style={{ backgroundColor: (CATEGORY_COLORS[tx.category] || "#6b7280") + "20" }}
                >
                  {CATEGORY_ICONS[tx.category] || "📦"}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800 truncate">{tx.description}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span
                      className="text-xs px-2 py-0.5 rounded-full font-medium"
                      style={{ backgroundColor: (CATEGORY_COLORS[tx.category] || "#6b7280") + "20", color: CATEGORY_COLORS[tx.category] || "#6b7280" }}
                    >
                      {tx.category}
                    </span>
                    <span className="text-xs text-gray-400">
                      {new Date(tx.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    </span>
                  </div>
                </div>
                <p className={`text-sm font-semibold shrink-0 ${tx.type === "income" ? "text-green-600" : "text-red-500"}`}>
                  {tx.type === "income" ? "+" : "-"}₹{tx.amount.toLocaleString()}
                </p>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => openEdit(tx)}
                    className="p-1.5 rounded-lg hover:bg-indigo-50 text-gray-400 hover:text-indigo-600 transition-colors"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  {deleteConfirm === tx.id ? (
                    <>
                      <button onClick={() => handleDelete(tx.id)} className="p-1.5 rounded-lg bg-red-50 text-red-500">
                        <Check className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => setDeleteConfirm(null)} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400">
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => setDeleteConfirm(tx.id)}
                      className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-end sm:items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h2 className="text-base font-semibold text-gray-900">
                {editId ? "Edit Transaction" : "Add Transaction"}
              </h2>
              <button onClick={() => setShowForm(false)} className="p-2 rounded-xl hover:bg-gray-100">
                <X className="w-4 h-4 text-gray-500" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {/* Type toggle */}
              <div className="flex bg-gray-100 rounded-xl p-1">
                {(["expense", "income"] as TransactionType[]).map(t => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => {
                      setForm(f => ({
                        ...f, type: t,
                        category: t === "income" ? "Allowance" : "Food"
                      }));
                    }}
                    className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${form.type === t
                      ? t === "income" ? "bg-green-500 text-white shadow" : "bg-red-500 text-white shadow"
                      : "text-gray-500"
                      }`}
                  >
                    {t === "income" ? "💰 Income" : "💸 Expense"}
                  </button>
                ))}
              </div>

              {/* Amount */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Amount (₹)</label>
                <input
                  type="number"
                  placeholder="0.00"
                  value={form.amount}
                  onChange={e => setForm({ ...form, amount: e.target.value })}
                  min="1"
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* Category */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <select
                  value={form.category}
                  onChange={e => setForm({ ...form, category: e.target.value as Category })}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                >
                  {availableCategories.map(c => (
                    <option key={c} value={c}>{CATEGORY_ICONS[c]} {c}</option>
                  ))}
                </select>
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <input
                  type="text"
                  placeholder="e.g. Canteen lunch"
                  value={form.description}
                  onChange={e => setForm({ ...form, description: e.target.value })}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* Date */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                <input
                  type="date"
                  value={form.date}
                  onChange={e => setForm({ ...form, date: e.target.value })}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="flex-1 border border-gray-200 text-gray-700 py-2.5 rounded-xl text-sm font-medium hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 rounded-xl text-sm font-semibold transition-colors"
                >
                  {editId ? "Save Changes" : "Add"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
