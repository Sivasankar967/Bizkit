import { create } from "zustand";
import type { Client, ClientWithStats } from "../types";
import {
  addClient,
  deleteClient,
  listClients,
  updateClient,
} from "../db/clients";

interface ClientState {
  clients: ClientWithStats[];
  loading: boolean;
  error: string | null;
  load: () => Promise<void>;
  create: (client: Omit<Client, "id" | "created_at">) => Promise<number>;
  update: (
    id: number,
    client: Omit<Client, "id" | "created_at">
  ) => Promise<void>;
  remove: (id: number) => Promise<void>;
}

export const useClientStore = create<ClientState>((set, get) => ({
  clients: [],
  loading: false,
  error: null,

  load: async () => {
    set({ loading: true, error: null });
    try {
      const clients = await listClients();
      set({ clients, loading: false });
    } catch (e) {
      set({ loading: false, error: "Could not load clients." });
    }
  },

  create: async (client) => {
    const id = await addClient(client);
    await get().load();
    return id;
  },

  update: async (id, client) => {
    await updateClient(id, client);
    await get().load();
  },

  remove: async (id) => {
    await deleteClient(id);
    await get().load();
  },
}));
