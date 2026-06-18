import { Pressable, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import type { ClientWithStats } from "../types";
import { formatCurrencyShort } from "../utils/formatCurrency";

interface ClientCardProps {
  client: ClientWithStats;
  onPress: () => void;
}

export function ClientCard({ client, onPress }: ClientCardProps) {
  const initials = client.name
    .split(" ")
    .map((p) => p.charAt(0))
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <Pressable
      onPress={onPress}
      className="mb-3 flex-row items-center rounded-2xl border border-slate-100 bg-white p-4 active:opacity-80"
      style={{
        shadowColor: "#0F172A",
        shadowOpacity: 0.05,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 2 },
        elevation: 1,
      }}
    >
      <View className="mr-3 h-12 w-12 items-center justify-center rounded-full bg-blue-100">
        <Text className="text-base font-bold text-primary">
          {initials || "?"}
        </Text>
      </View>
      <View className="flex-1">
        <Text className="text-base font-semibold text-ink" numberOfLines={1}>
          {client.name}
        </Text>
        <Text className="mt-0.5 text-sm text-muted">
          {client.phone || "No phone"} • {client.invoice_count} invoice
          {client.invoice_count === 1 ? "" : "s"}
        </Text>
      </View>
      <View className="items-end">
        <Text className="text-sm font-bold text-success">
          {formatCurrencyShort(client.total_amount)}
        </Text>
        <Ionicons name="chevron-forward" size={18} color="#CBD5E1" />
      </View>
    </Pressable>
  );
}
