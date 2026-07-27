import React, { useState } from 'react';
import { CashbookExpense } from '../types';
import { 
  BookOpen, 
  Plus, 
  ArrowDownLeft, 
  ArrowUpRight, 
  Wallet, 
  CreditCard, 
  Building2, 
  Calendar, 
  Tag, 
  Trash2, 
  X, 
  TrendingUp, 
  DollarSign 
} from 'lucide-react';

interface CashbookViewProps {
  cashbookExpenses: CashbookExpense[];
  onAddCashbookItem: (item: CashbookExpense) => void;
  onDeleteCashbookItem: (id: string) => void;
}

export const CashbookView: React.FC<CashbookViewProps> = ({
  cashbookExpenses,
  onAddCashbookItem,
  onDeleteCashbookItem,
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [itemType, setItemType] = useState<'cash_in' | 'cash_out'>('cash_out');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Direct Sales');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'online_bank' | 'upi_wallet' | 'card'>('cash');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [note, setNote] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'cash_in' | 'cash_out'>('all');

  const totalCashIn = cashbookExpenses
    .filter((e) => e.type === 'cash_in')
    .reduce((acc, curr) => acc + curr.amount, 0);

  const totalCashOut = cashbookExpenses
    .filter((e) => e.type === 'cash_out')
    .reduce((acc, curr) => acc + curr.amount, 0);

  const netCashflow = totalCashIn - totalCashOut;

  const categoriesCashIn = ['Direct Sales', 'Online Order Sales', 'Service Fee', 'Refund Received', 'Capital Invested'];
  const categoriesCashOut = ['Shop Rent', 'Utilities', 'Inventory Stock', 'Staff Salary', 'Personal', 'Groceries', 'Transport'];

  const filteredItems = cashbookExpenses.filter((e) => {
    if (filterType === 'all') return true;
    return e.type === filterType;
  });

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || Number(amount) <= 0) return;

    const newItem: CashbookExpense = {
      id: `cb-${Date.now()}`,
      type: itemType,
      amount: Number(amount),
      category: category,
      date: date,
      paymentMethod: paymentMethod,
      note: note.trim() || (itemType === 'cash_in' ? 'Income Entry' : 'Expense Entry'),
      createdAt: new Date().toISOString(),
    };

    onAddCashbookItem(newItem);
    setShowAddModal(false);

    // Reset inputs
    setAmount('');
    setNote('');
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xl">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-emerald-400" />
            <span>Daily Cashbook & Expense Tracker (مصاريف و مداخيل)</span>
          </h2>
          <p className="text-xs text-slate-400">
            Record counter sales, shop rents, utility bills, and daily business cashflow.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => {
              setItemType('cash_in');
              setCategory('Direct Sales');
              setShowAddModal(true);
            }}
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs rounded-xl shadow-lg flex items-center space-x-1.5 transition-all cursor-pointer"
          >
            <ArrowDownLeft className="w-4 h-4" />
            <span>+ Cash In</span>
          </button>

          <button
            onClick={() => {
              setItemType('cash_out');
              setCategory('Shop Rent');
              setShowAddModal(true);
            }}
            className="px-4 py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-xs rounded-xl shadow-lg flex items-center space-x-1.5 transition-all cursor-pointer"
          >
            <ArrowUpRight className="w-4 h-4" />
            <span>- Cash Out</span>
          </button>
        </div>
      </div>

      {/* Cashflow Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-900 border border-emerald-800/60 rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Cash In (Income)</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-950 border border-emerald-800 text-emerald-400 flex items-center justify-center font-bold">
              <ArrowDownLeft className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-emerald-400 font-mono">
            +Rs/SAR {totalCashIn.toLocaleString()}
          </p>
          <p className="text-[11px] text-slate-400">Counter sales & incoming payments</p>
        </div>

        <div className="bg-slate-900 border border-rose-800/60 rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Cash Out (Expenses)</span>
            <div className="w-8 h-8 rounded-xl bg-rose-950 border border-rose-800 text-rose-400 flex items-center justify-center font-bold">
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-rose-400 font-mono">
            -Rs/SAR {totalCashOut.toLocaleString()}
          </p>
          <p className="text-[11px] text-slate-400">Rent, utilities, stock & personal</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Net Cash Position</span>
            <div className="w-8 h-8 rounded-xl bg-slate-950 border border-slate-800 text-slate-300 flex items-center justify-center font-bold">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <p className={`text-2xl font-black font-mono ${netCashflow >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
            {netCashflow >= 0 ? `+Rs/SAR ${netCashflow.toLocaleString()}` : `-Rs/SAR ${Math.abs(netCashflow).toLocaleString()}`}
          </p>
          <p className="text-[11px] text-slate-400">Net daily liquidity status</p>
        </div>
      </div>

      {/* Filter and Feed */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
          <h3 className="text-sm font-bold text-white">Cashbook Entries & Statements</h3>

          <div className="flex gap-2">
            <button
              onClick={() => setFilterType('all')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                filterType === 'all'
                  ? 'bg-slate-800 text-white border border-slate-700'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              All ({cashbookExpenses.length})
            </button>
            <button
              onClick={() => setFilterType('cash_in')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                filterType === 'cash_in'
                  ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Income Only
            </button>
            <button
              onClick={() => setFilterType('cash_out')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                filterType === 'cash_out'
                  ? 'bg-rose-950 text-rose-300 border border-rose-800'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Expenses Only
            </button>
          </div>
        </div>

        <div className="space-y-2.5">
          {filteredItems.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              No cashbook entries found for this filter.
            </div>
          ) : (
            filteredItems.map((item) => {
              const isIncome = item.type === 'cash_in';

              return (
                <div
                  key={item.id}
                  className="bg-slate-950 p-3.5 rounded-xl border border-slate-800/80 hover:border-slate-700 transition-all flex items-center justify-between gap-3"
                >
                  <div className="flex items-center space-x-3">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 font-bold ${isIncome ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' : 'bg-rose-950 text-rose-400 border border-rose-800'}`}>
                      {isIncome ? <ArrowDownLeft className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}
                    </div>

                    <div>
                      <h4 className="text-xs font-bold text-white">{item.note}</h4>
                      <p className="text-[10px] text-slate-400 flex items-center gap-2 mt-0.5">
                        <span className="bg-slate-800 text-slate-300 px-1.5 py-0.2 rounded font-semibold">{item.category}</span>
                        <span>• {item.date}</span>
                        <span className="capitalize">• {item.paymentMethod.replace('_', ' ')}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <span className={`text-sm font-black font-mono ${isIncome ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {isIncome ? `+Rs/SAR ${item.amount.toLocaleString()}` : `-Rs/SAR ${item.amount.toLocaleString()}`}
                    </span>

                    <button
                      onClick={() => onDeleteCashbookItem(item.id)}
                      className="p-1.5 text-slate-500 hover:text-rose-400 rounded-lg transition-colors cursor-pointer"
                      title="Delete record"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* ADD CASHBOOK ENTRY MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-base font-bold text-white">
                {itemType === 'cash_in' ? 'Record Income (+ Cash In)' : 'Record Expense (- Cash Out)'}
              </h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-white p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-2 bg-slate-950 p-1.5 rounded-xl border border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    setItemType('cash_in');
                    setCategory('Direct Sales');
                  }}
                  className={`py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    itemType === 'cash_in' ? 'bg-emerald-600 text-white' : 'text-slate-400'
                  }`}
                >
                  + Cash In (Income)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setItemType('cash_out');
                    setCategory('Shop Rent');
                  }}
                  className={`py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    itemType === 'cash_out' ? 'bg-rose-600 text-white' : 'text-slate-400'
                  }`}
                >
                  - Cash Out (Expense)
                </button>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Amount (Rs / SAR) *</label>
                <input
                  type="number"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="e.g. 15000"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm font-bold text-white focus:outline-none focus:border-emerald-500 font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 font-sans"
                  >
                    {(itemType === 'cash_in' ? categoriesCashIn : categoriesCashOut).map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">Payment Method</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 font-sans"
                  >
                    <option value="cash">Cash (كاش)</option>
                    <option value="online_bank">Bank Transfer</option>
                    <option value="upi_wallet">JazzCash / STC Pay / Wallet</option>
                    <option value="card">Card Payment</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Date</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 font-sans"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Note / Description</label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="e.g., Shop July Rent / Electric bill payment"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-emerald-500 font-sans"
                />
              </div>

              <div className="pt-2 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 text-xs font-bold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={`px-5 py-2 text-white text-xs font-extrabold rounded-xl shadow-md cursor-pointer ${
                    itemType === 'cash_in' ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-rose-600 hover:bg-rose-500'
                  }`}
                >
                  Save Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
