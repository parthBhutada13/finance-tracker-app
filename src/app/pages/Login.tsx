import { useState } from "react";
import { useNavigate } from "react-router";
import { GraduationCap, Eye, EyeOff, TrendingUp, PieChart, Target } from "lucide-react";
import { toast } from "sonner";

export default function Login() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.email || !form.password) {
      toast.error("Please fill in all fields");
      return;
    }
    if (mode === "signup" && !form.name) {
      toast.error("Please enter your name");
      return;
    }
    localStorage.setItem("pft_auth", JSON.stringify({ email: form.email, name: form.name || "Student" }));
    toast.success(mode === "login" ? "Welcome back!" : "Account created successfully!");
    navigate("/");
  };

  const features = [
    { icon: TrendingUp, label: "Track Income & Expenses", color: "text-green-400" },
    { icon: PieChart, label: "Visual Spending Analytics", color: "text-blue-400" },
    { icon: Target, label: "Savings Goal Tracker", color: "text-purple-400" },
  ];

  return (
    <div className="min-h-screen flex bg-gradient-to-br from-indigo-900 via-indigo-800 to-purple-900">
      {/* Left side */}
      <div className="hidden lg:flex flex-col justify-center px-16 w-1/2 text-white">
        <div className="flex items-center gap-3 mb-10">
          <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center">
            <GraduationCap className="w-7 h-7 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">FinTrack</h1>
            <p className="text-indigo-300 text-sm">Student Finance Manager</p>
          </div>
        </div>
        <h2 className="text-4xl font-bold leading-snug mb-4">
          Take Control of<br />Your Finances
        </h2>
        <p className="text-indigo-200 text-lg mb-10 max-w-md">
          The smart financial assistant built for students. Track expenses, set budgets, and achieve your savings goals.
        </p>
        <div className="space-y-4">
          {features.map(({ icon: Icon, label, color }) => (
            <div key={label} className="flex items-center gap-3 bg-white/10 rounded-xl px-5 py-3">
              <Icon className={`w-5 h-5 ${color}`} />
              <p className="text-white">{label}</p>
            </div>
          ))}
        </div>
        <p className="mt-10 text-indigo-300 text-sm">
          "Financial discipline today = freedom tomorrow"
        </p>
      </div>

      {/* Right side - form */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-8">
          {/* Mobile logo */}
          <div className="flex items-center gap-3 mb-6 lg:hidden">
            <div className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center">
              <GraduationCap className="w-6 h-6 text-indigo-600" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">FinTrack</h1>
              <p className="text-xs text-gray-500">Student Finance Manager</p>
            </div>
          </div>

          <h2 className="text-2xl font-bold text-gray-900 mb-1">
            {mode === "login" ? "Welcome back!" : "Create account"}
          </h2>
          <p className="text-gray-500 text-sm mb-6">
            {mode === "login" ? "Sign in to your account to continue" : "Start tracking your finances today"}
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "signup" && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                <input
                  type="text"
                  placeholder="e.g. Om Narayan Pandit"
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                />
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
              <input
                type="email"
                placeholder="student@college.edu"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 pr-10 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-xl text-sm font-semibold transition-colors mt-2"
            >
              {mode === "login" ? "Sign In" : "Create Account"}
            </button>
          </form>

          <div className="mt-4 text-center">
            <p className="text-sm text-gray-500">
              {mode === "login" ? "Don't have an account?" : "Already have an account?"}
              {" "}
              <button
                onClick={() => setMode(mode === "login" ? "signup" : "login")}
                className="text-indigo-600 font-semibold hover:underline"
              >
                {mode === "login" ? "Sign up" : "Sign in"}
              </button>
            </p>
          </div>

          {mode === "login" && (
            <div className="mt-4 p-3 bg-indigo-50 rounded-xl">
              <p className="text-xs text-indigo-600 text-center">
                Demo: Use any email & password to log in
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
