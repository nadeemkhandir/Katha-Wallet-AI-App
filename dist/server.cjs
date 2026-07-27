var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// server.ts
var import_express = __toESM(require("express"), 1);
var import_path = __toESM(require("path"), 1);
var import_vite = require("vite");
var import_genai = require("@google/genai");
var import_dotenv = __toESM(require("dotenv"), 1);
import_dotenv.default.config();
async function startServer() {
  const app = (0, import_express.default)();
  const PORT = 3e3;
  app.use(import_express.default.json({ limit: "10mb" }));
  const getGeminiClient = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is missing.");
    }
    return new import_genai.GoogleGenAI({ apiKey });
  };
  app.get("/api/health", (req, res) => {
    res.json({
      status: "ok",
      app: "KhataWallet AI",
      backend: "FastAPI / Express hybrid server",
      geminiApiKeySet: Boolean(process.env.GEMINI_API_KEY)
    });
  });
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
          systemInstruction: "You are KhataWallet AI's Intelligent Receipt & Invoice Parser. Extract vendorName, totalAmount (number), currency (e.g. Rs / SAR / USD), transactionDate, detectedCategory, suggestedCustomerName, transactionType ('you_gave' or 'you_got'), confidenceScore (0.1 to 1.0), summary, and items list [{description, quantity, price}]. Return strictly valid JSON.",
          responseMimeType: "application/json",
          responseSchema: {
            type: import_genai.Type.OBJECT,
            properties: {
              vendorName: { type: import_genai.Type.STRING },
              totalAmount: { type: import_genai.Type.NUMBER },
              currency: { type: import_genai.Type.STRING },
              transactionDate: { type: import_genai.Type.STRING },
              detectedCategory: { type: import_genai.Type.STRING },
              suggestedCustomerName: { type: import_genai.Type.STRING },
              transactionType: { type: import_genai.Type.STRING },
              confidenceScore: { type: import_genai.Type.NUMBER },
              summary: { type: import_genai.Type.STRING },
              items: {
                type: import_genai.Type.ARRAY,
                items: {
                  type: import_genai.Type.OBJECT,
                  properties: {
                    description: { type: import_genai.Type.STRING },
                    quantity: { type: import_genai.Type.NUMBER },
                    price: { type: import_genai.Type.NUMBER }
                  }
                }
              }
            },
            required: ["vendorName", "totalAmount", "currency", "transactionDate", "detectedCategory", "transactionType", "summary"]
          }
        }
      });
      if (!response.text) {
        throw new Error("No response text from Gemini API");
      }
      const parsed = JSON.parse(response.text);
      return res.json(parsed);
    } catch (err) {
      console.error("Error in /api/parse-receipt-ai:", err);
      return res.status(500).json({ error: err.message || "Failed to parse receipt with AI" });
    }
  });
  app.post("/api/generate-reminder-ai", async (req, res) => {
    try {
      const { customerName, customerPhone, amountDue, dueDate, tone, language } = req.body;
      if (!customerName || amountDue === void 0) {
        return res.status(400).json({ error: "customerName and amountDue are required." });
      }
      const ai = getGeminiClient();
      const prompt = `Write a payment reminder message for customer '${customerName}' who owes Rs/SAR ${amountDue}. Tone requested: ${tone || "polite_friendly"}. Language requested: ${language || "urdu_roman"}. Due date: ${dueDate || "Pending"}.`;
      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: prompt,
        config: {
          systemInstruction: "You are KhataWallet AI's Courteous Payment Reminder Generator. Craft culturally appropriate, respectful, clear, and polite payment reminder messages for WhatsApp/SMS. If language is 'urdu_roman', write in clear Roman Urdu (e.g. 'Assalam-o-Alaikum Tariq Bhai, aapka Rs 14,500 ka udhar balance pending hai...'). If 'english', write polished English. Return strictly valid JSON with keys: reminderMessage, toneUsed, languageUsed.",
          responseMimeType: "application/json",
          responseSchema: {
            type: import_genai.Type.OBJECT,
            properties: {
              reminderMessage: { type: import_genai.Type.STRING },
              toneUsed: { type: import_genai.Type.STRING },
              languageUsed: { type: import_genai.Type.STRING }
            },
            required: ["reminderMessage", "toneUsed", "languageUsed"]
          }
        }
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
        whatsAppUrl
      });
    } catch (err) {
      console.error("Error in /api/generate-reminder-ai:", err);
      return res.status(500).json({ error: err.message || "Failed to generate reminder" });
    }
  });
  app.post("/api/credit-risk-ai", async (req, res) => {
    try {
      const { totalReceivables, totalPayables, customerAccounts } = req.body;
      const ai = getGeminiClient();
      const prompt = `Analyze this business Khata ledger. Total Receivables (To Get): ${totalReceivables}. Total Payables (To Give): ${totalPayables}. Customer Accounts: ${JSON.stringify(customerAccounts || [])}`;
      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: prompt,
        config: {
          systemInstruction: "You are KhataWallet AI's Chief Financial Officer & Risk Advisor. Evaluate business health score (0-100), classify overall risk ('Healthy', 'Moderate Risk', 'High Risk'), predict 30-day cash recovery estimate, count at-risk customers, provide 3-4 actionable strategic advice items, and list individual customer risk breakdowns [{customerName, balanceDue, riskLevel ('low'|'medium'|'high'), reason, suggestedAction}]. Return strictly valid JSON.",
          responseMimeType: "application/json",
          responseSchema: {
            type: import_genai.Type.OBJECT,
            properties: {
              overallHealthScore: { type: import_genai.Type.NUMBER },
              riskLevel: { type: import_genai.Type.STRING },
              totalReceivablesSar: { type: import_genai.Type.NUMBER },
              totalPayablesSar: { type: import_genai.Type.NUMBER },
              projectedCashflow30Days: { type: import_genai.Type.NUMBER },
              atRiskCustomersCount: { type: import_genai.Type.NUMBER },
              strategicAdvice: {
                type: import_genai.Type.ARRAY,
                items: { type: import_genai.Type.STRING }
              },
              customerRisks: {
                type: import_genai.Type.ARRAY,
                items: {
                  type: import_genai.Type.OBJECT,
                  properties: {
                    customerName: { type: import_genai.Type.STRING },
                    balanceDue: { type: import_genai.Type.NUMBER },
                    riskLevel: { type: import_genai.Type.STRING },
                    reason: { type: import_genai.Type.STRING },
                    suggestedAction: { type: import_genai.Type.STRING }
                  }
                }
              }
            },
            required: [
              "overallHealthScore",
              "riskLevel",
              "totalReceivablesSar",
              "totalPayablesSar",
              "projectedCashflow30Days",
              "atRiskCustomersCount",
              "strategicAdvice",
              "customerRisks"
            ]
          }
        }
      });
      if (!response.text) {
        throw new Error("No response text from Gemini API");
      }
      const parsed = JSON.parse(response.text);
      return res.json(parsed);
    } catch (err) {
      console.error("Error in /api/credit-risk-ai:", err);
      return res.status(500).json({ error: err.message || "Failed to analyze risk" });
    }
  });
  if (process.env.NODE_ENV !== "production") {
    const vite = await (0, import_vite.createServer)({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = import_path.default.join(process.cwd(), "dist");
    app.use(import_express.default.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(import_path.default.join(distPath, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`KhataWallet AI Server running on http://0.0.0.0:${PORT}`);
  });
}
startServer();
//# sourceMappingURL=server.cjs.map
