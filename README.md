# KhataWallet AI — Smart Digital Udhar Ledger & Expense Manager

> **Full-Stack Application powered by FastAPI (Python), React 19, TypeScript, Tailwind CSS, and Gemini 3.6 Flash AI.**

## 📌 Problem Solved & Target Audience
In South Asia and global markets, over 85% of small shopkeepers, wholesalers, suppliers, freelancers, and households rely on physical paper notebooks ("Khata registers") or scattered messaging to record credit extended (Udhar).

**Key Pain Points Addressed:**
- **Lost Revenue:** Thousands of rupees/dollars are lost monthly due to misplaced paper registers or missing receipt slips.
- **Manual Calculation Errors:** Mismatched records lead to conflicts between shopkeepers and customers.
- **Awkward Collection Reminders:** Asking customers for pending payments manually feels uncomfortable or culturally sensitive.
- **Unstructured Receipts:** Paper receipts fade or get lost.

---

## 🚀 Key Features

1. **👥 Customer & Supplier Khata Ledger:**
   - Record "You Gave Udhar (-)" vs "You Got Payment (+)".
   - Manage credit limits, due dates, settlement statuses, and customer categories.
2. **📕 Daily Cashbook & Expenses:**
   - Record daily counter retail sales, shop rent, electricity bills, and inventory stock.
   - Real-time net daily liquidity indicator.
3. **🧾 AI Receipt & Invoice OCR Scanner:**
   - Upload or paste raw bill/invoice text.
   - **Gemini 3.6 Flash** extracts total amounts, vendor names, transaction dates, and line items.
   - One-click auto-import into Khata Ledger or Cashbook.
4. **💬 AI WhatsApp Payment Reminder Generator:**
   - Generates polite, formal, or urgent payment reminders in **Roman Urdu**, **English**, **Hindi**, or **Arabic**.
   - One-click direct WhatsApp launch links (`https://wa.me/...`).
5. **📊 AI Credit Risk & Financial Health Advisor:**
   - Calculates business health score (0-100).
   - Identifies high-risk overdue accounts and forecasts 30-day expected cash recovery.
   - Provides strategic CFO-level recommendations.
6. **📑 Assignment Report & FastAPI Documentation Tab:**
   - Built-in interactive submission report tab with step-by-step Vercel deployment instructions.

---

## 🛠 Tech Stack & Architecture

- **Backend:** FastAPI (Python 3.11), Pydantic, Uvicorn, Express proxy.
- **Frontend:** React 19, TypeScript, Tailwind CSS v4, Lucide Icons, Motion.
- **AI Model:** Google Gemini 3.6 Flash (`@google/genai` / `google-genai` Python SDK).
- **Deployment:** Vercel Serverless (`@vercel/python` + `@vercel/static-build`).

---

## 🚀 How to Deploy on Vercel

1. **Export to GitHub:** Use the top-right Settings menu in AI Studio to export or push this repository to GitHub.
2. **Import in Vercel:**
   - Go to [vercel.com](https://vercel.com) and click **"Add New Project"**.
   - Select your GitHub repository.
3. **Environment Variables:**
   - Add `GEMINI_API_KEY` in Vercel Project Settings -> Environment Variables.
4. **Deploy:** Click **Deploy**. Vercel will build the React SPA static assets and deploy the FastAPI backend serverless function using `vercel.json`.

This repository is also referred to as Katha-Wallet-AI-App.
### Application Live Link:
https://my-katha-app.vercel.app/


