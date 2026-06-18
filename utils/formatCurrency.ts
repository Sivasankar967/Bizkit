/** Format a number as Indian Rupees, e.g. 125000 -> "₹1,25,000.00". */
export function formatCurrency(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return `₹${formatINR(safe)}`;
}

/** Format a number using the Indian numbering system (lakh/crore grouping). */
export function formatINR(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const negative = safe < 0;
  const abs = Math.abs(safe);
  const [intPart, decPart] = abs.toFixed(2).split(".");

  let lastThree = intPart.slice(-3);
  const otherNumbers = intPart.slice(0, -3);
  if (otherNumbers !== "") {
    lastThree = "," + lastThree;
  }
  const formatted =
    otherNumbers.replace(/\B(?=(\d{2})+(?!\d))/g, ",") + lastThree;

  return `${negative ? "-" : ""}${formatted}.${decPart}`;
}

/** Compact currency without decimals for tight UI spaces, e.g. "₹1,25,000". */
export function formatCurrencyShort(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  const negative = safe < 0;
  const abs = Math.abs(safe);
  const intPart = String(abs);
  let lastThree = intPart.slice(-3);
  const otherNumbers = intPart.slice(0, -3);
  if (otherNumbers !== "") lastThree = "," + lastThree;
  const formatted =
    otherNumbers.replace(/\B(?=(\d{2})+(?!\d))/g, ",") + lastThree;
  return `${negative ? "-" : ""}₹${formatted}`;
}

/** Convert an ISO date (YYYY-MM-DD) to Indian format DD/MM/YYYY. */
export function formatDateIndian(isoDate: string): string {
  if (!isoDate) return "";
  const datePart = isoDate.slice(0, 10);
  const [y, m, d] = datePart.split("-");
  if (!y || !m || !d) return isoDate;
  return `${d}/${m}/${y}`;
}

/** Today's date as ISO (YYYY-MM-DD) in local time. */
export function todayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Convert a Date object to ISO date string (YYYY-MM-DD) in local time. */
export function dateToIso(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Parse an ISO date string to a Date object (local time, midday to avoid TZ drift). */
export function isoToDate(iso: string): Date {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0);
}

export const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export const MONTH_NAMES_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];
