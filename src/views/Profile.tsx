import React from 'react';
import { useFinanceStore } from '../store/useFinanceStore';
import { Calendar, Award } from 'lucide-react';

export const Profile: React.FC = () => {
  const user = useFinanceStore((state) => state.user);
  const achievements = useFinanceStore((state) => state.achievements);

  return (
    <div className="space-y-6 text-left">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-slate-800 dark:text-white">Financial Profile & Badges</h2>
        <p className="text-xs text-slate-400">View user details and claimable gamified achievement achievements</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* User Card info */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-6">
          <div className="flex flex-col items-center text-center space-y-3">
            <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-purple-500 to-indigo-500 flex items-center justify-center font-bold text-white text-3xl shadow-xl">
              {user?.name.charAt(0) || 'U'}
            </div>
            <div>
              <h3 className="font-bold text-slate-850 dark:text-white text-lg">{user?.name}</h3>
              <p className="text-xs text-slate-400 font-semibold">{user?.email}</p>
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-850 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-400 flex items-center gap-1.5"><Calendar size={13} /> Joined Date:</span>
              <strong className="text-slate-700 dark:text-slate-200">{user?.joinedDate}</strong>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400 flex items-center gap-1.5"><Award size={13} /> Unlocked Badges:</span>
              <strong className="text-slate-700 dark:text-slate-200">
                {achievements.filter(a => a.unlockedAt).length} / {achievements.length}
              </strong>
            </div>
          </div>
        </div>

        {/* Achievements list */}
        <div className="md:col-span-2 p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-4">
          <h3 className="text-sm font-bold text-slate-850 dark:text-white flex items-center gap-2">
            <Award className="text-purple-400" size={16} /> Unlocked Badges & Medals
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {achievements.map((ach) => {
              const unlocked = ach.unlockedAt !== null;
              return (
                <div 
                  key={ach.id} 
                  className={`p-4 rounded-xl border transition-all ${
                    unlocked 
                      ? 'bg-purple-500/5 border-purple-500/20 text-slate-850 dark:text-slate-200' 
                      : 'bg-slate-50 dark:bg-slate-950/20 border-slate-100 dark:border-slate-850 opacity-60'
                  }`}
                >
                  <div className="flex gap-3">
                    <div className="text-2xl mt-0.5">{ach.icon}</div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5">
                        <h4 className="font-bold text-xs">{ach.title}</h4>
                        {unlocked && (
                          <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold">
                            Claimed
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-slate-400 leading-normal">{ach.description}</p>
                      {unlocked && (
                        <p className="text-[9px] text-purple-400 font-bold mt-1">Unlocked: {ach.unlockedAt}</p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
