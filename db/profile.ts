import { getDb } from "./database";
import type { BusinessProfile } from "../types";

export async function getProfile(): Promise<BusinessProfile> {
  const db = await getDb();
  const row = await db.getFirstAsync<BusinessProfile>(
    "SELECT * FROM business_profile WHERE id = 1"
  );
  if (row) return row;
  // Fallback (should not happen because migration seeds the row).
  return {
    id: 1,
    name: "",
    owner_name: "",
    phone: "",
    email: "",
    address: "",
    gst_number: "",
    logo_uri: null,
    bank_name: "",
    account_number: "",
    ifsc: "",
    upi_id: "",
  };
}

export async function saveProfile(
  profile: Omit<BusinessProfile, "id">
): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    `UPDATE business_profile SET
      name = ?, owner_name = ?, phone = ?, email = ?, address = ?,
      gst_number = ?, logo_uri = ?, bank_name = ?, account_number = ?,
      ifsc = ?, upi_id = ?
     WHERE id = 1`,
    [
      profile.name,
      profile.owner_name,
      profile.phone,
      profile.email,
      profile.address,
      profile.gst_number,
      profile.logo_uri,
      profile.bank_name,
      profile.account_number,
      profile.ifsc,
      profile.upi_id,
    ]
  );
}

export async function isProfileComplete(): Promise<boolean> {
  const profile = await getProfile();
  return profile.name.trim().length > 0;
}
