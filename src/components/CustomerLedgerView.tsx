import React, { useState } from 'react';
import { Customer, Transaction, TransactionType } from '../types';
import { 
  Users, 
  Plus, 
  Search, 
  ArrowDownLeft, 
  ArrowUpRight, 
  Send, 
  Phone, 
  Mail, 
  Calendar, 
  Clock, 
  AlertCircle, 
  CheckCircle2, 
  Trash2, 
  X, 
  ChevronRight,
  Filter,
  Check
} from 'lucide-react';

interface CustomerLedgerViewProps {
  customers: Customer[];
  transactions: Transaction[];
  onAddCustomer: (newCustomer: Customer) => void;
  onAddTransaction: (newTx: Transaction) => void;
  onToggleSettleTransaction: (txId: string) => void;
  onDeleteCustomer: (customerId: string) => void;
  onOpenAiReminderForCustomer: (customer: Customer) => void;
}

export const CustomerLedgerView: React.FC<CustomerLedgerViewProps> = ({
  customers,
  transactions,
  onAddCustomer,
  onAddTransaction,
  onToggleSettleTransaction,
  onDeleteCustomer,
  onOpenAiReminderForCustomer,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<'all' | 'customer' | 'supplier' | 'friend' | 'overdue'>('all');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(customers[0] || null);

  // Modals
  const [showAddCustomerModal, setShowAddCustomerModal] = useState(false);
  const [showAddTxModal, setShowAddTxModal] = useState(false);

  // Add Customer Form state
  const [newCustName, setNewCustName] = useState('');
  const [newCustPhone, setNewCustPhone] = useState('');
  const [newCustEmail, setNewCustEmail] = useState('');
  const [newCustCategory, setNewCustCategory] = useState<'customer' | 'supplier' | 'friend' | 'staff'>('customer');
  const [newCustCreditLimit, setNewCustCreditLimit] = useState<number>(20000);
  const [newCustOpeningBalance, setNewCustOpeningBalance] = useState<string>('');
  const [newCustOpeningType, setNewCustOpeningType] = useState<TransactionType>('you_gave');
  const [newCustNotes, setNewCustNotes] = useState('');

  // Add Transaction Form state
  const [txType, setTxType] = useState<TransactionType>('you_gave'); // you_gave = Udhar given, you_got = payment received
  const [txAmount, setTxAmount] = useState<string>('');
  const [txCategory, setTxCategory] = useState<string>('Inventory Stock');
  const [txDate, setTxDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [txDueDate, setTxDueDate] = useState<string>('');
  const [txNote, setTxNote] = useState<string>('');

  const avatarBgs = [
    'bg-emerald-600', 'bg-indigo-600', 'bg-amber-600', 'bg-rose-600', 'bg-teal-600', 'bg-purple-600', 'bg-cyan-600'
  ];

  // Filtered Customers
  const filteredCustomers = customers.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.phone.includes(searchQuery);

    if (!matchesSearch) return false;

    if (filterCategory === 'overdue') return c.netBalance > 10000;
    if (filterCategory !== 'all') return c.category === filterCategory;
    return true;
  });

  const activeCustomerTxs = selectedCustomer
    ? transactions.filter((t) => t.customerId === selectedCustomer.id)
    : [];

  const handleCreateCustomerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustName.trim() || !newCustPhone.trim()) return;

    const openingVal = Number(newCustOpeningBalance) || 0;

    const created: Customer = {
      id: `cust-${Date.now()}`,
      name: newCustName.trim(),
      phone: newCustPhone.trim(),
      email: newCustEmail.trim() || undefined,
      category: newCustCategory,
      netBalance: 0,
      creditLimit: Number(newCustCreditLimit) || 20000,
      notes: newCustNotes.trim() || undefined,
      avatarBg: avatarBgs[Math.floor(Math.random() * avatarBgs.length)],
      createdAt: new Date().toISOString().split('T')[0],
      lastTransactionDate: new Date().toISOString().split('T')[0],
    };

    onAddCustomer(created);

    if (openingVal > 0) {
      onAddTransaction({
        id: `tx-${Date.now()}`,
        customerId: created.id,
        type: newCustOpeningType,
        amount: openingVal,
        description: 'Opening Balance (الرصيد الافتتاحي)',
        date: new Date().toISOString().split('T')[0],
        dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        isSettled: false,
        aiFlagged: false,
      });
    }

    setSelectedCustomer(created);
    setShowAddCustomerModal(false);

    // Reset fields
    setNewCustName('');
    setNewCustPhone('');
    setNewCustEmail('');
    setNewCustOpeningBalance('');
    setNewCustNotes('');
  };

  const handleCreateTxSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomer || !txAmount || Number(txAmount) <= 0) return;

    const amountNum = Number(txAmount);
    const newTx: Transaction = {
      id: `tx-${Date.now()}`,
      customerId: selectedCustomer.id,
      customerName: selectedCustomer.name,
      type: txType,
      amount: amountNum,
      date: txDate,
      dueDate: txDueDate || undefined,
      note: txNote.trim() || (txType === 'you_gave' ? 'Credit Extended' : 'Payment Received'),
      category: txCategory,
      createdAt: new Date().toISOString(),
    };

    onAddTransaction(newTx);
    setShowAddTxModal(false);

    // Reset tx inputs
    setTxAmount('');
    setTxNote('');
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Banner / Actions */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-emerald-400" />
            <span>Digital Udhar Khata Ledger (حسابات العملاء)</span>
          </h2>
          <p className="text-xs text-slate-400">
            Track customer credit (Udhar), record payments received, and manage supplier accounts.
          </p>
        </div>

        <button
          onClick={() => setShowAddCustomerModal(true)}
          className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs rounded-xl shadow-lg shadow-emerald-950/50 flex items-center space-x-2 transition-all cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Account</span>
        </button>
      </div>

      {/* Main Grid: Left Customer List, Right Detailed Ledger */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* CUSTOMER LIST (4 Cols) */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-4 flex flex-col h-[650px]">
          {/* Search & Filter Bar */}
          <div className="space-y-2.5 shrink-0">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search name or phone..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 font-sans"
              />
            </div>

            <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
              <button
                onClick={() => setFilterCategory('all')}
                className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                  filterCategory === 'all'
                    ? 'bg-slate-800 text-white border border-slate-700'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                All ({customers.length})
              </button>
              <button
                onClick={() => setFilterCategory('customer')}
                className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                  filterCategory === 'customer'
                    ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Customers
              </button>
              <button
                onClick={() => setFilterCategory('supplier')}
                className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                  filterCategory === 'supplier'
                    ? 'bg-indigo-950 text-indigo-300 border border-indigo-800'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Suppliers
              </button>
              <button
                onClick={() => setFilterCategory('overdue')}
                className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                  filterCategory === 'overdue'
                    ? 'bg-rose-950 text-rose-300 border border-rose-800'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                High Receivables
              </button>
            </div>
          </div>

          {/* Accounts Scroll Area */}
          <div className="flex-1 overflow-y-auto space-y-2 pr-1">
            {filteredCustomers.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500 space-y-2">
                <Users className="w-8 h-8 mx-auto text-slate-600" />
                <p>No customer or supplier accounts found.</p>
              </div>
            ) : (
              filteredCustomers.map((c) => {
                const isSelected = selectedCustomer?.id === c.id;
                const isGet = c.netBalance > 0;
                const isGive = c.netBalance < 0;

                return (
                  <div
                    key={c.id}
                    onClick={() => setSelectedCustomer(c)}
                    className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                      isSelected
                        ? 'bg-slate-800/90 border-emerald-500 shadow-md'
                        : 'bg-slate-950/60 border-slate-800/80 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center space-x-3 truncate">
                      <div className={`w-9 h-9 rounded-xl ${c.avatarBg} text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-inner`}>
                        {c.name.substring(0, 2).toUpperCase()}
                      </div>
                      <div className="truncate">
                        <h4 className="text-xs font-bold text-white truncate">{c.name}</h4>
                        <p className="text-[10px] text-slate-400 font-mono">{c.phone}</p>
                      </div>
                    </div>

                    <div className="text-right shrink-0 pl-2">
                      <span className={`text-xs font-black font-mono block ${isGet ? 'text-emerald-400' : isGive ? 'text-rose-400' : 'text-slate-400'}`}>
                        {isGet && `+Rs/SAR ${c.netBalance.toLocaleString()}`}
                        {isGive && `-Rs/SAR ${Math.abs(c.netBalance).toLocaleString()}`}
                        {c.netBalance === 0 && 'Settled (0)'}
                      </span>
                      <span className="text-[9px] text-slate-500 uppercase tracking-wider block font-medium">
                        {isGet ? 'You Will Get' : isGive ? 'You Will Give' : 'Clean Khata'}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* DETAILED TRANSACTIONS & KHATA LEDGER (7 Cols) */}
        <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-5 flex flex-col min-h-[650px]">
          {selectedCustomer ? (
            <>
              {/* Account Header */}
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center space-x-3">
                  <div className={`w-11 h-11 rounded-xl ${selectedCustomer.avatarBg} text-white font-bold text-sm flex items-center justify-center shadow-lg shrink-0`}>
                    {selectedCustomer.name.substring(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                      <span>{selectedCustomer.name}</span>
                      <span className="text-[10px] font-bold uppercase tracking-wider bg-slate-800 text-slate-300 px-2 py-0.5 rounded border border-slate-700">
                        {selectedCustomer.category}
                      </span>
                    </h3>
                    <p className="text-xs text-slate-400 flex items-center gap-3">
                      <span><Phone className="w-3 h-3 inline mr-1 text-slate-500" />{selectedCustomer.phone}</span>
                      {selectedCustomer.email && <span><Mail className="w-3 h-3 inline mr-1 text-slate-500" />{selectedCustomer.email}</span>}
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => onOpenAiReminderForCustomer(selectedCustomer)}
                    className="px-3 py-2 bg-emerald-950 hover:bg-emerald-900 border border-emerald-800/80 text-emerald-300 text-xs font-bold rounded-xl flex items-center space-x-1.5 transition-all cursor-pointer"
                    title="Generate WhatsApp payment reminder using AI"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>WhatsApp Reminder</span>
                  </button>

                  <button
                    onClick={() => setShowAddTxModal(true)}
                    className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold rounded-xl shadow-md flex items-center space-x-1.5 transition-all cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Entry</span>
                  </button>
                </div>
              </div>

              {/* Net Balance Status Card */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Net Balance Status</span>
                  <p className={`text-sm font-black font-mono mt-0.5 ${selectedCustomer.netBalance > 0 ? 'text-emerald-400' : selectedCustomer.netBalance < 0 ? 'text-rose-400' : 'text-slate-300'}`}>
                    {selectedCustomer.netBalance > 0 && `You Will Get Rs/SAR ${selectedCustomer.netBalance.toLocaleString()}`}
                    {selectedCustomer.netBalance < 0 && `You Will Give Rs/SAR ${Math.abs(selectedCustomer.netBalance).toLocaleString()}`}
                    {selectedCustomer.netBalance === 0 && 'Account Cleared'}
                  </p>
                </div>

                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Credit Limit Allowed</span>
                  <p className="text-sm font-bold text-slate-200 font-mono mt-0.5">
                    Rs/SAR {(selectedCustomer.creditLimit || 20000).toLocaleString()}
                  </p>
                </div>

                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total Entries</span>
                  <p className="text-sm font-bold text-slate-200 font-mono mt-0.5">
                    {activeCustomerTxs.length} Transactions
                  </p>
                </div>
              </div>

              {/* Transaction History List */}
              <div className="flex-1 space-y-3">
                <div className="flex items-center justify-between pb-1 border-b border-slate-800">
                  <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Ledger Statement & History</h4>
                  <span className="text-[10px] text-slate-500">Showing all entries</span>
                </div>

                <div className="space-y-2 overflow-y-auto max-h-[380px] pr-1">
                  {activeCustomerTxs.length === 0 ? (
                    <div className="p-8 text-center text-xs text-slate-500 border border-dashed border-slate-800 rounded-xl">
                      No transaction entries recorded for {selectedCustomer.name} yet. Click "Add Entry" above.
                    </div>
                  ) : (
                    activeCustomerTxs.map((tx) => {
                      const isGave = tx.type === 'you_gave';

                      return (
                        <div
                          key={tx.id}
                          className="bg-slate-950 p-3.5 rounded-xl border border-slate-800/80 hover:border-slate-700 transition-all flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center space-x-3">
                            <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 font-bold ${isGave ? 'bg-rose-950 text-rose-400 border border-rose-800' : 'bg-emerald-950 text-emerald-400 border border-emerald-800'}`}>
                              {isGave ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownLeft className="w-4 h-4" />}
                            </div>

                            <div>
                              <div className="flex items-center space-x-2">
                                <h5 className="text-xs font-bold text-white">{tx.note || tx.category}</h5>
                                <span className={`text-[9px] font-bold uppercase px-1.5 py-0.2 rounded ${isGave ? 'bg-rose-950 text-rose-300' : 'bg-emerald-950 text-emerald-300'}`}>
                                  {isGave ? 'Gave Udhar (-)' : 'Got Payment (+)'}
                                </span>
                              </div>
                              <p className="text-[10px] text-slate-400 flex items-center gap-2 mt-0.5">
                                <span><Calendar className="w-3 h-3 inline mr-0.5" />{tx.date}</span>
                                {tx.dueDate && <span className="text-amber-400 font-semibold">Due: {tx.dueDate}</span>}
                              </p>
                            </div>
                          </div>

                          <div className="text-right">
                            <span className={`text-sm font-black font-mono block ${isGave ? 'text-rose-400' : 'text-emerald-400'}`}>
                              {isGave ? `-Rs/SAR ${tx.amount.toLocaleString()}` : `+Rs/SAR ${tx.amount.toLocaleString()}`}
                            </span>
                            <button
                              onClick={() => onToggleSettleTransaction(tx.id)}
                              className={`text-[10px] font-bold px-2 py-0.5 rounded cursor-pointer transition-colors ${
                                tx.isSettled
                                  ? 'bg-slate-800 text-slate-400'
                                  : 'bg-emerald-950 text-emerald-300 hover:bg-emerald-900'
                              }`}
                            >
                              {tx.isSettled ? '✓ Settled' : 'Mark Settled'}
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="p-12 text-center text-slate-500 space-y-2 my-auto">
              <Users className="w-12 h-12 mx-auto text-slate-700" />
              <p className="text-sm font-bold text-slate-300">Select an Account to View Ledger</p>
              <p className="text-xs text-slate-500">Or add a new customer / supplier from the left sidebar.</p>
            </div>
          )}
        </div>
      </div>

      {/* MODAL 1: ADD NEW CUSTOMER ACCOUNT */}
      {showAddCustomerModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Users className="w-4 h-4 text-emerald-400" />
                <span>Add Customer / Supplier Account</span>
              </h3>
              <button
                onClick={() => setShowAddCustomerModal(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCustomerSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Full Name / Business Name *</label>
                <input
                  type="text"
                  required
                  value={newCustName}
                  onChange={(e) => setNewCustName(e.target.value)}
                  placeholder="e.g., Tariq General Store / Ali Ahmed"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-emerald-500 font-sans"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">Mobile / WhatsApp *</label>
                  <input
                    type="text"
                    required
                    value={newCustPhone}
                    onChange={(e) => setNewCustPhone(e.target.value)}
                    placeholder="+92 300 1234567"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-emerald-500 font-sans"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">Account Category</label>
                  <select
                    value={newCustCategory}
                    onChange={(e) => setNewCustCategory(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-emerald-500 font-sans"
                  >
                    <option value="customer">Customer (عميل)</option>
                    <option value="supplier">Supplier (مورد)</option>
                    <option value="friend">Friend / Relative</option>
                    <option value="staff">Staff / Advance</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">Credit Limit (Rs / SAR)</label>
                  <input
                    type="number"
                    value={newCustCreditLimit}
                    onChange={(e) => setNewCustCreditLimit(Number(e.target.value))}
                    placeholder="20000"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-emerald-500 font-sans"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">Opening Balance (Optional)</label>
                  <input
                    type="number"
                    value={newCustOpeningBalance}
                    onChange={(e) => setNewCustOpeningBalance(e.target.value)}
                    placeholder="0"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-emerald-500 font-mono"
                  />
                </div>
              </div>

              {Number(newCustOpeningBalance) > 0 && (
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-2">
                  <label className="text-xs font-bold text-slate-300 block">Opening Balance Type</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setNewCustOpeningType('you_gave')}
                      className={`py-1.5 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        newCustOpeningType === 'you_gave'
                          ? 'bg-rose-600 text-white'
                          : 'bg-slate-900 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      You Will Get (Udhar -)
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewCustOpeningType('you_got')}
                      className={`py-1.5 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        newCustOpeningType === 'you_got'
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-900 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      You Will Give (Advance +)
                    </button>
                  </div>
                </div>
              )}

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Notes / Address (Optional)</label>
                <textarea
                  rows={2}
                  value={newCustNotes}
                  onChange={(e) => setNewCustNotes(e.target.value)}
                  placeholder="Location or credit settlement terms..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-emerald-500 font-sans"
                />
              </div>

              <div className="pt-2 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowAddCustomerModal(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold rounded-xl shadow-md cursor-pointer"
                >
                  Create Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: ADD TRANSACTION ENTRY */}
      {showAddTxModal && selectedCustomer && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-base font-bold text-white">
                Add Entry for {selectedCustomer.name}
              </h3>
              <button
                onClick={() => setShowAddTxModal(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateTxSubmit} className="space-y-4">
              {/* Type Toggle: Gave Udhar vs Got Payment */}
              <div className="grid grid-cols-2 gap-2 bg-slate-950 p-1.5 rounded-xl border border-slate-800">
                <button
                  type="button"
                  onClick={() => setTxType('you_gave')}
                  className={`py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center space-x-1 cursor-pointer ${
                    txType === 'you_gave'
                      ? 'bg-rose-600 text-white shadow-md'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <ArrowUpRight className="w-4 h-4" />
                  <span>You Gave (Udhar -)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setTxType('you_got')}
                  className={`py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center space-x-1 cursor-pointer ${
                    txType === 'you_got'
                      ? 'bg-emerald-600 text-white shadow-md'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <ArrowDownLeft className="w-4 h-4" />
                  <span>You Got (Got Payment +)</span>
                </button>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Amount (Rs / SAR) *</label>
                <input
                  type="number"
                  required
                  value={txAmount}
                  onChange={(e) => setTxAmount(e.target.value)}
                  placeholder="e.g. 5000"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm font-bold text-white focus:outline-none focus:border-emerald-500 font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">Date</label>
                  <input
                    type="date"
                    value={txDate}
                    onChange={(e) => setTxDate(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 font-sans"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">Payment Due Date</label>
                  <input
                    type="date"
                    value={txDueDate}
                    onChange={(e) => setTxDueDate(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 font-sans"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Note / Description</label>
                <input
                  type="text"
                  value={txNote}
                  onChange={(e) => setTxNote(e.target.value)}
                  placeholder="e.g., 5 Bags Rice stock / Partial payment received"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-emerald-500 font-sans"
                />
              </div>

              <div className="pt-2 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowAddTxModal(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 text-xs font-bold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={`px-5 py-2 text-white text-xs font-extrabold rounded-xl shadow-md cursor-pointer ${
                    txType === 'you_gave' ? 'bg-rose-600 hover:bg-rose-500' : 'bg-emerald-600 hover:bg-emerald-500'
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
