import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { useRouter } from "expo-router";

import { Button } from "../../components/ui/Button";
import { DateField } from "../../components/ui/DateField";
import { Dropdown } from "../../components/ui/Dropdown";
import { TextField } from "../../components/ui/TextField";
import { EXPENSE_CATEGORIES } from "../../constants/theme";
import { useExpenseStore } from "../../store/useExpenseStore";
import type { ExpenseCategory } from "../../types";
import { todayIso } from "../../utils/formatCurrency";

const categoryOptions = EXPENSE_CATEGORIES.map((c) => ({ label: c, value: c }));

export default function AddExpenseScreen() {
  const router = useRouter();
  const create = useExpenseStore((s) => s.create);

  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<ExpenseCategory>("Office");
  const [date, setDate] = useState(todayIso());
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<{ title?: string; amount?: string }>({});
  const [saving, setSaving] = useState(false);

  const onSave = async () => {
    const nextErrors: typeof errors = {};
    if (!title.trim()) nextErrors.title = "Title is required";
    const amt = parseFloat(amount);
    if (!amount.trim() || !Number.isFinite(amt) || amt <= 0)
      nextErrors.amount = "Enter a valid amount";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSaving(true);
    try {
      await create({
        title: title.trim(),
        amount: amt,
        category,
        date,
        notes: notes.trim(),
      });
      router.back();
    } catch {
      Alert.alert("Error", "Could not save the expense. Please try again.");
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
          label="Title"
          required
          value={title}
          onChangeText={setTitle}
          placeholder="e.g. Office rent"
          error={errors.title}
        />
        <TextField
          label="Amount (₹)"
          required
          value={amount}
          onChangeText={setAmount}
          keyboardType="decimal-pad"
          placeholder="0"
          error={errors.amount}
        />
        <Dropdown<ExpenseCategory>
          label="Category"
          value={category}
          options={categoryOptions}
          onChange={setCategory}
        />
        <DateField label="Date" value={date} onChange={setDate} />
        <TextField
          label="Notes"
          value={notes}
          onChangeText={setNotes}
          placeholder="Optional"
          multiline
          numberOfLines={3}
          className="h-20"
        />
        <Button title="Save Expense" onPress={onSave} loading={saving} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
