import { create } from "zustand";
import type { CategoryTotal } from "../db/expenses";
import {
  addExpense,
  deleteExpense,
  getCategoryBreakdown,
  getMonthExpenseTotal,
  listExpensesByMonth,
} from "../db/expenses";
import type { Expense } from "../types";

interface ExpenseState {
  year: number;
  month: number; // 1-12
  expenses: Expense[];
  total: number;
  breakdown: CategoryTotal[];
  loading: boolean;
  error: string | null;
  setMonth: (year: number, month: number) => void;
  prevMonth: () => void;
  nextMonth: () => void;
  load: () => Promise<void>;
  create: (expense: Omit<Expense, "id" | "created_at">) => Promise<void>;
  remove: (id: number) => Promise<void>;
}

const now = new Date();

export const useExpenseStore = create<ExpenseState>((set, get) => ({
  year: now.getFullYear(),
  month: now.getMonth() + 1,
  expenses: [],
  total: 0,
  breakdown: [],
  loading: false,
  error: null,

  setMonth: (year, month) => {
    set({ year, month });
    get().load();
  },

  prevMonth: () => {
    const { year, month } = get();
    const m = month - 1;
    if (m < 1) set({ year: year - 1, month: 12 });
    else set({ month: m });
    get().load();
  },

  nextMonth: () => {
    const { year, month } = get();
    const m = month + 1;
    if (m > 12) set({ year: year + 1, month: 1 });
    else set({ month: m });
    get().load();
  },

  load: async () => {
    const { year, month } = get();
    set({ loading: true, error: null });
    try {
      const [expenses, total, breakdown] = await Promise.all([
        listExpensesByMonth(year, month),
        getMonthExpenseTotal(year, month),
        getCategoryBreakdown(year, month),
      ]);
      set({ expenses, total, breakdown, loading: false });
    } catch (e) {
      set({ loading: false, error: "Could not load expenses." });
    }
  },

  create: async (expense) => {
    await addExpense(expense);
    await get().load();
  },

  remove: async (id) => {
    await deleteExpense(id);
    await get().load();
  },
}));
