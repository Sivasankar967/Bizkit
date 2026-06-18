import { useEffect, useState } from "react";
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";

import { Button } from "../../components/ui/Button";
import { TextField } from "../../components/ui/TextField";
import { useProfileStore } from "../../store/useProfileStore";
import type { BusinessProfile } from "../../types";

type FormState = Omit<BusinessProfile, "id">;

const EMPTY: FormState = {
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

export default function ProfileScreen() {
  const router = useRouter();
  const { onboarding } = useLocalSearchParams<{ onboarding?: string }>();
  const profile = useProfileStore((s) => s.profile);
  const save = useProfileStore((s) => s.save);
  const saving = useProfileStore((s) => s.saving);

  const [form, setForm] = useState<FormState>(EMPTY);
  const [nameError, setNameError] = useState<string>();

  useEffect(() => {
    if (profile) {
      const { id, ...rest } = profile;
      setForm(rest);
    }
  }, [profile]);

  const set = (key: keyof FormState, value: string) =>
    setForm((f) => ({ ...f, [key]: value }));

  const pickLogo = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert(
        "Permission needed",
        "Please allow photo access to set your business logo."
      );
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
      base64: true,
    });
    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      // Store as base64 data URI so it embeds reliably in the PDF.
      const uri = asset.base64
        ? `data:image/jpeg;base64,${asset.base64}`
        : asset.uri;
      setForm((f) => ({ ...f, logo_uri: uri }));
    }
  };

  const onSave = async () => {
    if (!form.name.trim()) {
      setNameError("Business name is required");
      return;
    }
    setNameError(undefined);
    try {
      await save(form);
      if (onboarding) {
        router.replace("/(tabs)/dashboard");
      } else {
        Alert.alert("Saved", "Your business profile has been updated.");
        router.back();
      }
    } catch {
      Alert.alert("Error", "Could not save your profile. Please try again.");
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
        {onboarding ? (
          <View className="mb-4 rounded-2xl bg-blue-50 p-4">
            <Text className="text-base font-semibold text-primary">
              Welcome to BizKit!
            </Text>
            <Text className="mt-1 text-sm text-slate-600">
              Set up your business details first. These appear on every invoice
              and quotation you create.
            </Text>
          </View>
        ) : null}

        {/* Logo */}
        <View className="mb-5 items-center">
          <Pressable
            onPress={pickLogo}
            className="h-24 w-24 items-center justify-center overflow-hidden rounded-2xl border border-dashed border-slate-300 bg-white active:opacity-70"
          >
            {form.logo_uri ? (
              <Image
                source={{ uri: form.logo_uri }}
                className="h-24 w-24"
                resizeMode="cover"
              />
            ) : (
              <View className="items-center">
                <Ionicons name="image-outline" size={28} color="#94A3B8" />
                <Text className="mt-1 text-xs text-muted">Add Logo</Text>
              </View>
            )}
          </Pressable>
          {form.logo_uri ? (
            <Pressable onPress={() => set("logo_uri", "")} className="mt-2">
              <Text className="text-sm text-danger">Remove logo</Text>
            </Pressable>
          ) : null}
        </View>

        <SectionTitle title="Business Info" />
        <TextField
          label="Business Name"
          required
          value={form.name}
          onChangeText={(t) => set("name", t)}
          placeholder="e.g. Sharma Enterprises"
          error={nameError}
        />
        <TextField
          label="Owner Name"
          value={form.owner_name}
          onChangeText={(t) => set("owner_name", t)}
          placeholder="e.g. Rahul Sharma"
        />
        <TextField
          label="Phone"
          value={form.phone}
          onChangeText={(t) => set("phone", t)}
          keyboardType="phone-pad"
          placeholder="10-digit mobile number"
        />
        <TextField
          label="Email"
          value={form.email}
          onChangeText={(t) => set("email", t)}
          keyboardType="email-address"
          autoCapitalize="none"
          placeholder="business@email.com"
        />
        <TextField
          label="Address"
          value={form.address}
          onChangeText={(t) => set("address", t)}
          placeholder="Shop / office address"
          multiline
          numberOfLines={3}
          className="h-20"
        />
        <TextField
          label="GST Number"
          value={form.gst_number}
          onChangeText={(t) => set("gst_number", t.toUpperCase())}
          autoCapitalize="characters"
          placeholder="22AAAAA0000A1Z5"
        />

        <SectionTitle title="Payment Details" />
        <TextField
          label="Bank Name"
          value={form.bank_name}
          onChangeText={(t) => set("bank_name", t)}
          placeholder="e.g. HDFC Bank"
        />
        <TextField
          label="Account Number"
          value={form.account_number}
          onChangeText={(t) => set("account_number", t)}
          keyboardType="number-pad"
        />
        <TextField
          label="IFSC Code"
          value={form.ifsc}
          onChangeText={(t) => set("ifsc", t.toUpperCase())}
          autoCapitalize="characters"
          placeholder="HDFC0001234"
        />
        <TextField
          label="UPI ID"
          value={form.upi_id}
          onChangeText={(t) => set("upi_id", t)}
          autoCapitalize="none"
          placeholder="yourname@upi"
        />

        <Button
          title={onboarding ? "Continue" : "Save Profile"}
          onPress={onSave}
          loading={saving}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function SectionTitle({ title }: { title: string }) {
  return (
    <Text className="mb-3 mt-2 text-xs font-bold uppercase tracking-wide text-muted">
      {title}
    </Text>
  );
}
