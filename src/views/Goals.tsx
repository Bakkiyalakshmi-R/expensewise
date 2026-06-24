import React, { useState } from 'react';
import { useFinanceStore, getCurrencySymbol } from '../store/useFinanceStore';
import { Plus, Trash2, Calendar, Award } from 'lucide-react';

export const Goals: React.FC = () => {
  const goals = useFinanceStore((state) => state.goals);
  const addGoal = useFinanceStore((state) => state.addGoal);
  const addGoalSavings = useFinanceStore((state) => state.addGoalSavings);
  const deleteGoal = useFinanceStore((state) => state.deleteGoal);
  const user = useFinanceStore((state) => state.user);

  const currencySymbol = getCurrencySymbol(user?.currency || 'INR');

  // Add Goal Form State
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [deadline, setDeadline] = useState('');
  const [icon, setIcon] = useState('🛡️');

  // Quick Savings Log State
  const [savingsInput, setSavingsInput] = useState<{ [key: string]: string }>({});

  const handleCreateGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !targetAmount || !deadline) return;

    addGoal({
      name,
      targetAmount: parseFloat(targetAmount),
      currentSavings: 0,
      deadline,
      icon
    });

    setName('');
    setTargetAmount('');
    setDeadline('');
    setShowForm(false);
  };

  const handleAddSavingsSubmit = (goalId: string) => {
    const amt = savingsInput[goalId];
    if (!amt || parseFloat(amt) <= 0) return;

    addGoalSavings(goalId, parseFloat(amt));
    setSavingsInput(prev => ({ ...prev, [goalId]: '' }));
  };

  return (
    <div className="space-y-6 text-left">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-white">Financial Target Goals</h2>
          <p className="text-xs text-slate-400">Establish and fund your future milestones</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-purple-500/10 transition-all"
        >
          <Plus size={16} /> Create Goal
        </button>
      </div>

      {/* Goal creation form */}
      {showForm && (
        <form onSubmit={handleCreateGoal} className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-4 animate-scale-up">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div>
              <label className="text-[10px] font-bold text-slate-400 block mb-1">Goal Icon</label>
              <select
                value={icon}
                onChange={(e) => setIcon(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-800 dark:text-slate-100 focus:outline-none"
              >
                <option value="🛡️">🛡️ Shield (Emergency)</option>
                <option value="💻">💻 Tech (Laptop)</option>
                <option value="🌸">🌸 Travel (Japan/Vacation)</option>
                <option value="🚗">🚗 Vehicle (Car/Bike)</option>
                <option value="🏠">🏠 House (Real Estate)</option>
                <option value="🎁">🎁 Gift / Other</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="text-[10px] font-bold text-slate-400 block mb-1">Goal Title</label>
              <input
                type="text"
                placeholder="e.g. Dream Trip to Tokyo"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:border-purple-500"
                required
              />
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-400 block mb-1">Target Amount ({currencySymbol})</label>
              <input
                type="number"
                placeholder="e.g. 200000"
                value={targetAmount}
                onChange={(e) => setTargetAmount(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:border-purple-500"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-bold text-slate-400 block mb-1">Deadline Date</label>
              <input
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full bg-slate-55 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-800 dark:text-slate-100 focus:outline-none"
                required
              />
            </div>

            <div className="flex gap-2 items-end justify-end">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2 border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-slate-100 rounded-xl text-xs font-bold transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl text-xs font-bold transition"
              >
                Launch goal
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Goals Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {goals.map((g) => {
          const progress = Math.min(100, (g.currentSavings / g.targetAmount) * 100);
          const isCompleted = g.currentSavings >= g.targetAmount;

          return (
            <div key={g.id} className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl flex flex-col justify-between space-y-4">
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                  <div className="text-3xl">{g.icon}</div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-800 dark:text-white">{g.name}</h3>
                    <p className="text-[9px] text-slate-400 flex items-center gap-1 font-semibold">
                      <Calendar size={10} /> Target: {g.deadline}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => deleteGoal(g.id)}
                  className="p-1.5 rounded-lg border border-slate-100 dark:border-slate-855 text-slate-450 hover:text-rose-500 hover:border-rose-500/20 transition"
                >
                  <Trash2 size={12} />
                </button>
              </div>

              {/* Progress bar */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-500">Progress</span>
                  <span className={isCompleted ? 'text-emerald-400 font-bold' : 'text-purple-400'}>
                    {Math.round(progress)}%
                  </span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-850 h-2.5 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 bg-gradient-to-r ${
                      isCompleted ? 'from-emerald-500 to-teal-500' : 'from-purple-500 to-indigo-500'
                    }`}
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <div className="flex justify-between text-[10px] text-slate-400 font-medium">
                  <span>Saved: {currencySymbol}{g.currentSavings.toLocaleString()}</span>
                  <span>Target: {currencySymbol}{g.targetAmount.toLocaleString()}</span>
                </div>
              </div>

              {/* Incremental saving logging */}
              {!isCompleted ? (
                <div className="pt-2 flex gap-2">
                  <input
                    type="number"
                    placeholder={`Add to savings...`}
                    value={savingsInput[g.id] || ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSavingsInput(prev => ({ ...prev, [g.id]: val }));
                    }}
                    className="flex-1 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-lg px-2.5 py-1 text-[11px] text-slate-800 dark:text-slate-150 focus:outline-none"
                  />
                  <button
                    onClick={() => handleAddSavingsSubmit(g.id)}
                    className="px-3.5 py-1 bg-purple-600/10 hover:bg-purple-600 border border-purple-500/20 hover:text-white text-purple-400 rounded-lg text-[10px] font-bold transition-all"
                  >
                    Fund
                  </button>
                </div>
              ) : (
                <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center justify-center gap-1.5 text-emerald-400 text-xs font-bold">
                  <Award size={14} /> Goal Achieved!
                </div>
              )}
            </div>
          );
        })}

        {goals.length === 0 && (
          <div className="col-span-full p-12 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl text-slate-400 text-xs">
            No active savings goals launched. Create one above to begin funding!
          </div>
        )}
      </div>
    </div>
  );
};
