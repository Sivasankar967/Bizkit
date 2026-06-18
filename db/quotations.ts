import { getDb } from "./database";
import { createInvoice, generateInvoiceNumber } from "./invoices";
import type {
  LineItem,
  QuotationDetail,
  QuotationStatus,
  QuotationWithClient,
} from "../types";

export async function generateQuotationNumber(): Promise<string> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ count: number }>(
    "SELECT COUNT(*) AS count FROM quotations"
  );
  const next = (row?.count ?? 0) + 1;
  return `QUO-${String(next).padStart(3, "0")}`;
}

export async function listQuotations(): Promise<QuotationWithClient[]> {
  const db = await getDb();
  return db.getAllAsync<QuotationWithClient>(
    `SELECT q.*, COALESCE(c.name, 'Unknown') AS client_name
     FROM quotations q
     LEFT JOIN clients c ON c.id = q.client_id
     ORDER BY q.date DESC, q.id DESC`
  );
}

export async function getQuotationDetail(
  id: number
): Promise<QuotationDetail | null> {
  const db = await getDb();
  const quotation = await db.getFirstAsync<QuotationWithClient>(
    `SELECT q.*, COALESCE(c.name, 'Unknown') AS client_name
     FROM quotations q
     LEFT JOIN clients c ON c.id = q.client_id
     WHERE q.id = ?`,
    [id]
  );
  if (!quotation) return null;

  const items = await db.getAllAsync<LineItem>(
    "SELECT * FROM quotation_items WHERE quotation_id = ? ORDER BY id ASC",
    [id]
  );
  const client = await db.getFirstAsync<QuotationDetail["client"]>(
    "SELECT * FROM clients WHERE id = ?",
    [quotation.client_id]
  );

  return { ...quotation, items, client: client ?? null };
}

interface SaveQuotationInput {
  quotation_number: string;
  client_id: number;
  date: string;
  validity_date: string;
  status: QuotationStatus;
  notes: string;
  subtotal: number;
  gst_amount: number;
  total: number;
  items: LineItem[];
}

export async function createQuotation(
  input: SaveQuotationInput
): Promise<number> {
  const db = await getDb();
  let quotationId = 0;
  await db.withTransactionAsync(async () => {
    const result = await db.runAsync(
      `INSERT INTO quotations
        (quotation_number, client_id, date, validity_date, status, notes, subtotal, gst_amount, total)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        input.quotation_number,
        input.client_id,
        input.date,
        input.validity_date,
        input.status,
        input.notes,
        input.subtotal,
        input.gst_amount,
        input.total,
      ]
    );
    quotationId = result.lastInsertRowId;
    for (const item of input.items) {
      await db.runAsync(
        `INSERT INTO quotation_items
          (quotation_id, name, quantity, unit, rate, gst_percent, amount)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          quotationId,
          item.name,
          item.quantity,
          item.unit,
          item.rate,
          item.gst_percent,
          item.amount,
        ]
      );
    }
  });
  return quotationId;
}

export async function updateQuotationStatus(
  id: number,
  status: QuotationStatus
): Promise<void> {
  const db = await getDb();
  await db.runAsync("UPDATE quotations SET status = ? WHERE id = ?", [
    status,
    id,
  ]);
}

export async function deleteQuotation(id: number): Promise<void> {
  const db = await getDb();
  await db.runAsync("DELETE FROM quotations WHERE id = ?", [id]);
}

/** Convert an existing quotation into a new invoice. Returns the new invoice id. */
export async function convertQuotationToInvoice(
  quotationId: number
): Promise<number> {
  const detail = await getQuotationDetail(quotationId);
  if (!detail) throw new Error("Quotation not found");

  const invoiceNumber = await generateInvoiceNumber();
  const today = detail.date;
  const due = new Date();
  due.setDate(due.getDate() + 15);
  const dueIso = due.toISOString().slice(0, 10);

  const invoiceId = await createInvoice({
    invoice_number: invoiceNumber,
    client_id: detail.client_id,
    date: today,
    due_date: dueIso,
    status: "pending",
    notes: detail.notes,
    subtotal: detail.subtotal,
    gst_amount: detail.gst_amount,
    total: detail.total,
    items: detail.items.map((it) => ({
      name: it.name,
      quantity: it.quantity,
      unit: it.unit,
      rate: it.rate,
      gst_percent: it.gst_percent,
      amount: it.amount,
    })),
  });

  await updateQuotationStatus(quotationId, "accepted");
  return invoiceId;
}
