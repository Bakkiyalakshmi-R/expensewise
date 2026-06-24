import React, { useState } from 'react';
import { useFinanceStore, getCurrencySymbol } from '../store/useFinanceStore';

export const Heatmap: React.FC = () => {
  const transactions = useFinanceStore((state) => state.transactions);
  const user = useFinanceStore((state) => state.user);
  const currencySymbol = getCurrencySymbol(user?.currency || 'INR');

  const [hoveredDay, setHoveredDay] = useState<{ date: string; amount: number } | null>(null);

  // Generate grid dates for the last 15 weeks (105 days) ending today
  const getGridDates = () => {
    const dates = [];
    const today = new Date();
    // Start from the Sunday of 15 weeks ago
    const totalDays = 15 * 7;
    const startDate = new Date();
    startDate.setDate(today.getDate() - totalDays + 1);

    for (let i = 0; i < totalDays; i++) {
      const d = new Date(startDate);
      d.setDate(startDate.getDate() + i);
      const dateString = d.toISOString().split('T')[0];
      
      // Calculate total expense on this date
      const dayExpense = transactions
        .filter(t => t.type === 'expense' && t.date === dateString)
        .reduce((sum, t) => sum + t.amount, 0);

      dates.push({
        date: dateString,
        amount: dayExpense,
        dayOfWeek: d.getDay(),
        formattedDate: d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
      });
    }
    return dates;
  };

  const gridData = getGridDates();

  // Color mapping based on expense amount
  const getColorClass = (amount: number) => {
    if (amount === 0) return 'bg-slate-900 border-slate-850 hover:bg-slate-800';
    if (amount < 1500) return 'bg-purple-950 text-purple-200 border-purple-900 hover:scale-110';
    if (amount < 5000) return 'bg-purple-800 text-purple-100 border-purple-700 hover:scale-110';
    if (amount < 15000) return 'bg-purple-600 text-white border-purple-500 hover:scale-110';
    return 'bg-purple-400 text-white border-purple-300 hover:scale-110';
  };

  // Group days into weeks for column presentation
  const weeks = [];
  for (let i = 0; i < gridData.length; i += 7) {
    weeks.push(gridData.slice(i, i + 7));
  }

  const daysLabel = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

  return (
    <div className="p-6 bg-slate-900/40 border border-slate-800 rounded-2xl relative">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="text-sm font-bold text-white">Expense Heatmap</h3>
          <p className="text-[11px] text-slate-400 mt-0.5">Visualize your daily spending activity over the past 15 weeks</p>
        </div>
        
        {/* Color Legend */}
        <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
          <span>Less</span>
          <div className="w-2.5 h-2.5 rounded bg-slate-900 border border-slate-850" />
          <div className="w-2.5 h-2.5 rounded bg-purple-950 border border-purple-900" />
          <div className="w-2.5 h-2.5 rounded bg-purple-800 border border-purple-700" />
          <div className="w-2.5 h-2.5 rounded bg-purple-600 border border-purple-500" />
          <div className="w-2.5 h-2.5 rounded bg-purple-400 border border-purple-300" />
          <span>More</span>
        </div>
      </div>

      <div className="flex gap-2.5 overflow-x-auto pb-2 relative">
        {/* Weekday labels */}
        <div className="flex flex-col justify-between text-[10px] text-slate-500 pt-5 pb-1 h-[105px]">
          {daysLabel.map((day, idx) => (
            <span key={idx} className="h-2.5 flex items-center justify-center font-semibold">{day}</span>
          ))}
        </div>

        {/* Heatmap Grid */}
        <div className="flex gap-1">
          {weeks.map((week, wIdx) => (
            <div key={wIdx} className="flex flex-col gap-1">
              {/* Optional Month indicators on top column */}
              {wIdx % 4 === 0 && (
                <span className="text-[9px] text-slate-500 font-medium absolute -translate-y-5">
                  {new Date(week[0].date).toLocaleDateString(undefined, { month: 'short' })}
                </span>
              )}
              {week.map((day, dIdx) => (
                <div
                  key={dIdx}
                  className={`w-3 h-3 rounded-[3px] border cursor-pointer transition-all duration-150 ${getColorClass(day.amount)}`}
                  onMouseEnter={() => setHoveredDay({ date: day.formattedDate, amount: day.amount })}
                  onMouseLeave={() => setHoveredDay(null)}
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Floating Tooltip */}
      {hoveredDay && (
        <div className="mt-3 p-2 bg-slate-950 border border-slate-800 rounded-lg text-left inline-flex items-center gap-2 shadow-xl animate-fade-in">
          <div className={`w-2.5 h-2.5 rounded-full ${hoveredDay.amount > 0 ? 'bg-purple-500' : 'bg-slate-700'}`} />
          <span className="text-[10px] text-slate-400 font-medium">{hoveredDay.date}:</span>
          <span className="text-[10px] font-bold text-white">
            {hoveredDay.amount > 0 ? `${currencySymbol}${hoveredDay.amount.toLocaleString()}` : 'No expenses'}
          </span>
        </div>
      )}
    </div>
  );
};
