import React, { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { LayoutDashboard, TrendingUp, TrendingDown, PiggyBank, BarChart3 } from "lucide-react";
import { Sidebar } from "./Sidebar";
import { Navbar } from "./Navbar";

interface LayoutProps {
  children: ReactNode;
}

const mobileNavItems = [
  { label: "Home", to: "/", icon: LayoutDashboard },
  { label: "Masuk", to: "/incomes", icon: TrendingUp },
  { label: "Keluar", to: "/expenses", icon: TrendingDown },
  { label: "Anggaran", to: "/budgets", icon: PiggyBank },
  { label: "Laporan", to: "/reports", icon: BarChart3 },
];

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const location = useLocation();

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-slate-50">
      <div className="hidden lg:block">
        <Sidebar />
      </div>
      <Navbar />
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <div className="p-4 pb-24 sm:p-6 sm:pb-24 lg:p-8 lg:pb-8 max-w-7xl w-full mx-auto">
          {children}
        </div>
      </main>
      <nav
        aria-label="Navigasi bawah"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-2 pt-1.5 pb-[calc(0.375rem+env(safe-area-inset-bottom))]"
      >
        <div className="flex items-center justify-around max-w-md mx-auto">
          {mobileNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex flex-col items-center justify-center gap-0.5 min-w-[3.5rem] py-1 px-2 rounded-xl text-[11px] font-semibold transition-colors ${
                  isActive
                    ? "text-orange-600 bg-orange-50/80"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? "stroke-[2.4]" : "stroke-[1.9]"}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
