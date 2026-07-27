from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional, List
import os
import json
from google import genai
from google.genai import types

app = FastAPI(
    title="KhataWallet AI - FastAPI Backend",
    description="FastAPI Backend for Digital Udhar Ledger, AI Receipt OCR, AI Payment Reminders, and Risk Analysis powered by Gemini 3.6 Flash.",
    version="1.0.0"
)

# Enable CORS for React frontend & Vercel deployments
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pydantic Schemas
class ParseReceiptRequest(BaseModel):
    receiptText: str

class ReceiptItem(BaseModel):
    description: str
    quantity: Optional[float] = 1
    price: Optional[float] = 0.0

class ParseReceiptResponse(BaseModel):
    vendorName: str
    totalAmount: float
    currency: str = "PKR"
    transactionDate: str
    detectedCategory: str
    suggestedCustomerName: Optional[str] = None
    transactionType: str = "you_gave"  # you_gave or you_got
    confidenceScore: float = 0.95
    summary: str
    items: List[ReceiptItem] = []

class GenerateReminderRequest(BaseModel):
    customerName: str
    customerPhone: str
    amountDue: float
    dueDate: Optional[str] = "Overdue"
    tone: str = "polite_friendly"  # polite_friendly | formal_business | urgent_overdue | casual_whatsapp
    language: str = "urdu_roman"  # urdu_roman | english | hindi | arabic

class GenerateReminderResponse(BaseModel):
    customerName: str
    customerPhone: str
    reminderMessage: str
    toneUsed: str
    languageUsed: str
    whatsAppUrl: str

class CustomerAccountData(BaseModel):
    name: str
    phone: str
    balance: float
    category: str
    daysOverdue: Optional[int] = 0

class RiskAnalysisRequest(BaseModel):
    totalReceivables: float
    totalPayables: float
    customerAccounts: List[CustomerAccountData]

class CustomerRiskItem(BaseModel):
    customerName: str
    balanceDue: float
    riskLevel: str  # low | medium | high
    reason: str
    suggestedAction: str

class CreditRiskResponse(BaseModel):
    overallHealthScore: int  # 0 to 100
    riskLevel: str
    totalReceivablesSar: float
    totalPayablesSar: float
    projectedCashflow30Days: float
    atRiskCustomersCount: int
    strategicAdvice: List[str]
    customerRisks: List[CustomerRiskItem]

def get_gemini_client():
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise HTTPException(
            status_code=500, 
            detail="GEMINI_API_KEY environment variable is required."
        )
    return genai.Client(api_key=api_key)

@app.get("/api/health")
def health_check():
    return {
        "status": "ok", 
        "service": "KhataWallet AI FastAPI Backend",
        "framework": "FastAPI + Gemini 3.6 Flash"
    }

@app.post("/api/parse-receipt-ai", response_model=ParseReceiptResponse)
def parse_receipt_ai(req: ParseReceiptRequest):
    """
    Parses receipt text or invoice OCR output to extract total amount, vendor, line items, and transaction type.
    """
    try:
        client = get_gemini_client()
        prompt = f'Analyze and parse this receipt / invoice text into structured data: "{req.receiptText}"'
        
        system_instruction = (
            "You are KhataWallet AI's Intelligent Receipt & Invoice Parser. "
            "Extract total amount, currency (PKR/USD/SAR/INR), vendor or store name, transaction date, line items, "
            "and suggest if this is an expense ('you_gave') or income/payment received ('you_got'). "
            "Return strictly valid JSON conforming to the requested schema."
        )
        
        response = client.models.generate_content(
            model='gemini-3.6-flash',
            contents=prompt,
            config=types.GenerateContentConfig(
                system_instruction=system_instruction,
                response_mime_type='application/json',
                response_schema=ParseReceiptResponse
            )
        )
        
        if not response.text:
            raise HTTPException(status_code=500, detail="Gemini AI produced empty output")
            
        data = json.loads(response.text)
        return data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/generate-reminder-ai", response_model=GenerateReminderResponse)
def generate_reminder_ai(req: GenerateReminderRequest):
    """
    Generates polite, professional, or urgent payment reminder messages formatted for WhatsApp/SMS.
    """
    try:
        client = get_gemini_client()
        prompt = (
            f"Write a payment reminder message for customer '{req.customerName}' who owes Rs/SAR {req.amountDue}. "
            f"Tone requested: {req.tone}. Language requested: {req.language}. Due date: {req.dueDate}."
        )
        
        system_instruction = (
            "You are KhataWallet AI's Courteous Payment Reminder Generator. "
            "Craft culturally appropriate, respectful, and clear payment reminder messages for WhatsApp. "
            "If language is 'urdu_roman', write in clear Roman Urdu (e.g., 'Assalam-o-Alaikum Tariq Bhai, aapka Rs 14,500 ka udhar balance pending hai...'). "
            "If 'english', write polished English. Return JSON with 'reminderMessage', 'toneUsed', 'languageUsed', and clean WhatsApp share text."
        )
        
        response = client.models.generate_content(
            model='gemini-3.6-flash',
            contents=prompt,
            config=types.GenerateContentConfig(
                system_instruction=system_instruction,
                response_mime_type='application/json',
                response_schema=GenerateReminderResponse
            )
        )
        
        if not response.text:
            raise HTTPException(status_code=500, detail="Gemini AI generated empty response")
            
        res_data = json.loads(response.text)
        
        # Format WhatsApp encoded URL
        import urllib.parse
        clean_phone = "".join(filter(str.isdigit, req.customerPhone))
        encoded_msg = urllib.parse.quote(res_data.get("reminderMessage", ""))
        whatsapp_url = f"https://wa.me/{clean_phone}?text={encoded_msg}"
        
        res_data["whatsAppUrl"] = whatsapp_url
        res_data["customerName"] = req.customerName
        res_data["customerPhone"] = req.customerPhone
        return res_data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/credit-risk-ai", response_model=CreditRiskResponse)
def credit_risk_ai(req: RiskAnalysisRequest):
    """
    Evaluates business credit health, identifies high-risk overdue customers, and predicts 30-day cash flow.
    """
    try:
        client = get_gemini_client()
        accounts_summary = [a.model_dump() for a in req.customerAccounts]
        prompt = (
            f"Analyze this business Khata ledger. Total Receivables (Udhar Pending to Get): {req.totalReceivables}. "
            f"Total Payables (To Give): {req.totalPayables}. Customer Accounts: {json.dumps(accounts_summary)}"
        )
        
        system_instruction = (
            "You are KhataWallet AI's Chief Financial Officer & Risk Advisor. "
            "Evaluate business health score (0-100), classify overall risk ('Healthy', 'Moderate Risk', 'High Risk'), "
            "predict 30-day expected cash recovery, identify high-risk overdue customers, and provide 3-4 actionable strategic advice items. "
            "Return strictly valid JSON conforming to CreditRiskResponse schema."
        )
        
        response = client.models.generate_content(
            model='gemini-3.6-flash',
            contents=prompt,
            config=types.GenerateContentConfig(
                system_instruction=system_instruction,
                response_mime_type='application/json',
                response_schema=CreditRiskResponse
            )
        )
        
        if not response.text:
            raise HTTPException(status_code=500, detail="Empty response from AI risk advisor")
            
        return json.loads(response.text)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
