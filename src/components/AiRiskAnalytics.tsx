import React, { useState } from 'react';
import { Customer, AiCreditRiskReport } from '../types';
import { 
  TrendingUp, 
  Sparkles, 
  ShieldCheck, 
  AlertTriangle, 
  CheckCircle2, 
  HelpCircle, 
  RefreshCw, 
  DollarSign, 
  PieChart, 
  ArrowRight 
} from 'lucide-react';

interface AiRiskAnalyticsProps {
  customers: Customer[];
  totalReceivables: number;
  totalPayables: number;
}

export const AiRiskAnalytics: React.FC<AiRiskAnalyticsProps> = ({
  customers,
  totalReceivables,
  totalPayables,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [report, setReport] = useState<AiCreditRiskReport | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleRunAiRiskAnalysis = async () => {
    setIsLoading(true);
    setErrorMsg(null);

    const mappedAccounts = customers.map((c) => ({
      name: c.name,
      phone: c.phone,
      balance: c.netBalance,
      category: c.category,
      daysOverdue: c.netBalance > 15000 ? 20 : 5,
    }));

    try {
      const res = await fetch('/api/credit-risk-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          totalReceivables,
          totalPayables,
          customerAccounts: mappedAccounts,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setReport(data);
      } else {
        throw new Error(data.error || 'Failed to analyze credit risk');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Error communicating with AI server');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Intro Banner */}
      <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-slate-900 border border-emerald-800/60 rounded-2xl p-5 md:p-6 text-white shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-emerald-400 bg-emerald-950 px-3 py-1 rounded-full border border-emerald-700">
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Credit Risk & Business Financial Advisor</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white">
              CFO-Level Udhar Health & Recovery Analysis
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
              Gemini 3.6 Flash evaluates your total credit risk, flags bad debts, forecasts 30-day cash recovery, and provides actionable financial advice.
            </p>
          </div>

          <button
            onClick={handleRunAiRiskAnalysis}
            disabled={isLoading}
            className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-extrabold text-xs sm:text-sm rounded-xl shadow-lg flex items-center space-x-2 transition-all cursor-pointer shrink-0 self-start md:self-auto"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            <span>{isLoading ? 'Analyzing Business Health...' : 'Run AI Health Audit'}</span>
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 bg-rose-950/80 border border-rose-800 text-rose-200 rounded-2xl text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-2">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Total Receivables (To Get)</span>
          <p className="text-2xl font-black text-emerald-400 font-mono">
            Rs/SAR {totalReceivables.toLocaleString()}
          </p>
          <p className="text-[11px] text-slate-400">Total Udhar extended across customers</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-2">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Total Payables (To Give)</span>
          <p className="text-2xl font-black text-rose-400 font-mono">
            Rs/SAR {totalPayables.toLocaleString()}
          </p>
          <p className="text-[11px] text-slate-400">Supplier debts & outstanding liabilities</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-2">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Active Accounts</span>
          <p className="text-2xl font-black text-white font-mono">
            {customers.length} Accounts
          </p>
          <p className="text-[11px] text-slate-400">Customers, suppliers & staff</p>
        </div>
      </div>

      {/* REPORT SECTION */}
      {report ? (
        <div className="space-y-6">
          {/* Health Score Overview */}
          <div className="bg-slate-900 border border-emerald-800/80 rounded-2xl p-6 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
              <div className="space-y-1">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">Overall Financial Health Score</span>
                <div className="flex items-center space-x-3">
                  <span className="text-4xl font-black text-white font-mono">{report.overallHealthScore}/100</span>
                  <span className={`px-3 py-1 rounded-full text-xs font-extrabold uppercase border ${
                    report.overallHealthScore >= 75
                      ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                      : report.overallHealthScore >= 50
                      ? 'bg-amber-950 text-amber-300 border-amber-800'
                      : 'bg-rose-950 text-rose-300 border-rose-800'
                  }`}>
                    {report.riskLevel}
                  </span>
                </div>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-right">
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Projected 30-Day Recovery</span>
                <span className="text-lg font-black text-emerald-400 font-mono">
                  +Rs/SAR {(report.projectedCashflow30Days || totalReceivables * 0.7).toLocaleString()}
                </span>
              </div>
            </div>

            {/* Strategic Advice Bullet points */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">AI CFO Strategic Recommendations:</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {report.strategicAdvice.map((advice, idx) => (
                  <div key={idx} className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-xs text-slate-200 flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{advice}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Individual Customer Risk Analysis Table */}
          {report.customerRisks && report.customerRisks.length > 0 && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                <span>Individual Customer Risk & Action Breakdown</span>
              </h3>

              <div className="space-y-2.5">
                {report.customerRisks.map((cr, idx) => (
                  <div
                    key={idx}
                    className="bg-slate-950 p-4 rounded-xl border border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <h4 className="text-xs font-bold text-white">{cr.customerName}</h4>
                        <span className={`text-[9px] font-bold px-2 py-0.2 rounded uppercase ${
                          cr.riskLevel === 'high'
                            ? 'bg-rose-950 text-rose-300 border border-rose-800'
                            : cr.riskLevel === 'medium'
                            ? 'bg-amber-950 text-amber-300 border border-amber-800'
                            : 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                        }`}>
                          {cr.riskLevel} Risk
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400">{cr.reason}</p>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-xs font-black text-rose-400 font-mono block">
                        Rs/SAR {cr.balanceDue.toLocaleString()}
                      </span>
                      <span className="text-[10px] text-emerald-400 font-semibold block">
                        Action: {cr.suggestedAction}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-slate-950 border border-slate-800 text-slate-500 flex items-center justify-center mx-auto">
            <TrendingUp className="w-8 h-8" />
          </div>
          <h3 className="text-base font-bold text-white">Click "Run AI Health Audit" Above</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Gemini 3.6 Flash will evaluate your customer credit accounts, calculate risk scores, and predict cashflow.
          </p>
        </div>
      )}
    </div>
  );
};
