import React from 'react';
import { ShieldCheck, AlertTriangle, AlertCircle, Sparkles } from 'lucide-react';

interface HealthScoreGaugeProps {
  score: number;
}

export const HealthScoreGauge: React.FC<HealthScoreGaugeProps> = ({ score }) => {
  // Determine Status & Recommendations
  const getStatus = (val: number) => {
    if (val >= 95) return { label: 'Financial Master', color: 'text-purple-400', stroke: '#c084fc', icon: Sparkles, desc: 'Outstanding job! You are in total control of your budget and savings rate.' };
    if (val >= 80) return { label: 'Excellent', color: 'text-emerald-400', stroke: '#34d399', icon: ShieldCheck, desc: 'Great job! Your savings rate is strong and you stick to your limits.' };
    if (val >= 60) return { label: 'Healthy', color: 'text-indigo-400', stroke: '#818cf8', icon: ShieldCheck, desc: 'Good standing. Ensure you continue regular savings and review small expenses.' };
    if (val >= 40) return { label: 'Needs Improvement', color: 'text-amber-400', stroke: '#fbbf24', icon: AlertTriangle, desc: 'Your expenses are high relative to your income. Try lowering shopping/food limits.' };
    return { label: 'Critical', color: 'text-rose-400', stroke: '#f87171', icon: AlertCircle, desc: 'Alert: Savings rate is extremely low. Set active budget limits and log regular transactions.' };
  };

  const status = getStatus(score);
  const StatusIcon = status.icon;

  // Circle path calculations
  const radius = 50;
  const strokeWidth = 8;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className="flex flex-col items-center justify-center p-6 bg-slate-900/40 rounded-2xl border border-slate-800 text-center">
      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-1.5 justify-center">
        <Sparkles size={12} className="text-purple-400" /> Spending Health Score
      </h3>

      <div className="relative w-36 h-36 flex items-center justify-center">
        {/* SVG Circle Gauge */}
        <svg className="w-full h-full transform -rotate-90">
          {/* Background circle */}
          <circle
            cx="72"
            cy="72"
            r={radius}
            className="stroke-slate-800"
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          {/* Active progress circle */}
          <circle
            cx="72"
            cy="72"
            r={radius}
            stroke={status.stroke}
            strokeWidth={strokeWidth}
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="transition-all duration-1000 ease-out"
          />
        </svg>

        {/* Score text inside */}
        <div className="absolute flex flex-col items-center">
          <span className="text-3xl font-black text-white">{Math.round(score)}</span>
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Score</span>
        </div>
      </div>

      {/* Status Details */}
      <div className="mt-4">
        <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-slate-950/60 border border-slate-800 text-xs font-bold">
          <StatusIcon size={12} className={status.color} />
          <span className={status.color}>{status.label}</span>
        </div>
        <p className="text-[11px] text-slate-400 mt-2 max-w-xs leading-relaxed">
          {status.desc}
        </p>
      </div>
    </div>
  );
};
