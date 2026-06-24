import React from 'react';
import { TrendingUp, Shield, BarChart3, Target, Calendar, Award } from 'lucide-react';

interface LandingPageProps {
  onGetStarted: () => void;
  onLogin: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onGetStarted, onLogin }) => {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-purple-500 selection:text-white overflow-hidden relative">
      
      {/* Background Gradient Orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-purple-600/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[20%] right-[-10%] w-[600px] h-[600px] rounded-full bg-indigo-600/10 blur-[150px] pointer-events-none" />

      {/* Header / Navbar */}
      <header className="container mx-auto px-6 py-6 flex items-center justify-between border-b border-slate-800/40 relative z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-purple-500/20">
            <span className="font-extrabold text-xl text-white">E</span>
          </div>
          <div>
            <h1 className="font-bold text-xl tracking-tight bg-gradient-to-r from-purple-400 to-indigo-400 bg-clip-text text-transparent">ExpenseWise</h1>
            <p className="text-[10px] text-slate-400 uppercase tracking-widest">Fintech Suite</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button 
            onClick={onLogin}
            className="text-sm font-semibold text-slate-300 hover:text-white transition"
          >
            Log In
          </button>
          <button 
            onClick={onGetStarted}
            className="text-sm font-semibold px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white transition-all shadow-lg shadow-purple-500/20 hover:scale-105 active:scale-95"
          >
            Get Started
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col justify-center relative z-10">
        <section className="container mx-auto px-6 py-12 md:py-20 text-center max-w-4xl">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-400 text-xs font-semibold mb-6 tracking-wide uppercase">
            <TrendingUp size={14} /> Smart Spending. Better Decisions.
          </div>
          
          <h2 className="text-4xl md:text-6xl font-black tracking-tight leading-tight bg-gradient-to-b from-white to-slate-300 bg-clip-text text-transparent">
            Take Control of Your <br />
            <span className="bg-gradient-to-r from-purple-400 via-violet-400 to-indigo-400 bg-clip-text text-transparent">
              Financial Destiny
            </span>
          </h2>

          <p className="mt-6 text-base md:text-lg text-slate-400 max-w-xl mx-auto leading-relaxed">
            ExpenseWise empowers you with beautiful analytics, recurring transaction automation, budget tracking, gamified rewards, and smart insights to grow your wealth.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center items-center">
            <button 
              onClick={onGetStarted}
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold transition-all shadow-xl shadow-purple-500/25 hover:scale-[1.03] active:scale-[0.97]"
            >
              Start Free Today
            </button>
            <button 
              onClick={onLogin}
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-850 hover:border-slate-700 text-slate-300 font-semibold transition"
            >
              Live Demo Preview
            </button>
          </div>
        </section>

        {/* Dashboard Mockup Showcase */}
        <section className="container mx-auto px-6 max-w-5xl mb-20 relative">
          <div className="glass border border-slate-800/80 rounded-2xl p-3 shadow-2xl relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-80" />
            <div className="bg-slate-900/90 rounded-xl overflow-hidden border border-slate-800/40 p-6 flex flex-col gap-6 select-none opacity-90">
              
              {/* Fake dashboard headers */}
              <div className="flex justify-between items-center pb-4 border-b border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-purple-600 flex items-center justify-center text-xs font-bold text-white">EW</div>
                  <div className="text-left">
                    <p className="text-xs text-slate-400 font-medium">Hello, Guest</p>
                    <p className="text-sm font-semibold text-white">Dashboard Overview</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <div className="w-16 h-6 rounded bg-slate-800 animate-pulse" />
                  <div className="w-24 h-6 rounded bg-slate-800 animate-pulse" />
                </div>
              </div>

              {/* Fake stats grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 bg-slate-950/50 rounded-xl border border-slate-800/60 text-left">
                  <p className="text-xs text-slate-400">Total Income</p>
                  <p className="text-lg font-bold text-emerald-400 mt-1">₹1,04,500</p>
                </div>
                <div className="p-4 bg-slate-950/50 rounded-xl border border-slate-800/60 text-left">
                  <p className="text-xs text-slate-400">Total Expenses</p>
                  <p className="text-lg font-bold text-rose-400 mt-1">₹37,549</p>
                </div>
                <div className="p-4 bg-slate-950/50 rounded-xl border border-slate-800/60 text-left">
                  <p className="text-xs text-slate-400">Savings Rate</p>
                  <p className="text-lg font-bold text-purple-400 mt-1">64.1%</p>
                </div>
              </div>

              {/* Fake charts section */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="h-32 bg-slate-950/40 rounded-xl border border-slate-800/50 p-4 flex flex-col justify-between">
                  <p className="text-xs text-slate-400 text-left font-medium">Monthly Savings Trend</p>
                  <div className="flex items-end gap-2 h-16 w-full justify-between">
                    {[30, 45, 60, 50, 80, 95].map((h, i) => (
                      <div key={i} className="bg-purple-600/40 hover:bg-purple-500 transition-all rounded-t-sm w-full" style={{ height: `${h}%` }} />
                    ))}
                  </div>
                </div>
                <div className="h-32 bg-slate-950/40 rounded-xl border border-slate-800/50 p-4 flex flex-col justify-between">
                  <p className="text-xs text-slate-400 text-left font-medium">Category Spending</p>
                  <div className="flex flex-col gap-2">
                    <div className="flex justify-between text-xs text-slate-300">
                      <span>Utilities</span>
                      <span>₹25,000</span>
                    </div>
                    <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                      <div className="bg-gradient-to-r from-purple-500 to-indigo-500 h-full rounded-full" style={{ width: '68%' }} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Feature Highlights Grid */}
        <section className="bg-slate-900/30 border-y border-slate-800/40 py-16">
          <div className="container mx-auto px-6 max-w-5xl">
            <h3 className="text-2xl font-bold text-center text-white mb-12">Packed with Portfolio-Grade Features</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Feature 1 */}
              <div className="p-6 bg-slate-950/40 border border-slate-800/50 rounded-xl hover:border-purple-500/30 transition-all group">
                <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <BarChart3 size={20} />
                </div>
                <h4 className="font-bold text-white text-base">Advanced Recharts</h4>
                <p className="text-slate-400 text-xs mt-2 leading-relaxed">
                  Interactive line, pie, and cumulative charts. Segment by categories, date ranges, tags, and amounts.
                </p>
              </div>

              {/* Feature 2 */}
              <div className="p-6 bg-slate-950/40 border border-slate-800/50 rounded-xl hover:border-purple-500/30 transition-all group">
                <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Shield size={20} />
                </div>
                <h4 className="font-bold text-white text-base">Financial Health score</h4>
                <p className="text-slate-400 text-xs mt-2 leading-relaxed">
                  Dynamically calculated score reflecting savings rates, category limit compliance, and monthly progress.
                </p>
              </div>

              {/* Feature 3 */}
              <div className="p-6 bg-slate-950/40 border border-slate-800/50 rounded-xl hover:border-purple-500/30 transition-all group">
                <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Calendar size={20} />
                </div>
                <h4 className="font-bold text-white text-base">Recurring Autopayments</h4>
                <p className="text-slate-400 text-xs mt-2 leading-relaxed">
                  Easily register rent, salary, bills, and Netflix. Let ExpenseWise generate them automatically each month.
                </p>
              </div>

              {/* Feature 4 */}
              <div className="p-6 bg-slate-950/40 border border-slate-800/50 rounded-xl hover:border-purple-500/30 transition-all group">
                <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Target size={20} />
                </div>
                <h4 className="font-bold text-white text-base">Goals Tracking</h4>
                <p className="text-slate-400 text-xs mt-2 leading-relaxed">
                  Set target values, configure target deadlines, log incremental savings, and track goals to completion.
                </p>
              </div>

              {/* Feature 5 */}
              <div className="p-6 bg-slate-950/40 border border-slate-800/50 rounded-xl hover:border-purple-500/30 transition-all group">
                <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Award size={20} />
                </div>
                <h4 className="font-bold text-white text-base">Badge Gamification</h4>
                <p className="text-slate-400 text-xs mt-2 leading-relaxed">
                  Take on monthly challenges and unlock badges to showcase on your financial profile page.
                </p>
              </div>

              {/* Feature 6 */}
              <div className="p-6 bg-slate-950/40 border border-slate-800/50 rounded-xl hover:border-purple-500/30 transition-all group">
                <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Award size={20} style={{ transform: 'rotate(180deg)' }} />
                </div>
                <h4 className="font-bold text-white text-base">Smart Reports</h4>
                <p className="text-slate-400 text-xs mt-2 leading-relaxed">
                  Generate PDF, CSV, and Excel tables to take your budget sheets anywhere you go.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="py-8 text-center text-xs text-slate-500 border-t border-slate-900 relative z-10">
        <p>© 2026 ExpenseWise. Designed for financial excellence. Powered by Zustand, Vite, and Tailwind.</p>
      </footer>
    </div>
  );
};
