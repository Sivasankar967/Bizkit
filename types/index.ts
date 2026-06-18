export type InvoiceStatus = "paid" | "pending" | "overdue";
export type QuotationStatus = "accepted" | "pending" | "rejected";

export type Unit = "pcs" | "hrs" | "kg" | "nos" | "units" | "months" | "days";
export type GstPercent = 0 | 5 | 12 | 18 | 28;

export interface BusinessProfile {
  id: number;
  name: string;
  owner_name: string;
  phone: string;
  email: string;
  address: string;
  gst_number: string;
  logo_uri: string | null;
  bank_name: string;
  account_number: string;
  ifsc: string;
  upi_id: string;
}

export interface Client {
  id: number;
  name: string;
  phone: string;
  email: string;
  address: string;
  gst_number: string;
  created_at: string;
}

export interface ClientWithStats extends Client {
  invoice_count: number;
  total_amount: number;
}

export interface LineItem {
  id?: number;
  name: string;
  quantity: number;
  unit: Unit;
  rate: number;
  gst_percent: GstPercent;
  amount: number;
}

export interface Invoice {
  id: number;
  invoice_number: string;
  client_id: number;
  date: string;
  due_date: string;
  status: InvoiceStatus;
  notes: string;
  subtotal: number;
  gst_amount: number;
  total: number;
  created_at: string;
}

export interface InvoiceWithClient extends Invoice {
  client_name: string;
}

export interface InvoiceDetail extends InvoiceWithClient {
  items: LineItem[];
  client: Client | null;
}

export interface Quotation {
  id: number;
  quotation_number: string;
  client_id: number;
  date: string;
  validity_date: string;
  status: QuotationStatus;
  notes: string;
  subtotal: number;
  gst_amount: number;
  total: number;
  created_at: string;
}

export interface QuotationWithClient extends Quotation {
  client_name: string;
}

export interface QuotationDetail extends QuotationWithClient {
  items: LineItem[];
  client: Client | null;
}

export type ExpenseCategory =
  | "Office"
  | "Travel"
  | "Food"
  | "Software"
  | "Marketing"
  | "Salary"
  | "Other";

export interface Expense {
  id: number;
  title: string;
  category: ExpenseCategory;
  amount: number;
  date: string;
  notes: string;
  created_at: string;
}

export interface GstBreakup {
  [rate: string]: number;
}

export interface InvoiceTotals {
  subtotal: number;
  gstBreakup: GstBreakup;
  totalGst: number;
  grandTotal: number;
}
