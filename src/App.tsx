import React, { useState, useEffect } from 'react';
import { 
  ActiveTab, 
  Customer, 
  Transaction, 
  CashbookExpense 
} from './types';
import { 
  INITIAL_CUSTOMERS, 
  INITIAL_TRANSACTIONS, 
  INITIAL_CASHBOOK_EXPENSES 
} from './data/sampleKhataData';
import { Header } from './components/Header';
import { CustomerLedgerView } from './components/CustomerLedgerView';
import { CashbookView } from './components/CashbookView';
import { AiReceiptScanner } from './components/AiReceiptScanner';
import { AiReminderGenerator } from './components/AiReminderGenerator';
import { AiRiskAnalytics } from './components/AiRiskAnalytics';
import { ProjectReportView } from './components/ProjectReportView';

export function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('customers');

  // LocalStorage state initialization
  const [customers, setCustomers] = useState<Customer[]>(() => {
    const saved = localStorage.getItem('khata_customers');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse customers localstorage', e);
      }
    }
    return INITIAL_CUSTOMERS;
  });

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('khata_transactions');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse transactions localstorage', e);
      }
    }
    return INITIAL_TRANSACTIONS;
  });

  const [cashbookExpenses, setCashbookExpenses] = useState<CashbookExpense[]>(() => {
    const saved = localStorage.getItem('khata_cashbook');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse cashbook localstorage', e);
      }
    }
    return INITIAL_CASHBOOK_EXPENSES;
  });

  const [reminderSelectedCustomer, setReminderSelectedCustomer] = useState<Customer | null>(null);

  // Sync state to LocalStorage
  useEffect(() => {
    localStorage.setItem('khata_customers', JSON.stringify(customers));
  }, [customers]);

  useEffect(() => {
    localStorage.setItem('khata_transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('khata_cashbook', JSON.stringify(cashbookExpenses));
  }, [cashbookExpenses]);

  // Recalculate net balances for customers
  const updateCustomerBalances = (updatedTxs: Transaction[], currentCusts: Customer[]) => {
    return currentCusts.map((cust) => {
      const custTxs = updatedTxs.filter((t) => t.customerId === cust.id);
      let net = 0;
      custTxs.forEach((t) => {
        if (!t.isSettled) {
          if (t.type === 'you_gave') {
            net += t.amount; // You will get
          } else {
            net -= t.amount; // You will give
          }
        }
      });
      return { ...cust, netBalance: net };
    });
  };

  // Handler: Add Customer
  const handleAddCustomer = (newCustomer: Customer) => {
    setCustomers((prev) => [newCustomer, ...prev]);
  };

  // Handler: Add Transaction
  const handleAddTransaction = (newTx: Transaction) => {
    const updatedTxs = [newTx, ...transactions];
    setTransactions(updatedTxs);
    setCustomers((prev) => updateCustomerBalances(updatedTxs, prev));
  };

  // Handler: Toggle Settle Transaction
  const handleToggleSettleTransaction = (txId: string) => {
    const updatedTxs = transactions.map((t) => {
      if (t.id === txId) {
        return { ...t, isSettled: !t.isSettled };
      }
      return t;
    });
    setTransactions(updatedTxs);
    setCustomers((prev) => updateCustomerBalances(updatedTxs, prev));
  };

  // Handler: Delete Customer
  const handleDeleteCustomer = (customerId: string) => {
    const updatedCusts = customers.filter((c) => c.id !== customerId);
    const updatedTxs = transactions.filter((t) => t.customerId !== customerId);
    setCustomers(updatedCusts);
    setTransactions(updatedTxs);
  };

  // Handler: Open WhatsApp Reminder
  const handleOpenAiReminderForCustomer = (cust: Customer) => {
    setReminderSelectedCustomer(cust);
    setActiveTab('ai_reminders');
  };

  // Handler: Add Cashbook item
  const handleAddCashbookItem = (item: CashbookExpense) => {
    setCashbookExpenses((prev) => [item, ...prev]);
  };

  // Handler: Delete Cashbook item
  const handleDeleteCashbookItem = (id: string) => {
    setCashbookExpenses((prev) => prev.filter((i) => i.id !== id));
  };

  // Metrics
  const totalReceivables = customers
    .filter((c) => c.netBalance > 0)
    .reduce((acc, curr) => acc + curr.netBalance, 0);

  const totalPayables = customers
    .filter((c) => c.netBalance < 0)
    .reduce((acc, curr) => acc + Math.abs(curr.netBalance), 0);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col selection:bg-emerald-500 selection:text-white">
      {/* Top Sticky Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        totalReceivables={totalReceivables}
        totalPayables={totalPayables}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'customers' && (
          <CustomerLedgerView
            customers={customers}
            transactions={transactions}
            onAddCustomer={handleAddCustomer}
            onAddTransaction={handleAddTransaction}
            onToggleSettleTransaction={handleToggleSettleTransaction}
            onDeleteCustomer={handleDeleteCustomer}
            onOpenAiReminderForCustomer={handleOpenAiReminderForCustomer}
          />
        )}

        {activeTab === 'cashbook' && (
          <CashbookView
            cashbookExpenses={cashbookExpenses}
            onAddCashbookItem={handleAddCashbookItem}
            onDeleteCashbookItem={handleDeleteCashbookItem}
          />
        )}

        {activeTab === 'ai_receipt' && (
          <AiReceiptScanner
            onImportToKhata={handleAddTransaction}
            onImportToCashbook={handleAddCashbookItem}
          />
        )}

        {activeTab === 'ai_reminders' && (
          <AiReminderGenerator
            customers={customers}
            preselectedCustomer={reminderSelectedCustomer}
          />
        )}

        {activeTab === 'ai_analytics' && (
          <AiRiskAnalytics
            customers={customers}
            totalReceivables={totalReceivables}
            totalPayables={totalPayables}
          />
        )}

        {activeTab === 'project_report' && <ProjectReportView />}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-4 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>
            <strong className="text-slate-400">KhataWallet AI</strong> • Digital Udhar Ledger & Expense Manager
          </p>
          <p className="text-[11px] text-slate-600">
            FastAPI + React 19 + Gemini 3.6 Flash • Vercel Ready
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
