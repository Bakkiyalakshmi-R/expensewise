import React, { useState } from 'react';
import { useFinanceStore, getCurrencySymbol } from '../store/useFinanceStore';
import { Download, Printer } from 'lucide-react';

export const Reports: React.FC = () => {
  const transactions = useFinanceStore((state) => state.transactions);
  const user = useFinanceStore((state) => state.user);
  const currencySymbol = getCurrencySymbol(user?.currency || 'INR');

  const [reportType, setReportType] = useState<'monthly' | 'quarterly' | 'yearly'>('monthly');
  const [selectedPeriod, setSelectedPeriod] = useState(new Date().toISOString().substring(0, 7)); // YYYY-MM

  // Date filters based on selection
  const getFilteredTransactions = () => {
    return transactions.filter(t => {
      if (reportType === 'monthly') {
        return t.date.startsWith(selectedPeriod);
      } else if (reportType === 'quarterly') {
        const year = selectedPeriod.substring(0, 4);
        const monthNum = parseInt(selectedPeriod.substring(5, 7));
        const quarter = Math.floor((monthNum - 1) / 3);
        const startMonth = quarter * 3 + 1;
        const endMonth = quarter * 3 + 3;
        
        const txMonth = parseInt(t.date.substring(5, 7));
        const txYear = t.date.substring(0, 4);
        return txYear === year && txMonth >= startMonth && txMonth <= endMonth;
      } else {
        // yearly
        const year = selectedPeriod.substring(0, 4);
        return t.date.startsWith(year);
      }
    });
  };

  const reportTxs = getFilteredTransactions();

  const totalIncome = reportTxs.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  const totalExpense = reportTxs.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
  const netSavings = totalIncome - totalExpense;
  const savingsRate = totalIncome > 0 ? (netSavings / totalIncome) * 100 : 0;

  // Export to CSV
  const handleExportCSV = () => {
    const headers = ['ID', 'Title', 'Amount', 'Category', 'Type', 'Date', 'Notes', 'Tags'];
    const rows = reportTxs.map(t => [
      t.id,
      `"${t.title.replace(/"/g, '""')}"`,
      t.amount,
      t.category,
      t.type,
      t.date,
      `"${(t.notes || '').replace(/"/g, '""')}"`,
      `"${t.tags.join(', ')}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `ExpenseWise_Report_${selectedPeriod}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Print Report (converts directly to PDF via Save to PDF in print preview)
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 text-left print:p-8 print:bg-white print:text-black">
      {/* Header */}
      <div className="flex justify-between items-center print:hidden">
        <div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-white">Export & Statements</h2>
          <p className="text-xs text-slate-400">Generate formatted spreadsheets or print-ready PDF statements</p>
        </div>
        
        <div className="flex gap-2">
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-2 px-3.5 py-2 border border-slate-200 dark:border-slate-800 text-slate-650 dark:text-slate-300 hover:text-white hover:bg-slate-900 rounded-xl text-xs font-bold transition"
          >
            <Download size={14} /> Export CSV
          </button>
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-3.5 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold shadow transition"
          >
            <Printer size={14} /> Print PDF
          </button>
        </div>
      </div>

      {/* Select Period Form */}
      <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl flex flex-wrap gap-4 items-end print:hidden">
        <div>
          <label className="text-[10px] font-bold text-slate-400 block mb-1">Interval Type</label>
          <select
            value={reportType}
            onChange={(e) => setReportType(e.target.value as any)}
            className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-800 dark:text-slate-100 focus:outline-none"
          >
            <option value="monthly">Monthly Statement</option>
            <option value="quarterly">Quarterly Report</option>
            <option value="yearly">Annual Statement</option>
          </select>
        </div>

        <div>
          <label className="text-[10px] font-bold text-slate-400 block mb-1">Target Period</label>
          <input
            type={reportType === 'yearly' ? 'number' : reportType === 'monthly' ? 'month' : 'month'}
            value={reportType === 'yearly' ? selectedPeriod.substring(0, 4) : selectedPeriod}
            onChange={(e) => {
              if (reportType === 'yearly') {
                setSelectedPeriod(`${e.target.value}-01`);
              } else {
                setSelectedPeriod(e.target.value);
              }
            }}
            className="bg-slate-55 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-805 dark:text-slate-100 focus:outline-none"
          />
        </div>
      </div>

      {/* Report Canvas / Layout preview */}
      <div id="printable-report" className="p-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-6">
        <div className="flex justify-between items-start pb-4 border-b border-slate-200 dark:border-slate-850">
          <div>
            <h1 className="text-xl font-black text-slate-800 dark:text-white">ExpenseWise Account Statement</h1>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">
              Type: {reportType} • Period: {selectedPeriod}
            </p>
          </div>
          <div className="text-right">
            <span className="text-sm font-extrabold text-purple-500">EW</span>
            <p className="text-[9px] text-slate-450 uppercase tracking-widest mt-0.5">Fintech Corp</p>
          </div>
        </div>

        {/* Stats breakdown */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 bg-slate-50 dark:bg-slate-950/60 rounded-xl border border-slate-100 dark:border-slate-850 text-left">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Statement Income</span>
            <h3 className="text-base font-black text-slate-850 dark:text-white mt-1">{currencySymbol}{totalIncome.toLocaleString()}</h3>
          </div>
          <div className="p-4 bg-slate-50 dark:bg-slate-950/60 rounded-xl border border-slate-100 dark:border-slate-850 text-left">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Statement Expenses</span>
            <h3 className="text-base font-black text-slate-850 dark:text-white mt-1">{currencySymbol}{totalExpense.toLocaleString()}</h3>
          </div>
          <div className="p-4 bg-slate-50 dark:bg-slate-950/60 rounded-xl border border-slate-100 dark:border-slate-850 text-left">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Net Savings Flow</span>
            <h3 className={`text-base font-black mt-1 ${netSavings >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              {currencySymbol}{netSavings.toLocaleString()}
            </h3>
          </div>
          <div className="p-4 bg-slate-50 dark:bg-slate-950/60 rounded-xl border border-slate-100 dark:border-slate-850 text-left">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Savings Ratio</span>
            <h3 className="text-base font-black text-purple-400 mt-1">{savingsRate.toFixed(1)}%</h3>
          </div>
        </div>

        {/* Report Transactions Table */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 text-left">Ledger Entries</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-850 text-[10px] font-bold text-slate-400 uppercase">
                  <th className="py-2.5 px-4">Date</th>
                  <th className="py-2.5 px-4">Title</th>
                  <th className="py-2.5 px-4">Category</th>
                  <th className="py-2.5 px-4">Type</th>
                  <th className="py-2.5 px-4 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-850 text-xs">
                {reportTxs.map((t) => (
                  <tr key={t.id}>
                    <td className="py-2 px-4 text-slate-400">{t.date}</td>
                    <td className="py-2 px-4 font-semibold text-slate-800 dark:text-slate-150">{t.title}</td>
                    <td className="py-2 px-4 text-slate-500">{t.category}</td>
                    <td className="py-2 px-4 text-slate-400 capitalize">{t.type}</td>
                    <td className={`py-2 px-4 text-right font-black ${t.type === 'income' ? 'text-emerald-400' : 'text-rose-450 dark:text-rose-400'}`}>
                      {t.type === 'income' ? '+' : '-'}{currencySymbol}{t.amount.toLocaleString()}
                    </td>
                  </tr>
                ))}
                {reportTxs.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-500">No transaction records mapped to this calendar duration window.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
