import React, { useState } from 'react';
import { AiParsedReceipt, Transaction, CashbookExpense } from '../types';
import { 
  Receipt, 
  Sparkles, 
  CheckCircle, 
  AlertCircle, 
  FileText, 
  ArrowRight, 
  Plus, 
  DollarSign, 
  ShoppingBag, 
  Building 
} from 'lucide-react';

interface AiReceiptScannerProps {
  onImportToKhata: (tx: Transaction) => void;
  onImportToCashbook: (item: CashbookExpense) => void;
}

export const AiReceiptScanner: React.FC<AiReceiptScannerProps> = ({
  onImportToKhata,
  onImportToCashbook,
}) => {
  const [inputText, setInputText] = useState(
    'INVOICE #9821 - Hassan Electronics Wholesale Riyadh. Date: 2026-07-25. 10x Inverter Cables @ 350 SAR = 3,500 SAR. 2x Solar Batteries @ 1,800 SAR = 3,600 SAR. Total Amount: 7,100 SAR. Customer: Tariq General Store. Payment Status: Outstanding Udhar Credit.'
  );
  const [isLoading, setIsLoading] = useState(false);
  const [parsedResult, setParsedResult] = useState<AiParsedReceipt | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [importSuccessMsg, setImportSuccessMsg] = useState<string | null>(null);

  const sampleReceipts = [
    {
      title: 'Wholesale Invoice (فاتورة جملة إلكترونيات)',
      text: 'INVOICE #9821 - Hassan Electronics Wholesale Riyadh. Date: 2026-07-25. 10x Inverter Cables @ 350 SAR = 3,500 SAR. 2x Solar Batteries @ 1,800 SAR = 3,600 SAR. Total Amount: 7,100 SAR. Customer: Tariq General Store. Payment Status: Outstanding Udhar Credit.',
    },
    {
      title: 'Store Grocery Receipt (فاتورة بضائع أرز و زيوك)',
      text: 'Al-Madina Rice & Oil Depot. Date: 26/07/2026. Items: 15 Bags Super Basmati Rice (Rs 3,800/bag = 57,000 PKR), 5 Tin Cooking Oil 16L (Rs 6,200/tin = 31,000 PKR). Net Payable Total: 88,000 PKR. Bill for: Tariq Wholesale General Store.',
    },
    {
      title: 'Shop Rent & Utility Expense Receipt',
      text: 'Property Commercial Receipt. Shop #14 Main Market. July 2026 Monthly Rent: 15,000 SAR. Paid via Online Bank Transfer on 25-07-2026. Landlord: Sheikh Abdullah Al-Otaibi.',
    },
  ];

  const handleParseAi = async () => {
    if (!inputText.trim()) return;
    setIsLoading(true);
    setErrorMsg(null);
    setParsedResult(null);
    setImportSuccessMsg(null);

    try {
      const res = await fetch('/api/parse-receipt-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ receiptText: inputText }),
      });

      const data = await res.json();
      if (res.ok) {
        setParsedResult(data);
      } else {
        throw new Error(data.error || 'Failed to parse receipt with AI');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Error communicating with AI server');
    } finally {
      setIsLoading(false);
    }
  };

  const handleImportToKhataClick = () => {
    if (!parsedResult) return;
    const newTx: Transaction = {
      id: `tx-ai-${Date.now()}`,
      customerId: 'cust-101', // defaults to selected or Tariq Store
      customerName: parsedResult.suggestedCustomerName || parsedResult.vendorName || 'General Customer',
      type: parsedResult.transactionType || 'you_gave',
      amount: parsedResult.totalAmount,
      date: parsedResult.transactionDate || new Date().toISOString().split('T')[0],
      note: `[AI Receipt Import] ${parsedResult.summary}`,
      category: parsedResult.detectedCategory || 'Invoice Udhar',
      createdAt: new Date().toISOString(),
    };

    onImportToKhata(newTx);
    setImportSuccessMsg(`Successfully imported Rs/SAR ${parsedResult.totalAmount} entry into Customer Khata Ledger!`);
  };

  const handleImportToCashbookClick = () => {
    if (!parsedResult) return;
    const newCashbook: CashbookExpense = {
      id: `cb-ai-${Date.now()}`,
      type: parsedResult.transactionType === 'you_got' ? 'cash_in' : 'cash_out',
      amount: parsedResult.totalAmount,
      category: parsedResult.detectedCategory || 'Inventory Stock',
      date: parsedResult.transactionDate || new Date().toISOString().split('T')[0],
      paymentMethod: 'cash',
      note: `[AI OCR] ${parsedResult.vendorName} - ${parsedResult.summary}`,
      createdAt: new Date().toISOString(),
    };

    onImportToCashbook(newCashbook);
    setImportSuccessMsg(`Successfully imported Rs/SAR ${parsedResult.totalAmount} into Daily Cashbook!`);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Intro Banner */}
      <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-slate-900 border border-emerald-800/60 rounded-2xl p-5 md:p-6 text-white shadow-xl">
        <div className="space-y-2">
          <div className="inline-flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-emerald-400 bg-emerald-950 px-3 py-1 rounded-full border border-emerald-700">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Receipt & Invoice OCR Scanner (ماسح الفواتير الذكي)</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white">
            Paste Receipt, Invoice Text, or Bill Description
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
            Powered by Gemini 3.6 Flash. Automatically extracts total amount, vendor, date, line items, and imports directly into your Khata Ledger or Cashbook!
          </p>
        </div>
      </div>

      {/* Preset Samples */}
      <div className="space-y-2">
        <label className="text-xs font-bold text-slate-300 block">Try Preset Sample Receipts (نماذج جاهزة):</label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {sampleReceipts.map((s, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setInputText(s.text)}
              className="p-3 bg-slate-900 hover:bg-slate-800 text-left border border-slate-800 rounded-xl space-y-1 transition-all cursor-pointer"
            >
              <p className="text-xs font-bold text-emerald-400">{s.title}</p>
              <p className="text-[10px] text-slate-400 line-clamp-2">{s.text}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Input Area */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
        <textarea
          rows={4}
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          className="w-full p-4 bg-slate-950 border border-slate-700/80 rounded-xl text-xs sm:text-sm text-white focus:outline-none focus:border-emerald-500 font-sans"
          placeholder="Paste bill text, receipt summary, or invoice content here..."
        />

        <div className="flex justify-between items-center">
          <span className="text-[11px] text-slate-400">FastAPI & Gemini 3.6 Flash AI Engine</span>
          <button
            onClick={handleParseAi}
            disabled={isLoading || !inputText.trim()}
            className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-extrabold text-xs sm:text-sm rounded-xl shadow-lg shadow-emerald-900/50 flex items-center space-x-2 transition-all cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>{isLoading ? 'Scanning with Gemini AI...' : 'Scan & Extract Data'}</span>
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 bg-rose-950/80 border border-rose-800 text-rose-200 rounded-2xl text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {importSuccessMsg && (
        <div className="p-4 bg-emerald-950/90 border border-emerald-700 text-emerald-200 rounded-2xl text-xs flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{importSuccessMsg}</span>
        </div>
      )}

      {/* Extracted Output Card */}
      {parsedResult && (
        <div className="bg-slate-900 border border-emerald-700/80 rounded-2xl p-5 space-y-4 shadow-xl">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center space-x-2">
              <CheckCircle className="w-5 h-5 text-emerald-400" />
              <h3 className="text-sm font-bold text-white">Extracted Invoice & Receipt Details</h3>
            </div>
            <span className="text-xs font-bold text-emerald-400 bg-emerald-950 px-2.5 py-1 rounded-md border border-emerald-800">
              Confidence: {Math.round((parsedResult.confidenceScore || 0.95) * 100)}%
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-1">
              <span className="text-slate-400 block text-[10px]">Vendor / Supplier:</span>
              <p className="font-extrabold text-white text-sm">{parsedResult.vendorName}</p>
              <p className="text-slate-300">Category: {parsedResult.detectedCategory}</p>
            </div>

            <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-1">
              <span className="text-slate-400 block text-[10px]">Extracted Total Amount:</span>
              <p className="font-extrabold text-emerald-400 text-base font-mono">
                {parsedResult.currency} {parsedResult.totalAmount.toLocaleString()}
              </p>
              <p className="text-slate-300">Date: {parsedResult.transactionDate}</p>
            </div>

            <div className="sm:col-span-2 bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-1">
              <span className="text-slate-400 block text-[10px]">AI Summary:</span>
              <p className="text-slate-200 font-medium">{parsedResult.summary}</p>
            </div>

            {parsedResult.items && parsedResult.items.length > 0 && (
              <div className="sm:col-span-2 space-y-1.5">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Extracted Line Items:</span>
                <div className="bg-slate-950 rounded-xl p-3 border border-slate-800 space-y-1">
                  {parsedResult.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between text-slate-300 text-[11px] py-0.5 border-b border-slate-900 last:border-none">
                      <span>{item.description} ({item.quantity || 1}x)</span>
                      <span className="font-mono text-white">Rs/SAR {(item.price || 0).toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-end gap-3 border-t border-slate-800">
            <button
              onClick={handleImportToKhataClick}
              className="w-full sm:w-auto px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs rounded-xl shadow-lg flex items-center justify-center space-x-2 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Import to Customer Khata Ledger</span>
            </button>

            <button
              onClick={handleImportToCashbookClick}
              className="w-full sm:w-auto px-5 py-2.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-extrabold text-xs rounded-xl flex items-center justify-center space-x-2 transition-all cursor-pointer"
            >
              <FileText className="w-4 h-4 text-emerald-400" />
              <span>Import to Cashbook</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
