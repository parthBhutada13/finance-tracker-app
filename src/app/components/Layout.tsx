import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router";
import { useFinance } from "../context/FinanceContext";
import {
  LayoutDashboard, ArrowLeftRight, PieChart, Target,
  TrendingUp, Bell, Menu, X, LogOut, User, ChevronRight,
  GraduationCap, AlertTriangle
} from "lucide-react";
import { toast } from "sonner";

const navItems = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/transactions", label: "Transactions", icon: ArrowLeftRight },
  { to: "/budget", label: "Budget Planner", icon: PieChart },
  { to: "/goals", label: "Savings Goals", icon: Target },
  { to: "/analytics", label: "Analytics", icon: TrendingUp },
];

export function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { getBudgetAlerts, balance } = useFinance();
  const navigate = useNavigate();
  const alerts = getBudgetAlerts();

  const handleLogout = () => {
    localStorage.removeItem("pft_auth");
    navigate("/login");
  };

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:relative inset-y-0 left-0 z-30 flex flex-col w-64 bg-gradient-to-b from-indigo-900 to-indigo-800 text-white transform transition-transform duration-300 lg:translate-x-0 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-6 py-5 border-b border-indigo-700">
          <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center">
            <GraduationCap className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-sm font-semibold leading-tight">FinTrack</p>
            <p className="text-xs text-indigo-300">Student Edition</p>
          </div>
          <button className="ml-auto lg:hidden" onClick={() => setSidebarOpen(false)}>
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Balance card */}
        <div className="mx-4 mt-4 rounded-xl bg-white/10 px-4 py-3">
          <p className="text-xs text-indigo-300">Current Balance</p>
          <p className={`text-xl font-bold mt-1 ${balance >= 0 ? "text-green-300" : "text-red-300"}`}>
            ₹{balance.toLocaleString()}
          </p>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${
                  isActive
                    ? "bg-white/20 text-white font-medium shadow-sm"
                    : "text-indigo-200 hover:bg-white/10 hover:text-white"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="flex-1">{label}</span>
                  {isActive && <ChevronRight className="w-3 h-3" />}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Budget alerts */}
        {alerts.length > 0 && (
          <div className="mx-3 mb-3 rounded-xl bg-amber-500/20 border border-amber-400/30 px-3 py-2">
            <div className="flex items-center gap-2 mb-1">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-300" />
              <p className="text-xs text-amber-300 font-medium">{alerts.length} Budget Alert{alerts.length > 1 ? "s" : ""}</p>
            </div>
            {alerts.slice(0, 2).map(a => (
              <p key={a.category} className="text-xs text-amber-200/80">
                {a.category}: ₹{a.spent} / ₹{a.limit}
              </p>
            ))}
          </div>
        )}

        {/* User */}
        <div className="border-t border-indigo-700 px-3 py-3">
          <div className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-white/10 cursor-pointer" onClick={handleLogout}>
            <div className="w-7 h-7 rounded-full bg-indigo-500 flex items-center justify-center">
              <User className="w-4 h-4 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-white font-medium truncate">Student User</p>
              <p className="text-xs text-indigo-300">Sign out</p>
            </div>
            <LogOut className="w-4 h-4 text-indigo-300" />
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar */}
        <header className="flex items-center gap-4 px-4 md:px-6 py-4 bg-white border-b border-gray-100 shrink-0">
          <button
            className="lg:hidden p-2 rounded-lg hover:bg-gray-100"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="w-5 h-5 text-gray-600" />
          </button>
          <div className="flex-1">
            <p className="text-xs text-gray-400">Welcome back!</p>
            <p className="text-sm font-semibold text-gray-800">Manage your finances smartly</p>
          </div>
          {alerts.length > 0 && (
            <div className="relative">
              <button
                onClick={() => toast.warning(`${alerts.length} budget ${alerts.length > 1 ? "categories are" : "category is"} near or over limit!`)}
                className="p-2 rounded-lg bg-amber-50 hover:bg-amber-100 transition-colors"
              >
                <Bell className="w-5 h-5 text-amber-500" />
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                  {alerts.length}
                </span>
              </button>
            </div>
          )}
        </header>

        {/* Page */}
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
