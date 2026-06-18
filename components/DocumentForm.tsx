import { useCallback, useMemo, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import { Button } from "./ui/Button";
import { DateField } from "./ui/DateField";
import { Dropdown } from "./ui/Dropdown";
import { TextField } from "./ui/TextField";
import { ItemRow } from "./ItemRow";
import { useClientStore } from "../store/useClientStore";
import type { GstPercent, InvoiceTotals, LineItem } from "../types";
import { calculateInvoiceTotals } from "../utils/gstCalculator";
import { formatCurrency } from "../utils/formatCurrency";

export interface DocumentFormResult {
  client_id: number;
  number: string;
  date: string;
  secondDate: string;
  notes: string;
  items: LineItem[];
  totals: InvoiceTotals;
}

interface DocumentFormProps {
  type: "invoice" | "quotation";
  initialNumber: string;
  initialClientId?: number;
  initialDate: string;
  initialSecondDate: string;
  secondDateLabel: string;
  primaryLabel: string;
  secondaryLabel: string;
  busy?: boolean;
  onPrimary: (result: DocumentFormResult) => void;
  onSecondary: (result: DocumentFormResult) => void;
}

const emptyItem = (): LineItem => ({
  name: "",
  quantity: 1,
  unit: "pcs",
  rate: 0,
  gst_percent: 0 as GstPercent,
  amount: 0,
});

export function DocumentForm({
  type,
  initialNumber,
  initialClientId,
  initialDate,
  initialSecondDate,
  secondDateLabel,
  primaryLabel,
  secondaryLabel,
  busy = false,
  onPrimary,
  onSecondary,
}: DocumentFormProps) {
  const router = useRouter();
  const { clients, load } = useClientStore();

  const [clientId, setClientId] = useState<number | null>(
    initialClientId ?? null
  );
  const [date, setDate] = useState(initialDate);
  const [secondDate, setSecondDate] = useState(initialSecondDate);
  const [items, setItems] = useState<LineItem[]>([emptyItem()]);
  const [notes, setNotes] = useState("");
  const [clientError, setClientError] = useState<string>();

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const totals = useMemo(() => calculateInvoiceTotals(items), [items]);

  const clientOptions = clients.map((c) => ({ label: c.name, value: c.id }));

  const updateItem = (index: number, item: LineItem) =>
    setItems((prev) => prev.map((it, i) => (i === index ? item : it)));

  const removeItem = (index: number) =>
    setItems((prev) =>
      prev.length === 1 ? prev : prev.filter((_, i) => i !== index)
    );

  const addItem = () => setItems((prev) => [...prev, emptyItem()]);

  const build = (): DocumentFormResult | null => {
    if (!clientId) {
      setClientError("Please select a client");
      return null;
    }
    setClientError(undefined);
    const validItems = items.filter(
      (it) => it.name.trim() && it.quantity > 0 && it.rate > 0
    );
    if (validItems.length === 0) {
      Alert.alert(
        "Add items",
        "Add at least one item with a name, quantity and rate."
      );
      return null;
    }
    return {
      client_id: clientId,
      number: initialNumber,
      date,
      secondDate,
      notes: notes.trim(),
      items: validItems,
      totals,
    };
  };

  const handlePrimary = () => {
    const result = build();
    if (result) onPrimary(result);
  };
  const handleSecondary = () => {
    const result = build();
    if (result) onSecondary(result);
  };

  const docLabel = type === "invoice" ? "Invoice" : "Quotation";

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
        {/* Client */}
        <View className="mb-1 flex-row items-center justify-between">
          <Text className="text-sm font-medium text-muted">
            Client <Text className="text-danger">*</Text>
          </Text>
          <Pressable
            onPress={() => router.push("/client/add")}
            className="flex-row items-center active:opacity-70"
          >
            <Ionicons name="add-circle-outline" size={16} color="#2563EB" />
            <Text className="ml-1 text-sm font-medium text-primary">
              Add New
            </Text>
          </Pressable>
        </View>
        <Dropdown<number>
          value={clientId}
          options={clientOptions}
          placeholder="Select a client"
          onChange={setClientId}
        />
        {clientError ? (
          <Text className="-mt-2 mb-3 text-xs text-danger">{clientError}</Text>
        ) : null}

        <TextField
          label={`${docLabel} Number`}
          value={initialNumber}
          editable={false}
          className="text-muted"
        />

        <View className="flex-row gap-3">
          <DateField label="Date" value={date} onChange={setDate} />
          <DateField
            label={secondDateLabel}
            value={secondDate}
            onChange={setSecondDate}
          />
        </View>

        {/* Items */}
        <View className="mb-2 mt-1 flex-row items-center justify-between">
          <Text className="text-base font-bold text-ink">Items</Text>
          <Pressable
            onPress={addItem}
            className="flex-row items-center rounded-lg bg-blue-50 px-3 py-1.5 active:opacity-70"
          >
            <Ionicons name="add" size={16} color="#2563EB" />
            <Text className="ml-1 text-sm font-medium text-primary">
              Add Item
            </Text>
          </Pressable>
        </View>
        {items.map((item, index) => (
          <ItemRow
            key={index}
            item={item}
            index={index}
            onChange={(it) => updateItem(index, it)}
            onRemove={() => removeItem(index)}
          />
        ))}

        {/* Totals */}
        <View className="mt-2 rounded-2xl bg-white p-4">
          <TotalRow label="Subtotal" value={formatCurrency(totals.subtotal)} />
          {Object.entries(totals.gstBreakup).map(([rate, value]) => (
            <TotalRow
              key={rate}
              label={`GST ${rate}`}
              value={formatCurrency(value)}
              muted
            />
          ))}
          <TotalRow
            label="Total GST"
            value={formatCurrency(totals.totalGst)}
          />
          <View className="mt-2 flex-row items-center justify-between border-t border-slate-200 pt-3">
            <Text className="text-lg font-bold text-ink">Grand Total</Text>
            <Text className="text-2xl font-bold text-success">
              {formatCurrency(totals.grandTotal)}
            </Text>
          </View>
        </View>

        <View className="mt-4">
          <TextField
            label="Notes / Payment Terms"
            value={notes}
            onChangeText={setNotes}
            placeholder="e.g. Payment due within 15 days"
            multiline
            numberOfLines={3}
            className="h-20"
          />
        </View>

        <View className="mt-2 flex-row gap-3">
          <View className="flex-1">
            <Button
              title={secondaryLabel}
              variant="secondary"
              onPress={handleSecondary}
              disabled={busy}
            />
          </View>
          <View className="flex-1">
            <Button
              title={primaryLabel}
              onPress={handlePrimary}
              loading={busy}
            />
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function TotalRow({
  label,
  value,
  muted,
}: {
  label: string;
  value: string;
  muted?: boolean;
}) {
  return (
    <View className="flex-row justify-between py-1">
      <Text className={`text-sm ${muted ? "text-muted" : "text-slate-700"}`}>
        {label}
      </Text>
      <Text className={`text-sm ${muted ? "text-muted" : "font-medium text-ink"}`}>
        {value}
      </Text>
    </View>
  );
}
