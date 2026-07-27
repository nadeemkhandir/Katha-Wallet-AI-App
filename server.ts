import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "10mb" }));

  const getGeminiClient = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is missing.");
    }
    return new GoogleGenAI({ apiKey });
  };

  // Health Endpoint
  app.get("/api/health", (req, res) => {
    res.json({
      status: "ok",
      app: "KhataWallet AI",
      backend: "FastAPI / Express hybrid server",
      geminiApiKeySet: Boolean(process.env.GEMINI_API_KEY),
    });
  });

  // AI Endpoint 1: Parse Receipt / Invoice
  app.post("/api/parse-receipt-ai", async (req, res) => {
    try {
      const { receiptText } = req.body;
      if (!receiptText || typeof receiptText !== "string") {
        return res.status(400).json({ error: "receiptText parameter is required." });
      }

      const ai = getGeminiClient();
      const prompt = `Analyze and parse this receipt / invoice text into structured JSON: "${receiptText}"`;

      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: prompt,
        config: {
          systemInstruction:
            "You are KhataWallet AI's Intelligent Receipt & Invoice Parser. " +
            "Extract vendorName, totalAmount (number), currency (e.g. Rs / SAR / USD), transactionDate, detectedCategory, " +
            "suggestedCustomerName, transactionType ('you_gave' or 'you_got'), confidenceScore (0.1 to 1.0), summary, and items list [{description, quantity, price}]. " +
            "Return strictly valid JSON.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              vendorName: { type: Type.STRING },
              totalAmount: { type: Type.NUMBER },
              currency: { type: Type.STRING },
              transactionDate: { type: Type.STRING },
              detectedCategory: { type: Type.STRING },
              suggestedCustomerName: { type: Type.STRING },
              transactionType: { type: Type.STRING },
              confidenceScore: { type: Type.NUMBER },
              summary: { type: Type.STRING },
              items: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    description: { type: Type.STRING },
                    quantity: { type: Type.NUMBER },
                    price: { type: Type.NUMBER },
                  },
                },
              },
            },
            required: ["vendorName", "totalAmount", "currency", "transactionDate", "detectedCategory", "transactionType", "summary"],
          },
        },
      });

      if (!response.text) {
        throw new Error("No response text from Gemini API");
      }

      const parsed = JSON.parse(response.text);
      return res.json(parsed);
    } catch (err: any) {
      console.error("Error in /api/parse-receipt-ai:", err);
      return res.status(500).json({ error: err.message || "Failed to parse receipt with AI" });
    }
  });

  // AI Endpoint 2: Generate WhatsApp Payment Reminders
  app.post("/api/generate-reminder-ai", async (req, res) => {
    try {
      const { customerName, customerPhone, amountDue, dueDate, tone, language } = req.body;
      if (!customerName || amountDue === undefined) {
        return res.status(400).json({ error: "customerName and amountDue are required." });
      }

      const ai = getGeminiClient();
      const prompt =
        `Write a payment reminder message for customer '${customerName}' who owes Rs/SAR ${amountDue}. ` +
        `Tone requested: ${tone || "polite_friendly"}. Language requested: ${language || "urdu_roman"}. Due date: ${dueDate || "Pending"}.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: prompt,
        config: {
          systemInstruction:
            "You are KhataWallet AI's Courteous Payment Reminder Generator. " +
            "Craft culturally appropriate, respectful, clear, and polite payment reminder messages for WhatsApp/SMS. " +
            "If language is 'urdu_roman', write in clear Roman Urdu (e.g. 'Assalam-o-Alaikum Tariq Bhai, aapka Rs 14,500 ka udhar balance pending hai...'). " +
            "If 'english', write polished English. " +
            "Return strictly valid JSON with keys: reminderMessage, toneUsed, languageUsed.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              reminderMessage: { type: Type.STRING },
              toneUsed: { type: Type.STRING },
              languageUsed: { type: Type.STRING },
            },
            required: ["reminderMessage", "toneUsed", "languageUsed"],
          },
        },
      });

      if (!response.text) {
        throw new Error("No response text from Gemini API");
      }

      const resData = JSON.parse(response.text);
      const cleanPhone = (customerPhone || "").replace(/\D/g, "");
      const encodedMsg = encodeURIComponent(resData.reminderMessage || "");
      const whatsAppUrl = `https://wa.me/${cleanPhone}?text=${encodedMsg}`;

      return res.json({
        customerName,
        customerPhone,
        reminderMessage: resData.reminderMessage,
        toneUsed: resData.toneUsed,
        languageUsed: resData.languageUsed,
        whatsAppUrl,
      });
    } catch (err: any) {
      console.error("Error in /api/generate-reminder-ai:", err);
      return res.status(500).json({ error: err.message || "Failed to generate reminder" });
    }
  });

  // AI Endpoint 3: Credit Risk & Business Analytics Advisor
  app.post("/api/credit-risk-ai", async (req, res) => {
    try {
      const { totalReceivables, totalPayables, customerAccounts } = req.body;
      const ai = getGeminiClient();

      const prompt =
        `Analyze this business Khata ledger. Total Receivables (To Get): ${totalReceivables}. ` +
        `Total Payables (To Give): ${totalPayables}. Customer Accounts: ${JSON.stringify(customerAccounts || [])}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: prompt,
        config: {
          systemInstruction:
            "You are KhataWallet AI's Chief Financial Officer & Risk Advisor. " +
            "Evaluate business health score (0-100), classify overall risk ('Healthy', 'Moderate Risk', 'High Risk'), " +
            "predict 30-day cash recovery estimate, count at-risk customers, provide 3-4 actionable strategic advice items, " +
            "and list individual customer risk breakdowns [{customerName, balanceDue, riskLevel ('low'|'medium'|'high'), reason, suggestedAction}]. " +
            "Return strictly valid JSON.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              overallHealthScore: { type: Type.NUMBER },
              riskLevel: { type: Type.STRING },
              totalReceivablesSar: { type: Type.NUMBER },
              totalPayablesSar: { type: Type.NUMBER },
              projectedCashflow30Days: { type: Type.NUMBER },
              atRiskCustomersCount: { type: Type.NUMBER },
              strategicAdvice: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              customerRisks: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    customerName: { type: Type.STRING },
                    balanceDue: { type: Type.NUMBER },
                    riskLevel: { type: Type.STRING },
                    reason: { type: Type.STRING },
                    suggestedAction: { type: Type.STRING },
                  },
                },
              },
            },
            required: [
              "overallHealthScore",
              "riskLevel",
              "totalReceivablesSar",
              "totalPayablesSar",
              "projectedCashflow30Days",
              "atRiskCustomersCount",
              "strategicAdvice",
              "customerRisks",
            ],
          },
        },
      });

      if (!response.text) {
        throw new Error("No response text from Gemini API");
      }

      const parsed = JSON.parse(response.text);
      return res.json(parsed);
    } catch (err: any) {
      console.error("Error in /api/credit-risk-ai:", err);
      return res.status(500).json({ error: err.message || "Failed to analyze risk" });
    }
  });

  // Vite middleware for dev or static serving in prod
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`KhataWallet AI Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
