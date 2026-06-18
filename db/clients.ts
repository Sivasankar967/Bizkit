import { getDb } from "./database";
import type { Client, ClientWithStats } from "../types";

export async function listClients(): Promise<ClientWithStats[]> {
  const db = await getDb();
  return db.getAllAsync<ClientWithStats>(
    `SELECT c.*,
      COUNT(i.id) AS invoice_count,
      COALESCE(SUM(i.total), 0) AS total_amount
     FROM clients c
     LEFT JOIN invoices i ON i.client_id = c.id
     GROUP BY c.id
     ORDER BY c.name COLLATE NOCASE ASC`
  );
}

export async function getClient(id: number): Promise<Client | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<Client>(
    "SELECT * FROM clients WHERE id = ?",
    [id]
  );
  return row ?? null;
}

export async function countClients(): Promise<number> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ count: number }>(
    "SELECT COUNT(*) AS count FROM clients"
  );
  return row?.count ?? 0;
}

export async function addClient(
  client: Omit<Client, "id" | "created_at">
): Promise<number> {
  const db = await getDb();
  const result = await db.runAsync(
    `INSERT INTO clients (name, phone, email, address, gst_number)
     VALUES (?, ?, ?, ?, ?)`,
    [
      client.name,
      client.phone,
      client.email,
      client.address,
      client.gst_number,
    ]
  );
  return result.lastInsertRowId;
}

export async function updateClient(
  id: number,
  client: Omit<Client, "id" | "created_at">
): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    `UPDATE clients SET name = ?, phone = ?, email = ?, address = ?, gst_number = ?
     WHERE id = ?`,
    [
      client.name,
      client.phone,
      client.email,
      client.address,
      client.gst_number,
      id,
    ]
  );
}

export async function deleteClient(id: number): Promise<void> {
  const db = await getDb();
  await db.runAsync("DELETE FROM clients WHERE id = ?", [id]);
}
