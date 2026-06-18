import type { GstBreakup, InvoiceTotals, LineItem } from "../types";

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

/** Amount before tax for a line item. */
export function calculateItemAmount(qty: number, rate: number): number {
  const q = Number.isFinite(qty) ? qty : 0;
  const r = Number.isFinite(rate) ? rate : 0;
  return round2(q * r);
}

/** GST value for a given pre-tax amount and GST percentage. */
export function calculateGST(amount: number, gstPercent: number): number {
  const a = Number.isFinite(amount) ? amount : 0;
  const p = Number.isFinite(gstPercent) ? gstPercent : 0;
  return round2((a * p) / 100);
}

/**
 * Aggregate totals across all line items.
 * - subtotal: sum of pre-tax amounts
 * - gstBreakup: GST grouped by rate, e.g. { "5%": 12.5, "18%": 90 }
 * - totalGst: sum of all GST
 * - grandTotal: subtotal + totalGst
 */
export function calculateInvoiceTotals(items: LineItem[]): InvoiceTotals {
  let subtotal = 0;
  let totalGst = 0;
  const gstBreakup: GstBreakup = {};

  for (const item of items) {
    const amount = calculateItemAmount(item.quantity, item.rate);
    const gst = calculateGST(amount, item.gst_percent);
    subtotal += amount;
    totalGst += gst;
    if (item.gst_percent > 0) {
      const key = `${item.gst_percent}%`;
      gstBreakup[key] = round2((gstBreakup[key] ?? 0) + gst);
    }
  }

  subtotal = round2(subtotal);
  totalGst = round2(totalGst);
  const grandTotal = round2(subtotal + totalGst);

  return { subtotal, gstBreakup, totalGst, grandTotal };
}
