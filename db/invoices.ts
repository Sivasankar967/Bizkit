import { getDb } from "./database";
import type {
  Invoice,
  InvoiceDetail,
  InvoiceStatus,
  InvoiceWithClient,
  LineItem,
} from "../types";

export async function generateInvoiceNumber(): Promise<string> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ count: number }>(
    "SELECT COUNT(*) AS count FROM invoices"
  );
  const next = (row?.count ?? 0) + 1;
  return `INV-${String(next).padStart(3, "0")}`;
}

export async function listInvoices(): Promise<InvoiceWithClient[]> {
  const db = await getDb();
  return db.getAllAsync<InvoiceWithClient>(
    `SELECT i.*, COALESCE(c.name, 'Unknown') AS client_name
     FROM invoices i
     LEFT JOIN clients c ON c.id = i.client_id
     ORDER BY i.date DESC, i.id DESC`
  );
}

export async function listInvoicesByClient(
  clientId: number
): Promise<InvoiceWithClient[]> {
  const db = await getDb();
  return db.getAllAsync<InvoiceWithClient>(
    `SELECT i.*, COALESCE(c.name, 'Unknown') AS client_name
     FROM invoices i
     LEFT JOIN clients c ON c.id = i.client_id
     WHERE i.client_id = ?
     ORDER BY i.date DESC, i.id DESC`,
    [clientId]
  );
}

export async function getInvoiceDetail(
  id: number
): Promise<InvoiceDetail | null> {
  const db = await getDb();
  const invoice = await db.getFirstAsync<InvoiceWithClient>(
    `SELECT i.*, COALESCE(c.name, 'Unknown') AS client_name
     FROM invoices i
     LEFT JOIN clients c ON c.id = i.client_id
     WHERE i.id = ?`,
    [id]
  );
  if (!invoice) return null;

  const items = await db.getAllAsync<LineItem>(
    "SELECT * FROM invoice_items WHERE invoice_id = ? ORDER BY id ASC",
    [id]
  );
  const client = await db.getFirstAsync<InvoiceDetail["client"]>(
    "SELECT * FROM clients WHERE id = ?",
    [invoice.client_id]
  );

  return { ...invoice, items, client: client ?? null };
}

interface SaveInvoiceInput {
  invoice_number: string;
  client_id: number;
  date: string;
  due_date: string;
  status: InvoiceStatus;
  notes: string;
  subtotal: number;
  gst_amount: number;
  total: number;
  items: LineItem[];
}

export async function createInvoice(input: SaveInvoiceInput): Promise<number> {
  const db = await getDb();
  let invoiceId = 0;
  await db.withTransactionAsync(async () => {
    const result = await db.runAsync(
      `INSERT INTO invoices
        (invoice_number, client_id, date, due_date, status, notes, subtotal, gst_amount, total)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        input.invoice_number,
        input.client_id,
        input.date,
        input.due_date,
        input.status,
        input.notes,
        input.subtotal,
        input.gst_amount,
        input.total,
      ]
    );
    invoiceId = result.lastInsertRowId;
    for (const item of input.items) {
      await db.runAsync(
        `INSERT INTO invoice_items
          (invoice_id, name, quantity, unit, rate, gst_percent, amount)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          invoiceId,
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
  return invoiceId;
}

export async function updateInvoiceStatus(
  id: number,
  status: InvoiceStatus
): Promise<void> {
  const db = await getDb();
  await db.runAsync("UPDATE invoices SET status = ? WHERE id = ?", [status, id]);
}

export async function deleteInvoice(id: number): Promise<void> {
  const db = await getDb();
  await db.runAsync("DELETE FROM invoices WHERE id = ?", [id]);
}

export async function countInvoicesInMonth(
  year: number,
  month: number
): Promise<number> {
  const db = await getDb();
  const monthStr = `${year}-${String(month).padStart(2, "0")}`;
  const row = await db.getFirstAsync<{ count: number }>(
    "SELECT COUNT(*) AS count FROM invoices WHERE substr(date, 1, 7) = ?",
    [monthStr]
  );
  return row?.count ?? 0;
}

export interface DashboardStats {
  revenueThisMonth: number;
  pendingAmount: number;
  overdueCount: number;
}

export async function getDashboardStats(
  year: number,
  month: number
): Promise<DashboardStats> {
  const db = await getDb();
  const monthStr = `${year}-${String(month).padStart(2, "0")}`;

  const revenue = await db.getFirstAsync<{ total: number }>(
    `SELECT COALESCE(SUM(total), 0) AS total FROM invoices
     WHERE status = 'paid' AND substr(date, 1, 7) = ?`,
    [monthStr]
  );
  const pending = await db.getFirstAsync<{ total: number }>(
    `SELECT COALESCE(SUM(total), 0) AS total FROM invoices
     WHERE status IN ('pending', 'overdue')`
  );
  const overdue = await db.getFirstAsync<{ count: number }>(
    `SELECT COUNT(*) AS count FROM invoices WHERE status = 'overdue'`
  );

  return {
    revenueThisMonth: revenue?.total ?? 0,
    pendingAmount: pending?.total ?? 0,
    overdueCount: overdue?.count ?? 0,
  };
}

export interface MonthlyRevenue {
  month: string; // YYYY-MM
  total: number;
}

export async function getMonthlyRevenue(
  months: { year: number; month: number }[]
): Promise<MonthlyRevenue[]> {
  const db = await getDb();
  const results: MonthlyRevenue[] = [];
  for (const { year, month } of months) {
    const monthStr = `${year}-${String(month).padStart(2, "0")}`;
    const row = await db.getFirstAsync<{ total: number }>(
      `SELECT COALESCE(SUM(total), 0) AS total FROM invoices
       WHERE status = 'paid' AND substr(date, 1, 7) = ?`,
      [monthStr]
    );
    results.push({ month: monthStr, total: row?.total ?? 0 });
  }
  return results;
}

export async function getRecentInvoices(
  limit = 5
): Promise<InvoiceWithClient[]> {
  const db = await getDb();
  return db.getAllAsync<InvoiceWithClient>(
    `SELECT i.*, COALESCE(c.name, 'Unknown') AS client_name
     FROM invoices i
     LEFT JOIN clients c ON c.id = i.client_id
     ORDER BY i.created_at DESC, i.id DESC
     LIMIT ?`,
    [limit]
  );
}

export async function getClientInvoiceSummary(clientId: number): Promise<{
  totalBilled: number;
  totalPaid: number;
  totalPending: number;
}> {
  const db = await getDb();
  const billed = await db.getFirstAsync<{ total: number }>(
    "SELECT COALESCE(SUM(total), 0) AS total FROM invoices WHERE client_id = ?",
    [clientId]
  );
  const paid = await db.getFirstAsync<{ total: number }>(
    "SELECT COALESCE(SUM(total), 0) AS total FROM invoices WHERE client_id = ? AND status = 'paid'",
    [clientId]
  );
  const pending = await db.getFirstAsync<{ total: number }>(
    "SELECT COALESCE(SUM(total), 0) AS total FROM invoices WHERE client_id = ? AND status IN ('pending', 'overdue')",
    [clientId]
  );
  return {
    totalBilled: billed?.total ?? 0,
    totalPaid: paid?.total ?? 0,
    totalPending: pending?.total ?? 0,
  };
}
