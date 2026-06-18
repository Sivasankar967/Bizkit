import Constants from "expo-constants";

const extra = (Constants.expoConfig?.extra ?? {}) as Record<string, string>;

/**
 * Admin UPI details that receive the manual Pro payment.
 * Override via app.json -> expo.extra.adminUpiId / adminUpiName,
 * or EXPO_PUBLIC_ADMIN_UPI_ID / EXPO_PUBLIC_ADMIN_UPI_NAME.
 */
export const ADMIN_UPI_ID =
  process.env.EXPO_PUBLIC_ADMIN_UPI_ID ?? extra.adminUpiId ?? "bizkit@upi";

export const ADMIN_UPI_NAME =
  process.env.EXPO_PUBLIC_ADMIN_UPI_NAME ?? extra.adminUpiName ?? "BizKit";

/** Build a UPI deep-link / QR payload. */
export function buildUpiUri(amount: number, note: string): string {
  const params = new URLSearchParams({
    pa: ADMIN_UPI_ID,
    pn: ADMIN_UPI_NAME,
    am: String(amount),
    cu: "INR",
    tn: note,
  });
  return `upi://pay?${params.toString()}`;
}

export const PRO_FEATURES = [
  { label: "Invoices per month", free: "5", pro: "Unlimited" },
  { label: "Clients", free: "3", pro: "Unlimited" },
  { label: "PDF export", free: false, pro: true },
  { label: "WhatsApp share", free: false, pro: true },
  { label: "Quotations", free: "Limited", pro: "Unlimited" },
  { label: "GST reports", free: false, pro: true },
  { label: "Priority support", free: false, pro: true },
];
