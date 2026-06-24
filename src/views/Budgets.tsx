import React, { useState } from 'react';
import { useFinanceStore, getCurrencySymbol } from '../store/useFinanceStore';
import { Plus, Trash2, AlertTriangle } from 'lucide-react';

export const Budgets: React.FC = () => {
  const budgets = useFinanceStore((state) => state.budgets);
  const transactions = useFinanceStore((state) => state.transactions);
  const setBudget = useFinanceStore((state) => state.setBudget);
  const deleteBudget = useFinanceStore((state) => state.deleteBudget);
  const user = useFinanceStore((state) => state.user);
  const customCategories = useFinanceStore((state) => state.customCategories);

  const currencySymbol = getCurrencySymbol(user?.currency || 'INR');

  // Input states
  const [category, setCategory] = useState(customCategories.expense[0]);
  const [limit, setLimit] = useState('');
  const [showForm, setShowForm] = useState(false);

  const today = new Date();
  const currentMonth = today.toISOString().substring(0, 7); // YYYY-MM

  // Calculate actual spending for each category in current month
  const categorySpending = transactions
    .filter(t => t.type === 'expense' && t.date.startsWith(currentMonth))
    .reduce((acc: { [key: string]: number }, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount;
      return acc;
    }, {});

  const handleSetBudget = (e: React.FormEvent) => {
    e.preventDefault();
    if (!limit || parseFloat(limit) <= 0) return;
    setBudget(category, parseFloat(limit));
    setLimit('');
    setShowForm(false);
  };

  const getStatusColor = (percent: number) => {
    if (percent > 100) return { bg: 'bg-rose-500', text: 'text-rose-400', badge: 'bg-rose-500/10 border-rose-500/20 text-rose-400', label: 'Exceeded (>100%)' };
    if (percent >= 70) return { bg: 'bg-amber-500', text: 'text-amber-400', badge: 'bg-amber-500/10 border-amber-500/20 text-amber-400', label: 'Warning (70%-90%)' };
    return { bg: 'bg-emerald-500', text: 'text-emerald-400', badge: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400', label: 'Safe (<70%)' };
  };

  return (
    <div className="space-y-6 text-left">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-white">Budget Allocation Planning</h2>
          <p className="text-xs text-slate-400">Set boundaries on monthly category expenditures</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-purple-500/10 transition-all"
        >
          <Plus size={16} /> Define Budget
        </button>
      </div>

      {/* Add / Edit Budget Inline Form */}
      {showForm && (
        <form onSubmit={handleSetBudget} className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl flex flex-wrap gap-4 items-end animate-scale-up">
          <div className="flex-1 min-w-[200px]">
            <label className="text-[10px] font-bold text-slate-400 block mb-1">Expense Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-800 dark:text-slate-100 focus:outline-none"
            >
              {customCategories.expense.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className="flex-1 min-w-[200px]">
            <label className="text-[10px] font-bold text-slate-400 block mb-1">Monthly Limit ({currencySymbol})</label>
            <input
              type="number"
              placeholder="e.g. 10000"
              value={limit}
              onChange={(e) => setLimit(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:border-purple-500"
              required
            />
          </div>

          <div className="flex gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="flex-1 sm:flex-initial px-4 py-2 border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-slate-100 rounded-xl text-xs font-bold transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 sm:flex-initial px-6 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl text-xs font-bold transition"
            >
              Set limit
            </button>
          </div>
        </form>
      )}

      {/* Budgets Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {budgets.map((b) => {
          const spent = categorySpending[b.category] || 0;
          const percentage = b.limit > 0 ? (spent / b.limit) * 100 : 0;
          const status = getStatusColor(percentage);

          return (
            <div key={b.category} className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-sm font-bold text-slate-800 dark:text-white">{b.category}</h3>
                  <p className="text-[10px] text-slate-400 font-medium">Monthly target limit</p>
                </div>
                
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded-full border text-[9px] font-bold ${status.badge}`}>
                    {status.label}
                  </span>
                  <button 
                    onClick={() => deleteBudget(b.category)}
                    className="p-1.5 rounded-lg border border-slate-100 dark:border-slate-850 text-slate-400 hover:text-rose-500 hover:border-rose-500/20 transition"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="space-y-1">
                <div className="w-full bg-slate-100 dark:bg-slate-850 h-3 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full transition-all duration-500 ${status.bg}`} 
                    style={{ width: `${Math.min(100, percentage)}%` }}
                  />
                </div>
                <div className="flex justify-between text-[11px] font-semibold text-slate-500 mt-1">
                  <span>Spent: {currencySymbol}{spent.toLocaleString()}</span>
                  <span>Limit: {currencySymbol}{b.limit.toLocaleString()}</span>
                </div>
              </div>

              {/* Warning/Alert notification panel */}
              {percentage >= 70 && (
                <div className={`p-3 rounded-xl border flex items-center gap-2 text-[10px] ${
                  percentage > 100 
                    ? 'bg-rose-500/10 border-rose-500/20 text-rose-400' 
                    : 'bg-amber-500/10 border-amber-500/20 text-amber-400'
                }`}>
                  <AlertTriangle size={14} />
                  <span>
                    {percentage > 100 
                      ? `Attention! Exceeded limit budget by ${currencySymbol}${(spent - b.limit).toLocaleString()}.`
                      : `Approaching monthly threshold cap limit.`
                    }
                  </span>
                </div>
              )}
            </div>
          );
        })}

        {budgets.length === 0 && (
          <div className="col-span-full p-12 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl text-slate-400 text-xs">
            No active budget limits configured. Create one above to set limits and track adherence!
          </div>
        )}
      </div>
    </div>
  );
};
