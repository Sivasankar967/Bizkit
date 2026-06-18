import { getDb } from "./database";
import type { Expense, ExpenseCategory } from "../types";

export async function listExpensesByMonth(
  year: number,
  month: number
): Promise<Expense[]> {
  const db = await getDb();
  const monthStr = `${year}-${String(month).padStart(2, "0")}`;
  return db.getAllAsync<Expense>(
    "SELECT * FROM expenses WHERE substr(date, 1, 7) = ? ORDER BY date DESC, id DESC",
    [monthStr]
  );
}

export async function getMonthExpenseTotal(
  year: number,
  month: number
): Promise<number> {
  const db = await getDb();
  const monthStr = `${year}-${String(month).padStart(2, "0")}`;
  const row = await db.getFirstAsync<{ total: number }>(
    "SELECT COALESCE(SUM(amount), 0) AS total FROM expenses WHERE substr(date, 1, 7) = ?",
    [monthStr]
  );
  return row?.total ?? 0;
}

export interface CategoryTotal {
  category: ExpenseCategory;
  total: number;
}

export async function getCategoryBreakdown(
  year: number,
  month: number
): Promise<CategoryTotal[]> {
  const db = await getDb();
  const monthStr = `${year}-${String(month).padStart(2, "0")}`;
  return db.getAllAsync<CategoryTotal>(
    `SELECT category, COALESCE(SUM(amount), 0) AS total
     FROM expenses WHERE substr(date, 1, 7) = ?
     GROUP BY category ORDER BY total DESC`,
    [monthStr]
  );
}

export async function addExpense(
  expense: Omit<Expense, "id" | "created_at">
): Promise<number> {
  const db = await getDb();
  const result = await db.runAsync(
    `INSERT INTO expenses (title, category, amount, date, notes)
     VALUES (?, ?, ?, ?, ?)`,
    [
      expense.title,
      expense.category,
      expense.amount,
      expense.date,
      expense.notes,
    ]
  );
  return result.lastInsertRowId;
}

export async function deleteExpense(id: number): Promise<void> {
  const db = await getDb();
  await db.runAsync("DELETE FROM expenses WHERE id = ?", [id]);
}
