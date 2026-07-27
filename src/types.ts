export type ActiveTab = 
  | 'customers' 
  | 'cashbook' 
  | 'ai_receipt' 
  | 'ai_reminders' 
  | 'ai_analytics' 
  | 'project_report';

export type TransactionType = 'you_gave' | 'you_got'; // you_gave = credit extended (red -), you_got = payment received (green +)

export type CustomerCategory = 'customer' | 'supplier' | 'friend' | 'staff';

export interface Transaction {
  id: string;
  customerId: string;
  customerName: string;
  type: TransactionType;
  amount: number;
  date: string;
  dueDate?: string;
  note?: string;
  category?: string;
  receiptUrl?: string;
  isSettled?: boolean;
  createdAt: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  category: CustomerCategory;
  netBalance: number; // Positive = You Will Get (+), Negative = You Will Give (-), 0 = Settled
  creditLimit?: number;
  notes?: string;
  avatarBg: string;
  createdAt: string;
  lastTransactionDate?: string;
}

export interface CashbookExpense {
  id: string;
  type: 'cash_in' | 'cash_out';
  amount: number;
  category: string;
  date: string;
  paymentMethod: 'cash' | 'online_bank' | 'upi_wallet' | 'card';
  note: string;
  createdAt: string;
}

export interface AiParsedReceiptItem {
  description: string;
  quantity?: number;
  price?: number;
}

export interface AiParsedReceipt {
  vendorName: string;
  totalAmount: number;
  currency: string;
  transactionDate: string;
  detectedCategory: string;
  suggestedCustomerName?: string;
  transactionType: TransactionType;
  confidenceScore: number;
  summary: string;
  items: AiParsedReceiptItem[];
}

export interface AiReminderRequest {
  customerName: string;
  customerPhone: string;
  amountDue: number;
  dueDate?: string;
  tone: 'polite_friendly' | 'formal_business' | 'urgent_overdue' | 'casual_whatsapp';
  language: 'urdu_roman' | 'english' | 'hindi' | 'arabic';
}

export interface AiReminderResponse {
  customerName: string;
  customerPhone: string;
  reminderMessage: string;
  toneUsed: string;
  languageUsed: string;
  whatsAppUrl: string;
}

export interface CustomerRiskItem {
  customerName: string;
  balanceDue: number;
  riskLevel: 'low' | 'medium' | 'high';
  reason: string;
  suggestedAction: string;
}

export interface AiCreditRiskReport {
  overallHealthScore: number; // 0 - 100
  riskLevel: 'Healthy' | 'Moderate Risk' | 'High Risk';
  totalReceivablesSar: number;
  totalPayablesSar: number;
  projectedCashflow30Days: number;
  atRiskCustomersCount: number;
  strategicAdvice: string[];
  customerRisks: CustomerRiskItem[];
}
