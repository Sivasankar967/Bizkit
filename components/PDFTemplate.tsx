import { Image, Text, View } from "react-native";

import type { DocumentData } from "../utils/pdfGenerator";
import { calculateInvoiceTotals } from "../utils/gstCalculator";
import { formatCurrency, formatDateIndian } from "../utils/formatCurrency";

/** On-screen preview that mirrors the generated PDF layout. */
export function PDFTemplate({ data }: { data: DocumentData }) {
  const { profile, client, items } = data;
  const totals = calculateInvoiceTotals(items);
  const isInvoice = data.type === "invoice";
  const heading = isInvoice ? "TAX INVOICE" : "QUOTATION";
  const numberLabel = isInvoice ? "Invoice No." : "Quotation No.";
  const secondDateLabel = isInvoice ? "Due Date" : "Valid Until";

  return (
    <View
      className="rounded-2xl border border-slate-200 bg-white p-5"
      style={{
        shadowColor: "#0F172A",
        shadowOpacity: 0.06,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 3 },
        elevation: 2,
      }}
    >
      {/* Header */}
      <View className="flex-row justify-between">
        <View className="flex-1 pr-3">
          {profile.logo_uri ? (
            <Image
              source={{ uri: profile.logo_uri }}
              className="mb-2 h-14 w-14 rounded-lg"
              resizeMode="contain"
            />
          ) : null}
          <Text className="text-lg font-bold text-primary">
            {profile.name || "Your Business"}
          </Text>
        </View>
        <View className="flex-1 items-end">
          {profile.address ? (
            <Text className="text-right text-xs text-slate-500">
              {profile.address}
            </Text>
          ) : null}
          {profile.phone ? (
            <Text className="text-xs text-slate-500">Ph: {profile.phone}</Text>
          ) : null}
          {profile.email ? (
            <Text className="text-xs text-slate-500">{profile.email}</Text>
          ) : null}
          {profile.gst_number ? (
            <Text className="text-xs text-slate-500">
              GSTIN: {profile.gst_number}
            </Text>
          ) : null}
        </View>
      </View>

      <Text className="my-4 text-center text-xl font-bold tracking-widest text-ink">
        {heading}
      </Text>

      {/* Meta */}
      <View className="flex-row gap-3">
        <View className="flex-1 rounded-xl bg-background p-3">
          <Text className="mb-1 text-[10px] uppercase text-muted">Bill To</Text>
          <Text className="font-semibold text-ink">{client?.name || "—"}</Text>
          {client?.address ? (
            <Text className="text-xs text-slate-600">{client.address}</Text>
          ) : null}
          {client?.phone ? (
            <Text className="text-xs text-slate-600">{client.phone}</Text>
          ) : null}
          {client?.gst_number ? (
            <Text className="text-xs text-slate-600">
              GSTIN: {client.gst_number}
            </Text>
          ) : null}
        </View>
        <View className="flex-1 rounded-xl bg-background p-3">
          <Text className="mb-1 text-[10px] uppercase text-muted">Details</Text>
          <Text className="text-xs text-ink">
            {numberLabel}: <Text className="font-semibold">{data.number}</Text>
          </Text>
          <Text className="text-xs text-ink">
            Date: {formatDateIndian(data.date)}
          </Text>
          <Text className="text-xs text-ink">
            {secondDateLabel}: {formatDateIndian(data.dueOrValidityDate)}
          </Text>
        </View>
      </View>

      {/* Items table */}
      <View className="mt-4 overflow-hidden rounded-xl border border-slate-200">
        <View className="flex-row bg-primary px-2 py-2">
          <Text className="w-6 text-[10px] font-bold uppercase text-white">#</Text>
          <Text className="flex-1 text-[10px] font-bold uppercase text-white">
            Item
          </Text>
          <Text className="w-12 text-right text-[10px] font-bold uppercase text-white">
            Qty
          </Text>
          <Text className="w-16 text-right text-[10px] font-bold uppercase text-white">
            Rate
          </Text>
          <Text className="w-20 text-right text-[10px] font-bold uppercase text-white">
            Amount
          </Text>
        </View>
        {items.length === 0 ? (
          <Text className="px-2 py-3 text-center text-xs text-muted">
            No items
          </Text>
        ) : (
          items.map((item, i) => (
            <View
              key={i}
              className="flex-row border-t border-slate-100 px-2 py-2"
            >
              <Text className="w-6 text-xs text-slate-600">{i + 1}</Text>
              <View className="flex-1 pr-1">
                <Text className="text-xs text-ink">{item.name || "—"}</Text>
                <Text className="text-[10px] text-muted">
                  {item.unit} • GST {item.gst_percent}%
                </Text>
              </View>
              <Text className="w-12 text-right text-xs text-slate-600">
                {item.quantity}
              </Text>
              <Text className="w-16 text-right text-xs text-slate-600">
                {formatCurrency(item.rate)}
              </Text>
              <Text className="w-20 text-right text-xs font-medium text-ink">
                {formatCurrency(item.amount)}
              </Text>
            </View>
          ))
        )}
      </View>

      {/* Totals */}
      <View className="mt-4 items-end">
        <View className="w-56">
          <Row label="Subtotal" value={formatCurrency(totals.subtotal)} />
          {Object.entries(totals.gstBreakup).map(([rate, value]) => (
            <Row key={rate} label={`GST ${rate}`} value={formatCurrency(value)} />
          ))}
          <Row label="Total GST" value={formatCurrency(totals.totalGst)} />
          <View className="mt-1 flex-row justify-between border-t-2 border-ink pt-2">
            <Text className="text-base font-bold text-ink">Grand Total</Text>
            <Text className="text-base font-bold text-success">
              {formatCurrency(totals.grandTotal)}
            </Text>
          </View>
        </View>
      </View>

      {/* Payment details */}
      {profile.bank_name || profile.account_number || profile.ifsc ? (
        <View className="mt-5">
          <Text className="mb-1 font-bold text-ink">Payment Details</Text>
          {profile.bank_name ? (
            <Text className="text-xs text-slate-600">Bank: {profile.bank_name}</Text>
          ) : null}
          {profile.account_number ? (
            <Text className="text-xs text-slate-600">
              A/C: {profile.account_number}
            </Text>
          ) : null}
          {profile.ifsc ? (
            <Text className="text-xs text-slate-600">IFSC: {profile.ifsc}</Text>
          ) : null}
        </View>
      ) : null}

      {/* Notes */}
      {data.notes ? (
        <View className="mt-4">
          <Text className="mb-1 font-bold text-ink">Notes</Text>
          <Text className="text-xs text-slate-600">{data.notes}</Text>
        </View>
      ) : null}

      <View className="mt-5 items-center border-t border-slate-200 pt-4">
        <Text className="text-xs text-muted">Thank you for your business!</Text>
        <Text className="text-xs font-semibold text-ink">{profile.name}</Text>
      </View>
    </View>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row justify-between py-0.5">
      <Text className="text-sm text-muted">{label}</Text>
      <Text className="text-sm text-ink">{value}</Text>
    </View>
  );
}
