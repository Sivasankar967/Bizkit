import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { FREE_LIMITS } from "../constants/theme";
import { countClients } from "../db/clients";
import { countInvoicesInMonth } from "../db/invoices";
import { getSupabase, isSupabaseConfigured } from "../lib/supabase";

export type ProPlan = "monthly" | "yearly" | null;

interface LimitCheck {
  allowed: boolean;
  reason?: string;
}

interface SubmitResult {
  ok: boolean;
  syncedToServer: boolean;
  message: string;
}

interface ProState {
  isPro: boolean;
  plan: ProPlan;
  expiresAt: string | null; // ISO date
  pendingUtr: string | null; // UTR submitted, awaiting admin verification
  deviceId: string | null; // stable id used as the Supabase row key
  hydrated: boolean;

  setHydrated: () => void;
  getDeviceId: () => string;
  activatePro: (plan: ProPlan, expiresAt: string | null) => void;
  clearPro: () => void;

  /** Record a manual UPI payment (UTR) locally and, if configured, in Supabase. */
  submitPayment: (
    plan: Exclude<ProPlan, null>,
    amount: number,
    utr: string
  ) => Promise<SubmitResult>;

  /** Check Supabase for an admin-activated subscription for this device. */
  refreshStatus: () => Promise<boolean>;

  canCreateInvoice: () => Promise<LimitCheck>;
  canCreateClient: () => Promise<LimitCheck>;
  canExportPdf: () => LimitCheck;
}

function makeId(): string {
  return (
    "dev_" +
    Math.random().toString(36).slice(2, 10) +
    Date.now().toString(36)
  );
}

export const useProStore = create<ProState>()(
  persist(
    (set, get) => ({
      isPro: false,
      plan: null,
      expiresAt: null,
      pendingUtr: null,
      deviceId: null,
      hydrated: false,

      setHydrated: () => set({ hydrated: true }),

      getDeviceId: () => {
        let id = get().deviceId;
        if (!id) {
          id = makeId();
          set({ deviceId: id });
        }
        return id;
      },

      activatePro: (plan, expiresAt) =>
        set({ isPro: true, plan, expiresAt, pendingUtr: null }),

      clearPro: () =>
        set({ isPro: false, plan: null, expiresAt: null, pendingUtr: null }),

      submitPayment: async (plan, amount, utr) => {
        const deviceId = get().getDeviceId();
        set({ pendingUtr: utr });

        if (!isSupabaseConfigured()) {
          return {
            ok: true,
            syncedToServer: false,
            message:
              "Your UTR has been recorded on this device. Please share it with us to activate Pro.",
          };
        }
        const supabase = getSupabase();
        if (!supabase) {
          return {
            ok: true,
            syncedToServer: false,
            message:
              "Your UTR has been recorded on this device. Please share it with us to activate Pro.",
          };
        }
        try {
          const { error } = await supabase.from("payment_requests").insert({
            device_id: deviceId,
            plan,
            amount,
            utr,
            status: "pending",
          });
          if (error) throw error;
          return {
            ok: true,
            syncedToServer: true,
            message:
              "Payment submitted! We'll verify your UTR and activate Pro within 24 hours.",
          };
        } catch {
          return {
            ok: true,
            syncedToServer: false,
            message:
              "Saved on this device, but we couldn't reach the server. We'll still verify once you're online.",
          };
        }
      },

      refreshStatus: async () => {
        if (!isSupabaseConfigured()) return false;
        const supabase = getSupabase();
        if (!supabase) return false;
        const deviceId = get().getDeviceId();
        try {
          const { data, error } = await supabase
            .from("subscriptions")
            .select("status, plan, expires_at")
            .eq("device_id", deviceId)
            .maybeSingle();
          if (error || !data) return false;
          const active =
            data.status === "active" &&
            (!data.expires_at || new Date(data.expires_at) > new Date());
          if (active) {
            set({
              isPro: true,
              plan: (data.plan as ProPlan) ?? null,
              expiresAt: data.expires_at ?? null,
              pendingUtr: null,
            });
            return true;
          }
          return false;
        } catch {
          return false;
        }
      },

      canCreateInvoice: async () => {
        if (get().isPro) return { allowed: true };
        const now = new Date();
        const count = await countInvoicesInMonth(
          now.getFullYear(),
          now.getMonth() + 1
        );
        if (count >= FREE_LIMITS.invoicesPerMonth) {
          return {
            allowed: false,
            reason: `Free plan allows ${FREE_LIMITS.invoicesPerMonth} invoices per month. Upgrade to Pro for unlimited invoices.`,
          };
        }
        return { allowed: true };
      },

      canCreateClient: async () => {
        if (get().isPro) return { allowed: true };
        const count = await countClients();
        if (count >= FREE_LIMITS.clients) {
          return {
            allowed: false,
            reason: `Free plan allows ${FREE_LIMITS.clients} clients. Upgrade to Pro for unlimited clients.`,
          };
        }
        return { allowed: true };
      },

      canExportPdf: () => {
        // PDF export & WhatsApp sharing are currently unlocked for everyone
        // (testing). To re-gate behind Pro, restore the isPro check below.
        // if (!get().isPro) {
        //   return {
        //     allowed: false,
        //     reason:
        //       "PDF export and WhatsApp sharing are Pro features. Upgrade to unlock.",
        //   };
        // }
        return { allowed: true };
      },
    }),
    {
      name: "bizkit-pro",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        isPro: state.isPro,
        plan: state.plan,
        expiresAt: state.expiresAt,
        pendingUtr: state.pendingUtr,
        deviceId: state.deviceId,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated();
      },
    }
  )
);
