import { useState } from "react";
import { useFinance, SavingsGoal } from "../context/FinanceContext";
import { Plus, Edit2, Trash2, X, Check, Target, TrendingUp, Calendar, Trophy } from "lucide-react";
import { toast } from "sonner";

const GOAL_ICONS = ["💻", "✈️", "🏦", "📱", "🎓", "🏠", "🚗", "💰", "🏋️", "🎮", "📚", "🎸"];

interface FormState {
  name: string;
  target: string;
  current: string;
  deadline: string;
  icon: string;
}

const defaultForm: FormState = {
  name: "",
  target: "",
  current: "0",
  deadline: "",
  icon: "💰",
};

export default function Goals() {
  const { goals, addGoal, updateGoal, deleteGoal, balance } = useFinance();
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(defaultForm);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [addFundsId, setAddFundsId] = useState<string | null>(null);
  const [addAmount, setAddAmount] = useState("");

  const totalTargeted = goals.reduce((s, g) => s + g.target, 0);
  const totalSaved = goals.reduce((s, g) => s + g.current, 0);
  const completed = goals.filter(g => g.current >= g.target).length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) { toast.error("Please enter a goal name"); return; }
    if (!form.target || isNaN(Number(form.target)) || Number(form.target) <= 0) {
      toast.error("Please enter a valid target amount"); return;
    }
    if (!form.deadline) { toast.error("Please select a deadline"); return; }

    const data = {
      name: form.name.trim(),
      target: Number(form.target),
      current: Number(form.current) || 0,
      deadline: form.deadline,
      icon: form.icon,
    };

    if (editId) {
      updateGoal({ ...data, id: editId });
      toast.success("Goal updated!");
    } else {
      addGoal(data);
      toast.success("Savings goal created!");
    }
    setShowForm(false);
    setEditId(null);
    setForm(defaultForm);
  };

  const openEdit = (g: SavingsGoal) => {
    setEditId(g.id);
    setForm({
      name: g.name,
      target: String(g.target),
      current: String(g.current),
      deadline: g.deadline,
      icon: g.icon,
    });
    setShowForm(true);
  };

  const handleAddFunds = (g: SavingsGoal) => {
    const amt = Number(addAmount);
    if (isNaN(amt) || amt <= 0) { toast.error("Enter a valid amount"); return; }
    updateGoal({ ...g, current: Math.min(g.current + amt, g.target) });
    toast.success(`₹${amt.toLocaleString()} added to "${g.name}"!`);
    setAddFundsId(null);
    setAddAmount("");
  };

  const getDaysLeft = (deadline: string) => {
    const now = new Date();
    const end = new Date(deadline);
    const diff = Math.ceil((end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return diff;
  };

  return (
    <div className="p-4 md:p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Savings Goals</h1>
          <p className="text-sm text-gray-500 mt-0.5">Track your financial milestones</p>
        </div>
        <button
          onClick={() => { setEditId(null); setForm(defaultForm); setShowForm(true); }}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">New Goal</span>
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-indigo-600 rounded-2xl p-4 text-white">
          <p className="text-xs text-indigo-200 mb-1">Total Targeted</p>
          <p className="text-xl font-bold">₹{totalTargeted.toLocaleString()}</p>
          <p className="text-xs text-indigo-200 mt-1">{goals.length} goals</p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-4">
          <p className="text-xs text-gray-500 mb-1">Total Saved</p>
          <p className="text-xl font-bold text-green-600">₹{totalSaved.toLocaleString()}</p>
          <p className="text-xs text-gray-400 mt-1">
            {totalTargeted > 0 ? `${Math.round((totalSaved / totalTargeted) * 100)}% of total` : "0%"}
          </p>
        </div>
        <div className={`rounded-2xl border p-4 ${completed > 0 ? "bg-green-50 border-green-100" : "bg-white border-gray-100"}`}>
          <p className="text-xs text-gray-500 mb-1">Completed</p>
          <p className={`text-xl font-bold ${completed > 0 ? "text-green-600" : "text-gray-800"}`}>{completed}</p>
          <p className="text-xs text-gray-400 mt-1">of {goals.length} goals</p>
        </div>
      </div>

      {/* Goals list */}
      {goals.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-16 text-center">
          <Target className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500 text-sm">No savings goals yet</p>
          <button
            onClick={() => { setForm(defaultForm); setShowForm(true); }}
            className="mt-3 text-indigo-600 text-sm font-medium hover:underline"
          >
            Create your first goal
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {goals.map(goal => {
            const pct = Math.min((goal.current / goal.target) * 100, 100);
            const daysLeft = getDaysLeft(goal.deadline);
            const isCompleted = goal.current >= goal.target;
            const remaining = goal.target - goal.current;

            return (
              <div key={goal.id} className={`bg-white rounded-2xl border p-5 relative overflow-hidden ${isCompleted ? "border-green-200" : "border-gray-100"}`}>
                {isCompleted && (
                  <div className="absolute top-3 right-12 bg-green-500 text-white text-xs px-2 py-0.5 rounded-full flex items-center gap-1">
                    <Trophy className="w-3 h-3" /> Completed!
                  </div>
                )}

                <div className="flex items-start gap-3 mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center text-2xl shrink-0">
                    {goal.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-base font-semibold text-gray-900 truncate">{goal.name}</p>
                    <div className="flex items-center gap-3 mt-0.5">
                      <span className="text-xs text-gray-400 flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {daysLeft > 0 ? `${daysLeft}d left` : daysLeft === 0 ? "Today!" : "Overdue"}
                      </span>
                      <span className="text-xs text-gray-400">
                        {new Date(goal.deadline).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => openEdit(goal)}
                      className="p-1.5 rounded-lg hover:bg-indigo-50 text-gray-400 hover:text-indigo-600 transition-colors"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    {deleteConfirm === goal.id ? (
                      <>
                        <button onClick={() => { deleteGoal(goal.id); setDeleteConfirm(null); toast.success("Goal deleted"); }} className="p-1.5 rounded-lg bg-red-50 text-red-500">
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => setDeleteConfirm(null)} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400">
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => setDeleteConfirm(goal.id)}
                        className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Amount */}
                <div className="flex justify-between items-end mb-2">
                  <div>
                    <p className="text-xs text-gray-400">Saved</p>
                    <p className="text-lg font-bold text-gray-900">₹{goal.current.toLocaleString()}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-400">Target</p>
                    <p className="text-lg font-bold text-gray-900">₹{goal.target.toLocaleString()}</p>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="w-full bg-gray-100 rounded-full h-3 mb-2">
                  <div
                    className={`h-3 rounded-full transition-all duration-700 ${isCompleted ? "bg-green-500" : pct >= 70 ? "bg-indigo-500" : pct >= 40 ? "bg-blue-400" : "bg-indigo-300"}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="flex justify-between items-center">
                  <p className="text-xs font-medium text-indigo-600">{pct.toFixed(0)}%</p>
                  {!isCompleted && (
                    <p className="text-xs text-gray-400">₹{remaining.toLocaleString()} more needed</p>
                  )}
                </div>

                {/* Add funds */}
                {!isCompleted && (
                  <div className="mt-4">
                    {addFundsId === goal.id ? (
                      <div className="flex gap-2">
                        <input
                          type="number"
                          placeholder="Amount to add"
                          value={addAmount}
                          onChange={e => setAddAmount(e.target.value)}
                          className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          autoFocus
                          onKeyDown={e => e.key === "Enter" && handleAddFunds(goal)}
                        />
                        <button
                          onClick={() => handleAddFunds(goal)}
                          className="bg-indigo-600 text-white px-3 py-2 rounded-xl text-sm font-medium hover:bg-indigo-700"
                        >
                          Add
                        </button>
                        <button
                          onClick={() => { setAddFundsId(null); setAddAmount(""); }}
                          className="p-2 rounded-xl border border-gray-200 text-gray-500 hover:bg-gray-50"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => { setAddFundsId(goal.id); setAddAmount(""); }}
                        className="w-full flex items-center justify-center gap-2 border border-indigo-200 text-indigo-600 hover:bg-indigo-50 py-2 rounded-xl text-sm font-medium transition-colors"
                      >
                        <TrendingUp className="w-4 h-4" />
                        Add Funds
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-end sm:items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h2 className="text-base font-semibold text-gray-900">
                {editId ? "Edit Goal" : "New Savings Goal"}
              </h2>
              <button onClick={() => setShowForm(false)} className="p-2 rounded-xl hover:bg-gray-100">
                <X className="w-4 h-4 text-gray-500" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {/* Icon picker */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Icon</label>
                <div className="flex flex-wrap gap-2">
                  {GOAL_ICONS.map(icon => (
                    <button
                      key={icon}
                      type="button"
                      onClick={() => setForm({ ...form, icon })}
                      className={`w-9 h-9 rounded-lg text-lg flex items-center justify-center transition-all ${form.icon === icon ? "bg-indigo-100 ring-2 ring-indigo-500" : "bg-gray-100 hover:bg-gray-200"}`}
                    >
                      {icon}
                    </button>
                  ))}
                </div>
              </div>

              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Goal Name</label>
                <input
                  type="text"
                  placeholder="e.g. New Laptop"
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* Target */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Target Amount (₹)</label>
                  <input
                    type="number"
                    placeholder="50000"
                    value={form.target}
                    onChange={e => setForm({ ...form, target: e.target.value })}
                    min="1"
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Current Savings (₹)</label>
                  <input
                    type="number"
                    placeholder="0"
                    value={form.current}
                    onChange={e => setForm({ ...form, current: e.target.value })}
                    min="0"
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              {/* Deadline */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Target Deadline</label>
                <input
                  type="date"
                  value={form.deadline}
                  onChange={e => setForm({ ...form, deadline: e.target.value })}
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
                  {editId ? "Save Changes" : "Create Goal"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
