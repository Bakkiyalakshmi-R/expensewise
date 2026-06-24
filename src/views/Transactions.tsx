import React, { useState } from 'react';
import { useFinanceStore, getCurrencySymbol } from '../store/useFinanceStore';
import type { Transaction } from '../store/useFinanceStore';
import { Plus, Edit2, Trash2, Search, Tag, ArrowUpRight, ArrowDownRight, Clock } from 'lucide-react';

export const Transactions: React.FC = () => {
  const transactions = useFinanceStore((state) => state.transactions);
  const addTransaction = useFinanceStore((state) => state.addTransaction);
  const editTransaction = useFinanceStore((state) => state.editTransaction);
  const deleteTransaction = useFinanceStore((state) => state.deleteTransaction);
  const user = useFinanceStore((state) => state.user);
  const customCategories = useFinanceStore((state) => state.customCategories);

  const currencySymbol = getCurrencySymbol(user?.currency || 'INR');

  // Filter states
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'income' | 'expense'>('all');
  const [catFilter, setCatFilter] = useState('all');
  const [tagFilter, setTagFilter] = useState('');
  const [minAmount, setMinAmount] = useState('');
  const [maxAmount, setMaxAmount] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Form Modal States
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState('');

  // Form Fields
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');
  const [type, setType] = useState<'income' | 'expense'>('expense');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [isRecurring, setIsRecurring] = useState(false);
  const [recurringInterval, setRecurringInterval] = useState<'monthly' | 'weekly'>('monthly');

  const allTags = Array.from(new Set(transactions.flatMap(t => t.tags)));

  // Filtered transactions
  const filteredTxs = transactions.filter((tx) => {
    const matchesSearch = tx.title.toLowerCase().includes(search.toLowerCase()) || 
                          (tx.notes?.toLowerCase().includes(search.toLowerCase()) || false);
    const matchesType = typeFilter === 'all' || tx.type === typeFilter;
    const matchesCat = catFilter === 'all' || tx.category === catFilter;
    const matchesTag = !tagFilter || tx.tags.includes(tagFilter);
    const matchesMinAmount = !minAmount || tx.amount >= parseFloat(minAmount);
    const matchesMaxAmount = !maxAmount || tx.amount <= parseFloat(maxAmount);
    const matchesStartDate = !startDate || tx.date >= startDate;
    const matchesEndDate = !endDate || tx.date <= endDate;

    return matchesSearch && matchesType && matchesCat && matchesTag && matchesMinAmount && matchesMaxAmount && matchesStartDate && matchesEndDate;
  });

  const openAddModal = () => {
    setIsEditing(false);
    setTitle('');
    setAmount('');
    setCategory(type === 'income' ? customCategories.income[0] : customCategories.expense[0]);
    setDate(new Date().toISOString().split('T')[0]);
    setNotes('');
    setTagInput('');
    setIsRecurring(false);
    setShowModal(true);
  };

  const openEditModal = (tx: Transaction) => {
    setIsEditing(true);
    setEditingId(tx.id);
    setTitle(tx.title);
    setAmount(tx.amount.toString());
    setCategory(tx.category);
    setType(tx.type);
    setDate(tx.date);
    setNotes(tx.notes || '');
    setTagInput(tx.tags.join(', '));
    setIsRecurring(tx.isRecurring);
    setRecurringInterval(tx.recurringInterval || 'monthly');
    setShowModal(true);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !amount || !date) return;

    const parsedTags = tagInput
      .split(',')
      .map(tag => tag.trim())
      .filter(tag => tag.length > 0);

    const payload = {
      title,
      amount: parseFloat(amount),
      category,
      type,
      date,
      notes,
      tags: parsedTags.length > 0 ? parsedTags : ['General'],
      isRecurring,
      recurringInterval: isRecurring ? recurringInterval : undefined
    };

    if (isEditing) {
      editTransaction(editingId, payload);
    } else {
      addTransaction(payload);
    }

    setShowModal(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-white">Transaction Logs</h2>
          <p className="text-xs text-slate-400">Search, filter, and modify your ledger statements</p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-purple-500/10 hover:scale-[1.02] active:scale-[0.98] transition-all"
        >
          <Plus size={16} /> Add Transaction
        </button>
      </div>

      {/* Filters Panel */}
      <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-4">
        {/* Row 1: Search & Type */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative md:col-span-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              type="text"
              placeholder="Search by description or tags..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl py-2 pl-9 pr-4 text-xs focus:outline-none focus:border-purple-500 text-slate-800 dark:text-slate-100"
            />
          </div>
          <div>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as any)}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-700 dark:text-slate-300 focus:outline-none focus:border-purple-500"
            >
              <option value="all">All Types</option>
              <option value="income">Incomes</option>
              <option value="expense">Expenses</option>
            </select>
          </div>
          <div>
            <select
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-700 dark:text-slate-300 focus:outline-none focus:border-purple-500"
            >
              <option value="all">All Categories</option>
              {[...customCategories.income, ...customCategories.expense].map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Row 2: Advanced filters */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 pt-2 border-t border-slate-100 dark:border-slate-850">
          <div>
            <label className="text-[10px] text-slate-400 block mb-1 font-bold">Tag filter</label>
            <select
              value={tagFilter}
              onChange={(e) => setTagFilter(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-855 rounded-lg py-1.5 px-2 text-[11px] text-slate-400 focus:outline-none"
            >
              <option value="">Any Tag</option>
              {allTags.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="text-[10px] text-slate-400 block mb-1 font-bold">Min Amount</label>
            <input
              type="number"
              placeholder="e.g. 500"
              value={minAmount}
              onChange={(e) => setMinAmount(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-855 rounded-lg py-1.5 px-2 text-[11px] text-slate-400 focus:outline-none"
            />
          </div>
          <div>
            <label className="text-[10px] text-slate-400 block mb-1 font-bold">Max Amount</label>
            <input
              type="number"
              placeholder="e.g. 10000"
              value={maxAmount}
              onChange={(e) => setMaxAmount(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-855 rounded-lg py-1.5 px-2 text-[11px] text-slate-400 focus:outline-none"
            />
          </div>
          <div>
            <label className="text-[10px] text-slate-400 block mb-1 font-bold">Start Date</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-855 rounded-lg py-1.5 px-2 text-[11px] text-slate-400 focus:outline-none"
            />
          </div>
          <div className="col-span-2 md:col-span-1">
            <label className="text-[10px] text-slate-400 block mb-1 font-bold">End Date</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-855 rounded-lg py-1.5 px-2 text-[11px] text-slate-400 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Transactions List / Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-slate-850 flex justify-between items-center">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Statement Ledgers</h3>
          <span className="text-xs text-slate-500 font-medium">Showing {filteredTxs.length} items</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-850 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                <th className="py-3 px-6">Description</th>
                <th className="py-3 px-6">Category</th>
                <th className="py-3 px-6">Date</th>
                <th className="py-3 px-6">Tags</th>
                <th className="py-3 px-6">Type</th>
                <th className="py-3 px-6 text-right">Amount</th>
                <th className="py-3 px-6 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-850 text-xs">
              {filteredTxs.map((tx) => (
                <tr key={tx.id} className="hover:bg-slate-50 dark:hover:bg-slate-950/40 transition-colors">
                  <td className="py-4 px-6 font-semibold text-slate-800 dark:text-slate-100">
                    <div className="flex items-center gap-2.5">
                      <div>
                        <p>{tx.title}</p>
                        {tx.notes && <p className="text-[10px] text-slate-400 font-normal mt-0.5">{tx.notes}</p>}
                      </div>
                      {tx.isRecurring && (
                        <span className="p-1 rounded bg-purple-500/10 text-purple-400" title={`Recurring ${tx.recurringInterval}`}>
                          <Clock size={11} />
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-4 px-6 text-slate-500">{tx.category}</td>
                  <td className="py-4 px-6 text-slate-400">{tx.date}</td>
                  <td className="py-4 px-6">
                    <div className="flex flex-wrap gap-1">
                      {tx.tags.map((tag) => (
                        <span key={tag} className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-[10px] text-slate-500 dark:text-slate-400 font-semibold">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-bold ${
                      tx.type === 'income' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
                    }`}>
                      {tx.type === 'income' ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                      {tx.type}
                    </span>
                  </td>
                  <td className={`py-4 px-6 text-right font-black ${
                    tx.type === 'income' ? 'text-emerald-400' : 'text-rose-450 dark:text-rose-400'
                  }`}>
                    {tx.type === 'income' ? '+' : '-'}{currencySymbol}{tx.amount.toLocaleString()}
                  </td>
                  <td className="py-4 px-6 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => openEditModal(tx)}
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-purple-500 text-slate-400 hover:text-purple-400 transition"
                      >
                        <Edit2 size={12} />
                      </button>
                      <button
                        onClick={() => deleteTransaction(tx.id)}
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-rose-500 text-slate-400 hover:text-rose-450 dark:hover:text-rose-400 transition"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Transaction Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-2xl animate-scale-up">
            <h3 className="text-sm font-bold text-slate-800 dark:text-white mb-4">
              {isEditing ? 'Edit Transaction' : 'Add New Transaction'}
            </h3>

            <form onSubmit={handleFormSubmit} className="space-y-4 text-left">
              <div>
                <label className="text-[10px] font-bold text-slate-400 block mb-1">Title</label>
                <input
                  type="text"
                  placeholder="e.g. Starbucks Coffee"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:border-purple-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 block mb-1">Amount</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="350"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:border-purple-500"
                    required
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-400 block mb-1">Type</label>
                  <select
                    value={type}
                    onChange={(e) => {
                      const newType = e.target.value as 'income' | 'expense';
                      setType(newType);
                      setCategory(newType === 'income' ? customCategories.income[0] : customCategories.expense[0]);
                    }}
                    className="w-full bg-slate-55 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-800 dark:text-slate-100 focus:outline-none"
                  >
                    <option value="expense">Expense</option>
                    <option value="income">Income</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 block mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-slate-55 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-800 dark:text-slate-100 focus:outline-none"
                  >
                    {type === 'income'
                      ? customCategories.income.map(c => <option key={c} value={c}>{c}</option>)
                      : customCategories.expense.map(c => <option key={c} value={c}>{c}</option>)
                    }
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-400 block mb-1">Date</label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full bg-slate-55 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-800 dark:text-slate-100 focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 block mb-1">Tags (Comma Separated)</label>
                <div className="relative">
                  <Tag className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={14} />
                  <input
                    type="text"
                    placeholder="Personal, Food, Coffee"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    className="w-full bg-slate-55 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl py-2 pl-9 pr-3 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 block mb-1">Notes / Description (Optional)</label>
                <textarea
                  placeholder="Additional context details..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-slate-55 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-800 dark:text-slate-100 focus:outline-none h-16 resize-none"
                />
              </div>

              {/* Recurring Transaction Setup */}
              <div className="p-3 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl space-y-2">
                <label className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={isRecurring}
                    onChange={(e) => setIsRecurring(e.target.checked)}
                    className="rounded border-slate-300 text-purple-600 focus:ring-purple-500"
                  />
                  Mark as Recurring Transaction
                </label>
                {isRecurring && (
                  <div className="flex gap-2 items-center">
                    <span className="text-[10px] text-slate-400 font-bold uppercase">Interval:</span>
                    <select
                      value={recurringInterval}
                      onChange={(e) => setRecurringInterval(e.target.value as any)}
                      className="bg-transparent border-b border-slate-700 text-xs py-0.5"
                    >
                      <option value="monthly">Monthly</option>
                      <option value="weekly">Weekly</option>
                    </select>
                  </div>
                )}
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-2.5 border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-slate-150 hover:bg-slate-950 rounded-xl text-xs font-bold transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl text-xs font-bold transition"
                >
                  Confirm Log
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
