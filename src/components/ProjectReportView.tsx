import React, { useState } from 'react';
import { 
  FileText, 
  ExternalLink, 
  Code, 
  Sparkles, 
  Layers, 
  Server, 
  CheckCircle2, 
  Copy, 
  Check, 
  Terminal, 
  Globe, 
  Cpu 
} from 'lucide-react';

export const ProjectReportView: React.FC = () => {
  const [copiedFastApi, setCopiedFastApi] = useState(false);
  const [copiedVercel, setCopiedVercel] = useState(false);

  const liveAppUrl = window.location.href;

  const fastApiCode = `from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from google import genai
import os

app = FastAPI(title="KhataWallet AI - FastAPI Backend")

class ParseReceiptRequest(BaseModel):
    receiptText: str

@app.post("/api/parse-receipt-ai")
def parse_receipt_ai(req: ParseReceiptRequest):
    client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))
    response = client.models.generate_content(
        model='gemini-3.6-flash',
        contents=f"Extract receipt data: {req.receiptText}"
    )
    return response.text`;

  const vercelJsonCode = `{
  "builds": [
    { "src": "api/index.py", "use": "@vercel/python" },
    { "src": "package.json", "use": "@vercel/static-build", "config": { "distDir": "dist" } }
  ],
  "routes": [
    { "src": "/api/(.*)", "dest": "api/index.py" },
    { "src": "/(.*)", "dest": "/index.html" }
  ]
}`;

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Title Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-3 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white font-bold flex items-center justify-center">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-white">KhataWallet AI — Project Submission & Architecture Report</h2>
              <p className="text-xs text-slate-400">FastAPI + React.js Full-Stack Application & Vercel Deployment Guide</p>
            </div>
          </div>

          <a
            href={liveAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs rounded-xl shadow-md flex items-center space-x-1.5 transition-all self-start sm:self-auto cursor-pointer"
          >
            <Globe className="w-4 h-4" />
            <span>Open Live App</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-1">
          <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-500 font-bold uppercase block">App Name</span>
            <span className="font-bold text-white">KhataWallet AI</span>
          </div>
          <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-500 font-bold uppercase block">Backend Framework</span>
            <span className="font-bold text-emerald-400">FastAPI (Python 3.11)</span>
          </div>
          <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-500 font-bold uppercase block">Frontend Framework</span>
            <span className="font-bold text-cyan-400">React 19 + TypeScript</span>
          </div>
          <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-500 font-bold uppercase block">AI Model</span>
            <span className="font-bold text-amber-400">Gemini 3.6 Flash</span>
          </div>
        </div>
      </div>

      {/* 1. Real World Problem & Target Audience */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
        <h3 className="text-sm font-extrabold text-white uppercase tracking-wider flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>1. Real-World Problem Solved & Target Audience</span>
        </h3>

        <div className="text-xs text-slate-300 leading-relaxed space-y-2">
          <p>
            <strong className="text-emerald-400">The Problem:</strong> Over 85% of small retail shops, freelancers, suppliers, and households in South Asia and global markets rely on physical paper notebooks ("Khata registers") or scattered WhatsApp messages to record credit extended (Udhar). As a result:
          </p>
          <ul className="list-disc pl-5 space-y-1 text-slate-400">
            <li>Thousands of rupees/dollars are lost monthly due to misplaced paper registers and missing receipts.</li>
            <li>Manual calculation errors lead to dispute between shopkeepers and customers.</li>
            <li>Asking customers for overdue payments manually feels awkward, aggressive, or culturally delicate.</li>
            <li>Paper receipts fade or get damaged before tax time.</li>
          </ul>

          <p className="pt-2">
            <strong className="text-emerald-400">The KhataWallet AI Solution:</strong> A modern, localized digital ledger and cashbook paired with Gemini 3.6 Flash AI. It provides instant credit/debit tracking, AI receipt OCR scanning, polite WhatsApp reminder generation in Roman Urdu/English/Arabic, and CFO-level credit risk analysis.
          </p>
        </div>
      </div>

      {/* 2. Key Features */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
        <h3 className="text-sm font-extrabold text-white uppercase tracking-wider flex items-center gap-2">
          <Layers className="w-4 h-4 text-emerald-400" />
          <span>2. Complete Feature Breakdown</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1.5">
            <h4 className="font-bold text-emerald-400">👥 Digital Customer Udhar Ledger</h4>
            <p className="text-slate-300">
              Manage Customer & Supplier credit accounts, record "You Gave Udhar (-)" vs "You Got Payment (+)", credit limits, due dates, and settlement status.
            </p>
          </div>

          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1.5">
            <h4 className="font-bold text-emerald-400">📕 Daily Cashbook & Expenses</h4>
            <p className="text-slate-300">
              Track daily shop counter sales, rent, utilities, salaries, and stock inventory with categorized cashflow cards and breakdown filters.
            </p>
          </div>

          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1.5">
            <h4 className="font-bold text-emerald-400">🧾 AI Receipt & Invoice Scanner</h4>
            <p className="text-slate-300">
              Upload or paste raw bill/invoice text. Gemini 3.6 Flash extracts totals, dates, vendor names, and line items, then auto-imports into Khata or Cashbook with one click.
            </p>
          </div>

          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1.5">
            <h4 className="font-bold text-emerald-400">💬 AI WhatsApp Reminder Generator</h4>
            <p className="text-slate-300">
              Crafts culturally sensitive, polite, or urgent payment reminders in Roman Urdu, English, Hindi, or Arabic with instant WhatsApp share links (`https://wa.me/...`).
            </p>
          </div>

          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1.5 md:col-span-2">
            <h4 className="font-bold text-emerald-400">📊 AI Credit Risk & Financial Health Advisor</h4>
            <p className="text-slate-300">
              Calculates business credit health score (0-100), identifies overdue high-risk customers, forecasts 30-day cash recovery, and delivers strategic CFO recommendations.
            </p>
          </div>
        </div>
      </div>

      {/* 3. FastAPI Backend Code Structure */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-white uppercase tracking-wider flex items-center gap-2">
            <Server className="w-4 h-4 text-emerald-400" />
            <span>3. FastAPI Backend Code Snippet (`backend/main.py`)</span>
          </h3>

          <button
            onClick={() => {
              navigator.clipboard.writeText(fastApiCode);
              setCopiedFastApi(true);
              setTimeout(() => setCopiedFastApi(false), 2000);
            }}
            className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-lg flex items-center gap-1 cursor-pointer"
          >
            {copiedFastApi ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedFastApi ? 'Copied!' : 'Copy Code'}</span>
          </button>
        </div>

        <pre className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-emerald-400 text-xs font-mono overflow-x-auto">
          {fastApiCode}
        </pre>
      </div>

      {/* 4. Vercel Deployment Instructions */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
        <h3 className="text-sm font-extrabold text-white uppercase tracking-wider flex items-center gap-2">
          <Globe className="w-4 h-4 text-emerald-400" />
          <span>4. Step-by-Step Vercel Deployment Guide (How to Deploy)</span>
        </h3>

        <div className="space-y-3 text-xs text-slate-300">
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
            <h4 className="font-bold text-white flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-emerald-600 text-white font-bold text-[11px] flex items-center justify-center">1</span>
              <span>Vercel Configuration (`vercel.json` included in repository)</span>
            </h4>
            <pre className="bg-slate-900 p-3 rounded-lg border border-slate-800 text-slate-300 text-[11px] font-mono overflow-x-auto">
              {vercelJsonCode}
            </pre>
          </div>

          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
            <h4 className="font-bold text-white flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-emerald-600 text-white font-bold text-[11px] flex items-center justify-center">2</span>
              <span>Deploy via Vercel CLI or Vercel GitHub Dashboard</span>
            </h4>
            <ol className="list-decimal pl-6 space-y-1 text-slate-300">
              <li>Export or push this repository to GitHub via the top-right Settings/Export menu.</li>
              <li>Log in to <strong className="text-white">vercel.com</strong> and click <strong className="text-white">"Add New Project"</strong>.</li>
              <li>Select your exported GitHub repository.</li>
              <li>Under <strong className="text-white">Environment Variables</strong>, set <code className="bg-slate-800 text-emerald-400 px-1.5 py-0.5 rounded">GEMINI_API_KEY</code>.</li>
              <li>Click <strong className="text-white">Deploy</strong>! Vercel will automatically detect FastAPI via `@vercel/python` and React via Vite.</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
};
