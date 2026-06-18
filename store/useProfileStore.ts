import { create } from "zustand";
import type { BusinessProfile } from "../types";
import { getProfile, saveProfile } from "../db/profile";

interface ProfileState {
  profile: BusinessProfile | null;
  loading: boolean;
  saving: boolean;
  error: string | null;
  load: () => Promise<void>;
  save: (profile: Omit<BusinessProfile, "id">) => Promise<void>;
  isComplete: () => boolean;
}

export const useProfileStore = create<ProfileState>((set, get) => ({
  profile: null,
  loading: false,
  saving: false,
  error: null,

  load: async () => {
    set({ loading: true, error: null });
    try {
      const profile = await getProfile();
      set({ profile, loading: false });
    } catch (e) {
      set({ loading: false, error: "Could not load your business profile." });
    }
  },

  save: async (profile) => {
    set({ saving: true, error: null });
    try {
      await saveProfile(profile);
      const fresh = await getProfile();
      set({ profile: fresh, saving: false });
    } catch (e) {
      set({ saving: false, error: "Could not save your profile. Try again." });
      throw e;
    }
  },

  isComplete: () => {
    const p = get().profile;
    return Boolean(p && p.name.trim().length > 0);
  },
}));
