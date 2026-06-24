import React, { useState } from 'react';
import { useFinanceStore } from '../store/useFinanceStore';
import { Check, RefreshCw, Upload, Download } from 'lucide-react';

export const Settings: React.FC = () => {
  const user = useFinanceStore((state) => state.user);
  const addCustomCategory = useFinanceStore((state) => state.addCustomCategory);
  const updateProfile = useFinanceStore((state) => state.updateProfile);
  const logout = useFinanceStore((state) => state.logout);

  const [currency, setCurrency] = useState(user?.currency || 'INR');
  const [newCat, setNewCat] = useState('');
  const [newCatType, setNewCatType] = useState<'income' | 'expense'>('expense');
  const [message, setMessage] = useState('');

  const handleSaveCurrency = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({ currency });
    setMessage('Currency symbol updated successfully!');
    setTimeout(() => setMessage(''), 3000);
  };

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCat) return;
    addCustomCategory(newCatType, newCat.trim());
    setNewCat('');
    setMessage(`Added "${newCat}" to ${newCatType} categories!`);
    setTimeout(() => setMessage(''), 3000);
  };

  // Raw Database JSON export
  const handleExportData = () => {
    const rawData = localStorage.getItem('expensewise-state');
    if (!rawData) return;
    const blob = new Blob([rawData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ExpenseWise_Backup.json`;
    link.click();
  };

  // Raw Database JSON import
  const handleImportData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (json.state) {
          localStorage.setItem('expensewise-state', JSON.stringify(json));
          setMessage('Backup imported successfully! Reloading...');
          setTimeout(() => {
            window.location.reload();
          }, 1500);
        } else {
          alert('Invalid backup file formatting.');
        }
      } catch (err) {
        alert('Failed to parse file. Ensure it is a valid ExpenseWise JSON export.');
      }
    };
    reader.readAsText(file);
  };

  const handleResetData = () => {
    if (confirm('Are you absolutely sure you want to clear your local ledger state? This action is irreversible.')) {
      localStorage.removeItem('expensewise-state');
      logout();
      window.location.reload();
    }
  };

  return (
    <div className="space-y-6 text-left">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-slate-800 dark:text-white">Profile Configuration & Settings</h2>
        <p className="text-xs text-slate-400">Configure regional symbols, custom category ledgers, and database backups</p>
      </div>

      {message && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl text-xs flex items-center gap-2 animate-scale-up">
          <Check size={14} />
          <span>{message}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Currency & Base symbols */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-4">
          <h3 className="text-sm font-bold text-slate-850 dark:text-white">Regional Currency Configuration</h3>
          
          <form onSubmit={handleSaveCurrency} className="space-y-3">
            <div>
              <label className="text-[10px] font-bold text-slate-400 block mb-1">Select Currency symbol</label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-800 dark:text-slate-100 focus:outline-none"
              >
                <option value="INR">INR (₹) Indian Rupee</option>
                <option value="USD">USD ($) US Dollar</option>
                <option value="EUR">EUR (€) Euro</option>
                <option value="GBP">GBP (£) British Pound</option>
              </select>
            </div>
            <button
              type="submit"
              className="px-5 py-2 bg-purple-650 hover:bg-purple-500 bg-purple-600 text-white rounded-xl text-xs font-bold transition"
            >
              Save Regional Settings
            </button>
          </form>
        </div>

        {/* Custom categories */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-4">
          <h3 className="text-sm font-bold text-slate-850 dark:text-white">Extend Custom Categories</h3>
          
          <form onSubmit={handleAddCategory} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] font-bold text-slate-400 block mb-1">Category Type</label>
                <select
                  value={newCatType}
                  onChange={(e) => setNewCatType(e.target.value as any)}
                  className="w-full bg-slate-55 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-800 dark:text-slate-100 focus:outline-none"
                >
                  <option value="expense">Expense Category</option>
                  <option value="income">Income Category</option>
                </select>
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-400 block mb-1">Category Name</label>
                <input
                  type="text"
                  placeholder="e.g. Business"
                  value={newCat}
                  onChange={(e) => setNewCat(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-800 dark:text-slate-100 focus:outline-none"
                  required
                />
              </div>
            </div>
            <button
              type="submit"
              className="px-5 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold transition"
            >
              Append Category
            </button>
          </form>
        </div>

        {/* Import/Export Data */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-4">
          <h3 className="text-sm font-bold text-slate-850 dark:text-white">Database Backup & Recovery</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Download your raw financial ledger data to move backups across devices, or restore an existing file.
          </p>

          <div className="flex gap-3 pt-2">
            <button
              onClick={handleExportData}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 border border-slate-200 dark:border-slate-850 text-slate-650 dark:text-slate-350 hover:bg-slate-900 hover:text-white rounded-xl text-xs font-bold transition"
            >
              <Download size={14} /> Backup Database
            </button>
            
            <label className="flex-1 flex items-center justify-center gap-2 py-2.5 border border-slate-200 dark:border-slate-850 text-slate-650 dark:text-slate-350 hover:bg-slate-900 hover:text-white rounded-xl text-xs font-bold transition cursor-pointer text-center">
              <Upload size={14} /> Restore Database
              <input type="file" accept=".json" onChange={handleImportData} className="hidden" />
            </label>
          </div>
        </div>

        {/* Danger zone resetting */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-4">
          <h3 className="text-sm font-bold text-slate-850 dark:text-white text-rose-500">System Danger Zone</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Wipe out your entire browser Local Storage database entries for ExpenseWise including transactions and goals.
          </p>

          <button
            onClick={handleResetData}
            className="w-full flex items-center justify-center gap-2 py-2.5 bg-rose-500/10 border border-rose-500/20 hover:bg-rose-550 hover:bg-rose-600 hover:text-white text-rose-455 text-rose-400 rounded-xl text-xs font-bold transition-all"
          >
            <RefreshCw size={14} /> Clear Ledger State
          </button>
        </div>
      </div>
    </div>
  );
};
