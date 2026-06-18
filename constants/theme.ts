export const colors = {
  primary: "#2563EB",
  success: "#16A34A",
  warning: "#EA580C",
  danger: "#DC2626",
  background: "#F8FAFC",
  card: "#FFFFFF",
  ink: "#0F172A",
  muted: "#64748B",
  border: "#E2E8F0",
};

export const UNITS = ["pcs", "hrs", "kg", "nos", "units", "months", "days"] as const;
export const GST_OPTIONS = [0, 5, 12, 18, 28] as const;
export const EXPENSE_CATEGORIES = [
  "Office",
  "Travel",
  "Food",
  "Software",
  "Marketing",
  "Salary",
  "Other",
] as const;

export const CATEGORY_COLORS: Record<string, string> = {
  Office: "#2563EB",
  Travel: "#EA580C",
  Food: "#16A34A",
  Software: "#8B5CF6",
  Marketing: "#DB2777",
  Salary: "#0891B2",
  Other: "#64748B",
};

export const FREE_LIMITS = {
  invoicesPerMonth: 5,
  clients: 3,
};

export const PRO_PRICING = {
  monthly: 149,
  yearly: 999,
};
