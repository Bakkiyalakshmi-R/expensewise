import React, { useState } from 'react';
import { useFinanceStore, getCurrencySymbol } from '../store/useFinanceStore';
import { HealthScoreGauge } from '../components/HealthScoreGauge';
import { Heatmap } from '../components/Heatmap';
import { 
  TrendingUp, 
  Plus, 
  ArrowUpRight, 
  ArrowDownRight, 
  AlertTriangle, 
  CheckCircle2, 
  Lightbulb, 
  Sparkles, 
  Zap 
} from 'lucide-react';

export const Dashboard: React.FC = () => {
  const transactions = useFinanceStore((state) => state.transactions);
  const budgets = useFinanceStore((state) => state.budgets);
  const goals = useFinanceStore((state) => state.goals);
  const user = useFinanceStore((state) => state.user);
  const addTransaction = useFinanceStore((state) => state.addTransaction);
  const currencySymbol = getCurrencySymbol(user?.currency || 'INR');

  // Quick Add Transaction state
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [txTitle, setTxTitle] = useState('');
  const [txAmount, setTxAmount] = useState('');
  const [txCategory, setTxCategory] = useState('Food');
  const [txType, setTxType] = useState<'income' | 'expense'>('expense');

  // Dates
  const today = new Date();
  const currentMonth = today.toISOString().substring(0, 7); // YYYY-MM
  const lastMonthObj = new Date(today.getFullYear(), today.getMonth() - 1, 1);
  const lastMonth = lastMonthObj.toISOString().substring(0, 7);

  // Filter transactions
  const currentMonthTxs = transactions.filter(t => t.date.startsWith(currentMonth));
  const lastMonthTxs = transactions.filter(t => t.date.startsWith(lastMonth));

  // Current Month Stats
  const incomeCurrent = currentMonthTxs.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  const expenseCurrent = currentMonthTxs.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
  const balanceCurrent = incomeCurrent - expenseCurrent;
  const savingsRateCurrent = incomeCurrent > 0 ? ((incomeCurrent - expenseCurrent) / incomeCurrent) * 100 : 0;

  // Last Month Stats
  const incomeLast = lastMonthTxs.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  const expenseLast = lastMonthTxs.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);

  // Month-over-month increases/decreases
  const incomeDiff = incomeCurrent - incomeLast;
  const expenseDiff = expenseCurrent - expenseLast;

  // KPIs
  // 1. Highest Expense Day
  const expenseDays = currentMonthTxs.filter(t => t.type === 'expense').reduce((acc: { [key: string]: number }, t) => {
    acc[t.date] = (acc[t.date] || 0) + t.amount;
    return acc;
  }, {});
  let highestExpenseDay = 'N/A';
  let highestExpenseDayAmount = 0;
  Object.entries(expenseDays).forEach(([date, amt]) => {
    if (amt > highestExpenseDayAmount) {
      highestExpenseDayAmount = amt;
      highestExpenseDay = date;
    }
  });

  // 2. Highest Expense Category
  const expenseCats = currentMonthTxs.filter(t => t.type === 'expense').reduce((acc: { [key: string]: number }, t) => {
    acc[t.category] = (acc[t.category] || 0) + t.amount;
    return acc;
  }, {});
  let highestExpenseCat = 'N/A';
  let highestExpenseCatAmount = 0;
  Object.entries(expenseCats).forEach(([cat, amt]) => {
    if (amt > highestExpenseCatAmount) {
      highestExpenseCatAmount = amt;
      highestExpenseCat = cat;
    }
  });

  // 3. Average Daily Spending (current month)
  const daysInMonthSoFar = new Set(currentMonthTxs.map(t => t.date)).size || 1;
  const averageDailySpending = expenseCurrent / daysInMonthSoFar;

  // 4. Projected month end savings
  const daysInMonthTotal = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  const projectedExpense = averageDailySpending * daysInMonthTotal;
  const projectedSavings = incomeCurrent - projectedExpense;

  // Financial Health Score calculation
  const getHealthScore = () => {
    if (incomeCurrent === 0) return 60; // baseline
    const savingsRatio = Math.max(0, Math.min(100, (balanceCurrent / incomeCurrent) * 100));
    const expenseRatio = Math.max(0, Math.min(100, (expenseCurrent / incomeCurrent) * 100));
    
    // Budget adherence
    let overspentCategoriesCount = 0;
    budgets.forEach(b => {
      const spent = currentMonthTxs
        .filter(t => t.type === 'expense' && t.category === b.category)
        .reduce((sum, t) => sum + t.amount, 0);
      if (spent > b.limit) overspentCategoriesCount++;
    });
    const budgetAdherence = budgets.length > 0 ? (100 - (overspentCategoriesCount / budgets.length) * 100) : 100;

    const score = (savingsRatio * 0.4) + ((100 - expenseRatio) * 0.4) + (budgetAdherence * 0.2);
    return Math.max(0, Math.min(100, score));
  };

  const healthScore = getHealthScore();

  // AI-Style Insights Generator
  const generateInsights = () => {
    const list = [];
    // Food comparison
    const foodCurrent = currentMonthTxs.filter(t => t.category === 'Food').reduce((sum, t) => sum + t.amount, 0);
    const foodLast = lastMonthTxs.filter(t => t.category === 'Food').reduce((sum, t) => sum + t.amount, 0);
    if (foodLast > 0) {
      const pct = ((foodCurrent - foodLast) / foodLast) * 100;
      if (pct > 15) {
        list.push({ text: `Your Food expenses increased by ${Math.round(pct)}% compared to last month.`, type: 'warning' });
      } else if (pct < -10) {
        list.push({ text: `Excellent! Your Food costs decreased by ${Math.round(Math.abs(pct))}% this month.`, type: 'success' });
      }
    }

    // Shopping comparison
    const shopCurrent = currentMonthTxs.filter(t => t.category === 'Shopping').reduce((sum, t) => sum + t.amount, 0);
    const shopLast = lastMonthTxs.filter(t => t.category === 'Shopping').reduce((sum, t) => sum + t.amount, 0);
    if (shopLast > 0) {
      const pct = ((shopCurrent - shopLast) / shopLast) * 100;
      if (pct > 15) {
        list.push({ text: `Shopping spending went up by ${Math.round(pct)}%. Consider deferring non-essentials.`, type: 'warning' });
      } else if (pct < -10) {
        list.push({ text: `Smart choices! Shopping expenses are down by ${Math.round(Math.abs(pct))}% this month.`, type: 'success' });
      }
    }

    // Savings increase
    const savingsLast = incomeLast - expenseLast;
    const savingsCurrent = incomeCurrent - expenseCurrent;
    if (savingsCurrent > savingsLast) {
      list.push({ text: `Savings improved by ${currencySymbol}${(savingsCurrent - savingsLast).toLocaleString()} compared to last month.`, type: 'success' });
    }

    // Budget danger
    budgets.forEach(b => {
      const spent = currentMonthTxs.filter(t => t.type === 'expense' && t.category === b.category).reduce((sum, t) => sum + t.amount, 0);
      if (spent >= b.limit * 0.9 && spent < b.limit) {
        list.push({ text: `Warning: You are approaching your limit on ${b.category} (${Math.round((spent/b.limit)*100)}% spent).`, type: 'warning' });
      } else if (spent >= b.limit) {
        list.push({ text: `Budget Exceeded: ${b.category} has gone over target by ${currencySymbol}${(spent - b.limit).toLocaleString()}.`, type: 'danger' });
      }
    });

    if (list.length === 0) {
      list.push({ text: "Healthy financial activity logged. Maintain your current saving pattern.", type: 'success' });
    }
    return list.slice(0, 4);
  };

  const insightsList = generateInsights();

  const handleQuickAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!txTitle || !txAmount) return;
    addTransaction({
      title: txTitle,
      amount: parseFloat(txAmount),
      category: txCategory,
      type: txType,
      date: new Date().toISOString().split('T')[0],
      tags: ['QuickAdd', txType === 'income' ? 'Earnings' : 'DailySpend'],
      isRecurring: false
    });
    setTxTitle('');
    setTxAmount('');
    setShowQuickAdd(false);
  };

  return (
    <div className="space-y-6">
      {/* Overview Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-white">Financial Dashboard</h2>
          <p className="text-xs text-slate-400">Real-time overview of income, spending, and goals</p>
        </div>
        <button 
          onClick={() => setShowQuickAdd(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-purple-500/10 hover:scale-[1.02] active:scale-[0.98] transition-all"
        >
          <Plus size={16} /> Quick Add
        </button>
      </div>

      {/* Summary Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Total Income */}
        <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">Total Income</span>
            <span className={`p-1.5 rounded-lg bg-emerald-500/10 text-emerald-500`}>
              <ArrowUpRight size={14} />
            </span>
          </div>
          <div className="mt-4">
            <h3 className="text-lg font-black text-slate-800 dark:text-white">{currencySymbol}{incomeCurrent.toLocaleString()}</h3>
            <p className="text-[10px] text-slate-400 mt-1 flex items-center gap-1">
              {incomeDiff >= 0 ? (
                <span className="text-emerald-400 font-bold">↑ +{currencySymbol}{incomeDiff.toLocaleString()}</span>
              ) : (
                <span className="text-rose-400 font-bold">↓ -{currencySymbol}{Math.abs(incomeDiff).toLocaleString()}</span>
              )}
              vs last month
            </p>
          </div>
        </div>

        {/* Total Expenses */}
        <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">Total Expenses</span>
            <span className={`p-1.5 rounded-lg bg-rose-500/10 text-rose-500`}>
              <ArrowDownRight size={14} />
            </span>
          </div>
          <div className="mt-4">
            <h3 className="text-lg font-black text-slate-800 dark:text-white">{currencySymbol}{expenseCurrent.toLocaleString()}</h3>
            <p className="text-[10px] text-slate-400 mt-1 flex items-center gap-1">
              {expenseDiff >= 0 ? (
                <span className="text-rose-400 font-bold">↑ +{currencySymbol}{expenseDiff.toLocaleString()}</span>
              ) : (
                <span className="text-emerald-400 font-bold">↓ -{currencySymbol}{Math.abs(expenseDiff).toLocaleString()}</span>
              )}
              vs last month
            </p>
          </div>
        </div>

        {/* Current Balance */}
        <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">Net Balance</span>
            <span className={`p-1.5 rounded-lg bg-purple-500/10 text-purple-400`}>
              <Sparkles size={14} />
            </span>
          </div>
          <div className="mt-4">
            <h3 className="text-lg font-black text-slate-800 dark:text-white">{currencySymbol}{balanceCurrent.toLocaleString()}</h3>
            <p className="text-[10px] text-slate-400 mt-1">Updated just now</p>
          </div>
        </div>

        {/* Total Savings */}
        <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">Savings Rate</span>
            <span className={`p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400`}>
              <TrendingUp size={14} />
            </span>
          </div>
          <div className="mt-4">
            <h3 className="text-lg font-black text-slate-800 dark:text-white">{savingsRateCurrent.toFixed(1)}%</h3>
            <p className="text-[10px] text-slate-400 mt-1">Recommended target: 30%</p>
          </div>
        </div>

        {/* Financial health metric */}
        <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">Budget Status</span>
            <span className={`p-1.5 rounded-lg bg-amber-500/10 text-amber-500`}>
              <Zap size={14} />
            </span>
          </div>
          <div className="mt-4">
            <h3 className="text-lg font-black text-slate-800 dark:text-white">
              {budgets.length > 0 ? `${budgets.length} Limits Set` : 'No Limits Set'}
            </h3>
            <p className="text-[10px] text-slate-400 mt-1">Stick to target budgets</p>
          </div>
        </div>
      </div>

      {/* Main Core Widgets */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side: Score and Insights */}
        <div className="space-y-6">
          <HealthScoreGauge score={healthScore} />

          {/* AI Insights Card */}
          <div className="p-6 bg-slate-900/40 border border-slate-800 rounded-2xl">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-1.5">
              <Lightbulb size={12} className="text-amber-400" /> Smart Insights
            </h3>
            <div className="space-y-3">
              {insightsList.map((ins, idx) => (
                <div key={idx} className="p-3 bg-slate-950/60 rounded-xl border border-slate-850 flex items-start gap-3">
                  <div className="mt-0.5">
                    {ins.type === 'warning' || ins.type === 'danger' ? (
                      <AlertTriangle className="text-amber-500" size={14} />
                    ) : (
                      <CheckCircle2 className="text-emerald-500" size={14} />
                    )}
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed text-left">{ins.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Middle Area: KPIs and Heatmap */}
        <div className="lg:col-span-2 space-y-6">
          {/* Key KPI Metrics Panel */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4 text-left">Top Performance Metrics</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-3 bg-slate-50 dark:bg-slate-950/60 rounded-xl border border-slate-100 dark:border-slate-850 text-left">
                <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Highest Exp. Day</span>
                <p className="text-sm font-bold text-slate-800 dark:text-white mt-1">{highestExpenseDay !== 'N/A' ? highestExpenseDay.substring(5) : 'N/A'}</p>
                <span className="text-[9px] text-rose-400">{highestExpenseDayAmount > 0 ? `${currencySymbol}${highestExpenseDayAmount}` : ''}</span>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-950/60 rounded-xl border border-slate-100 dark:border-slate-850 text-left">
                <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Top Exp. Category</span>
                <p className="text-sm font-bold text-slate-800 dark:text-white mt-1 truncate">{highestExpenseCat}</p>
                <span className="text-[9px] text-purple-400">{highestExpenseCatAmount > 0 ? `${currencySymbol}${highestExpenseCatAmount}` : ''}</span>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-950/60 rounded-xl border border-slate-100 dark:border-slate-850 text-left">
                <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Daily Spending Avg</span>
                <p className="text-sm font-bold text-slate-800 dark:text-white mt-1">{currencySymbol}{Math.round(averageDailySpending).toLocaleString()}</p>
                <span className="text-[9px] text-slate-400">Current month</span>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-950/60 rounded-xl border border-slate-100 dark:border-slate-850 text-left">
                <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Projected Savings</span>
                <p className={`text-sm font-bold mt-1 ${projectedSavings >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {currencySymbol}{Math.round(projectedSavings).toLocaleString()}
                </p>
                <span className="text-[9px] text-slate-400">Month-end projection</span>
              </div>
            </div>
          </div>

          {/* Activity Heatmap */}
          <Heatmap />
        </div>
      </div>

      {/* Bottom widgets */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Transactions */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-left lg:col-span-2">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Recent Transactions</h3>
            <span className="text-[10px] text-slate-400">Latest 4 logs</span>
          </div>

          <div className="space-y-2">
            {transactions.slice(0, 4).map((tx) => (
              <div key={tx.id} className="p-3 bg-slate-50 dark:bg-slate-950/50 hover:bg-slate-100 dark:hover:bg-slate-950 border border-slate-100 dark:border-slate-850 rounded-xl flex items-center justify-between transition-colors">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs ${
                    tx.type === 'income' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'
                  }`}>
                    {tx.category.charAt(0)}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-800 dark:text-white">{tx.title}</p>
                    <p className="text-[9px] text-slate-400">{tx.category} • {tx.date}</p>
                  </div>
                </div>
                <span className={`text-xs font-black ${
                  tx.type === 'income' ? 'text-emerald-400' : 'text-rose-450 dark:text-rose-400'
                }`}>
                  {tx.type === 'income' ? '+' : '-'}{currencySymbol}{tx.amount.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Goals & Challenges Status */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-left">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">Savings Goals Overview</h3>
          <div className="space-y-4">
            {goals.slice(0, 3).map((goal) => {
              const progress = Math.min(100, (goal.currentSavings / goal.targetAmount) * 100);
              return (
                <div key={goal.id} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
                    <span>{goal.icon} {goal.name}</span>
                    <span>{Math.round(progress)}%</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div className="bg-gradient-to-r from-purple-500 to-indigo-500 h-full rounded-full" style={{ width: `${progress}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Quick Add Modal */}
      {showQuickAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-2xl animate-scale-up">
            <h3 className="text-sm font-bold text-slate-800 dark:text-white mb-4">Quick Add Transaction</h3>
            
            <form onSubmit={handleQuickAddSubmit} className="space-y-4 text-left">
              <div>
                <label className="text-[10px] font-bold text-slate-400 block mb-1">Title</label>
                <input
                  type="text"
                  placeholder="e.g. Groceries"
                  value={txTitle}
                  onChange={(e) => setTxTitle(e.target.value)}
                  className="w-full bg-slate-55 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl py-2 px-3 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:border-purple-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 block mb-1">Amount</label>
                  <input
                    type="number"
                    placeholder="250"
                    value={txAmount}
                    onChange={(e) => setTxAmount(e.target.value)}
                    className="w-full bg-slate-55 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl py-2 px-3 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:border-purple-500"
                    required
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-400 block mb-1">Type</label>
                  <select
                    value={txType}
                    onChange={(e) => setTxType(e.target.value as 'income' | 'expense')}
                    className="w-full bg-slate-55 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl py-2 px-3 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:border-purple-500"
                  >
                    <option value="expense">Expense</option>
                    <option value="income">Income</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 block mb-1">Category</label>
                <select
                  value={txCategory}
                  onChange={(e) => setTxCategory(e.target.value)}
                  className="w-full bg-slate-55 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl py-2 px-3 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:border-purple-500"
                >
                  {txType === 'income' 
                    ? ['Salary', 'Freelancing', 'Investments', 'Bonus', 'Other'].map(c => <option key={c} value={c}>{c}</option>)
                    : ['Food', 'Transportation', 'Shopping', 'Entertainment', 'Healthcare', 'Education', 'Utilities', 'Travel', 'Other'].map(c => <option key={c} value={c}>{c}</option>)
                  }
                </select>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowQuickAdd(false)}
                  className="flex-1 py-2 border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-slate-100 hover:bg-slate-950 rounded-xl text-xs font-bold transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl text-xs font-bold transition"
                >
                  Add Transaction
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
