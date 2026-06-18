import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import * as FileSystem from "expo-file-system";

import type { BusinessProfile, Client, LineItem } from "../types";
import { calculateInvoiceTotals } from "./gstCalculator";
import { formatINR, formatDateIndian } from "./formatCurrency";

export type DocumentType = "invoice" | "quotation";

export interface DocumentData {
  type: DocumentType;
  number: string;
  date: string;
  dueOrValidityDate: string;
  notes: string;
  items: LineItem[];
  profile: BusinessProfile;
  client: Client | null;
}

function escapeHtml(value: string): string {
  return (value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function buildDocumentHtml(data: DocumentData): string {
  const { profile, client, items } = data;
  const totals = calculateInvoiceTotals(items);
  const isInvoice = data.type === "invoice";
  const heading = isInvoice ? "TAX INVOICE" : "QUOTATION";
  const numberLabel = isInvoice ? "Invoice No." : "Quotation No.";
  const secondDateLabel = isInvoice ? "Due Date" : "Valid Until";

  const itemRows = items
    .map(
      (item, i) => `
      <tr>
        <td class="c">${i + 1}</td>
        <td>${escapeHtml(item.name)}</td>
        <td class="c">${item.quantity}</td>
        <td class="c">${escapeHtml(item.unit)}</td>
        <td class="r">₹${formatINR(item.rate)}</td>
        <td class="c">${item.gst_percent}%</td>
        <td class="r">₹${formatINR(item.amount)}</td>
      </tr>`
    )
    .join("");

  const gstRows = Object.entries(totals.gstBreakup)
    .map(
      ([rate, value]) => `
      <tr>
        <td>GST ${rate}</td>
        <td class="r">₹${formatINR(value)}</td>
      </tr>`
    )
    .join("");

  const logo = profile.logo_uri
    ? `<img src="${profile.logo_uri}" class="logo" />`
    : "";

  const paymentDetails =
    profile.bank_name || profile.account_number || profile.ifsc
      ? `
      <div class="section">
        <div class="section-title">Payment Details</div>
        ${profile.bank_name ? `<div><b>Bank:</b> ${escapeHtml(profile.bank_name)}</div>` : ""}
        ${profile.account_number ? `<div><b>A/C No:</b> ${escapeHtml(profile.account_number)}</div>` : ""}
        ${profile.ifsc ? `<div><b>IFSC:</b> ${escapeHtml(profile.ifsc)}</div>` : ""}
      </div>`
      : "";

  const notesSection = data.notes
    ? `<div class="section">
         <div class="section-title">Notes</div>
         <div>${escapeHtml(data.notes)}</div>
       </div>`
    : "";

  return `
  <!DOCTYPE html>
  <html>
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <style>
        * { box-sizing: border-box; }
        body {
          font-family: -apple-system, 'Helvetica Neue', Helvetica, Arial, sans-serif;
          color: #0F172A;
          margin: 0;
          padding: 32px;
          font-size: 13px;
        }
        .header { display: flex; justify-content: space-between; align-items: flex-start; }
        .logo { max-width: 90px; max-height: 90px; object-fit: contain; }
        .biz-name { font-size: 20px; font-weight: 700; color: #2563EB; }
        .biz-meta { color: #475569; font-size: 12px; line-height: 1.5; text-align: right; }
        .biz-block { text-align: right; max-width: 60%; }
        .heading {
          margin: 24px 0 16px; text-align: center; font-size: 22px;
          font-weight: 700; letter-spacing: 2px; color: #0F172A;
        }
        .meta-grid { display: flex; justify-content: space-between; gap: 16px; }
        .box {
          border: 1px solid #E2E8F0; border-radius: 8px; padding: 12px 14px;
          flex: 1; background: #F8FAFC;
        }
        .box-title { font-size: 11px; text-transform: uppercase; color: #64748B; margin-bottom: 6px; letter-spacing: 0.5px; }
        table { width: 100%; border-collapse: collapse; margin-top: 18px; }
        th {
          background: #2563EB; color: #fff; text-align: left;
          padding: 8px 10px; font-size: 11px; text-transform: uppercase;
        }
        td { padding: 8px 10px; border-bottom: 1px solid #E2E8F0; }
        td.c, th.c { text-align: center; }
        td.r, th.r { text-align: right; }
        .totals { margin-top: 16px; display: flex; justify-content: flex-end; }
        .totals table { width: 280px; margin-top: 0; }
        .totals td { border: none; padding: 5px 8px; }
        .grand td {
          border-top: 2px solid #0F172A; font-size: 16px; font-weight: 700;
          color: #16A34A; padding-top: 10px;
        }
        .section { margin-top: 20px; }
        .section-title { font-weight: 700; margin-bottom: 6px; color: #0F172A; }
        .footer {
          margin-top: 36px; text-align: center; color: #64748B;
          border-top: 1px solid #E2E8F0; padding-top: 16px; font-size: 12px;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div>
          ${logo}
          <div class="biz-name">${escapeHtml(profile.name || "Your Business")}</div>
        </div>
        <div class="biz-block">
          <div class="biz-meta">
            ${profile.address ? escapeHtml(profile.address) + "<br/>" : ""}
            ${profile.phone ? "Phone: " + escapeHtml(profile.phone) + "<br/>" : ""}
            ${profile.email ? escapeHtml(profile.email) + "<br/>" : ""}
            ${profile.gst_number ? "GSTIN: " + escapeHtml(profile.gst_number) : ""}
          </div>
        </div>
      </div>

      <div class="heading">${heading}</div>

      <div class="meta-grid">
        <div class="box">
          <div class="box-title">Bill To</div>
          <div><b>${escapeHtml(client?.name || "—")}</b></div>
          ${client?.address ? `<div>${escapeHtml(client.address)}</div>` : ""}
          ${client?.phone ? `<div>Phone: ${escapeHtml(client.phone)}</div>` : ""}
          ${client?.email ? `<div>${escapeHtml(client.email)}</div>` : ""}
          ${client?.gst_number ? `<div>GSTIN: ${escapeHtml(client.gst_number)}</div>` : ""}
        </div>
        <div class="box">
          <div class="box-title">Details</div>
          <div><b>${numberLabel}:</b> ${escapeHtml(data.number)}</div>
          <div><b>Date:</b> ${formatDateIndian(data.date)}</div>
          <div><b>${secondDateLabel}:</b> ${formatDateIndian(data.dueOrValidityDate)}</div>
        </div>
      </div>

      <table>
        <thead>
          <tr>
            <th class="c">#</th>
            <th>Description</th>
            <th class="c">Qty</th>
            <th class="c">Unit</th>
            <th class="r">Rate</th>
            <th class="c">GST%</th>
            <th class="r">Amount</th>
          </tr>
        </thead>
        <tbody>
          ${itemRows || `<tr><td colspan="7" class="c">No items</td></tr>`}
        </tbody>
      </table>

      <div class="totals">
        <table>
          <tr>
            <td>Subtotal</td>
            <td class="r">₹${formatINR(totals.subtotal)}</td>
          </tr>
          ${gstRows}
          <tr>
            <td>Total GST</td>
            <td class="r">₹${formatINR(totals.totalGst)}</td>
          </tr>
          <tr class="grand">
            <td>Grand Total</td>
            <td class="r">₹${formatINR(totals.grandTotal)}</td>
          </tr>
        </table>
      </div>

      ${paymentDetails}
      ${notesSection}

      <div class="footer">
        Thank you for your business!<br/>
        <b>${escapeHtml(profile.name || "")}</b>
      </div>
    </body>
  </html>`;
}

/** Generate a PDF file and return its temporary uri. */
export async function generatePdf(data: DocumentData): Promise<string> {
  const html = buildDocumentHtml(data);
  const { uri } = await Print.printToFileAsync({ html, base64: false });
  return uri;
}

/** Generate, rename to a friendly filename, and open the share sheet. */
export async function sharePdf(data: DocumentData): Promise<void> {
  const tempUri = await generatePdf(data);
  const safeNumber = data.number.replace(/[^a-zA-Z0-9-]/g, "_");
  const target = `${FileSystem.cacheDirectory}${safeNumber}.pdf`;

  try {
    const info = await FileSystem.getInfoAsync(target);
    if (info.exists) {
      await FileSystem.deleteAsync(target, { idempotent: true });
    }
    await FileSystem.moveAsync({ from: tempUri, to: target });
  } catch {
    // If rename fails, fall back to sharing the temp file directly.
    await shareUri(tempUri);
    return;
  }
  await shareUri(target);
}

async function shareUri(uri: string): Promise<void> {
  const available = await Sharing.isAvailableAsync();
  if (!available) {
    throw new Error("Sharing is not available on this device.");
  }
  await Sharing.shareAsync(uri, {
    mimeType: "application/pdf",
    dialogTitle: "Share PDF",
    UTI: "com.adobe.pdf",
  });
}

/** Save a generated PDF into the app document directory and return its uri. */
export async function savePdfToDocuments(data: DocumentData): Promise<string> {
  const tempUri = await generatePdf(data);
  const safeNumber = data.number.replace(/[^a-zA-Z0-9-]/g, "_");
  const target = `${FileSystem.documentDirectory}${safeNumber}.pdf`;
  const info = await FileSystem.getInfoAsync(target);
  if (info.exists) {
    await FileSystem.deleteAsync(target, { idempotent: true });
  }
  await FileSystem.copyAsync({ from: tempUri, to: target });
  return target;
}
