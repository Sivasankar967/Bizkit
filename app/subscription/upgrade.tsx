import { useState } from "react";
import {
  Alert,
  Linking,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import QRCode from "react-native-qrcode-svg";
import * as Clipboard from "expo-clipboard";

import { Button } from "../../components/ui/Button";
import { TextField } from "../../components/ui/TextField";
import { ProBadge } from "../../components/ProBadge";
import { PRO_PRICING, colors } from "../../constants/theme";
import {
  ADMIN_UPI_ID,
  ADMIN_UPI_NAME,
  PRO_FEATURES,
  buildUpiUri,
} from "../../constants/payment";
import { useProStore } from "../../store/useProStore";
import { formatCurrency } from "../../utils/formatCurrency";

type Plan = "monthly" | "yearly";

export default function UpgradeScreen() {
  const router = useRouter();
  const isPro = useProStore((s) => s.isPro);
  const pendingUtr = useProStore((s) => s.pendingUtr);
  const submitPayment = useProStore((s) => s.submitPayment);
  const refreshStatus = useProStore((s) => s.refreshStatus);

  const [plan, setPlan] = useState<Plan>("yearly");
  const [utr, setUtr] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [checking, setChecking] = useState(false);

  const amount = plan === "monthly" ? PRO_PRICING.monthly : PRO_PRICING.yearly;
  const note = `BizKit Pro ${plan}`;
  const upiUri = buildUpiUri(amount, note);

  if (isPro) {
    return (
      <View className="flex-1 items-center justify-center bg-background px-8">
        <View className="mb-4 h-20 w-20 items-center justify-center rounded-full bg-amber-100">
          <Ionicons name="star" size={40} color="#D97706" />
        </View>
        <Text className="text-xl font-bold text-ink">You're on Pro!</Text>
        <Text className="mt-2 text-center text-base text-muted">
          Enjoy unlimited invoices, clients, PDF export and WhatsApp sharing.
        </Text>
        <View className="mt-6 w-full">
          <Button title="Back to Dashboard" onPress={() => router.back()} />
        </View>
      </View>
    );
  }

  const payInApp = () => {
    Linking.openURL(upiUri).catch(() =>
      Alert.alert(
        "No UPI app found",
        `Please pay ${formatCurrency(amount)} to ${ADMIN_UPI_ID} using any UPI app, then enter the UTR below.`
      )
    );
  };

  const copyUpi = async () => {
    await Clipboard.setStringAsync(ADMIN_UPI_ID);
    Alert.alert("Copied", "UPI ID copied to clipboard.");
  };

  const onSubmit = async () => {
    if (utr.trim().length < 6) {
      Alert.alert(
        "Invalid UTR",
        "Enter the 12-digit UTR / reference number from your payment app."
      );
      return;
    }
    setSubmitting(true);
    try {
      const result = await submitPayment(plan, amount, utr.trim());
      Alert.alert("Thank you!", result.message);
    } finally {
      setSubmitting(false);
    }
  };

  const onCheckStatus = async () => {
    setChecking(true);
    try {
      const activated = await refreshStatus();
      if (activated) {
        Alert.alert("Activated", "Welcome to BizKit Pro!");
      } else {
        Alert.alert(
          "Still pending",
          "Your payment hasn't been verified yet. Please check back later."
        );
      }
    } finally {
      setChecking(false);
    }
  };

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
      showsVerticalScrollIndicator={false}
    >
      {/* Hero */}
      <View className="mb-5 items-center rounded-2xl bg-primary p-6">
        <ProBadge size="md" />
        <Text className="mt-3 text-2xl font-bold text-white">
          Upgrade to Pro
        </Text>
        <Text className="mt-1 text-center text-sm text-blue-100">
          Unlock unlimited invoicing and professional PDFs.
        </Text>
      </View>

      {/* Comparison */}
      <View className="mb-5 overflow-hidden rounded-2xl bg-white">
        <View className="flex-row border-b border-slate-100 bg-slate-50 px-4 py-3">
          <Text className="flex-1 text-xs font-bold uppercase text-muted">
            Feature
          </Text>
          <Text className="w-16 text-center text-xs font-bold uppercase text-muted">
            Free
          </Text>
          <Text className="w-20 text-center text-xs font-bold uppercase text-primary">
            Pro
          </Text>
        </View>
        {PRO_FEATURES.map((f, i) => (
          <View
            key={f.label}
            className={`flex-row items-center px-4 py-3 ${
              i < PRO_FEATURES.length - 1 ? "border-b border-slate-100" : ""
            }`}
          >
            <Text className="flex-1 text-sm text-ink">{f.label}</Text>
            <View className="w-16 items-center">
              <Cell value={f.free} />
            </View>
            <View className="w-20 items-center">
              <Cell value={f.pro} highlight />
            </View>
          </View>
        ))}
      </View>

      {/* Plan selection */}
      <Text className="mb-2 text-base font-bold text-ink">Choose a plan</Text>
      <View className="mb-5 flex-row gap-3">
        <PlanCard
          title="Monthly"
          price={PRO_PRICING.monthly}
          period="/month"
          selected={plan === "monthly"}
          onPress={() => setPlan("monthly")}
        />
        <PlanCard
          title="Yearly"
          price={PRO_PRICING.yearly}
          period="/year"
          badge="Best value"
          selected={plan === "yearly"}
          onPress={() => setPlan("yearly")}
        />
      </View>

      {/* Payment */}
      <View className="rounded-2xl bg-white p-5">
        <Text className="text-base font-bold text-ink">
          Pay {formatCurrency(amount)} via UPI
        </Text>
        <Text className="mt-1 text-sm text-muted">
          Scan the QR with any UPI app, or pay to the UPI ID below.
        </Text>

        <View className="my-4 items-center">
          <View className="rounded-2xl border border-slate-200 bg-white p-3">
            <QRCode value={upiUri} size={180} color="#0F172A" />
          </View>
        </View>

        <Pressable
          onPress={copyUpi}
          className="mb-3 flex-row items-center justify-center gap-2 rounded-xl bg-slate-100 px-4 py-3 active:opacity-70"
        >
          <Text className="text-base font-semibold text-ink">
            {ADMIN_UPI_ID}
          </Text>
          <Ionicons name="copy-outline" size={16} color={colors.muted} />
        </Pressable>
        <Text className="mb-4 text-center text-xs text-muted">
          Payee: {ADMIN_UPI_NAME}
        </Text>

        <Button
          title="Pay with UPI App"
          icon={<Ionicons name="open-outline" size={18} color="#fff" />}
          onPress={payInApp}
        />

        <View className="my-4 h-px bg-slate-100" />

        <Text className="mb-1 text-sm font-semibold text-ink">
          After paying, enter your UTR
        </Text>
        <Text className="mb-3 text-xs text-muted">
          The UTR / transaction reference number appears in your UPI app after
          a successful payment. We verify and activate Pro within 24 hours.
        </Text>
        <TextField
          label="UTR / Reference Number"
          value={utr}
          onChangeText={setUtr}
          keyboardType="number-pad"
          placeholder="e.g. 401234567890"
        />
        <Button
          title="Submit Payment"
          variant="success"
          loading={submitting}
          onPress={onSubmit}
        />

        {pendingUtr ? (
          <View className="mt-4 rounded-xl bg-orange-50 p-3">
            <Text className="text-sm font-medium text-warning">
              Payment pending verification
            </Text>
            <Text className="mt-0.5 text-xs text-slate-600">
              UTR: {pendingUtr}
            </Text>
            <Pressable
              onPress={onCheckStatus}
              disabled={checking}
              className="mt-2 active:opacity-60"
            >
              <Text className="text-sm font-semibold text-primary">
                {checking ? "Checking..." : "Check activation status"}
              </Text>
            </Pressable>
          </View>
        ) : null}
      </View>
    </ScrollView>
  );
}

