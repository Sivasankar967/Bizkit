import { Pressable, Text, View } from "react-native";
import { Swipeable } from "react-native-gesture-handler";
import { Ionicons } from "@expo/vector-icons";

import type { InvoiceWithClient } from "../types";
import { formatCurrency, formatDateIndian } from "../utils/formatCurrency";
import { StatusBadge } from "./ui/StatusBadge";

interface InvoiceCardProps {
  invoice: InvoiceWithClient;
  onPress: () => void;
  onDelete: () => void;
}

export function InvoiceCard({ invoice, onPress, onDelete }: InvoiceCardProps) {
  const renderRightActions = () => (
    <Pressable
      onPress={onDelete}
      className="mb-3 ml-2 w-20 items-center justify-center rounded-2xl bg-danger active:opacity-80"
    >
      <Ionicons name="trash-outline" size={22} color="#fff" />
      <Text className="mt-1 text-xs font-medium text-white">Delete</Text>
    </Pressable>
  );

  return (
    <Swipeable renderRightActions={renderRightActions} overshootRight={false}>
      <Pressable
        onPress={onPress}
        className="mb-3 rounded-2xl border border-slate-100 bg-white p-4 active:opacity-80"
        style={{
          shadowColor: "#0F172A",
          shadowOpacity: 0.05,
          shadowRadius: 8,
          shadowOffset: { width: 0, height: 2 },
          elevation: 1,
        }}
      >
        <View className="flex-row items-start justify-between">
          <View className="flex-1 pr-2">
            <Text className="text-base font-semibold text-ink" numberOfLines={1}>
              {invoice.client_name}
            </Text>
            <Text className="mt-0.5 text-sm text-muted">
              {invoice.invoice_number} • {formatDateIndian(invoice.date)}
            </Text>
          </View>
          <StatusBadge status={invoice.status} />
        </View>
        <View className="mt-3 flex-row items-center justify-between">
          <Text className="text-xs text-muted">Total</Text>
          <Text className="text-lg font-bold text-success">
            {formatCurrency(invoice.total)}
          </Text>
        </View>
      </Pressable>
    </Swipeable>
  );
}
