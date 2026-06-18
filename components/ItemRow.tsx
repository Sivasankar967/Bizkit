import { Pressable, Text, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { GST_OPTIONS, UNITS } from "../constants/theme";
import type { GstPercent, LineItem, Unit } from "../types";
import { calculateGST, calculateItemAmount } from "../utils/gstCalculator";
import { formatCurrency } from "../utils/formatCurrency";
import { Dropdown } from "./ui/Dropdown";

interface ItemRowProps {
  item: LineItem;
  index: number;
  onChange: (item: LineItem) => void;
  onRemove: () => void;
}

const unitOptions = UNITS.map((u) => ({ label: u, value: u }));
const gstOptions = GST_OPTIONS.map((g) => ({ label: `${g}%`, value: g }));

export function ItemRow({ item, index, onChange, onRemove }: ItemRowProps) {
  const amount = calculateItemAmount(item.quantity, item.rate);
  const gst = calculateGST(amount, item.gst_percent);

  const update = (patch: Partial<LineItem>) => {
    const next = { ...item, ...patch };
    next.amount = calculateItemAmount(next.quantity, next.rate);
    onChange(next);
  };

  const parseNum = (text: string) => {
    const n = parseFloat(text.replace(/[^0-9.]/g, ""));
    return Number.isFinite(n) ? n : 0;
  };

  return (
    <View className="mb-3 rounded-2xl border border-slate-200 bg-slate-50 p-3">
      <View className="mb-2 flex-row items-center justify-between">
        <Text className="text-xs font-semibold uppercase text-muted">
          Item {index + 1}
        </Text>
        <Pressable onPress={onRemove} hitSlop={8} className="active:opacity-60">
          <Ionicons name="close-circle" size={22} color="#DC2626" />
        </Pressable>
      </View>

      <TextInput
        value={item.name}
        onChangeText={(t) => update({ name: t })}
        placeholder="Item / service name"
        placeholderTextColor="#94A3B8"
        className="mb-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-base text-ink"
      />

      <View className="flex-row gap-2">
        <View className="flex-1">
          <Text className="mb-1 text-xs text-muted">Qty</Text>
          <TextInput
            value={item.quantity ? String(item.quantity) : ""}
            onChangeText={(t) => update({ quantity: parseNum(t) })}
            keyboardType="decimal-pad"
            placeholder="0"
            placeholderTextColor="#94A3B8"
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-base text-ink"
          />
        </View>
        <View className="flex-1">
          <Text className="mb-1 text-xs text-muted">Unit</Text>
          <Dropdown<Unit>
            compact
            value={item.unit}
            options={unitOptions}
            onChange={(v) => update({ unit: v })}
          />
        </View>
      </View>

      <View className="mt-2 flex-row gap-2">
        <View className="flex-1">
          <Text className="mb-1 text-xs text-muted">Rate (₹)</Text>
          <TextInput
            value={item.rate ? String(item.rate) : ""}
            onChangeText={(t) => update({ rate: parseNum(t) })}
            keyboardType="decimal-pad"
            placeholder="0"
            placeholderTextColor="#94A3B8"
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-base text-ink"
          />
        </View>
        <View className="flex-1">
          <Text className="mb-1 text-xs text-muted">GST %</Text>
          <Dropdown<GstPercent>
            compact
            value={item.gst_percent}
            options={gstOptions}
            onChange={(v) => update({ gst_percent: v })}
          />
        </View>
      </View>

      <View className="mt-3 flex-row items-center justify-between border-t border-slate-200 pt-2">
        <Text className="text-xs text-muted">
          GST: {formatCurrency(gst)}
        </Text>
        <Text className="text-base font-bold text-ink">
          {formatCurrency(amount)}
        </Text>
      </View>
    </View>
  );
}
