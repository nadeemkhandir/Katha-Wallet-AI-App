import React from 'react';
import { ActiveTab } from '../types';
import { 
  Wallet, 
  Users, 
  BookOpen, 
  Receipt, 
  MessageSquare, 
  TrendingUp, 
  FileText, 
  ArrowUpRight, 
  ArrowDownLeft,
  Sparkles
} from 'lucide-react';

interface HeaderProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  totalReceivables: number;
  totalPayables: number;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  totalReceivables,
  totalPayables,
}) => {
  const netBalance = totalReceivables - totalPayables;

  const tabs = [
    { id: 'customers' as ActiveTab, label: 'Khata Ledger', labelSub: 'حسابات العملاء', icon: Users },
    { id: 'cashbook' as ActiveTab, label: 'Cashbook', labelSub: 'مصاريف و مداخيل', icon: BookOpen },
    { id: 'ai_receipt' as ActiveTab, label: 'AI Receipt OCR', labelSub: 'ماسح الفواتير', icon: Receipt },
    { id: 'ai_reminders' as ActiveTab, label: 'WhatsApp Reminders', labelSub: 'تذكير الديون', icon: MessageSquare },
    { id: 'ai_analytics' as ActiveTab, label: 'AI Risk Advisor', labelSub: 'تحليل المخاطر', icon: TrendingUp },
    { id: 'project_report' as ActiveTab, label: 'Project Report & FastAPI', labelSub: 'تقرير المشروع', icon: FileText },
  ];

  return (
    <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-40 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Branding & Summary Strip */}
        <div className="flex flex-col md:flex-row md:items-center justify-between py-3.5 gap-3 border-b border-slate-800/80">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-600 via-teal-500 to-cyan-500 p-0.5 shadow-md shadow-emerald-950">
              <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center text-emerald-400">
                <Wallet className="w-5 h-5" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-extrabold text-white tracking-tight">
                  KhataWallet <span className="text-emerald-400 font-black">AI</span>
                </h1>
                <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded-full border border-emerald-800/80 flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  <span>Gemini 3.6 Flash</span>
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Smart Digital Udhar Ledger & Expense Manager • FastAPI + React
              </p>
            </div>
          </div>

          {/* Quick Balance Summary Pills */}
          <div className="flex items-center gap-2.5 overflow-x-auto pb-1 md:pb-0">
            {/* You Will Get */}
            <div className="bg-slate-950 border border-emerald-800/50 rounded-xl px-3 py-1.5 flex items-center space-x-2 shrink-0">
              <div className="w-6 h-6 rounded-lg bg-emerald-950 text-emerald-400 flex items-center justify-center text-xs font-bold">
                <ArrowDownLeft className="w-3.5 h-3.5" />
              </div>
              <div>
                <span className="text-[9px] uppercase tracking-wider font-bold text-slate-400 block">You Will Get</span>
                <span className="text-xs font-black text-emerald-400 font-mono">
                  Rs/SAR {totalReceivables.toLocaleString()}
                </span>
              </div>
            </div>

            {/* You Will Give */}
            <div className="bg-slate-950 border border-rose-800/50 rounded-xl px-3 py-1.5 flex items-center space-x-2 shrink-0">
              <div className="w-6 h-6 rounded-lg bg-rose-950 text-rose-400 flex items-center justify-center text-xs font-bold">
                <ArrowUpRight className="w-3.5 h-3.5" />
              </div>
              <div>
                <span className="text-[9px] uppercase tracking-wider font-bold text-slate-400 block">You Will Give</span>
                <span className="text-xs font-black text-rose-400 font-mono">
                  Rs/SAR {totalPayables.toLocaleString()}
                </span>
              </div>
            </div>

            {/* Net Position */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 flex items-center space-x-2 shrink-0">
              <div>
                <span className="text-[9px] uppercase tracking-wider font-bold text-slate-400 block">Net Balance</span>
                <span className={`text-xs font-black font-mono ${netBalance >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {netBalance >= 0 ? `+${netBalance.toLocaleString()}` : netBalance.toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex space-x-1 sm:space-x-2 overflow-x-auto py-2.5 no-scrollbar">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer shrink-0 ${
                  isActive
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-950/60'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/80'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
