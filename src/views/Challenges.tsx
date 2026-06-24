import React from 'react';
import { useFinanceStore, getCurrencySymbol } from '../store/useFinanceStore';
import { Award, Zap } from 'lucide-react';

export const Challenges: React.FC = () => {
  const challenges = useFinanceStore((state) => state.challenges);
  const transactions = useFinanceStore((state) => state.transactions);
  const user = useFinanceStore((state) => state.user);

  const currencySymbol = getCurrencySymbol(user?.currency || 'INR');

  const today = new Date();
  const currentMonth = today.toISOString().substring(0, 7); // YYYY-MM

  // Calculate current progress for each challenge
  const evaluateChallenge = (ch: typeof challenges[0]) => {
    const currentMonthTxs = transactions.filter(t => t.date.startsWith(currentMonth));
    
    if (ch.type === 'spend_limit') {
      const spent = currentMonthTxs
        .filter(t => t.type === 'expense' && t.category === ch.category)
        .reduce((sum, t) => sum + t.amount, 0);
      
      const onTrack = spent <= ch.targetAmount;
      const progress = ch.targetAmount > 0 ? (spent / ch.targetAmount) * 100 : 0;
      
      return {
        current: spent,
        percent: Math.min(100, progress),
        completed: onTrack && spent > 0,
        failed: spent > ch.targetAmount
      };
    } else {
      // savings challenge
      const income = currentMonthTxs.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
      const expense = currentMonthTxs.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
      const savings = Math.max(0, income - expense);
      const progress = ch.targetAmount > 0 ? (savings / ch.targetAmount) * 100 : 0;

      return {
        current: savings,
        percent: Math.min(100, progress),
        completed: savings >= ch.targetAmount,
        failed: false
      };
    }
  };

  return (
    <div className="space-y-6 text-left">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-slate-800 dark:text-white">Gamified Monthly Challenges</h2>
        <p className="text-xs text-slate-400">Complete savings milestones to earn unique profiles badges</p>
      </div>

      {/* Challenges Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {challenges.map((ch) => {
          const stats = evaluateChallenge(ch);
          
          return (
            <div key={ch.id} className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl flex flex-col justify-between space-y-4">
              <div className="flex justify-between items-start">
                <div className="w-10 h-10 rounded-xl bg-purple-600/10 border border-purple-500/20 text-purple-400 flex items-center justify-center">
                  <Award size={20} />
                </div>
                {stats.completed ? (
                  <span className="px-2 py-0.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 text-[9px] font-bold text-emerald-400">
                    Succeeded
                  </span>
                ) : stats.failed ? (
                  <span className="px-2 py-0.5 rounded-full border border-rose-500/20 bg-rose-500/10 text-[9px] font-bold text-rose-400">
                    Failed
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded-full border border-purple-500/20 bg-purple-500/10 text-[9px] font-bold text-purple-400">
                    Active
                  </span>
                )}
              </div>

              <div>
                <h3 className="text-sm font-bold text-slate-800 dark:text-white">{ch.title}</h3>
                <p className="text-[10px] text-slate-400 mt-1">{ch.description}</p>
              </div>

              {/* Progress Tracking */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold text-slate-650 dark:text-slate-200">
                  <span>Progress</span>
                  <span>{Math.round(stats.percent)}%</span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-850 h-2 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full transition-all duration-500 ${
                      stats.completed 
                        ? 'bg-emerald-500' 
                        : stats.failed 
                          ? 'bg-rose-500' 
                          : 'bg-purple-600'
                    }`}
                    style={{ width: `${stats.percent}%` }}
                  />
                </div>
                <div className="flex justify-between text-[9px] text-slate-450 font-bold uppercase tracking-wider">
                  <span>Current: {currencySymbol}{Math.round(stats.current).toLocaleString()}</span>
                  <span>Target: {currencySymbol}{ch.targetAmount.toLocaleString()}</span>
                </div>
              </div>

              {/* Badge Reward Footer */}
              <div className="p-3 bg-slate-50 dark:bg-slate-950/60 rounded-xl border border-slate-100 dark:border-slate-850 flex items-center gap-2">
                <Zap className="text-amber-500" size={14} />
                <span className="text-[10px] text-slate-400">Reward: <strong>{ch.rewardBadge}</strong></span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
