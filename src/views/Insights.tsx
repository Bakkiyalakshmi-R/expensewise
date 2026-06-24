import React from 'react';
import { useFinanceStore, getCurrencySymbol } from '../store/useFinanceStore';
import { ArrowUpRight, ArrowDownRight, Sparkles } from 'lucide-react';

export const Insights: React.FC = () => {
  const transactions = useFinanceStore((state) => state.transactions);
  const user = useFinanceStore((state) => state.user);
  const currencySymbol = getCurrencySymbol(user?.currency || 'INR');

  const today = new Date();
  const currentMonth = today.toISOString().substring(0, 7);
  const lastMonthObj = new Date(today.getFullYear(), today.getMonth() - 1, 1);
  const lastMonth = lastMonthObj.toISOString().substring(0, 7);

  const currentMonthTxs = transactions.filter(t => t.date.startsWith(currentMonth));
  const lastMonthTxs = transactions.filter(t => t.date.startsWith(lastMonth));

  // Category comparisons
  const categories = ['Food', 'Shopping', 'Utilities', 'Transportation', 'Entertainment'];
  const shifts = categories.map(cat => {
    const curr = currentMonthTxs.filter(t => t.category === cat && t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
    const prev = lastMonthTxs.filter(t => t.category === cat && t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
    const diff = curr - prev;
    const pct = prev > 0 ? ((curr - prev) / prev) * 100 : 0;
    return { cat, curr, prev, diff, pct };
  }).filter(s => s.prev > 0);

  // Highest spending day info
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

  return (
    <div className="space-y-6 text-left">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-slate-800 dark:text-white">Smart Insights & AI Feed</h2>
        <p className="text-xs text-slate-400">Automated spending heuristics and suggestions computed from your ledger</p>
      </div>

      {/* Main Insights Panel */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-4">
          {shifts.map((s) => {
            const isIncrease = s.pct > 0;
            return (
              <div key={s.cat} className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl flex items-center justify-between">
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-slate-850 dark:text-white">{s.cat} Category Shift</h3>
                  <p className="text-xs text-slate-400">
                    Spent {currencySymbol}{s.curr.toLocaleString()} this month vs {currencySymbol}{s.prev.toLocaleString()} last month.
                  </p>
                </div>

                <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border font-bold text-xs ${
                  isIncrease 
                    ? 'bg-rose-500/10 border-rose-500/20 text-rose-400' 
                    : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                }`}>
                  {isIncrease ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                  <span>{isIncrease ? '+' : ''}{Math.round(s.pct)}%</span>
                </div>
              </div>
            );
          })}

          {shifts.length === 0 && (
            <div className="p-8 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-400 text-xs">
              Waiting for next month's statement logs to compute category shift percentages.
            </div>
          )}
        </div>

        {/* Right Advice Card */}
        <div className="space-y-6">
          <div className="p-6 bg-slate-900/40 border border-slate-800 rounded-2xl text-left space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-purple-400 flex items-center gap-1">
              <Sparkles size={12} /> Financial Advice
            </h3>
            
            {highestExpenseDay !== 'N/A' && (
              <div className="space-y-1 text-slate-300 text-xs">
                <p className="font-semibold text-slate-100">Peak Expenditure Spike</p>
                <p className="text-[11px] text-slate-400">
                  Your highest spending day this month was <strong>{highestExpenseDay}</strong> with a total outgoing of <strong>{currencySymbol}{highestExpenseDayAmount.toLocaleString()}</strong>.
                </p>
              </div>
            )}

            <div className="space-y-1 text-slate-350 text-xs pt-2 border-t border-slate-850">
              <p className="font-semibold text-slate-100">Recurring Bills Leak</p>
              <p className="text-[11px] text-slate-400">
                You have active recurring subscriptions totaling <strong>{currencySymbol}{
                  transactions.filter(t => t.isRecurring && t.type === 'expense').reduce((sum, t) => sum + t.amount, 0).toLocaleString()
                }</strong>. Regularly audit unused memberships.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
