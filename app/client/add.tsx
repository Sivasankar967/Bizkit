import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { useRouter } from "expo-router";

import { Button } from "../../components/ui/Button";
import { TextField } from "../../components/ui/TextField";
import { useClientStore } from "../../store/useClientStore";
import { useProStore } from "../../store/useProStore";

export default function AddClientScreen() {
  const router = useRouter();
  const create = useClientStore((s) => s.create);
  const canCreateClient = useProStore((s) => s.canCreateClient);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [gst, setGst] = useState("");
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});
  const [saving, setSaving] = useState(false);

  const onSave = async () => {
    const nextErrors: typeof errors = {};
    if (!name.trim()) nextErrors.name = "Name is required";
    if (!phone.trim()) nextErrors.phone = "Phone is required";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const limit = await canCreateClient();
    if (!limit.allowed) {
      Alert.alert("Upgrade to Pro", limit.reason, [
        { text: "Not now", style: "cancel" },
        {
          text: "Upgrade",
          onPress: () => router.push("/subscription/upgrade"),
        },
      ]);
      return;
    }

    setSaving(true);
    try {
      await create({
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        address: address.trim(),
        gst_number: gst.trim(),
      });
      router.back();
    } catch {
      Alert.alert("Error", "Could not save the client. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      className="flex-1 bg-background"
    >
      <ScrollView
        className="flex-1 px-4"
        contentContainerStyle={{ paddingVertical: 16, paddingBottom: 40 }}
        keyboardShouldPersistTaps="handled"
      >
        <TextField
          label="Name"
          required
          value={name}
          onChangeText={setName}
          placeholder="Client / company name"
          error={errors.name}
        />
        <TextField
          label="Phone"
          required
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          placeholder="10-digit mobile number"
          error={errors.phone}
        />
        <TextField
          label="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          placeholder="client@email.com"
        />
        <TextField
          label="Address"
          value={address}
          onChangeText={setAddress}
          placeholder="Billing address"
          multiline
          numberOfLines={3}
          className="h-20"
        />
        <TextField
          label="GST Number"
          value={gst}
          onChangeText={(t) => setGst(t.toUpperCase())}
          autoCapitalize="characters"
          placeholder="Optional"
        />
        <Button title="Save Client" onPress={onSave} loading={saving} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
