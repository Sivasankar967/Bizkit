import { create } from "zustand";
import type { InvoiceStatus, InvoiceWithClient } from "../types";
import {
  deleteInvoice,
  listInvoices,
  updateInvoiceStatus,
} from "../db/invoices";

interface InvoiceState {
  invoices: InvoiceWithClient[];
  loading: boolean;
  error: string | null;
  load: () => Promise<void>;
  setStatus: (id: number, status: InvoiceStatus) => Promise<void>;
  remove: (id: number) => Promise<void>;
}

export const useInvoiceStore = create<InvoiceState>((set, get) => ({
  invoices: [],
  loading: false,
  error: null,

  load: async () => {
    set({ loading: true, error: null });
    try {
      const invoices = await listInvoices();
      set({ invoices, loading: false });
    } catch (e) {
      set({ loading: false, error: "Could not load invoices." });
    }
  },

  setStatus: async (id, status) => {
    await updateInvoiceStatus(id, status);
    await get().load();
  },

  remove: async (id) => {
    await deleteInvoice(id);
    await get().load();
  },
}));
