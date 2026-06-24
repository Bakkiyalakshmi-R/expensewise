import React from 'react';
import { useFinanceStore, getCurrencySymbol } from '../store/useFinanceStore';
import { 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend 
} from 'recharts';
import { Sparkles } from 'lucide-react';

const COLORS = ['#c084fc', '#818cf8', '#34d399', '#f472b6', '#fbbf24', '#f87171', '#2dd4bf', '#60a5fa', '#a78bfa'];

export const Analytics: React.FC = () => {
  const transactions = useFinanceStore((state) => state.transactions);
  const user = useFinanceStore((state) => state.user);
  const currencySymbol = getCurrencySymbol(user?.currency || 'INR');

  // 1. Pie Chart - Category Spending Breakdown
  const expenses = transactions.filter(t => t.type === 'expense');
  const totalExpense = expenses.reduce((sum, t) => sum + t.amount, 0);

  const categoryBreakdown = expenses.reduce((acc: { [key: string]: number }, t) => {
    acc[t.category] = (acc[t.category] || 0) + t.amount;
    return acc;
  }, {});

  const pieData = Object.entries(categoryBreakdown).map(([name, value]) => ({
    name,
    value,
    percentage: totalExpense > 0 ? ((value / totalExpense) * 100).toFixed(1) : '0'
  })).sort((a, b) => b.value - a.value);

  // 2. Line/Area Chart - Monthly Spending Trend
  // Group transactions by year-month
  const monthlyDataMap = transactions.reduce((acc: { [key: string]: { income: number; expense: number } }, t) => {
    const month = t.date.substring(0, 7); // YYYY-MM
    if (!acc[month]) {
      acc[month] = { income: 0, expense: 0 };
    }
    if (t.type === 'income') {
      acc[month].income += t.amount;
    } else {
      acc[month].expense += t.amount;
    }
    return acc;
  }, {});

  const trendData = Object.entries(monthlyDataMap)
    .map(([month, data]) => ({
      month,
      Income: data.income,
      Expense: data.expense,
      Savings: Math.max(0, data.income - data.expense)
    }))
    .sort((a, b) => a.month.localeCompare(b.month));

  // 3. Top Expense Categories
  const topCategories = pieData.slice(0, 5);

  return (
    <div className="space-y-6 text-left">
      <div>
        <h2 className="text-xl font-bold text-slate-800 dark:text-white">Financial Analytics</h2>
        <p className="text-xs text-slate-400">Deep-dive category allocations and cumulative balance projections</p>
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category breakdown (Pie Chart) */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">Category Spending Allocation</h3>
          
          <div className="h-64">
            {pieData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-500">
                No expense data recorded to analyze.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value: any) => [`${currencySymbol}${value.toLocaleString()}`, 'Spent']}
                    contentStyle={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px', color: '#f1f5f9', fontSize: '11px' }}
                  />
                  <Legend 
                    verticalAlign="bottom" 
                    height={36} 
                    iconSize={10} 
                    iconType="circle"
                    wrapperStyle={{ fontSize: '10px', color: '#64748b' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Monthly Income vs Expense Area Chart */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">Monthly Income vs Expense Trend</h3>

          <div className="h-64">
            {trendData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-500">
                Not enough historical transactions to chart trends.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#34d399" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#34d399" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f87171" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#f87171" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="month" stroke="#475569" style={{ fontSize: '9px' }} />
                  <YAxis stroke="#475569" style={{ fontSize: '9px' }} />
                  <Tooltip 
                    formatter={(value: any) => [`${currencySymbol}${value.toLocaleString()}`, '']}
                    contentStyle={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px', color: '#f1f5f9', fontSize: '11px' }}
                  />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: '10px' }} />
                  <Area type="monotone" dataKey="Income" stroke="#34d399" fillOpacity={1} fill="url(#colorIncome)" strokeWidth={2} />
                  <Area type="monotone" dataKey="Expense" stroke="#f87171" fillOpacity={1} fill="url(#colorExpense)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Advanced Analysis Row: Top 5 Categories & Insight Details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Top 5 Categories List */}
        <div className="lg:col-span-2 p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">Top Spending Sectors</h3>
          
          <div className="space-y-3">
            {topCategories.length === 0 ? (
              <p className="text-xs text-slate-500">No categories calculated.</p>
            ) : (
              topCategories.map((cat, idx) => (
                <div key={cat.name} className="space-y-1">
                  <div className="flex justify-between items-center text-xs font-bold">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                      <span className="text-slate-800 dark:text-slate-200">{cat.name}</span>
                    </div>
                    <span className="text-slate-500 dark:text-slate-400">
                      {currencySymbol}{cat.value.toLocaleString()} <span className="text-[10px] text-slate-400 font-normal">({cat.percentage}%)</span>
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-850 h-2 rounded-full overflow-hidden">
                    <div 
                      className="h-full rounded-full" 
                      style={{ 
                        width: `${cat.percentage}%`,
                        backgroundColor: COLORS[idx % COLORS.length] 
                      }} 
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Savings statistics panel */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">Savings Projection Summary</h3>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Based on historical data logs, your savings rate is currently averaging <strong>{
                trendData.length > 0 ? (trendData.reduce((sum, d) => sum + ((d.Income - d.Expense)/d.Income*100), 0) / trendData.length).toFixed(1) : 0
              }%</strong> of total income.
            </p>
          </div>

          <div className="p-3 bg-purple-500/10 border border-purple-500/20 rounded-xl flex items-center gap-3 text-purple-400 text-[11px] mt-4">
            <Sparkles size={16} />
            <span>Increase your monthly savings rate by setting category budget caps below.</span>
          </div>
        </div>
      </div>
    </div>
  );
};