function Cell({ value, highlight }: { value: string | boolean; highlight?: boolean }) {
  if (typeof value === "boolean") {
    return value ? (
      <Ionicons name="checkmark-circle" size={18} color={colors.success} />
    ) : (
      <Ionicons name="close-circle" size={18} color="#CBD5E1" />
    );
  }
  return (
    <Text
      className={`text-center text-xs ${
        highlight ? "font-bold text-primary" : "text-muted"
      }`}
    >
      {value}
    </Text>
  );
}

function PlanCard({
  title,
  price,
  period,
  badge,
  selected,
  onPress,
}: {
  title: string;
  price: number;
  period: string;
  badge?: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      className={`flex-1 rounded-2xl border-2 bg-white p-4 ${
        selected ? "border-primary" : "border-slate-200"
      }`}
    >
      {badge ? (
        <View className="mb-1 self-start rounded-full bg-green-100 px-2 py-0.5">
          <Text className="text-[10px] font-bold text-success">{badge}</Text>
        </View>
      ) : null}
      <Text className="text-sm font-semibold text-ink">{title}</Text>
      <View className="mt-1 flex-row items-baseline">
        <Text className="text-2xl font-bold text-ink">₹{price}</Text>
        <Text className="text-xs text-muted">{period}</Text>
      </View>
      <View className="mt-2 flex-row items-center">
        <Ionicons
          name={selected ? "radio-button-on" : "radio-button-off"}
          size={18}
          color={selected ? colors.primary : "#CBD5E1"}
        />
        <Text className="ml-1 text-xs text-muted">
          {selected ? "Selected" : "Select"}
        </Text>
      </View>
    </Pressable>
  );
}
