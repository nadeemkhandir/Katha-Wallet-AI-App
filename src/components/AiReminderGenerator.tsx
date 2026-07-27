import React, { useState } from 'react';
import { Customer, AiReminderResponse } from '../types';
import { 
  MessageSquare, 
  Sparkles, 
  Send, 
  Copy, 
  Check, 
  AlertCircle, 
  ExternalLink, 
  User, 
  Languages, 
  Volume2 
} from 'lucide-react';

interface AiReminderGeneratorProps {
  customers: Customer[];
  preselectedCustomer?: Customer | null;
}

export const AiReminderGenerator: React.FC<AiReminderGeneratorProps> = ({
  customers,
  preselectedCustomer,
}) => {
  const [selectedCustId, setSelectedCustId] = useState<string>(
    preselectedCustomer?.id || (customers[0]?.id || '')
  );
  const [customName, setCustomName] = useState('');
  const [customPhone, setCustomPhone] = useState('');
  const [customAmount, setCustomAmount] = useState('14500');
  const [tone, setTone] = useState<'polite_friendly' | 'formal_business' | 'urgent_overdue' | 'casual_whatsapp'>('polite_friendly');
  const [language, setLanguage] = useState<'urdu_roman' | 'english' | 'hindi' | 'arabic'>('urdu_roman');

  const [isLoading, setIsLoading] = useState(false);
  const [reminderResult, setReminderResult] = useState<AiReminderResponse | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Sync when customer selected
  const activeCustomer = customers.find((c) => c.id === selectedCustId);

  const handleGenerateAiReminder = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    setReminderResult(null);

    const nameToUse = activeCustomer ? activeCustomer.name : (customName || 'Customer');
    const phoneToUse = activeCustomer ? activeCustomer.phone : (customPhone || '+923001234567');
    const amountToUse = activeCustomer ? activeCustomer.netBalance : (Number(customAmount) || 10000);

    try {
      const res = await fetch('/api/generate-reminder-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: nameToUse,
          customerPhone: phoneToUse,
          amountDue: amountToUse,
          dueDate: 'Overdue Pending',
          tone: tone,
          language: language,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setReminderResult(data);
      } else {
        throw new Error(data.error || 'Failed to generate reminder');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Error communicating with AI server');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyText = () => {
    if (!reminderResult) return;
    navigator.clipboard.writeText(reminderResult.reminderMessage);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Intro Banner */}
      <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-slate-900 border border-emerald-800/60 rounded-2xl p-5 md:p-6 text-white shadow-xl">
        <div className="space-y-2">
          <div className="inline-flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-emerald-400 bg-emerald-950 px-3 py-1 rounded-full border border-emerald-700">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Payment Reminder Generator (تذكير الديون بالواتساب)</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white">
            Send Courteous & Effective WhatsApp Reminders
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
            Never feel awkward asking for pending Udhar credit! Gemini 3.6 Flash writes respectful, polite, or firm messages in Roman Urdu, English, Hindi, or Arabic with direct WhatsApp links.
          </p>
        </div>
      </div>

      {/* Control Panel */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold text-slate-300 block mb-1">Select Customer from Khata</label>
            <select
              value={selectedCustId}
              onChange={(e) => setSelectedCustId(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-emerald-500 font-sans"
            >
              <option value="">-- Custom Entry --</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.netBalance > 0 ? `+Rs/SAR ${c.netBalance}` : 'Settled'})
                </option>
              ))}
            </select>
          </div>

          {!activeCustomer && (
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Name</label>
                <input
                  type="text"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder="Tariq Bhai"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-emerald-500 font-sans"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Phone</label>
                <input
                  type="text"
                  value={customPhone}
                  onChange={(e) => setCustomPhone(e.target.value)}
                  placeholder="+923001234567"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-emerald-500 font-sans"
                />
              </div>
            </div>
          )}

          <div>
            <label className="text-xs font-bold text-slate-300 block mb-1">Reminder Tone</label>
            <select
              value={tone}
              onChange={(e) => setTone(e.target.value as any)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-emerald-500 font-sans"
            >
              <option value="polite_friendly">🌸 Polite & Respectful (مؤدب وودي)</option>
              <option value="formal_business">👔 Formal Business (رسمي)</option>
              <option value="urgent_overdue">🚨 Firm & Overdue (تذكير عاجل)</option>
              <option value="casual_whatsapp">💬 Casual WhatsApp (ودود وسريع)</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-300 block mb-1">Message Language</label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as any)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-emerald-500 font-sans"
            >
              <option value="urdu_roman">🇵🇰 Roman Urdu (اردو)</option>
              <option value="english">🇬🇧 English</option>
              <option value="hindi">🇮🇳 Hindi / Roman Hindi</option>
              <option value="arabic">🇸🇦 Arabic (العربية)</option>
            </select>
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            onClick={handleGenerateAiReminder}
            disabled={isLoading}
            className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-extrabold text-xs sm:text-sm rounded-xl shadow-lg flex items-center space-x-2 transition-all cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>{isLoading ? 'Crafting Reminder with AI...' : 'Generate WhatsApp Reminder'}</span>
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 bg-rose-950/80 border border-rose-800 text-rose-200 rounded-2xl text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Generated Message Output */}
      {reminderResult && (
        <div className="bg-slate-900 border border-emerald-700/80 rounded-2xl p-5 space-y-4 shadow-xl">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center space-x-2">
              <MessageSquare className="w-5 h-5 text-emerald-400" />
              <h3 className="text-sm font-bold text-white">
                Generated WhatsApp Reminder ({reminderResult.customerName})
              </h3>
            </div>
            <span className="text-[11px] font-bold text-emerald-400 bg-emerald-950 px-2.5 py-1 rounded-md border border-emerald-800 uppercase">
              {reminderResult.toneUsed}
            </span>
          </div>

          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-slate-200 text-xs sm:text-sm whitespace-pre-wrap leading-relaxed font-sans shadow-inner">
            {reminderResult.reminderMessage}
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-2">
            <button
              onClick={handleCopyText}
              className="w-full sm:w-auto px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl flex items-center justify-center space-x-1.5 transition-all cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Copied Message!' : 'Copy Text'}</span>
            </button>

            <a
              href={reminderResult.whatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs sm:text-sm rounded-xl shadow-lg flex items-center justify-center space-x-2 transition-all cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>Send via WhatsApp App</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      )}
    </div>
  );
};
